import * as T from 'three';
import { sides, steel, chrome, dark, rubber } from './pieces.js';

export function cric({ compact, box, add, extrude, cyl, bolt, rod, torus, panel, cable }) {
  const red = 0xcc301c,
    light = 0xec4824,
    deep = 0x932010,
    yellow = 0xfcc118;
  box(6, 42, 0, 343, 16, 101, deep);
  for (const s of sides) {
    add(
      extrude(
        [
          [-182, 31],
          [-177, 60],
          [-154, 78],
          [-10, 114],
          [39, 110],
          [193, 86],
          [189, 29],
          [176, 22],
          [-135, 22],
        ],
        7,
        3,
      ),
      red,
      0,
      0,
      s * 55,
    );
    panel(-46, 46, s * 60, 205, 8, 2, 4, light);
    panel(109, 79, s * 60, 99, 6, 2, 3, light).rotation.z = -0.16;
    cyl(-166, 31, s * 72, 31, 23, rubber, 'z');
    torus(-166, 31, s * 83, 24, 3, dark);
    bolt(-166, 31, s * 85, 12, s);
    for (const [x, y, r] of [
      [177, 39, 12],
      [18, 82, 9],
      [-3, 104, 11],
      [119, 87, 5],
      [133, 86, 5],
    ])
      bolt(x, y, s * 62, r, s);
    // Roulettes pivotantes à l’arrière
    panel(112, 42, s * 75, 48, 59, 7, 16, light).rotation.x = Math.PI / 2;
    cyl(112, 46, s * 87, 12, 5, steel);
    cyl(112, 49, s * 87, 8, 5, chrome, 'y', undefined, 6);
    cyl(112, 34, s * 87, 14, 9, steel);
    cyl(119, 17, s * 87, 17, 16, rubber, 'z');
    for (const k of sides) box(116, 24, s * 87 + k * 10, 19, 22, 3, steel).rotation.z = 0.34;
    bolt(119, 17, s * 99, 6, s);
    // Bras de levage et axe
    add(
      extrude(
        [
          [-152, 126],
          [-141, 147],
          [-110, 149],
          [65, 99],
          [58, 74],
          [-124, 112],
        ],
        10,
        2,
      ),
      light,
      0,
      0,
      s * 35,
    );
    bolt(-131, 130, s * 42, 8, s);
    rod([-128, 115, s * 24], [9, 70, s * 24], 5, dark);
    rod([0, 105, s * 64], [45, 141, s * 64], 5, yellow);
    cyl(0, 105, s * 65, 11, 8, yellow, 'z');
    bolt(0, 105, s * 71, 7, s);
    if (!compact) {
      const coil = [];
      for (let i = 0; i <= 200; i++)
        coil.push([49 + i * 0.44, 82 + 5 * Math.sin(i * 0.62), s * 32 + 5 * Math.cos(i * 0.62)]);
      add(
        new T.TubeGeometry(new T.CatmullRomCurve3(coil.map((p) => new T.Vector3(...p))), 320, 1.3, 6, false),
        dark,
        0,
        0,
        0,
      );
    }
  }
  rod([45, 141, -64], [45, 141, 64], 6, yellow);
  for (let i = -5; i <= 5; i++) cyl(45, 141, i * 8, 7.2, 5, yellow, 'z');
  box(-62, 119, 0, 145, 10, 77, red).rotation.z = -0.26;
  cyl(-132, 143, 0, 17, 22, dark);
  cyl(-132, 155, 0, 41, 12, rubber);
  torus(-132, 161, 0, 37, 4, dark, 'y');
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    box(-132 + 36 * Math.cos(a), 166, 36 * Math.sin(a), 9, 7, 20, dark).rotation.y = -a;
  }
  rod([135, 63, 0], [25, 88, 0], 17, chrome);
  rod([135, 63, 0], [68, 78, 0], 24, deep);
  rod([137, 68, 0], [202, 121, 0], 18, red);
  rod([188, 110, 0], [381, 267, 0], 10, light);
  rod([308, 207, 0], [386, 271, 0], 13, dark);
  for (let i = 0; i < 5; i++)
    rod([317 + i * 13, 214 + i * 10.55, 0], [320 + i * 13, 216 + i * 10.55, 0], 13.6, rubber);
}
