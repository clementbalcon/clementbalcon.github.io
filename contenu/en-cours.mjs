function image(fichier, alt, caption) {
  return { src: 'assets/portfolio/images/' + fichier, alt, caption };
}
const commun = { date: 'En cours', ctx: 'Projet personnel', links: [] };

export const enCours = [
  {
    ...commun,
    id: 'maison',
    name: 'Maison sur Archicad',
    kind: 'Architecture',
    team: 'Modélisation avec Archicad et Codex',
    objectif: 'Je veux qu’on puisse visiter ma maison sur ce site et découvrir mes projets en cliquant sur les objets de chaque étage.',
    realisation: 'Je suis parti des plans de la maison pour reconstruire le sous-sol, le rez-de-chaussée et la toiture dans Archicad.',
    resultat: 'On peut faire tourner la maison, retirer le toit et descendre jusqu’à l’atelier du sous-sol.',
    sections: [
      { title: 'Reconstituer la toiture', text: 'J’ai utilisé les contours et les coupes du permis pour recaler les trois volumes du toit sur les murs du rez-de-chaussée. La couverture se compose de onze pans inclinés.' },
      { title: 'Passer de la maquette à la visite', text: 'J’ai relié les objets de la maison à mes projets. Sur l’établi en chêne, par exemple, un clic sur le stylo ouvre la fiche du Solder Pen. Au retour, je retrouve l’atelier sous le même angle.' },
    ],
    mediaLabel: 'Maquette',
    media: [
      image('maison-exterieur.webp', 'Vue en perspective de la maison avec sa toiture en ardoise et ses trois fenêtres de toit.', 'Vue extérieure de la maquette avec sa toiture.'),
      image('maison-toiture.webp', 'Les trois volumes du toit vus en plongée, sans les murs.', 'Les onze pans de la toiture, isolés du reste de la maquette.'),
      image('maison-decouverte.webp', 'La maison en perspective une fois la couverture masquée.', 'La même maison sans son toit, pour lire le volume des murs.'),
    ],
  },
  {
    ...commun,
    id: 'servante',
    name: 'Servante FACOM',
    kind: 'Aménagement d’atelier',
    team: 'Autodesk Fusion · Gridfinity',
    objectif: 'Je voulais savoir combien de bacs de visserie je pouvais loger dans un tiroir de ma servante, jusque dans les espaces laissés sur les côtés.',
    realisation: 'J’ai reproduit la servante dans Fusion, avec cinq tiroirs coulissants. Dans les deux premiers, j’ai installé une grille de 13 cases sur 9.',
    resultat: 'Le deuxième tiroir accueille 65 bacs dans la maquette, dont 16 dessinés sur mesure. Le premier reste disponible pour les porte-forets.',
    sections: [
      { title: 'Utiliser les bords du tiroir', text: 'Les cases de la grille sont espacées de 42 mm. Après avoir disposé 35 bacs simples et 14 doubles, j’ai adapté les bacs périphériques aux marges qui restaient.' },
      { title: 'Vérifier le mouvement', text: 'Dans Fusion, les inserts suivent leur tiroir à l’ouverture. La course simulée de 460 mm permet de voir le fond en entier. Il me reste à la comparer à celle de la servante réelle.' },
    ],
    mediaLabel: 'Vues du modèle',
    media: [
      image('servante.webp', 'Maquette de la servante rouge, deuxième tiroir ouvert avec ses bacs de visserie.', 'La servante et son deuxième tiroir aménagé dans Fusion.'),
      image('servante-bacs.webp', 'Disposition des bacs de différentes tailles dans le deuxième tiroir.', 'Les 65 bacs de visserie vus du dessus.'),
      image('servante-grille.webp', 'Grille blanche de treize colonnes et neuf rangées sur le fond du premier tiroir.', 'Les 117 cases du premier tiroir avant la pose des porte-forets.'),
    ],
  },
  {
    ...commun,
    id: 'skadis',
    name: 'SKÅDIS Designer',
    kind: 'Conception pour l’impression 3D',
    team: 'Prototype d’application · Version 0.1',
    objectif: 'Pour accrocher mes réglets au panneau de l’atelier, je voulais dessiner un support à partir d’une photo, sans reprendre les cotes une à une.',
    realisation: 'Le prototype utilise un repère de taille connue pour mesurer le réglet sur la photo. Je renseigne son épaisseur et je vérifie le contour détecté.',
    resultat: 'Je peux prévisualiser une patère ou deux berceaux en 3D et exporter les pièces. Il me reste à tester leur tenue sur le panneau.',
    sections: [
      { title: 'Choisir comment suspendre le réglet', text: 'Pour un réglet percé, je peux utiliser le trou rond pour le suspendre. Avec deux berceaux, il repose sur deux points d’appui.' },
      { title: 'Préparer un essai', text: 'Je peux contrôler le modèle dans le navigateur, puis exporter la géométrie en STEP pour la reprendre en conception ou en STL et 3MF pour préparer une impression.' },
    ],
    mediaLabel: 'Prototype',
    media: [
      image('skadis.png', 'Modèle orange de la patère, avec ses deux crochets de fixation au dos.', 'Patère générée pour le réglet de démonstration de 150 mm.'),
      image('skadis-interface.png', 'Écran de SKÅDIS Designer avec le réglet, ses mesures et la patère en trois dimensions.', 'De la photo au support, avec le réglage des dimensions au centre.'),
    ],
  },
  {
    ...commun,
    id: 'visserie',
    name: 'Visserie Studio',
    kind: 'Application web',
    team: 'Conception d’étiquettes · Impression 3D',
    objectif: 'Entre deux vis de même longueur, la tête et l’empreinte font la différence. Je voulais les reconnaître sans ouvrir chaque bac.',
    realisation: 'J’ai créé un outil qui dessine une étiquette à partir des dimensions de la pièce, de son profil et de la forme de son empreinte.',
    resultat: 'Pour le format 36 × 11 mm, je peux exporter la plaque et le motif en relief dans un même fichier 3MF, prêts à ouvrir dans le logiciel d’impression.',
    sections: [
      { title: 'Lire la vis de deux façons', text: 'La vue de profil montre la tête et le filetage. À côté, un second dessin indique quel embout utiliser. Le diamètre et la longueur restent lisibles en chiffres.' },
      { title: 'Réutiliser les motifs', text: 'L’application fonctionne hors ligne. Je peux garder une collection d’étiquettes, exporter plusieurs références ensemble ou récupérer le dessin au format SVG pour une autre largeur de bac.' },
    ],
    mediaLabel: 'Interface',
    media: [
      image('visserie.png', 'Étiquette de vis fraisée avec empreinte cruciforme et dimensions de trois par trente millimètres.', 'Exemple de plaque de 36 mm pour une vis de 3 × 30 mm.'),
      image('visserie-interface.png', 'Écran de sélection des pièces, des dimensions, des têtes et des empreintes dans Visserie Studio.', 'Les réglages et l’aperçu de l’étiquette avant export.'),
    ],
  },
  {
    ...commun,
    id: 'meuble-vin',
    name: 'Meuble à vin',
    kind: 'Mobilier',
    team: 'Autodesk Fusion · Impression 3D',
    objectif: 'Je voulais ranger les bouteilles à l’horizontale dans ma cave et pouvoir en retirer une sans déplacer celles qui l’entourent.',
    realisation: 'Sur une structure en profilés d’aluminium, j’ai prévu deux appuis imprimés par bouteille. L’un reçoit le goulot, l’autre retient le fond.',
    resultat: 'La maquette prévoit 94 places sur huit niveaux. Avant de lancer la série, je veux essayer une paire d’appuis sur une chute de profilé.',
    sections: [
      { title: 'Ajuster la butée', text: 'J’ai comparé deux formes autour du même diamètre de bouteille. Entre les versions 6.1 et 6.3, la butée passe de 54 à 94 mm de large pour mieux envelopper le fond.' },
      { title: 'Organiser les impressions', text: 'Sept niveaux reçoivent douze bouteilles et un niveau en reçoit dix. J’ai préparé les pièces par étage pour pouvoir lancer les impressions au fur et à mesure du montage.' },
    ],
    mediaLabel: 'Vues du modèle',
    media: [
      image('vin.webp', 'Maquette du meuble à huit niveaux, avec les bouteilles couchées sur les profilés.', 'Vue d’ensemble de la version 6 et de ses huit niveaux.'),
      image('vin-montage.png', 'Fonds de trois bouteilles posés dans les butées de la version 6.3.', 'Position des bouteilles sur les butées de la version 6.3.'),
      image('vin-comparaison.png', 'Comparaison de deux sections de butée autour d’une même bouteille.', 'À gauche, la butée de 54 mm. À droite, la version élargie à 94 mm.'),
    ],
  },
  {
    ...commun,
    id: 'vestiaire',
    name: 'Meuble à chaussures',
    kind: 'Mobilier',
    team: 'Autodesk Fusion · Étude des ouvertures',
    objectif: 'Pour le vestiaire familial, je cherchais à ranger 48 paires derrière des façades fermées, tout en gardant un accès direct à chaque rangée.',
    realisation: 'J’ai divisé le meuble en deux colonnes de six rangées. Chaque abattant donne accès à quatre cases et les chaussures restent sur une tablette fixe.',
    resultat: 'Les douze abattants s’ouvrent séparément dans la maquette. Le choix des ferrures et la vérification des fixations restent à faire.',
    sections: [
      { title: 'Garder les chaussures en place', text: 'Chaque tablette est inclinée de 10°. Quand on abaisse la façade, seuls le panneau et sa prise en creux bougent. Les chaussures restent dans leurs cases.' },
      { title: 'Ajouter les façades', text: 'Pour conserver les tablettes et la structure en aluminium, j’ai ajouté les abattants devant les cases existantes. La profondeur totale est passée de 400 à 431 mm.' },
    ],
    mediaLabel: 'Vues du modèle',
    media: [
      image('chaussures.webp', 'Deux colonnes de six abattants en bois clair, dont deux sont ouverts.', 'Deux rangées ouvertes indépendamment sur la maquette du vestiaire.'),
      image('chaussures-detail.webp', 'Vue rapprochée d’une rangée, avec ses séparations et la tablette inclinée.', 'Les quatre cases accessibles derrière un abattant.'),
      image('chaussures-ferme.webp', 'Les douze façades fermées et alignées sur les montants du meuble.', 'Le meuble fermé, avec les poignées en creux.'),
    ],
  },
];
