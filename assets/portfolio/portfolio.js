const photos = {
  graph: 'assets/portfolio/images/masse.png',
  workout: 'assets/portfolio/images/training.webp',
  ipad: 'cardashboard_ipad.png',
  iphone: 'cardashboard_iphone.png',
  robot: 'robafis_img2.png',
  pen: 'solder_pen.png',
  jack: 'tn06_img1.png',
  toy: 'nerf/hero.png',
};
const projects = [
  {
    id: 'taipei',
    media: ['graph'],
    mediaLabel: 'Graphique',
    caption: 'Masse par étage de Taipei 101 dans le modèle simplifié, rapport AM25.',
    name: 'Taipei 101',
    kind: 'Dynamique des structures',
    date: '2025',
    ctx: 'UTC · Automne 2025',
    team: 'Avec Adama Thiam et Mounia Bellahcen',
    title: 'Un pendule de 660 tonnes peut‑il calmer une tour de 509 mètres ?',
    intro:
      'À Taipei, les typhons et les séismes font osciller les gratte-ciel. Près du sommet de Taipei 101, une masse suspendue absorbe une partie de ce mouvement.',
    a: 'La tour et son double',
    b: 'Nous avons commencé par représenter la tour comme une poutre dans MATLAB. Ce modèle nous a permis d’identifier sa première fréquence de vibration, autour de 0,15 Hz. Puis nous avons reproduit sa structure dans Abaqus pour comparer deux versions du bâtiment, avec et sans pendule.',
    quote: 'Après la secousse, la différence devient visible.',
    c: 'Pendant le séisme simulé, le déplacement maximal reste proche de 65 cm dans les deux cas. Mais une fois la secousse passée, la tour équipée du pendule retrouve plus vite son calme. Sous un vent régulier proche de sa fréquence de résonance, le pendule réduit aussi l’amplitude maximale des oscillations.',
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
    title: 'Ma C4 n’avait pas CarPlay. J’avais un iPad.',
    intro:
      'Je voulais garder la carte, la musique et les contacts à portée de regard en voiture. J’ai installé une tablette sur le tableau de bord et développé une application pour la relier à mon iPhone.',
    a: 'Deux écrans, deux rôles',
    b: 'L’iPhone garde Waze ouvert et partage l’image de son écran. Une extension ReplayKit capture la vidéo et l’encode en H.264. L’iPad reçoit ce flux et organise autour de la carte les commandes musicales, la météo et les appels rapides.',
    quote: 'Un trajet direct entre l’iPhone et l’iPad.',
    c: 'Les deux appareils échangent en local, sans serveur intermédiaire. J’ai construit l’interface en SwiftUI et testé la transmission dans ma Citroën C4, avec une mise en page qui s’adapte aux deux orientations de la tablette.',
    mediaLabel: 'Interfaces',
    media: ['ipad', 'iphone'],
    caption: 'Les deux interfaces, sur iPad et sur iPhone.',
    links: [['Voir le code sur GitHub', 'https://github.com/clementbalcon/CarDashboard']],
  },
  {
    id: 'robafis',
    name: 'RobAFIS',
    kind: 'Robotique',
    date: '2025–26',
    ctx: 'UTC · Équipe BACAR',
    team: 'Coordination de l’intégration et des essais',
    title: 'Un ballon ovale, cinq capteurs et un essai à marquer.',
    intro:
      'Sur un terrain de 130 × 110 cm, notre robot devait récupérer le ballon, éviter les défenseurs et marquer en autonomie. Treize écoles participaient au concours national RobAFIS.',
    a: 'Assembler une équipe et un robot',
    b: 'Avec Rayan Talaoubrid, Adama Thiam, Apeesh Sivanantham et Bryan Coulibaly, nous avons réparti le travail entre la gestion du projet, la modélisation, le logiciel et les essais. Je coordonnais l’intégration, la vérification et la validation.',
    quote: 'Comment vérifier que le robot sait jouer ?',
    c: 'Détecter un obstacle, saisir le ballon et changer de direction sont des actions distinctes. Mon rôle consistait à relier ces essais à la mission complète, sur le terrain. L’équipe BACAR a reçu le prix de l’innovation de l’AFIS.',
    media: ['robot'],
    caption: 'Le robot de l’équipe BACAR, une fois assemblé.',
    links: [['Dossier de développement · PDF', 'robafis.pdf']],
  },
  {
    id: 'solder',
    name: 'Solder Pen',
    kind: 'Design produit',
    date: '2025–26',
    ctx: 'Matra Électronique · JE UTC',
    team: 'Avec Tristan Marquet',
    title: 'Guider le fil de brasage du bout du pouce.',
    intro:
      'Quand une main tient déjà le fer à souder, comment doser précisément l’apport de fil avec l’autre ? Avec Tristan, nous avons travaillé sur un outil que l’on tient comme un stylo.',
    a: 'Partir du geste',
    b: 'Notre travail a débuté par la description du geste de l’opérateur. Il fallait pouvoir saisir l’outil, viser la zone de brasage et faire avancer le fil sans changer de prise. Nous avons comparé plusieurs solutions avant de modéliser les pièces sous CATIA V5.',
    quote: 'Une molette sous le doigt.',
    c: 'La molette permet de contrôler l’avancée du fil. L’impression 3D nous a permis de passer du modèle numérique à un prototype assemblé et de vérifier sa prise en main. Nous avons également remis les fichiers de fabrication et la gamme de montage.',
    mediaLabel: 'Vue CAO',
    media: ['pen'],
    caption: 'Vue du modèle numérique réalisé pour le projet.',
    links: [['Démarche complète', 'matra.html']],
  },
  {
    id: 'cric',
    name: 'Cric hydraulique',
    kind: 'Étude expérimentale',
    date: '2023',
    ctx: 'UTC · Automne 2023',
    team: 'Avec Lucas Arulnadin et Damien Guichon',
    title: 'Quel effort faut-il pour lever deux tonnes ?',
    intro:
      'Un levier que l’on actionne à la main suffit à soulever une voiture. Nous avons suivi la transmission de l’effort depuis la poignée jusqu’au point de levage.',
    a: 'Du levier au vérin',
    b: 'Nous avons décomposé le cric en sept solides, identifié leurs liaisons et représenté les forces en jeu. Deux résolutions, l’une graphique et l’autre analytique en trois dimensions, nous ont permis d’estimer l’effort à appliquer.',
    quote: 'Un écart de 32 % entre le calcul et l’essai.',
    c: 'Sur le banc d’essai, nous avons confronté le modèle à la mesure. L’écart nous a amenés à examiner les incertitudes sur les longueurs et les angles utilisés dans le calcul des efforts.',
    media: ['jack'],
    caption: 'Le cric sur le banc d’essai.',
    links: [['Lire le rapport · PDF', 'tn06.pdf']],
  },
  {
    id: 'nerf',
    name: 'Nerf Raider CS-35',
    kind: 'Rétroconception',
    date: '2024',
    ctx: 'UTC · Printemps 2024',
    team: 'Avec Damien Guichon',
    title: 'Reconstruire un jouet à partir de ses pièces.',
    intro:
      'Notre point de départ était un exemplaire modifié du Raider CS-35. Il n’avait plus sa crosse et une lunette avait été ajoutée. Il fallait restituer cet objet précis dans CATIA V5.',
    a: 'Un repère commun',
    b: 'Nous avons relevé les dimensions directement au pied à coulisse. Avant de nous répartir les pièces, nous avons défini une structure de référence commune pour pouvoir travailler en parallèle sur les poignées, le chargeur et le corps du jouet.',
    quote: 'La dernière vérification, c’est l’assemblage.',
    c: 'Une fois les surfaces modélisées, la réunion des fichiers permet de contrôler la cohérence des pièces entre elles. Le modèle complet rassemble les éléments construits séparément à partir des mêmes références.',
    mediaLabel: 'Vue CAO',
    media: ['toy'],
    caption: 'Assemblage numérique du modèle sous CATIA V5.',
    links: [['Voir les étapes de modélisation', 'nerf.html']],
  },
  {
    id: 'training',
    media: ['workout'],
    mediaLabel: 'Interface',
    caption: 'Formulaire de saisie d’une séance dans Training Tracker.',
    name: 'Training Tracker',
    kind: 'Application web',
    date: 'En cours',
    ctx: 'Projet personnel',
    team: 'Conception et développement',
    title: 'Comment garder le fil entre deux entraînements ?',
    intro:
      'Course à pied, musculation, street workout… Je voulais pouvoir retrouver mes séances au même endroit et savoir où reprendre la fois suivante.',
    a: 'Au rythme des séances',
    b: 'J’ai organisé l’application autour de trois moments. Je saisis la séance, je consulte l’historique puis je compare mes performances à mes records personnels.',
    quote: 'Un carnet que je garde dans la poche.',
    c: 'L’application web s’installe sur téléphone. Elle utilise JavaScript et Supabase pour enregistrer mes données. Son développement continue au fil de ma pratique et l’accès au journal reste privé.',
    links: [['Accéder à l’application · Connexion requise', 'training.html']],
  },
];

