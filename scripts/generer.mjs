import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { favicon, icones, signature } from './identite.mjs';
import { projects } from '../contenu/projets.mjs';
import { projets as maison } from '../assets/maison/projets.js';
import { objets, contact } from '../contenu/atelier.mjs';
import { fiche, echapper as e } from './fiche.mjs';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const catalogue = new Map(projects.map((p) => [p.id, p]));
const reperes = maison.filter((p) => p.url);
const actifs = new Set(reperes.map((p) => p.id));
if (actifs.size !== reperes.length || actifs.size !== projects.length)
  throw Error('Vérifier les repères de la maison');
if (catalogue.size !== projects.length || objets.some((o) => !catalogue.has(o.projet)))
  throw Error('Correspondance de projet incorrecte');
for (const p of projects) {
  if (!actifs.has(p.id) || !/^[a-z0-9-]+$/.test(p.id))
    throw Error('Fiche sans objet ou identifiant invalide : ' + p.id);
  for (const chemin of [...p.media.map((m) => m.src), ...p.links.map((l) => l[1])]) {
    if (!chemin.startsWith('https://') && !existsSync(chemin))
      throw Error('Ressource introuvable : ' + chemin);
  }
}
// Les liens restent disponibles avant le chargement de la 3D et sans JavaScript.
const sommaire = [];
for (const [i, titre] of ['Maison et jardin', 'Combles', 'Rez-de-chaussée', 'Sous-sol'].entries()) {
  const liens = reperes.filter((p) => +Object.keys(p.positions)[0] === i);
  if (!liens.length) continue;
  sommaire.push('<h3>' + e(titre) + '</h3>');
  for (const p of liens)
    sommaire.push(`<a href="${e(p.url)}">${e(p.titre)}${p.enCours ? '<small>En cours</small>' : ''}</a>`);
}
const page = readFileSync('index.html', 'utf8');
if (!page.includes('<div id="liste">')) throw Error('Sommaire manquant');
writeFileSync('index.html', page.replace(/<div id="liste">[\s\S]*?<\/div>/,
  () => '<div id="liste">\n        ' + sommaire.join('\n        ') + '\n      </div>'));
writeFileSync('favicon.svg', favicon);
mkdirSync('projets', { recursive: true });
for (const p of projects) writeFileSync(`projets/${p.id}.html`, fiche(p));

function redirection(url, titre) {
  return `<!doctype html>
<html lang="fr"><head>
<meta charset="utf-8">
<title>${e(titre)} — Clément Balcon</title>
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0;url=${url}">
<link rel="canonical" href="https://clementbalcon.fr/${url}">
</head><body><a href="${url}">${e(titre)}</a></body></html>
`;
}
// Les liens des anciens projets doivent continuer à fonctionner indépendamment de la scène.
const anciens = {
  am25: 'taipei',
  tn06: 'cric',
  matra: 'solder',
  cardashboard: 'dashboard',
  nerf: 'nerf',
  robafis: 'robafis',
};
for (const [ancien, id] of Object.entries(anciens)) {
  writeFileSync(ancien + '.html', redirection('projets/' + id + '.html', catalogue.get(id).name));
}
writeFileSync('atelier.html', redirection('index.html', 'L’atelier'));

