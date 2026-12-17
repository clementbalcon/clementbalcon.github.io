import { kit } from './pieces.js';
import { cric, solder } from './outils.js';
import { nerf } from './nerf.js';
import { taipei, pendule } from './taipei.js';
import { robafis } from './robafis.js';
import { dashboard, training } from './ecrans.js';

const builders = { taipei, pendule, dashboard, robafis, solder, cric, nerf, training };
export async function buildModel(id, compact = false) {
  const parts = kit(compact);
  await builders[id](parts);
  const object = parts.finish();
  object.name = id;
  return object;
}