projects.push({
  id: 'escalier',
  name: 'Escalier inox',
  kind: 'Fabrication',
  date: '2026',
  ctx: 'Réalisation collective · 2026',
  team: 'Deux marches en tôle larmée',
  title: 'Deux marches pour rejoindre le seuil.',
  intro:
    'Devant la porte, nous avons construit un petit escalier en inox. Les deux marches laissent passer la lumière sous les plateaux, jusqu’aux dalles de la terrasse.',
  a: 'Une marche, deux niveaux',
  b: 'Nous avons repris le même format pour les deux plateaux, 820 mm de large sur 310 mm de profondeur. Les montants avant mesurent 143 mm et ceux de l’arrière 283 mm. La différence donne les 140 mm de hauteur entre les marches.',
  quote: 'Quatre pieds pour épouser le sol.',
  c: 'Sous chaque montant, une tige filetée M8 permet de régler la hauteur du pied. Le dossier de plans prévoit des patins carrés. Sur l’escalier installé, on retrouve quatre patins ronds.',
  links: [],
});

const stepPhoto = 'assets/portfolio/escalier/photo.webp';
const stepPlan = 'assets/portfolio/escalier/plan.png';
const stepPDF = 'assets/portfolio/escalier/Dossier_plans_assemblage_inox.pdf';
const modelCaptions = {
  taipei: 'Maquette de Taipei 101 d’après les hauteurs du rapport AM25. Façade simplifiée.',
  pendule: 'Schéma du pendule de 660 tonnes, de sa suspension et des amortisseurs. Proportions indicatives.',
  robafis: 'Reconstitution du robot BACAR à partir des photos du montage.',
  dashboard: 'Maquettes de la tablette et du téléphone avec les captures de CarDashboard.',
  training: 'Téléphone et haltère avec le formulaire de séance, sans données personnelles.',
  solder: 'Reconstitution du stylo à partir de la vue CATIA.',
  cric: 'Reconstitution du cric d’après les photos du banc d’essai.',
  nerf: 'Tambour, arrière et profils des poignées issus de nos fichiers CATIA. Corps, lunette et assemblage reconstitués.',
  escalier: 'Reconstitution d’après les plans et la photo.',
};

