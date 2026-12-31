import { icones, signature } from './identite.mjs';

// Les huit fiches suivent le même ordre. Les photos et le texte restent accessibles sans JavaScript.
const modeles = {
  'meuble-vin': 'Modèle Fusion V6.3, avec les 94 bouteilles et leurs appuis.',
  vestiaire: 'Modèle Fusion du meuble à chaussures et de ses douze abattants.',
  servante: 'Cliquez sur un tiroir ou son numéro pour l’ouvrir ou le fermer.',
  solder: 'Reconstitution du Solder Pen d’après le dessin de conception.',
  taipei: 'Maquette de la tour d’après les hauteurs du rapport AM25. Façade simplifiée.',
  pendule: 'Suspension du pendule et amortisseurs. Proportions indicatives.',
  robafis: 'Reconstitution du robot BACAR à partir des photos du montage.',
  dashboard: 'Maquettes de l’iPad et de l’iPhone avec les captures de CarDashboard.',
  training: 'Maquette du téléphone avec le formulaire de séance, sans données personnelles.',
  cric: 'Reconstitution du cric d’après les photos du banc d’essai.',
  escalier: 'Reconstitution à partir des plans et de la photo de l’escalier.',
};

export const echapper = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const e = echapper;
const retour = `<a class="retour" href="../index.html#maison">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" aria-hidden="true"><path d="M21 12H3m8-8-8 8 8 8"/></svg>
      Retour à la maison</a>`;

function visuels(p) {
  function photo(m, i) {
    return `<figure>
          <img loading="${i === 0 && !modeles[p.id] ? 'eager' : 'lazy'}" decoding="async" src="../${e(m.src)}" alt="${e(m.alt)}">
          <figcaption>${e(m.caption)}</figcaption>
        </figure>`;
  }
  const modes = [];
  function modele(id, label) {
    modes.push({
      id: id === 'pendule' ? id : 'model',
      label,
      model: id,
      contenu: `<figure><figcaption>${e(modeles[id])} Faites glisser pour tourner.</figcaption></figure>`,
    });
  }
  if (modeles[p.id]) modele(p.id, 'Vue 3D');
  if (p.id === 'taipei') modele('pendule', 'Pendule 3D');
  modes.push({ id: 'photos', label: p.mediaLabel, contenu: p.media.map(photo).join('\n        ') });
  if (p.id === 'escalier') {
    modes.push({
      id: 'plan',
      label: 'Plan d’ensemble',
      contenu: photo({
        src: 'assets/portfolio/escalier/plan.png',
        alt: 'Vue en perspective de l’escalier et nomenclature des 26 composants.',
        caption: 'Plan d’ensemble ENS-01, page 3 du dossier de fabrication.',
      }),
    });
  }
  return `<section class="media" aria-label="Visuels du projet ${e(p.name)}">
      <div class="media-tabs" role="group" aria-label="Choisir une vue" hidden>
        ${modes.map((m) => `<button type="button" data-mode="${m.id}">${e(m.label)}</button>`).join('\n        ')}
      </div>
      ${modes
        .map(
          (m) => `<div data-panel="${m.id}"${m.model ? ` data-model="${m.model}" hidden` : ''}>
        ${m.contenu}
      </div>`,
        )
        .join('\n      ')}
    </section>`;
}

function documents(p) {
  const links = [...p.links];
  if (p.id === 'escalier')
    links.push([
      'Télécharger les plans · PDF, 16 pages',
      'assets/portfolio/escalier/Dossier_plans_assemblage_inox.pdf',
      true,
    ]);
  if (!links.length) return '';
  const fichiers = links.map(([txt, href, download]) => {
    const url = href.startsWith('https://') ? href : '../' + href;
    return `<a href="${e(url)}" ${download ? 'download' : 'target="_blank" rel="noopener"'}>${e(txt)}<span aria-hidden="true">${download ? '↓' : '↗'}</span></a>`;
  });
  return `<div class="resources">${fichiers.join('\n        ')}</div>`;
}

export function fiche(p) {
  const sections = [
    ['Objectif', p.objectif],
    ['Réalisation', p.realisation],
    ['Résultat', p.resultat],
  ];
  if (sections.some(([, texte]) => !texte)) throw Error('Rubrique manquante pour ' + p.id);
  return `<!doctype html>
<!-- Fiche générée avec node scripts/generer.mjs à partir de contenu/projets.mjs. -->
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#191816">
  <title>${e(p.name)} — Clément Balcon</title>
  <meta name="description" content="${e(p.objectif)}">
  <link rel="canonical" href="https://clementbalcon.fr/projets/${p.id}.html">
  ${icones('../')}
  <link rel="stylesheet" href="../assets/portfolio/portfolio.css?v=cb2">
  <link rel="stylesheet" href="../assets/portfolio/medias.css?v=studio2">
  <script defer src="../assets/portfolio/medias.js?v=rotation4"></script>
  <script type="module" src="../assets/portfolio/audience.js"></script>
</head>
<body>
  <header>
    <a class="signature" href="../index.html#maison" aria-label="Clément Balcon, accueil">
      ${signature}
    </a>
    ${retour}
  </header>
  <main>
    <article>
      <div class="heading">
        <p class="meta">${e(p.kind)} <span>·</span> ${e(p.date)}</p>
        <h1>${e(p.name)}</h1>
      </div>
      ${visuels(p)}
      <div class="copy">
        ${sections.map(([titre, texte]) => `<section><h2>${titre}</h2><p>${e(texte)}</p></section>`).join('\n        ')}
        <details>
          <summary>Détails du projet</summary>
          <p class="contexte"><strong>${e(p.ctx)}</strong><br>${e(p.team)}</p>
          ${p.sections.map((s) => `<h3>${e(s.title)}</h3><p>${e(s.text)}</p>`).join('\n          ')}
        </details>
        ${documents(p)}
      </div>
    </article>
  </main>
  <footer>${retour}</footer>
</body>
</html>
`
    .replace(/^ +$/gm, '')
    .replace(/\n\n+/g, '\n');
}
