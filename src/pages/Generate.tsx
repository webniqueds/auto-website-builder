import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, RotateCcw, Zap } from 'lucide-react';
import { useUser } from '@clerk/clerk-react';
import GenerationSteps from '../components/GenerationSteps';
import { generateSiteV2, isAuthError } from '../lib/ai';
import type { AgentProgress } from '../lib/ai';
import { saveProject } from '../lib/storage';
import UpgradeModal from '../components/UpgradeModal';
import SignInGate from '../components/SignInGate';
import { generateId } from '../lib/utils';
import { spendCredit, setCredits, ensureInitialCredits, hasPriorityGeneration, hasCreditsForWebsite } from '../lib/plans';
import { useAccess, recordGuestSite } from '../lib/access';
import { loadDraft, clearDraft } from '../lib/buildDraft';
import type { PalettePreset, Project, SiteConfig } from '../types';

interface LocationState {
  niche: string;
  palette: PalettePreset;
  description: string;
  additionalInstructions: string;
}

export default function Generate() {
  const { templateId } = useParams<{ templateId: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  /**
   * The answers to the three setup steps.
   *
   * `location.state` is the fast path. If it is missing - a reload, or the
   * visitor arriving from the sign-in dialog - the saved draft is used instead
   * so their niche, palette and description are never lost.
   */
  const state = useMemo<LocationState | null>(() => {
    const fromRouter = location.state as LocationState | null;
    if (fromRouter?.niche) return fromRouter;
    if (!templateId) return null;
    const draft = loadDraft(templateId);
    if (!draft?.niche || !draft.description) return null;
    return {
      niche: draft.niche,
      palette: draft.palette as PalettePreset,
      description: draft.description,
      additionalInstructions: draft.additionalInstructions ?? '',
    };
  }, [location.state, templateId]);

  const [phase, setPhase] = useState<'progress' | 'error' | 'limit'>('progress');
  const [error, setError] = useState('');
  const [agentProgress, setAgentProgress] = useState<AgentProgress[]>([]);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [showSignIn, setShowSignIn] = useState(false);
  const didRun = useRef(false);
  const { user } = useUser();
  const ownerId = user?.id ?? null;
  const access = useAccess(hasCreditsForWebsite());
  const { canCreate, createBlockedReason, isSignedIn, refresh: refreshAccess } = access;

  const handleProgress = useCallback((progress: AgentProgress) => {
    setAgentProgress((prev) => {
      const existing = prev.findIndex((p) => p.agent === progress.agent);
      if (existing >= 0) {
        const next = [...prev];
        next[existing] = progress;
        return next;
      }
      return [...prev, progress];
    });
  }, []);

  const startGeneration = useCallback(async () => {
    if (!templateId || !state || didRun.current) return;
    didRun.current = true;

    // A visitor without an account gets one site. After that, an account is
    // required to generate another.
    if (!canCreate) {
      setPhase(createBlockedReason === 'guest-limit' ? 'limit' : 'limit');
      setShowUpgrade(true);
      setShowSignIn(true);
      return;
    }

    ensureInitialCredits();
    if (isSignedIn && !hasCreditsForWebsite()) {
      setPhase('limit');
      setShowUpgrade(true);
      return;
    }

    try {
      const config = (await generateSiteV2(
        {
          templateId,
          niche: state.niche,
          palette: state.palette,
          description: state.description,
          additionalInstructions: state.additionalInstructions,
          priority: hasPriorityGeneration(),
        },
        handleProgress
      )) as SiteConfig & { creditsRemaining?: number };
      const creditsRemaining = (config as { creditsRemaining?: number }).creditsRemaining;
      delete (config as { creditsRemaining?: number }).creditsRemaining;

      const project: Project = {
        id: generateId(),
        name: config.brandName,
        templateId,
        niche: state.niche,
        palette: state.palette,
        config,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        versions: [
          {
            id: generateId(),
            config,
            label: 'Initial generation',
            createdAt: Date.now(),
          },
        ],
        currentVersion: 0,
        ownerId: ownerId ?? null,
      };

      // Claim the allowance *before* saving. Saving dispatches a change event that
      // re-reads the counter, and on a first run that counter is inferred from
      // the stored projects — so saving first would let the same site be
      // counted twice.
      //
      // Signed-in users are NOT charged here: the server already deducted the
      // 3 credits and told us how many are left. Charging again here would
      // double-spend the local balance. We just sync it.
      if (!isSignedIn) recordGuestSite();
      else if (typeof creditsRemaining === 'number') {
        setCredits(creditsRemaining);
      } else {
        // Fallback for a server that did not report a balance.
        spendCredit();
      }
      saveProject(project);
      refreshAccess();
      // The site now exists, so the draft has served its purpose. Clearing it
      // stops a later build from silently resuming these answers.
      if (templateId) clearDraft(templateId);
      navigate(`/preview/${project.id}`);
    } catch (err) {
      // The server enforces the one-free-site rule independently, so a race
      // or a cleared counter still lands on the sign-in dialog rather than an
      // error page.
      if (isAuthError(err)) {
        setPhase('limit');
        setShowSignIn(true);
        refreshAccess();
        return;
      }
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setPhase('error');
    }
  }, [
    templateId,
    state,
    navigate,
    handleProgress,
    canCreate,
    createBlockedReason,
    isSignedIn,
    refreshAccess,
    ownerId,
  ]);

  useEffect(() => {
    if (!state && templateId) {
      navigate(`/configure/${templateId}`);
    }
  }, [state, templateId, navigate]);

  useEffect(() => {
    if (state && templateId && !didRun.current) {
      startGeneration();
    }
  }, [state, templateId, startGeneration]);

  /**
   * Resume the build the moment the visitor finishes signing in.
   *
   * They arrived here having already filled in all three steps; the only
   * thing standing between them and their site was the account. Rather than
   * sending them back to the form, this picks up exactly where it stopped
   * using the answers already on this page.
   */
  const wasBlocked = useRef(false);
  useEffect(() => {
    if (phase !== 'limit') return;
    wasBlocked.current = true;
  }, [phase]);

  useEffect(() => {
    if (phase !== 'limit' || !isSignedIn) return;
    if (!wasBlocked.current) return;
    // A signed-in visitor with no credits needs the upgrade path, not a retry.
    if (!canCreate) return;
    didRun.current = false;
    setShowSignIn(false);
    setPhase('progress');
    startGeneration();
  }, [phase, isSignedIn, canCreate, startGeneration]);

  if (!state || !templateId) return null;

  if (phase === 'limit') {
    const guestLimited = access.createBlockedReason === 'guest-limit';
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <Zap size={40} className="mx-auto mb-4 text-[#F79A1B]" />
          <h2
            className="mb-2 text-xl font-semibold tracking-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {guestLimited ? "You've used your free site." : "You've run out of free credits."}
          </h2>
          <p className="mb-8 max-w-sm text-sm text-[var(--app-muted)]">
            {guestLimited
              ? 'Create a free account to build another site, and to download or customize this one.'
              : 'Free accounts start with 3 credits. Buy a credit pack to keep building.'}
          </p>
          <div className="flex justify-center gap-3">
            {guestLimited ? (
              <button
                onClick={() => setShowSignIn(true)}
                className="btn-primary"
              >
                <Zap size={14} />
                Create free account
              </button>
            ) : (
              <button
                onClick={() => navigate('/pricing')}
                className="btn-primary"
              >
                <Zap size={14} />
                Buy credits
              </button>
            )}
            <button
              onClick={() => navigate('/projects')}
              className="btn-secondary"
            >
              Go to projects
            </button>
          </div>
        </motion.div>
        <SignInGate
          open={showSignIn}
          reason="create"
          onClose={() => setShowSignIn(false)}
        />
        <UpgradeModal
          open={showUpgrade && !guestLimited}
          onClose={() => setShowUpgrade(false)}
          onSuccess={() => {
            setPhase('progress');
            didRun.current = false;
            startGeneration();
          }}
        />
      </div>
    );
  }

  if (phase === 'error') {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <AlertTriangle size={40} className="mx-auto mb-4 text-[var(--app-muted)]" />
          <h2
            className="mb-2 text-xl font-semibold tracking-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            We couldn't build the site right now.
          </h2>
          <p className="mb-8 text-sm text-[var(--app-muted)]">{error || 'Please try again.'}</p>
          <button
            onClick={() => {
              didRun.current = false;
              setAgentProgress([]);
              setPhase('progress');
              setError('');
              startGeneration();
            }}
            className="btn-primary"
          >
            <RotateCcw size={14} />
            Try again
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <GenerationSteps progress={agentProgress} />
      </motion.div>
    </div>
  );
}