const mediaGallery =
  '<figure class="step-media"><div class="tabs" role="group"></div><div id="step-content"></div><figcaption id="step-text"></figcaption></figure>';

function initMedia(project) {
  const tabs = by('detail').querySelector('.tabs'),
    box = by('step-content'),
    text = by('step-text');
  tabs.setAttribute('aria-label', 'Vues de ' + project.name);
  const isSteps = project.id === 'escalier';
  const modes = [
    ['photo', project.mediaLabel || 'Photo'],
    ['model', 'Vue 3D'],
  ];
  if (isSteps) {
    modes.push(['plan', 'Plan d’ensemble']);
    const pdf = document.createElement('a');
    pdf.href = stepPDF;
    pdf.download = 'Dossier_plans_assemblage_inox.pdf';
    pdf.textContent = 'Télécharger les plans · PDF, 16 pages ↓';
    document.querySelector('#detail .resources').append(pdf);
  }
  if (project.id === 'taipei') modes.push(['pendule', 'Pendule 3D']);
  function showMedia(mode) {
    box.replaceChildren();
    for (const tab of tabs.children) tab.setAttribute('aria-pressed', String(tab.dataset.mode === mode));
    if (mode === 'model' || mode === 'pendule') {
      const id = mode === 'pendule' ? mode : project.id;
      const frame = document.createElement('iframe');
      frame.title = 'Vue 3D interactive — ' + (mode === 'pendule' ? 'Pendule de Taipei 101' : project.name);
      frame.src = 'assets/portfolio/vue.html?v=3d2#' + id;
      box.append(frame);
      text.textContent = modelCaptions[id] + ' Faites glisser pour tourner et pincez pour zoomer.';
    } else if (isSteps) {
      const img = new Image();
      if (mode === 'photo') {
        img.src = stepPhoto;
        img.alt = 'Les deux marches en inox posées devant le seuil, sur quatre pieds réglables.';
        img.className = 'real';
        text.textContent = 'L’escalier installé devant la porte.';
      } else {
        img.src = stepPlan;
        img.alt = 'Vue en perspective et nomenclature des 26 composants du plan ENS-01.';
        text.textContent = 'Vue d’ensemble et nomenclature, page 3 du dossier de plans.';
      }
      box.append(img);
    } else {
      const row = document.createElement('div');
      row.className = 'photos';
      for (const key of project.media) {
        const img = new Image();
        img.src = photos[key];
        img.alt = project.caption;
        row.append(img);
      }
      box.append(row);
      text.textContent = project.caption;
    }
  }
  for (const [mode, label] of modes) {
    const button = document.createElement('button');
    button.textContent = label;
    button.dataset.mode = mode;
    button.onclick = () => showMedia(mode);
    tabs.append(button);
  }
  showMedia('photo');
}

const by = (id) => document.getElementById(id);
const arrow =
  '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12H22M13 3L22 12 13 21"/></svg>';
