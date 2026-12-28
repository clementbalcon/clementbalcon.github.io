import { kit } from './pieces.js';
import { cric } from './outils.js?v=3d3';
import { taipei, pendule } from './taipei.js';
import { robafis } from './robafis.js';
import { dashboard, training } from './ecrans.js';

const builders = {
  taipei,
  pendule,
  dashboard,
  robafis,
  cric,
  training,
  solder: async (parts) => (await import('./stylo.js')).solder(parts),
};
export async function buildModel(id, compact = false) {
  const parts = kit(compact);
  await builders[id](parts);
  const object = parts.finish();
  object.name = id;
  return object;
}
