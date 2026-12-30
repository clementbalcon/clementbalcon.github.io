// Emplacements des liens sur la maquette. Unités en mètres, Y vers le haut.
// Une fiche publique par projet, quel que soit son état d’avancement.
export const projets = [
  {
    id: 'maison',
    titre: 'Maison sur Archicad',
    enCours: true,
    positions: { 0: [-4.8, 5.1, 0.7], 1: [-2.2, 4.14, -1.05] },
  },
  // E05.09 · Centre de la marche haute, devant la porte du cellier.
  { id: 'escalier', titre: 'Escalier inox', positions: { 0: [-2.8104, -0.126, -3.835] } },
  { id: 'contact', titre: 'Me contacter', positions: { 0: [18.33, -1.15, 2.455] } },
  { id: 'taipei', titre: 'Taipei 101', positions: { 2: [-9.42, 1.58, 4.86] } },
  { id: 'nerf', titre: 'Nerf Raider CS-35', positions: { 2: [8.54, 0.81, -3.96] } },
  { id: 'dashboard', titre: 'CarDashboard', positions: { 3: [2.3, -0.74, -2.05] } },
  { id: 'cric', titre: 'Cric hydraulique', positions: { 3: [6.85, -0.85, -2.1] } },
  { id: 'training', titre: 'Training Tracker', positions: { 3: [8, -1.38, 2.11] } },
  // Face avant du meuble Fusion, au-dessus des bouteilles du niveau supérieur.
  { id: 'meuble-vin', titre: 'Meuble à vin', enCours: true, positions: { 3: [2.848, -0.765, 2.42] } },
  { id: 'vestiaire', titre: 'Meuble à chaussures', enCours: true, positions: { 3: [-1.21, -0.51, 0.36] } },
  { id: 'skadis', titre: 'SKÅDIS Designer', enCours: true, positions: { 3: [-8.32, -0.98, 0.12] } },
  { id: 'robafis', titre: 'RobAFIS', positions: { 3: [-9.25, -1, 2.53] } },
  { id: 'solder', titre: 'Solder Pen', positions: { 3: [-11.52, -1.39, 0.55] } },
  { id: 'servante', titre: 'Servante FACOM', enCours: true, orientation: 135, positions: { 3: [-11.94680217, -1.383, 2.53673528] } },
  { id: 'visserie', titre: 'Visserie Studio', enCours: true, positions: { 3: [-12.47, -1.6, 1.5] } },
];
for (const p of projets) {
  if (p.id !== 'contact') p.url = 'projets/' + p.id + '.html';
}
export const parId = Object.fromEntries(projets.map((p) => [p.id, p]));