const art = (p) => '<div class="art ' + p.id + '" aria-hidden="true"></div>';
const info = (p) => '<div class="meta"><span>' + p.kind + '</span><span>' + p.date + '</span></div>';
by('works').innerHTML = projects
  .map(
    (p) =>
      '<a class="tile" href="#' +
      p.id +
      '">' +
      art(p) +
      '<div><div class="title diagonal"><h2>' +
      p.name +
      '</h2>' +
      arrow +
      '</div>' +
      info(p) +
      '</div></a>',
  )
  .join('');
const nav = by('nav'),
  menu = by('menu');
function toggleMenu(on) {
  menu.setAttribute('aria-expanded', on);
  nav.classList.toggle('open', on);
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
nav.onclick = () => toggleMenu(false);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
for (const id of ['grid', 'list'])
  by(id).onclick = () => {
    by('works').classList.toggle('list', id === 'list');
    by('list').setAttribute('aria-pressed', id === 'list');
    by('grid').setAttribute('aria-pressed', id === 'grid');
  };
function openStudio() {
  document.documentElement.classList.add('opening-studio');
  document.title = 'Clément Balcon — L’atelier';
  if (!by('studio')) {
    const studio = document.createElement('iframe');
    studio.id = 'studio';
    studio.title = 'L’atelier interactif de Clément Balcon';
    studio.src = 'atelier.html?v=3d2';
    document.body.append(studio);
  }
}
// Conserver les liens partagés avec les anciennes adresses du portfolio.
const aliases = {
  am25: 'taipei',
  tn06: 'cric',
  matra: 'solder',
  cardashboard: 'dashboard',
  projects: 'projets',
  work: 'projets',
  experience: 'parcours',
  path: 'parcours',
  skills: 'parcours',
  about: 'parcours',
  projet: 'parcours',
  hero: 'atelier',
  'jet-hero': 'atelier',
};
let last = '',
  saved = 0;
function show() {
  const raw = location.hash.slice(1).replace(/^dossier-/, '') || 'atelier';
  const id = Object.prototype.hasOwnProperty.call(aliases, raw) ? aliases[raw] : raw;
  toggleMenu(false);
  if (id === 'atelier') {
    saved = 0;
    last = 'atelier';
    openStudio();
    return;
  }
  by('studio')?.remove();
  document.documentElement.classList.remove('opening-studio');
  if (id === 'contact') {
    if (last === 'atelier' || !last) {
      by('gallery').hidden = false;
      by('detail').hidden = true;
      by('bio').hidden = true;
      last = 'projets';
    }
    by('contact').scrollIntoView();
    return;
  }
  const i = projects.findIndex((p) => p.id === id),
    p = projects[i],
    bio = id === 'parcours',
    gallery = !bio && !p;
  if (last === 'projets' && !gallery) saved = window.scrollY;
  by('gallery').hidden = !gallery;
  by('detail').hidden = !p;
  by('bio').hidden = !bio;
  by('bio-link').removeAttribute('aria-current');
  by('work-link').removeAttribute('aria-current');
  by(bio ? 'bio-link' : 'work-link').setAttribute('aria-current', 'page');
  document.title = (p ? p.name : bio ? 'Parcours' : 'Les projets') + ' — Clément Balcon';
  if (!p) by('detail').replaceChildren();
  if (p) {
    const next = projects[(i + 1) % projects.length];
    const pic = mediaGallery;
    by('detail').innerHTML =
      '<a href="#projets" class="back">' +
      arrow +
      ' Tous les projets</a><div class="lead"><div>' +
      info(p) +
      '<h1 class="' +
      (p.name.length > 10 ? 'long' : '') +
      '">' +
      p.name +
      '</h1><p class="intro">' +
      p.title +
      '</p><p class="context"><strong>' +
      p.ctx +
      '</strong>' +
      p.team +
      '</p></div>' +
      art(p) +
      '</div><div class="copy"><p class="opening">' +
      p.intro +
      '</p><h2>' +
      p.a +
      '</h2><p>' +
      p.b +
      '</p>' +
      pic +
      '<h2><em>' +
      p.quote +
      '</em></h2><p>' +
      p.c +
      '</p><div class="resources">' +
      p.links
        .map(
          ([txt, url]) =>
            '<a class="diagonal" target="_blank" rel="noopener" href="' + url + '">' + txt + arrow + '</a>',
        )
        .join('') +
      '</div></div><div class="next">Projet suivant<a href="#' +
      next.id +
      '">' +
      next.name +
      arrow +
      '</a></div>';
    initMedia(p);
  }
  window.scrollTo(0, gallery && last !== 'projets' ? saved : 0);
  last = id;
}
history.scrollRestoration = 'manual';
window.addEventListener('hashchange', show);
show();
