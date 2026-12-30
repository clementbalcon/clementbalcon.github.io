// Les chemins des médias et documents sont relatifs à la racine du site.
import { enCours } from './en-cours.mjs';

export const projects = [
  ...enCours,
  {
    id: 'taipei',
    name: 'Taipei 101',
    kind: 'Dynamique des structures',
    date: '2025',
    ctx: 'UTC · AM25 · Automne 2025',
    team: 'Avec Adama Thiam et Mounia Bellahcen',
    objectif:
      'Nous voulions mesurer l’effet du pendule de 660 tonnes sur les oscillations de la tour de 509 mètres lors des typhons et des séismes.',
    realisation:
      'Nous avons modélisé la tour dans MATLAB puis dans Abaqus pour comparer ses mouvements avec et sans pendule.',
    resultat:
      'Pendant le séisme simulé, le déplacement maximal reste proche de 65 cm dans les deux cas. Avec le pendule, les oscillations diminuent plus vite.',
    sections: [
      {
        title: 'Deux modèles de la tour',
        text: 'Dans MATLAB, nous avons représenté la tour par une poutre en répartissant sa masse et sa rigidité sur les 101 étages. Le calcul par la méthode de Rayleigh-Ritz et le modèle à cinq zones en éléments finis sous Abaqus donnent la même fréquence fondamentale, environ 0,15 Hz.',
      },
      {
        title: 'L’effet du vent',
        text: 'Le pendule est suspendu entre les étages 87 et 92. Lorsque le vent sollicite la tour à un rythme proche de sa fréquence de résonance, le pendule réduit aussi l’amplitude maximale des oscillations.',
      },
    ],
    mediaLabel: 'Graphique',
    media: [
      {
        src: 'assets/portfolio/images/masse.png',
        alt: 'Histogramme de la masse des étages de la tour, avec un motif répétitif entre les étages 26 et 90.',
        caption: 'Masse par étage de Taipei 101 dans le modèle simplifié, rapport AM25.',
        label: 'Masses',
      },
    ],
    links: [
      ['Modèle simplifié · PDF', 'am25_partie1.pdf'],
      ['Simulations · PDF', 'am25_partie2.pdf'],
    ],
  },
  {
    id: 'dashboard',
    name: 'CarDashboard',
    kind: 'Application iOS',
    date: '2026',
    ctx: 'Projet personnel · 2026',
    team: 'Conception, développement et intégration',
    objectif:
      'Ma Citroën C4 n’avait pas CarPlay. Je voulais réunir Waze, la musique et mes contacts sur un iPad fixé au tableau de bord.',
    realisation:
      'J’ai créé une interface en SwiftUI et relié l’iPad à mon iPhone pour y afficher la carte de Waze en direct, sans serveur intermédiaire.',
    resultat:
      'J’ai testé le système dans ma C4. La carte et les commandes restent visibles quand je passe la tablette du mode portrait au mode paysage.',
    sections: [
      {
        title: 'L’écran du tableau de bord',
        text: 'La carte garde les proportions de l’écran du téléphone. Autour, je peux piloter Apple Music, consulter les prévisions d’Open-Meteo sur six heures, appeler un contact et surveiller la batterie de l’iPhone.',
      },
      {
        title: 'La transmission vidéo',
        text: 'Sur l’iPhone, une extension ReplayKit capture l’écran et encode la vidéo en H.264. La liaison locale Multipeer Connectivity transmet la vidéo, le niveau de batterie et la position GPS. À chaque image clé, l’iPhone renvoie les paramètres de décodage pour que l’iPad puisse reprendre la lecture après une coupure.',
      },
      {
        title: 'Développement',
        text: 'J’ai développé l’application avec l’aide de Claude Code. Le code source est disponible sur GitHub.',
      },
    ],
    mediaLabel: 'Interfaces',
    media: [
      {
        src: 'cardashboard_ipad.png',
        alt: 'Écran de l’iPad en attente de connexion, avec la zone de navigation à gauche et les widgets à droite.',
        caption: 'Le tableau de bord sur iPad, avant la connexion du téléphone.',
        label: 'iPad',
      },
      {
        src: 'cardashboard_iphone.png',
        alt: 'Écran de recherche de l’iPad avec les boutons de diffusion et d’ouverture de Waze.',
        caption: 'Sur l’iPhone, je lance le partage de l’écran puis j’ouvre Waze.',
        label: 'iPhone',
      },
    ],
    links: [['Voir le code sur GitHub', 'https://github.com/clementbalcon/CarDashboard']],
  },
  {
    id: 'robafis',
    name: 'RobAFIS',
    kind: 'Robotique',
    date: '2025–26',
    ctx: 'UTC · Équipe BACAR',
    team: 'Coordination de l’intégration et des essais',
    objectif:
      'Sur un terrain de 130 × 110 cm, notre robot devait récupérer un ballon ovale, éviter les défenseurs et marquer un essai en autonomie.',
    realisation:
      'J’ai coordonné l’intégration du robot et les essais, de la prise du ballon avec la pince à l’enchaînement des actions sur le terrain.',
    resultat:
      'Notre équipe BACAR a reçu le prix de l’innovation de l’AFIS au concours national RobAFIS, qui réunissait treize écoles.',
    sections: [
      {
        title: 'L’équipe',
        text: 'Rayan Talaoubrid pilotait le projet, Adama Thiam et Apeesh Sivanantham travaillaient sur la modélisation dynamique et Bryan Coulibaly développait le logiciel.',
      },
      {
        title: 'Les cinq capteurs',
        text: 'Les capteurs à ultrasons, les capteurs de couleur et le gyroscope renseignaient le robot sur son environnement et son orientation. Pour préparer les essais, nous avons décrit le comportement attendu et étudié les défaillances possibles, notamment lors de la détection d’obstacles et des changements de direction.',
      },
    ],
    mediaLabel: 'Photos',
    media: [
      {
        src: 'robafis_img2.png',
        alt: 'Robot mobile sur roues, avec un bras bleu entraîné par un engrenage et une carte électronique à l’arrière.',
        caption: 'Le robot de l’équipe BACAR, une fois assemblé.',
        label: 'Robot',
      },
      {
        src: 'robafis_img1.png',
        alt: 'Vue latérale du bras articulé du robot et de sa roue dentée.',
        caption: 'Le bras et son mécanisme d’entraînement.',
        label: 'Bras',
      },
      {
        src: 'robafis_img3.png',
        alt: 'Gros plan sur les deux extrémités bleues de la pince ouverte.',
        caption: 'La pince ouverte, prête à saisir le ballon.',
        label: 'Pince',
      },
    ],
    links: [['Dossier de développement · PDF', 'robafis.pdf']],
  },
  {
    id: 'solder',
    name: 'Solder Pen',
    kind: 'Conception de produit',
    date: '2025–26',
    ctx: 'Matra Électronique · UTeam / JE UTC · Déc. 2025 – Mai 2026',
    team: 'Avec Tristan Marquet',
    objectif:
      'Pour limiter la fatigue lors du brasage de cartes électroniques, nous voulions pouvoir guider le fil d’une main sans changer de prise.',
    realisation:
      'Avec Tristan, nous avons conçu un outil en forme de stylo, modélisé ses pièces sous CATIA V5 puis imprimé et assemblé un prototype.',
    resultat:
      'Sur le prototype, une molette permet de faire avancer le fil avec le pouce pendant que l’autre main tient le fer à souder.',
    sections: [
      {
        title: 'Le choix du mécanisme',
        text: 'Avec Matra Électronique, nous avons étudié les gestes répétés tout au long de la journée et les solutions existantes. Nous avons associé chaque geste à une fonction de l’outil, puis comparé plusieurs mécanismes selon les contraintes de l’atelier.',
      },
      {
        title: 'Les éléments remis à Matra',
        text: 'Au terme des trois étapes du projet, nous avons livré le cahier des charges, les modèles numériques, les fichiers d’impression, le prototype et la gamme de montage. Des essais avec les opérateurs étaient prévus pour évaluer la prise en main.',
      },
    ],
    mediaLabel: 'Modélisation',
    media: [
      {
        src: 'solder_pen.png',
        alt: 'Vue latérale du stylo de brasage, avec une molette bleue au-dessus de la poignée.',
        caption: 'Vue du modèle numérique réalisé pour le projet.',
        label: 'Solder Pen',
      },
    ],
    links: [],
  },
  {
    id: 'cric',
    name: 'Cric hydraulique',
    kind: 'Étude expérimentale',
    date: '2023',
    ctx: 'UTC · TN06 · Automne 2023',
    team: 'Avec Lucas Arulnadin et Damien Guichon',
    objectif:
      'Nous cherchions à déterminer la force à exercer sur la poignée d’un cric hydraulique pour soulever une charge de deux tonnes.',
    realisation:
      'Nous avons représenté les liaisons et les forces entre les sept pièces du cric, puis comparé nos calculs aux mesures sur le banc d’essai.',
    resultat:
      'Nous avons relevé un écart de 32 % entre le calcul et la mesure. Nous avons donc examiné les incertitudes sur les longueurs et les angles.',
    sections: [
      {
        title: 'Du vérin à la poignée',
        text: 'Nous avons calculé la force que le vérin devait exercer sur le bras de levage. En tenant compte de la démultiplication hydraulique, nous sommes remontés jusqu’à la poignée par deux méthodes, une construction graphique puis un calcul en trois dimensions.',
      },
    ],
    mediaLabel: 'Photos',
    media: [
      {
        src: 'tn06_img1.png',
        alt: 'Cric hydraulique rouge soulevant une pile de masses sur le banc d’essai.',
        caption: 'Le cric sous charge, sur le banc d’essai.',
        label: 'Banc d’essai',
      },
      {
        src: 'tn06_img2.png',
        alt: 'Pied à coulisse positionné sur un ressort posé à plat.',
        caption: 'Mesure de la longueur du ressort au repos.',
        label: 'Au repos',
      },
      {
        src: 'tn06_img3.png',
        alt: 'Mesure au pied à coulisse du ressort suspendu à la verticale avec des masses.',
        caption: 'Mesure de l’allongement du ressort sous charge.',
        label: 'En charge',
      },
    ],
    links: [['Lire le rapport · PDF', 'tn06.pdf']],
  },
  {
    id: 'nerf',
    name: 'Nerf Raider CS-35',
    kind: 'Rétroconception',
    date: '2024',
    ctx: 'UTC · TN20 · Printemps 2024',
    team: 'Avec Damien Guichon',
    objectif:
      'Nous devions reproduire dans CATIA V5 un Raider CS-35 modifié. Notre exemplaire avait perdu sa crosse et portait une lunette de visée.',
    realisation:
      'Avec Damien, nous avons mesuré les pièces au pied à coulisse et créé un fichier de repères communs, le « squelette », pour travailler en parallèle.',
    resultat:
      'L’assemblage a révélé des contacts imprévus entre les pièces. Nous avons ajusté le squelette et vérifié le modèle avec et sans le chargeur.',
    sections: [
      {
        title: 'Les courbes des poignées',
        text: 'Pour reproduire les creux des doigts, nous avons tracé un croquis intermédiaire qui guidait le placement des points de contrôle. Un décalage sur une seule courbe pouvait perturber le raccord entre les surfaces.',
      },
      {
        title: 'La lunette et la coque',
        text: 'Pour dessiner les rainures de la lunette, nous avons construit des surfaces auxiliaires, puis soustrait les volumes correspondants. Nous avons adapté cette méthode à la coque bleue pour y loger la pièce orange.',
      },
      {
        title: 'Un squelette pour le chargeur',
        text: 'Le chargeur circulaire comporte quatre pièces, dont un tambour rotatif. Un second squelette nous a permis de vérifier leurs positions respectives avant de rattacher le chargeur au reste du modèle.',
      },
    ],
    mediaLabel: 'Modélisation',
    media: [
      {
        src: 'nerf/hero.png',
        alt: 'Modèle numérique du jouet bleu et orange avec ses deux poignées, sa lunette et son chargeur circulaire.',
        caption: 'Assemblage numérique du Raider CS-35 sous CATIA V5.',
        label: 'Ensemble',
      },
      {
        src: 'nerf_reel.jpeg',
        alt: 'Photographie de la poignée grise et de la détente orange du jouet.',
        caption: 'La poignée de l’exemplaire que nous avons mesuré.',
        label: 'Original',
      },
      {
        src: 'nerf_squelette1.png',
        alt: 'Premiers axes de référence et repères du squelette dans CATIA.',
        caption: 'Nous avons commencé par définir les axes communs.',
        label: 'Axes',
      },
      {
        src: 'nerf_squelette2.png',
        alt: 'Ajout de repères et d’un rectangle au-dessus de l’axe principal.',
        caption: 'Le repère du chargeur vient compléter le squelette.',
        label: 'Repères',
      },
      {
        src: 'nerf_squelette3.png',
        alt: 'Vue de profil des axes et contours de référence du jouet.',
        caption: 'Le squelette commun aux différents sous-ensembles.',
        label: 'Squelette',
      },
      {
        src: 'nerf_poignee1.png',
        alt: 'Surface courbe orange de la poignée, divisée en plusieurs sections.',
        caption: 'Construction de la première surface de poignée.',
        label: 'Courbure',
      },
      {
        src: 'nerf_poignee2.png',
        alt: 'Deux séries de surfaces qui dessinent les contours de la poignée.',
        caption: 'Les surfaces suivent le contour des doigts.',
        label: 'Surfaces',
      },
      {
        src: 'nerf_poigneeav.png',
        alt: 'Vue numérique de la poignée grise assemblée avec la détente orange.',
        caption: 'La poignée assemblée, à comparer avec la photo du jouet.',
        label: 'Poignée',
      },
      {
        src: 'nerf_lunette1.png',
        alt: 'Vue latérale de la lunette jaune et orange montée sur son support.',
        caption: 'La lunette de visée ajoutée à cet exemplaire.',
        label: 'Lunette',
      },
      {
        src: 'nerf_lunette2.png',
        alt: 'Vue de dessus de la lunette et de sa partie centrale grise.',
        caption: 'Détail des raccordements entre les pièces de la lunette.',
        label: 'Détail',
      },
      {
        src: 'nerf_lunette3.png',
        alt: 'Surfaces de construction translucides autour de la lunette.',
        caption: 'Les surfaces utilisées pour délimiter les rainures.',
        label: 'Rainures',
      },
      {
        src: 'nerf_tambour.png',
        alt: 'Couronne à alvéoles et nervures du tambour rotatif.',
        caption: 'La géométrie interne du tambour.',
        label: 'Tambour',
      },
      {
        src: 'nerf_surfchargeur.png',
        alt: 'Vue en perspective du couvercle circulaire du chargeur.',
        caption: 'Le couvercle du chargeur, construit à partir de surfaces.',
        label: 'Couvercle',
      },
      {
        src: 'nerf_chargeur.png',
        alt: 'Tambour gris visible dans le boîtier orange du chargeur.',
        caption: 'Le chargeur assemblé à partir de quatre pièces.',
        label: 'Chargeur',
      },
      {
        src: 'nerf_corps.png',
        alt: 'Détail de l’encastrement de la pièce orange dans la coque bleue.',
        caption: 'L’insert orange suit la forme de la coque.',
        label: 'Corps',
      },
      {
        src: 'nerf_hero.png',
        alt: 'Vue de trois quarts montrant la lunette et le tambour sur le côté du jouet.',
        caption: 'Le modèle assemblé, vu du côté du chargeur.',
        label: 'Avec chargeur',
      },
      {
        src: 'nerf_final2.png',
        alt: 'Vue de profil du jouet avec les deux poignées et la lunette, sans le tambour.',
        caption: 'Le même assemblage sans le chargeur.',
        label: 'Sans chargeur',
      },
    ],
    links: [],
  },
  {
    id: 'training',
    name: 'Training Tracker',
    kind: 'Application web',
    date: 'En cours',
    ctx: 'Projet personnel',
    team: 'Conception et développement',
    objectif:
      'Je voulais retrouver mes séances de course à pied, de musculation et de street workout au même endroit pour savoir où reprendre.',
    realisation:
      'J’ai développé une application web installable sur mon téléphone. J’y saisis le sport, la date, la durée et les exercices de chaque séance.',
    resultat:
      'Je peux désormais consulter mon historique sur téléphone et comparer mes performances à mes records personnels.',
    sections: [
      {
        title: 'Un journal privé',
        text: 'J’utilise JavaScript et Supabase pour enregistrer mes données. L’accès au journal nécessite une connexion et je continue de faire évoluer l’application au fil de mes entraînements.',
      },
    ],
    mediaLabel: 'Interface',
    media: [
      {
        src: 'assets/portfolio/images/training.webp',
        alt: 'Formulaire mobile de sélection du sport, de la date, de la durée et des exercices.',
        caption: 'Formulaire de saisie d’une séance dans Training Tracker.',
        label: 'Séance',
      },
    ],
    links: [['Accéder à l’application · Connexion requise', 'training.html']],
  },
  {
    id: 'escalier',
    name: 'Escalier inox',
    kind: 'Fabrication',
    date: '2026',
    ctx: 'Réalisation collective · 2026',
    team: 'Deux marches en tôle larmée',
    objectif:
      'Nous voulions relier la terrasse au seuil de la porte avec un petit escalier en inox dont les pieds s’adaptent aux dalles.',
    realisation:
      'Nous avons fabriqué deux marches en tôle larmée de 820 × 310 mm et monté chaque pied sur une tige filetée M8.',
    resultat:
      'Une fois l’escalier posé, les marches sont espacées de 140 mm en hauteur. Les quatre pieds se règlent indépendamment.',
    sections: [
      {
        title: 'Les montants',
        text: 'Les montants avant mesurent 143 mm et ceux de l’arrière 283 mm. L’espace sous les marches laisse passer la lumière jusqu’aux dalles de la terrasse.',
      },
      {
        title: 'Du plan à la pose',
        text: 'Le dossier de plans prévoit des patins carrés. Sur l’escalier installé, les quatre patins sont ronds.',
      },
    ],
    mediaLabel: 'Photo',
    media: [
      {
        src: 'assets/portfolio/escalier/photo.webp',
        alt: 'Deux marches en inox posées devant la porte sur quatre pieds réglables.',
        caption: 'L’escalier installé devant la porte.',
        label: 'Escalier',
      },
    ],
    links: [],
  },
];
