import * as T from 'three';
import { steel, brass, dark, sides, tau } from './pieces.js';

// Altitudes du rapport AM25. Les parements sont une évocation de la façade.
export function taipei({ compact, box, cyl, rod, torus }) {
  const glass = 0x327c80,
    rail = 0x85bcb3,
    edge = 0x124452;
  function tier(y, h, b, t, levels) {
    const half = Math.sqrt(0.5);
    cyl(0, y + h / 2, 0, b * half, h, glass, 'y', undefined, 4, t * half).rotation.y = Math.PI / 4;
    for (let i = 0; i < levels; i++) {
      const w = b + ((t - b) * i) / levels + 1;
      box(0, y + (h * i) / levels, 0, w, 0.74, w, i === 0 ? edge : rail);
    }
    for (const s of sides)
      for (const k of compact
        ? [-1, 0, 1]
        : [-1, -0.93, -0.7, -0.5, -0.3, -0.1, 0.1, 0.3, 0.5, 0.7, 0.93, 1]) {
        const r = Math.abs(k) === 1 ? 1.26 : 0.39;
        rod([(s * b) / 2, y, (k * b) / 2], [(s * t) / 2, y + h, (k * t) / 2], r, rail, undefined, 5);
        rod([(k * b) / 2, y, (s * b) / 2], [(k * t) / 2, y + h, (s * t) / 2], r, rail, undefined, 5);
      }
    box(0, y + h - 1, 0, t + 3, 2, t + 3, edge);
    box(0, y + h, 0, t + 4, 1, t + 4, rail);
  }
  box(0, 2, 0, 116, 4, 116, edge);
  box(0, 5, 0, 106, 2, 106, rail);
  tier(6, 116.4, 87, 48, 25);
  for (let i = 0; i < 8; i++) {
    const y = 122.4 + i * 33.6;
    tier(y, 33.6, 48, 61, 8);
    for (const s of sides)
      for (const a of sides) {
        box(s * 27, y + 30, a * 27, 6, 14, 6, edge);
        box(s * 27, y + 37, a * 27, 5, 1.3, 5, rail);
      }
  }
  for (const s of sides) {
    cyl(0, 117, 32 * s, 10, 3, brass, 'z');
    cyl(0, 117, 34 * s, 7.6, 1, edge, 'z');
    torus(0, 117, 35 * s, 6, 0.8, brass);
    box(0, 117, 35 * s, 4, 4, 1, brass);
  }
  tier(391.2, 21, 31, 34, 5);
  tier(412.2, 37.2, 22, 22, 9);
  for (let i = 0; i < 5; i++) {
    const r = 9 - 1.6 * i;
    cyl(0, 455.4 + i * 12, 0, r, 12, i === 4 ? steel : edge, 'y', undefined, 8, r - 1.4);
    cyl(0, 449.4 + i * 12, 0, r + 1, 1.6, rail);
  }
}

export function pendule({ add, cyl, torus, rod, box }) {
  const gold = 0xe6a221,
    ink = 0x164653;
  cyl(0, 1, 0, 48, 2, ink);
  cyl(0, 2, 0, 43, 1, steel);
  for (let i = 0; i < 4; i++) {
    const a = (i * tau) / 4 + Math.PI / 4,
      x = 40 * Math.cos(a),
      z = 40 * Math.sin(a);
    box(x, 46, z, 3.8, 90, 3.8, ink);
    cyl(x, 4, z, 4, 4, steel);
  }
  for (const y of [6, 86, 91]) torus(0, y, 0, 40, 1.7, ink, 'y');
  add(new T.SphereGeometry(23, 64, 48), gold, 0, 40, 0);
  for (let i = -16; i <= 16; i++)
    torus(0, 40 + i * 1.3, 0, Math.sqrt(23 ** 2 - (i * 1.3) ** 2), 0.2, brass, 'y');
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8,
      x = Math.cos(a),
      z = Math.sin(a);
    rod([x * 37, 86, z * 37], [x * 12, 58, z * 12], 0.55, steel);
    rod([x * 37, 86, z * 37], [x * 40, 90, z * 40], 2, dark);
    rod([x * 32, 7, z * 32], [x * 7, 20, z * 7], 1.6, steel);
    rod([x * 32, 7, z * 32], [x * 18, 14.3, z * 18], 2.65, ink);
  }
}