const liens = objets.map((o) => {
  const p = catalogue.get(o.projet);
  const position = (dimensions, prefix) =>
    dimensions.map((v, i) => '--' + prefix + 'xywh'[i] + ':' + v + '%').join(';');
  const styles = o.bureau ? ` style="${position(o.bureau, '')};${position(o.mobile, 'm')}"` : '';
  return `<a class="objet${o.bureau ? '' : ' hors-photo'}" data-hotspot="${o.objet}" data-id="${p.id}" href="projets/${p.id}.html"${styles} aria-label="${e(p.name)}"><span>${e(p.name)}</span></a>`;
});
const aliases = Object.fromEntries([...projects.map((p) => [p.id, p.id]), ...Object.entries(anciens)]);
// L’accueil maison est indépendant. Régénérer seulement la scène d’origine.
writeFileSync(
  'atelier-original.html',
  `<!doctype html>
<!-- Accueil généré avec node scripts/generer.mjs. Les liens des objets sont dans contenu/atelier.mjs. -->
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#1c1712">
  <title>Clément Balcon — L’atelier</title>
  <meta name="robots" content="noindex">
  <meta name="description" content="Explorez l’atelier de Clément Balcon. Chaque objet ouvre un projet de mécanique, de robotique ou de développement.">
  <meta property="og:title" content="Clément Balcon — Du dessin à l’atelier">
  <meta property="og:type" content="website">
  <meta property="og:description" content="Un établi, ${objets.length} objets à explorer et autant de réalisations à découvrir.">
  <meta property="og:url" content="https://clementbalcon.fr/">
  <meta property="og:image" content="https://clementbalcon.fr/og-atelier.jpg">
  <meta property="og:image:alt" content="L’atelier de Clément Balcon">
  <meta name="twitter:card" content="summary_large_image">
  ${icones()}
  <link rel="stylesheet" href="assets/portfolio/atelier.css?v=cb1">
  <script>
    // Préserver les adresses /#solder, /#dossier-matra, etc. Les rubriques retirées reviennent à l’établi.
    const anciennesFiches = ${JSON.stringify(aliases)};
    function ancienneAdresse() {
      const key = location.hash.slice(1).replace(/^dossier-/, '');
      if (Object.hasOwn(anciennesFiches, key)) {
        location.replace('projets/' + anciennesFiches[key] + '.html');
      } else if (key && key !== 'atelier' && key !== 'contact') {
        history.replaceState(null, '', location.pathname + location.search);
      }
    }
    ancienneAdresse();
    window.addEventListener('hashchange', ancienneAdresse);
    document.documentElement.classList.add('atelier-loading');
    const atelierTimeout = setTimeout(()=>document.documentElement.classList.remove('atelier-loading'), 10000);
  </script>
  <script type="importmap">
    {"imports":{
      "three":"./assets/portfolio/three/three.module.js",
      "three/addons/controls/OrbitControls.js":"./assets/portfolio/three/OrbitControls.js",
      "three/addons/loaders/GLTFLoader.js":"./assets/portfolio/three/GLTFLoader.js",
      "three/addons/utils/BufferGeometryUtils.js":"./assets/portfolio/three/BufferGeometryUtils.js"
    }}
  </script>
  <script defer src="assets/portfolio/accueil.js?v=atelier1"></script>
  <script type="module" src="assets/portfolio/atelier.js?v=stylo1"></script>
  <script type="module" src="assets/portfolio/audience.js"></script>
</head>
<body>
  <header>
    <h1>${signature}</h1>
    <button class="contact" popovertarget="coordonnees">
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="m3 6 9 7 9-7"/></svg>
      Contact
    </button>
    <div id="coordonnees" popover>
      <button popovertarget="coordonnees" popovertargetaction="hide" aria-label="Fermer">×</button>
      <h2>Me contacter</h2>
      <a href="mailto:${contact.email}">${contact.email}</a>
      <a href="${contact.linkedin}" target="_blank" rel="noopener">LinkedIn ↗</a>
    </div>
  </header>
  <main aria-label="L’atelier de Clément Balcon" aria-describedby="aide">
    <div class="chargement" role="status">Ouverture de l’atelier…</div>
    <div id="atelier3d-mount" hidden></div>
    <div class="scene">
      <picture>
        <source media="(max-width:740px) and (orientation:portrait)" srcset="assets/atelier/scene-mobile.webp">
        <img src="assets/atelier/scene-desktop.webp" alt="Un établi de mécanique. Chaque objet ouvre sa fiche projet.">
      </picture>
      ${liens.join('\n      ')}
    </div>
    <div id="atelier-tag" aria-hidden="true"></div>
  </main>
  <footer>
    <p id="aide"><span>Sélectionnez un objet pour découvrir son projet.</span><span class="gestes">Glissez pour tourner · <span class="souris">Molette pour zoomer</span><span class="tactile">Pincez pour zoomer</span></span></p>
    <button id="recentre" aria-label="Recentrer la vue" title="Recentrer la vue" hidden>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V4h5M16 4h5v5M3 15v5h5m8 0h5v-5"/><circle cx="12" cy="12" r="3.5"/></svg>
    </button>
  </footer>
</body>
</html>
`,
);
console.log(`Maison, atelier d’origine et ${projects.length} fiches générés.`);
