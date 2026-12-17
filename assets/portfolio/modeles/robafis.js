import * as T from 'three';
import { steel, chrome, dark, rubber, brass, sides, tau, rounded } from './pieces.js';

export function robafis({ compact, box, group, add, extrude, cyl, bolt, rod, torus, panel, cable }) {
  const blue = 0x0166a7,
    sky = 0x0489ca,
    red = 0xc53c20,
    pcb = 0xae702f;
  // Profilés perforés du châssis et de la pince
  function beam(x, y, u, v, z, w = 16, d = 10, c = blue, parent) {
    const length = Math.hypot(u - x, v - y) + w;
    const g = group((x + u) / 2, (y + v) / 2, z, parent);
    g.rotation.z = Math.atan2(v - y, u - x);
    const shape = rounded(length, w, Math.min(w / 3, 5));
    const holes = Math.max(2, Math.round((length - w) / 11) + 1);
    if (!compact)
      for (let i = 0; i < holes; i++) {
        const hole = new T.Path();
        hole.absarc((i / (holes - 1) - 0.5) * (length - w), 0, Math.min(w * 0.23, 2.7), 0, tau, true);
        shape.holes.push(hole);
      }
    add(extrude(shape, d, compact ? 0 : 0.48), c, 0, 0, 0, g);
  }
  for (const s of sides) {
    beam(-98, 56, 110, 56, s * 57, 17, 11);
    for (const x of [-84, 88]) {
      box(x, 45, s * 40, 30, 22, 45, steel);
      cyl(x, 33, s * 67, 5, 39, steel, 'z');
      cyl(x, 33, s * 77, 30, 16, rubber, 'z');
      for (const k of sides) torus(x, 33, s * 77 + k * 6, 29, 4, dark);
      cyl(x, 33, s * 85, 25, 4, 0xe2dfd4, 'z');
      cyl(x, 33, s * 88, 9, 3, steel, 'z');
      bolt(x, 33, s * 90, 5, s);
      if (!compact)
        for (let i = 0; i < 14; i++) {
          const a = (i * tau) / 14;
          for (const r of [14, 20])
            cyl(x + r * Math.cos(a), 33 + r * Math.sin(a), s * 87.2, 2.15, 1, steel, 'z', undefined, 8);
          box(x + 32 * Math.cos(a), 33 + 32 * Math.sin(a), s * 77, 2, 5, 14, dark).rotation.z = a;
        }
    }
    for (const x of [-38, -23]) beam(x, 71, x, 221, s * 41, 15, 12);
    beam(-107, 152, -28, 213, s * 51, 12, 6, sky);
    beam(-96, 145, -28, 169, s * 51, 11, 6, blue);
    beam(-84, 147, -34, 73, s * 33, 9, 6);
    for (const [x, y] of [
      [-29, 211],
      [-28, 169],
      [-105, 152],
      [-38, 74],
      [-23, 58],
      [67, 56],
      [-92, 56],
    ])
      bolt(x, y, s * 56, 4.7, s);
    box(-114, 49, s * 30, 40, 4, 19, steel);
    box(-130, 51, s * 30, 9, 6, 15, rubber);
    cyl(-128, 55, s * 30, 2, 3, chrome);
  }
  for (const x of [-98, -62, 0, 105]) box(x, 62, 0, 13, 12, 126, blue);
  box(-30, 74, 0, 33, 12, 91, sky);
  cyl(-64, 175, 0, 31, 9, rubber, 'z');
  cyl(-64, 175, 0, 24, 10, dark, 'z');
  for (let i = 0; i < 14; i++) {
    const a = (i * tau) / 14;
    box(-64 + 31 * Math.cos(a), 175 + 31 * Math.sin(a), 0, 5, 7, 9, rubber).rotation.z = a;
    if (i % 2 === 0) cyl(-64 + 16 * Math.cos(a), 175 + 16 * Math.sin(a), 0, 5, 11, steel, 'z');
  }
  cyl(-64, 175, 0, 5, 94, chrome, 'z');
  cyl(-37, 210, 0, 6, 87, chrome, 'z');
  for (const s of sides) {
    beam(-101, 151, -37, 213, s * 14, 15, 8, dark);
    beam(-79, 182, -27, 238, s * 14, 12, 8, rubber);
    beam(-72, 186, -112, 132, s * 14, 10, 8, rubber);
    beam(-117, 142, -76, 200, s * 14, 10, 8, dark);
    beam(-124, 124, -94, 165, s * 23, 10, 5, blue);
    beam(-95, 165, -122, 184, s * 23, 12, 5, sky);
    for (const [x, y] of [
      [-94, 165],
      [-101, 151],
      [-78, 185],
      [-33, 221],
    ])
      bolt(x, y, s * 26, 4, s);
  }
  for (const [x, y, w, h, d, c] of [
    [-109, 176, 26, 10, 54, blue],
    [-25, 221, 24, 19, 62, blue],
    [-42, 229, 32, 14, 22, red],
  ]) {
    const g = group(x, y);
    g.rotation.z = -0.66;
    box(0, 0, 0, w, h, d, c, g);
    if (!compact)
      for (const z of [-20, -10, 0, 10, 20])
        if (Math.abs(z) < d / 2 - 2) for (const a of [-6, 6]) cyl(a, h / 2, z, 2.3, 0.6, dark, 'y', g, 8);
  }
  cyl(-43, 228, 0, 10, 25, red, 'z');
  // Carte, connectique et fils de commande
  box(59, 73, 0, 87, 4, 94, pcb);
  box(48, 81, 0, 74, 8, 66, dark);
  for (let i = 0; i < 6; i++) {
    box(20 + i * 10, 89, 16, 8, 8, 12, rubber);
    box(20 + i * 10, 94, 16, 6, 2, 6, i % 2 ? brass : sky);
    box(20 + i * 10, 89, -18, 6, 7, 9, steel);
  }
  box(100, 120, 0, 4, 76, 72, pcb);
  if (!compact)
    for (let j = 0; j < 10; j++)
      for (let k = 0; k < 8; k++) cyl(97.9, 91 + j * 6.5, -25 + k * 7, 1, 0.6, brass, 'x', undefined, 6);
  for (const s of sides) {
    cable(
      [
        [80, 86, s * 18],
        [92, 146, s * 38],
        [35, 123, s * 30],
        [34, 89, s * 16],
      ],
      2,
      red,
    );
    cable(
      [
        [26, 89, s * 22],
        [75, 112, s * 68],
        [112, 99, s * 69],
        [122, 144, s * 49],
        [101, 126, s * 22],
      ],
      1.9,
      dark,
    );
    cable(
      [
        [-95, 156, s * 24],
        [-55, 121, s * 65],
        [3, 80, s * 76],
        [49, 59, s * 51],
        [48, 88, s * 16],
      ],
      1.55,
      steel,
    );
    cable(
      [
        [98, 107, s * 20],
        [61, 69, s * 66],
        [0, 52, s * 66],
        [-39, 88, s * 52],
        [-43, 208, s * 17],
      ],
      1.7,
      rubber,
    );
    cable(
      [
        [68, 83, s * 32],
        [23, 81, s * 59],
        [32, 35, s * 61],
        [82, 45, s * 53],
      ],
      1.6,
      red,
    );
  }
}
