import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as T from 'three';
import { profils } from './profils.js';
import { sides, steel, chrome, dark, rubber, brass, tau } from './pieces.js';

// Maquette visuelle du jouet sans crosse, d’après les vues CATIA.
export async function nerf({ compact, group, add, box, bolt, extrude, cyl, panel, torus, rod }) {
  // Les deux pièces triangulées ont été extraites des CATPart d’origine.
  const cad = compact
    ? null
    : (await new GLTFLoader().loadAsync(new URL('./nerf.glb', import.meta.url).href)).scene;
  function part(name, x, y, z, color, parent) {
    const geo = cad.getObjectByName(name).geometry.clone();
    geo.deleteAttribute('color');
    if (!geo.attributes.normal) geo.computeVertexNormals();
    if (!geo.attributes.uv)
      geo.setAttribute('uv', new T.BufferAttribute(new Float32Array(2 * geo.attributes.position.count), 2));
    return add(
      geo,
      new T.MeshStandardMaterial({ color, side: T.DoubleSide, roughness: 0.48 }),
      x,
      y,
      z,
      parent,
    );
  }
  // Marquages des pièces visibles sur les vues de référence.
  function marking(text, w, h, x, y, z, parent) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#242631';
    ctx.font = 'bold 78px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 50, 490);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    const material = new T.MeshBasicMaterial({ map, alphaTest: 0.25 });
    return add(new T.PlaneGeometry(w, h), material, x, y, z, parent);
  }
  const blue = 0x143eb6,
    royal = 0x172881,
    orange = 0xff7309,
    white = 0xe1e1dc;
  panel(40, 114, 0, 180, 69, 55, 9, blue, undefined, 3);
  panel(-123, 122, 0, 212, 41, 40, 9, blue, undefined, 2);
  cyl(-126, 119, 0, 17, 210, orange, 'x');
  cyl(-231, 120, 0, 19, 20, orange, 'x');
  torus(-241, 120, 0, 15, 3, orange, 'x');
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8;
    box(-233, 120 + 19 * Math.cos(a), 19 * Math.sin(a), 12, 2, 4, orange).rotation.x = a;
  }
  cyl(-242, 120, 0, 12, 3, royal, 'x');
  if (cad) {
    const rear = part('arriere', 120, 121, 0, steel);
    rear.rotation.y = Math.PI;
    rear.scale.setScalar(0.85);
    cyl(153, 121, 0, 9, 59, steel, 'x');
  } else cyl(154, 121, 0, 13, 56, steel, 'x');
  cyl(136, 121, 0, 21, 24, white, 'x', undefined, 8);
  for (const x of [133, 146, 176]) cyl(x, 121, 0, 14, 4, steel, 'x');
  box(-44, 147, 0, 380, 6, 26, royal);
  for (let i = 0; i < 19; i++) box(-226 + 20 * i, 152, 0, 12, 4, 21, blue);
  box(-125, 94, 0, 224, 6, 42, blue);
  for (const s of sides) {
    panel(-160, 130, s * 21, 106, 9, 3, 3, white);
    if (!compact) marking('RAIDER  CS-35', 90, 8, -160, 130, s * 22.6).rotation.y = s < 0 ? Math.PI : 0;
    panel(-110, 108, s * 21, 168, 7, 4, 3, orange);
    panel(42, 120, s * 29, 141, 25, 4, 6, royal);
    panel(11, 120, s * 32, 58, 18, 4, 5, orange);
    for (const x of [-210, -88, 57, 106]) bolt(x, 108, s * (x < 0 ? 22 : 30), 3, s);
    if (!compact)
      for (let i = 0; i < 7; i++)
        for (let j = 0; j < 2; j++) cyl(-12 + i * 7, 117 + 6 * j, s * 34, 1.8, 1, royal, 'z', undefined, 8);
  }
  for (const [index, x] of [-144, 107].entries()) {
    const profile = profils[index].map(([u, v]) => [u * 0.85, v * 0.85]);
    add(extrude(profile, 23, 1.8), white, x, 45, 0);
    panel(x, 84, 0, 89, 12, 39, 3, steel);
    for (const s of sides) {
      bolt(x + 6, 30, s * 14, 3, s);
      bolt(x - 4, 56, s * 14, 3, s);
      if (index === 0) {
        const insert = [
          [-21, 44],
          [-18, 38],
          [-19, 31],
          [-13, 26],
          [-11, 22],
          [-11, 15],
          [-7, 10],
          [-5, 4],
          [-1, 7],
          [-7, 37],
          [-2, 47],
          [-3, 51],
        ];
        add(extrude(insert, 1), orange, x, 0, s * 13.4);
      }
    }
  }
  rod([52, 85, 0], [61, 54, 0], 3, steel);
  rod([61, 54, 0], [110, 54, 0], 3, steel);
  cyl(55, 71, 0, 8, 10, orange, 'z');
  panel(-133, 88, 0, 85, 12, 43, 5, orange);
  box(60, 162, 0, 92, 16, 27, brass);
  cyl(48, 180, 0, 15, 114, brass, 'x');
  cyl(109, 180, 0, 21, 35, orange, 'x');
  cyl(128, 180, 0, 16, 3, dark, 'x');
  cyl(-17, 180, 0, 20, 31, brass, 'x', undefined, undefined, 15);
  cyl(-36, 180, 0, 21, 10, orange, 'x');
  cyl(-42, 180, 0, 16, 2, royal, 'x');
  for (const x of [-26, 17, 45, 91]) cyl(x, 180, 0, 17, 4, 0xcb8412, 'x');
  cyl(51, 180, 0, 9, 43, steel, 'z');
  box(20, 197, 0, 92, 6, 18, white);
  // Comme sur la vue d’assemblage CATIA, le chargeur entre par le côté.
  // L’axe du tambour est parallèle au corps, couvercle vers la poignée arrière (+X).
  box(-27, 121, 71, 52, 25, 106, orange);
  panel(-27, 121, 42, 60, 32, 31, 5, blue);
  box(-27, 135, 101, 51, 26, 56, orange);
  const drum = group(-27, 182, 125);
  drum.rotation.y = Math.PI / 2;
  const radius = 62;
  // Face avant grise avec relief central et bord vissé. À l'arrière, la couronne reste visible.
  cyl(0, 0, -34, radius, 6, white, 'z', drum);
  torus(0, 0, -37, 60, 2, white, 'z', drum);
  cyl(0, 0, -38, 37, 2, steel, 'z', drum);
  cyl(0, 0, -39.5, 26, 2, dark, 'z', drum);
  torus(0, 0, -40.5, 20, 1.3, orange, 'z', drum);
  if (!compact) {
    const label = marking('F R O N T', 52, 8, 47, 0, -37.4, drum);
    label.rotation.set(0, Math.PI, Math.PI / 2);
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12;
      bolt(56 * Math.cos(a), 56 * Math.sin(a), -38, 3, -1, drum);
    }
    for (let i = -2; i <= 2; i++)
      box(0, i * 5, -40.7, 30 - Math.abs(i) * 3, 2, 1, orange, drum).rotation.z = 0.22;
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8;
    box(radius * Math.cos(a), radius * Math.sin(a), -4, 4, 6, 62, orange, drum).rotation.z = a;
  }
  if (cad) {
    const ring = part('couronne', 0, 0, 9, white, drum);
    ring.rotation.x = Math.PI / 2;
    ring.scale.setScalar(0.86);
    const shell = new T.CylinderGeometry(radius, radius, 60, 64, 1, true);
    shell.rotateX(Math.PI / 2);
    add(shell, new T.MeshStandardMaterial({ color: orange, side: T.DoubleSide }), 0, 0, -2, drum);
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8;
      box(32 * Math.cos(a), 32 * Math.sin(a), 15, 42, 3, 7, white, drum).rotation.z = a;
    }
    torus(0, 0, 15, 51, 2, white, 'z', drum);
    cyl(0, 0, -13, 54, 1.5, dark, 'z', drum);
  } else {
    cyl(0, 0, -4, radius, 58, orange, 'z', drum);
    cyl(0, 0, 26, 59, 4, steel, 'z', drum);
    cyl(0, 0, 29, 35, 3, white, 'z', drum);
    for (let i = 0; i < 32; i++) {
      const a = (i * tau) / 32;
      box(45 * Math.cos(a), 45 * Math.sin(a), 29, 17, 5, 9, white, drum).rotation.z = a;
    }
  }
  torus(0, 0, 28, 62, 2, chrome, 'z', drum);
  cyl(0, 0, 23, 17, 26, dark, 'z', drum);
  bolt(0, 0, 37, 9, 1, drum);
}
