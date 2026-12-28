import * as T from 'three';
import { sides, tau } from './pieces.js';

// Silhouette extérieure d’après la vue publique du Solder Pen.
// Les proportions servent au rendu de l’atelier uniquement.
export function solder({ add, cyl, panel, box, extrude }) {
  const acier = new T.MeshStandardMaterial({
    color: 0xb0b6bf,
    metalness: 0.49,
    roughness: 0.38,
  });
  const graphite = 0x20232b,
    prise = 0x374460;
  const bleu = new T.MeshStandardMaterial({ color: 0x244a9f, roughness: 0.56 });
  const laiton = new T.MeshStandardMaterial({ color: 0xffb400, roughness: 0.46, metalness: 0.08 });

  // Profils de révolution autour de l’axe longitudinal du stylo.
  function profil(points, mat) {
    const ligne = points.map(([x, r]) => new T.Vector2(r, x));
    add(new T.LatheGeometry(ligne, 32), mat, 0, 0, 0).rotation.z = -Math.PI / 2;
  }
  profil(
    [
      [0, 0],
      [0, 4.5],
      [0.35, 4.9],
      [54, 4.9],
    ],
    acier,
  );
  cyl(0, 0, 0, 4.32, 0.18, graphite, 'x', undefined, 32);
  cyl(-0.1, 0, 0, 3.78, 0.18, acier, 'x', undefined, 32);
  cyl(-0.22, 0, 0, 1, 0.16, graphite, 'x');

  profil(
    [
      [53.2, 4.8],
      [53.6, 5.36],
      [54.5, 5.67],
      [56.8, 5.67],
      [58.1, 5.52],
      [60.2, 4.97],
      [62, 4.73],
      [64, 4.63],
      [66, 4.73],
      [67.8, 4.97],
      [69.9, 5.52],
      [71.2, 5.67],
      [73.5, 5.67],
      [74.4, 5.36],
      [74.8, 4.8],
    ],
    prise,
  );
  for (const x of [54.8, 55.55, 72.45, 73.2]) cyl(x, 0, 0, 5.71, 0.22, graphite, 'x', undefined, 32);

  profil(
    [
      [74, 4.9],
      [106.1, 4.9],
      [106.45, 4.6],
      [106.45, 0],
    ],
    acier,
  );
  cyl(106.46, 0, 0, 4.65, 0.24, graphite, 'x', undefined, 32);
  profil(
    [
      [106.58, 4.75],
      [107, 4.72],
      [111.44, 1.52],
      [111.65, 1.18],
      [111.65, 0],
    ],
    acier,
  );
  cyl(111.75, 0, 0, 1.05, 0.25, graphite, 'x', undefined, 24);

  // Molette de pouce crantée, galet et pattes de fixation.
  const roue = new T.Shape();
  for (let i = 0; i < 128; i++) {
    const a = (i * tau) / 128;
    const r = 6.56 - 0.23 * Math.cos(16 * a);
    const x = Math.cos(a) * r,
      y = Math.sin(a) * r;
    if (i === 0) roue.moveTo(x, y);
    else roue.lineTo(x, y);
  }
  roue.closePath();
  add(extrude(roue, 3.7, 0.13), bleu, 90.5, 6.6, 0);
  cyl(84.8, 5.32, 0, 2.45, 4.4, laiton, 'z', undefined, 24);
  for (const s of sides) {
    panel(90.5, 5.64, s * 2.55, 4.1, 5.86, 0.75, 2, acier, undefined, 0.1);
    cyl(90.5, 6.6, s * 3.05, 0.91, 0.38, graphite, 'z', undefined, 20);
    cyl(90.5, 6.6, s * 3.26, 0.6, 0.18, acier, 'z', undefined, 16);

    panel(90.5, -1.82, s * 4.41, 28.4, 4.95, 1.14, 0.5, laiton, undefined, 0.12);
    for (const x of [78.7, 102.3]) {
      cyl(x, -2.4, s * 5.12, 0.94, 0.32, graphite, 'z', undefined, 18);
      cyl(x, -2.4, s * 5.3, 0.73, 0.15, acier, 'z', undefined, 18);
      box(x, -2.4, s * 5.39, 1.25, 0.2, 0.06, graphite).rotation.z = 0.2 * s;
    }
  }
}
