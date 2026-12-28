// Ces clés correspondent aux noms « obj_… » dans l’atelier.
// La maison aura son propre fichier de correspondance. Les fiches ne dépendent pas du décor.
// Les rectangles (x, y, largeur, hauteur en %) ne servent qu'aux deux images sans WebGL.
export const objets = [
  { objet: 'nerf', projet: 'nerf', bureau: [43.75, 2.78, 26.56, 38], mobile: [28.89, 5.94, 44.44, 15.01] },
  {
    objet: 'am25',
    projet: 'taipei',
    bureau: [71.25, 6.11, 9.69, 41.67],
    mobile: [76.67, 6.57, 16.11, 21.89],
  },
  { objet: 'tn06', projet: 'cric', bureau: [0, 33.33, 28.75, 31.67], mobile: [0, 78.49, 39.44, 21.51] },
  { objet: 'robafis', projet: 'robafis', bureau: [28, 29, 30, 45], mobile: [13.89, 21.89, 63, 30.02] },
  {
    objet: 'cardashboard',
    projet: 'dashboard',
    bureau: [80.94, 35.56, 15.94, 25],
    mobile: [78.89, 36.59, 21.11, 11.88],
  },
  {
    objet: 'matra',
    projet: 'solder',
    bureau: [6.25, 76.67, 31.56, 10.56],
    mobile: [2.78, 55.66, 52.22, 7.19],
  },
  {
    objet: 'training',
    projet: 'training',
    bureau: [64.38, 68.33, 35.62, 21.11],
    mobile: [52.78, 62.23, 47.22, 15.01],
  },
  // L’escalier est devant l’établi en 3D. Sur les anciennes photos il a son propre lien.
  { objet: 'escalier', projet: 'escalier' },
];

export const contact = {
  email: 'clement.balcon29@gmail.com',
  linkedin: 'https://www.linkedin.com/in/cl%C3%A9ment-balcon',
};
