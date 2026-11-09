import { template as atelier, defaultContent as atelierContent } from './atelier/index.js';
import { template as northline, defaultContent as northlineContent } from './northline/index.js';
import { template as forma, defaultContent as formaContent } from './forma/index.js';
import { template as localTable, defaultContent as localTableContent } from './local-table/index.js';
import { template as forge, defaultContent as forgeContent } from './forge/index.js';
import { template as motion, defaultContent as motionContent } from './motion/index.js';
import { template as mono, defaultContent as monoContent } from './mono/index.js';
import { template as commerce, defaultContent as commerceContent } from './commerce/index.js';
import { template as heirloom, defaultContent as heirloomContent } from './heirloom/index.js';
import { template as vertex, defaultContent as vertexContent } from './vertex/index.js';
import { template as shoreline, defaultContent as shorelineContent } from './shoreline/index.js';
import { template as quill, defaultContent as quillContent } from './quill/index.js';
import { template as crown, defaultContent as crownContent } from './crown/index.js';
import { template as petals, defaultContent as petalsContent } from './petals/index.js';
import { template as boost, defaultContent as boostContent } from './boost/index.js';
import { template as aperture, defaultContent as apertureContent } from './aperture/index.js';
import { template as sweetBakery, defaultContent as sweetBakeryContent } from './sweet-bakery/index.js';
import { template as neonCarbon, defaultContent as neonCarbonContent } from './neon-carbon/index.js';
import { template as hustleBee, defaultContent as hustleBeeContent } from './hustle-bee/index.js';
import { template as ivoryFlow, defaultContent as ivoryFlowContent } from './ivory-flow/index.js';
import { template as compass, defaultContent as compassContent } from './compass/index.js';
import { template as spectrum, defaultContent as spectrumContent } from './spectrum/index.js';
import { template as stackcraft, defaultContent as stackcraftContent } from './stackcraft/index.js';
import type { TemplateMetadata } from '../types';

export interface TemplateDefinition {
  metadata: TemplateMetadata;
  defaultContent: Record<string, unknown>;
}

const templates: TemplateDefinition[] = [
  { metadata: atelier, defaultContent: atelierContent },
  { metadata: northline, defaultContent: northlineContent },
  { metadata: forma, defaultContent: formaContent },
  { metadata: localTable, defaultContent: localTableContent },
  { metadata: forge, defaultContent: forgeContent },
  { metadata: motion, defaultContent: motionContent },
  { metadata: mono, defaultContent: monoContent },
  { metadata: commerce, defaultContent: commerceContent },
  { metadata: heirloom, defaultContent: heirloomContent },
  { metadata: vertex, defaultContent: vertexContent },
  { metadata: shoreline, defaultContent: shorelineContent },
  { metadata: quill, defaultContent: quillContent },
  { metadata: crown, defaultContent: crownContent },
  { metadata: petals, defaultContent: petalsContent },
  { metadata: boost, defaultContent: boostContent },
  { metadata: aperture, defaultContent: apertureContent },
  { metadata: sweetBakery, defaultContent: sweetBakeryContent },
  { metadata: neonCarbon, defaultContent: neonCarbonContent },
  { metadata: hustleBee, defaultContent: hustleBeeContent },
  { metadata: ivoryFlow, defaultContent: ivoryFlowContent },
  { metadata: compass, defaultContent: compassContent },
  { metadata: spectrum, defaultContent: spectrumContent },
  { metadata: stackcraft, defaultContent: stackcraftContent },
];

export function getAllTemplates(): TemplateDefinition[] {
  return templates;
}

export function getTemplate(id: string): TemplateDefinition | undefined {
  return templates.find((t) => t.metadata.id === id);
}
