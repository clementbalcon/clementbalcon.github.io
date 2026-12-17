import * as T from 'three';
import { rounded, steel, chrome, dark, rubber, sides } from './pieces.js';

async function device(kit, id, x, angle) {
  const { add, panel, box, group, cyl } = kit;
  const tablet = id === 'ipad',
    w = tablet ? 153 : 72,
    h = tablet ? 219 : 149,
    r = tablet ? 9 : 13,
    b = tablet ? 7 : 3;
  const g = group(x, 8 + h * 0.49, 0);
  g.rotation.order = 'YXZ';
  g.rotation.set(-0.16, angle, 0);
  panel(0, 0, 0, w, h, 6, r, steel, g, 1);
  panel(0, 0, 3.8, w - 0.2, h - 0.2, 0.8, r, rubber, g);
  const sw = w - 2 * b,
    sh = h - 2 * b;
  const screen = new T.ShapeGeometry(rounded(sw, sh, r - b * 0.7));
  const uv = screen.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / sw + 0.5, uv.getY(i) / sh + 0.5);
  const map = await new T.TextureLoader().loadAsync(
    new URL('../images/' + id + '.webp', import.meta.url).href,
  );
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  add(screen, new T.MeshBasicMaterial({ map }), 0, 0, 4.3, g);
  if (id === 'training') panel(0, h / 2 - 6, 4.4, 22, 5, 0.25, 2.4, rubber, g);
  if (tablet) cyl(0, h / 2 - 3, 4.4, 1.3, 1, dark, 'z', g);
  panel(w / 2 - 15, h / 2 - 15, -4, 23, 23, 2, 6, steel, g, 0.5);
  for (const dy of tablet ? [0] : [-5, 5]) {
    cyl(w / 2 - 11, h / 2 - 15 + dy, -5, 4.8, 3, dark, 'z', g);
    cyl(w / 2 - 11, h / 2 - 15 + dy, -6.8, 3, 0.8, 0x263e52, 'z', g);
  }
  for (const s of sides) box(s * (w / 2 + 0.9), h / 4, 0, 1.6, 17, 3, steel, g);
  // Socle et appui incliné
  const stand = group(x, 0, 0);
  stand.rotation.y = angle;
  panel(0, 2, -4, w * 0.81, 60, 3, 7, dark, stand, 0.5).rotation.x = -Math.PI / 2;
  box(0, h * 0.22, -16, 26, h * 0.44, 6, dark, stand).rotation.x = 0.13;
  panel(0, 7, h * 0.08 + 4, w * 0.58, 8, 7, 3, steel, stand);
}

export async function dashboard(k) {
  await Promise.all([device(k, 'ipad', -42, 0.13), device(k, 'iphone', 89, -0.22)]);
}

export async function training(k) {
  await device(k, 'training', -45, 0.34);
  const { group, cyl, torus, compact } = k;
  const weight = group(42, 27, 42);
  weight.rotation.y = -0.61;
  cyl(0, 0, 0, 5, 129, chrome, 'x', weight);
  if (!compact) for (let i = -12; i <= 12; i++) torus(i * 2, 0, 0, 5, 0.39, steel, 'x', weight);
  for (const s of sides) {
    for (const [x, r] of [
      [37, 27],
      [49, 23],
    ]) {
      cyl(s * x, 0, 0, r, 11, rubber, 'x', weight, 12);
      torus(s * (x + 5.4), 0, 0, r * 0.75, 0.7, 0x545763, 'x', weight);
      torus(s * (x + 5.4), 0, 0, r * 0.52, 0.7, 0x545763, 'x', weight);
    }
    cyl(s * 57, 0, 0, 10, 5, steel, 'x', weight);
    cyl(s * 63, 0, 0, 6, 8, chrome, 'x', weight);
    cyl(s * 67, 0, 0, 3, 1, dark, 'x', weight, 6);
  }
}
