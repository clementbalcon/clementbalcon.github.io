import * as T from 'three';

// Origine au centre, façade vers +Z. Les cotes d'atelier sont en millimètres.
export function boite() {
  const groupe = new T.Group();
  groupe.name = 'Boîte aux lettres';
  const vert = 0x284e40,
    joint = 0x10201e,
    ivoire = 0xfff5dd,
    inox = 0xb9bfba;
  const laque = [],
    metal = [];

  function panneau(l, h, p, r, x, y, z, couleur, lot = laque, pente = 0) {
    const a = l / 2,
      b = h / 2;
    const s = new T.Shape();
    s.moveTo(-a + r, -b);
    s.lineTo(a - r, -b);
    s.quadraticCurveTo(a, -b, a, -b + r);
    s.lineTo(a, b - r);
    s.quadraticCurveTo(a, b, a - r, b);
    s.lineTo(-a + r, b);
    s.quadraticCurveTo(-a, b, -a, b - r);
    s.lineTo(-a, -b + r);
    s.quadraticCurveTo(-a, -b, -a + r, -b);
    const chanfrein = Math.min(1.5, p / 4);
    const geo = new T.ExtrudeGeometry(s, {
      curveSegments: 3,
      depth: p - 2 * chanfrein,
      bevelSize: chanfrein,
      bevelThickness: chanfrein,
      bevelSegments: 1,
    });
    geo
      .translate(0, 0, chanfrein - p / 2)
      .rotateX(pente)
      .translate(x, y, z);
    lot.push([geo, couleur]);
  }

  // Corps, joint de porte et casquette inclinée.
  panneau(392, 355, 227, 12, 0, -11, -9, vert);
  panneau(363, 316, 4, 9, 0, -11, 106, joint);
  panneau(354, 307, 6, 8, 0, -11, 110, vert);
  panneau(417, 18, 257, 4, 0, 173, 0, vert, laque, 0.05);

  // Fente abritée par un volet inox et barillet à droite.
  panneau(297, 37, 3, 5, 0, 84, 114, joint);
  panneau(303, 28, 4, 3, 0, 91, 120, inox, metal, -0.39);
  metal.push([
    new T.CylinderGeometry(13, 14, 8, 20)
      .rotateX(Math.PI / 2)
      .translate(137, -46, 117)
      .toNonIndexed(),
    inox,
  ]);
  panneau(3, 13, 2, 1, 137, -46, 121, joint);

  // Plaque émaillée et pictogramme en relief, sans texture externe.
  panneau(147, 101, 4, 7, 0, -46, 115, inox, metal);
  panneau(140, 94, 3, 5, 0, -46, 118, ivoire);
  panneau(99, 62, 3, 5, 0, -46, 121, 0xef333b);
  const rabat = new T.Shape();
  rabat.moveTo(-50, 25);
  rabat.lineTo(0, -8);
  rabat.lineTo(50, 25);
  rabat.lineTo(50, 16);
  rabat.lineTo(0, -17);
  rabat.lineTo(-50, 16);
  rabat.closePath();
  laque.push([new T.ShapeGeometry(rabat).toNonIndexed().translate(0, -46, 124), ivoire]);

  // Deux dessins par image, un par finition.
  function assembler(lot, metalness, roughness) {
    const positions = [],
      normales = [],
      couleurs = [];
    for (const [piece, teinte] of lot) {
      const { position, normal } = piece.attributes;
      positions.push(...position.array);
      normales.push(...normal.array);
      const c = new T.Color(teinte);
      for (let i = 0; i < position.count; i++) couleurs.push(c.r, c.g, c.b);
      piece.dispose();
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new T.Float32BufferAttribute(normales, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(couleurs, 3));
    geo.scale(0.001, 0.001, 0.001);
    const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, metalness, roughness }));
    mesh.castShadow = mesh.receiveShadow = true;
    groupe.add(mesh);
  }
  assembler(laque, 0.13, 0.42);
  assembler(metal, 0.57, 0.32);
  return groupe;
}
