// Contrôle des fiches, de la maison et de l’atelier d’origine.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { projects } from '../contenu/projets.mjs';
import { projets as maison } from '../assets/maison/projets.js';
import { objets } from '../contenu/atelier.mjs';
import { favicon, icones, rouge, signature } from './identite.mjs';
import { fiche } from './fiche.mjs';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = (file) => readFileSync(file, 'utf8');
const accueil = read('atelier-original.html');
assert(accueil.includes(icones()) && accueil.includes(signature));
assert.equal(read('favicon.svg'), favicon);
assert(read('assets/portfolio/portfolio.css').includes('--accent: ' + rouge + ';'), 'Accent des fiches');
assert(read('assets/portfolio/vue.html').includes('color: ' + rouge + ';'), 'Accent de la vue 3D');
for (const [file, taille] of [
  ['favicon-32.png', 32],
  ['apple-touch-icon-portfolio.png', 180],
]) {
  const png = readFileSync(file);
  assert.equal(png.readUInt32BE(16), taille);
  assert.equal(png.readUInt32BE(20), taille);
}
const glb = readFileSync('assets/atelier3d/atelier_scene.glb');
const scene = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)));
const noms = new Set(scene.nodes.map((node) => node.name));
const escalier = read('assets/portfolio/escalier.js');
assert.equal(new Set(objets.map((o) => o.objet)).size, objets.length, 'Objet en double');
const entree = read('index.html');
for (const page of [entree, accueil, ...projects.map(p => read('projets/' + p.id + '.html'))])
  assert.equal((page.match(/src="(?:\.\.\/)?assets\/portfolio\/audience\.js"/g) || []).length, 1, 'Compteur de visites');
for (const fichier of ['training.html', 'stats.html', 'assets/portfolio/vue.html', 'atelier.html', 'matra.html'])
  assert(!read(fichier).includes('audience.js'), 'Page exclue des compteurs : ' + fichier);
for (const module of ['audience', 'supabase-public', 'supabase-auth', 'stats', 'acces-stats'])
  assert(existsSync('assets/portfolio/' + module + '.js'));
assert(read('stats.html').includes('noindex') && entree.includes('id="refus-audience"'));
const reperes = maison.filter((p) => p.url);
assert.deepEqual(new Set(reperes.map((r) => r.id)), new Set(projects.map((p) => p.id)));
assert.equal(reperes.length, projects.length);
assert(!entree.includes('noindex') && !entree.includes('brouillons/'));
for (const p of reperes) {
  assert.equal(p.url, 'projets/' + p.id + '.html');
  assert(entree.includes('href="' + p.url + '"'));
  assert(existsSync(p.url));
}
const points = JSON.parse(read('assets/maison/vues/points.json')).points;
for (const [i, vue] of points.entries()) {
  assert(existsSync('assets/maison/vues/' + i + '.png'));
  for (const id of Object.keys(vue)) assert(maison.some((p) => p.id === id));
}
assert(points[3]['meuble-vin'] && points[6]['meuble-vin'] && !points[2]['meuble-vin']);
assert(points[3].vestiaire && points[7].vestiaire && !points[2].vestiaire);
assert(points[3].servante && points[4].servante && points[8].servante && !points[2].servante);
assert(existsSync('assets/maison/maison.glb'));
assert.equal((accueil.match(/data-hotspot=/g) || []).length, objets.length);
for (const { objet, projet } of objets) {
  const name = 'obj_' + objet;
  assert(noms.has(name) || escalier.includes(`'${name}'`), 'Objet manquant dans la scène : ' + name);
  assert(
    accueil.includes(`data-hotspot="${objet}" data-id="${projet}" href="projets/${projet}.html"`),
    'Lien incorrect : ' + objet,
  );
}

let images = 0,
  modeles = 0;
for (const p of projects) {
  const page = read('projets/' + p.id + '.html');
  assert(page.includes('https://clementbalcon.fr/projets/' + p.id + '.html') && !page.includes('noindex'));
  assert(page.includes(icones('../')) && page.includes(signature), 'Logo différent pour ' + p.id);
  assert.equal(page, fiche(p), 'Relancer node scripts/generer.mjs pour ' + p.id);
  assert.equal((page.match(/class="retour" href="\.\.\/index\.html#maison"/g) || []).length, 2);
  assert.equal((page.match(/Retour à la maison<\/a>/g) || []).length, 2);
  assert.deepEqual(
    [...page.matchAll(/<(h2|summary)>([^<]+)<\/\1>/g)].map(([, , titre]) => titre),
    ['Objectif', 'Réalisation', 'Résultat', 'Détails du projet'],
    'Structure de la fiche ' + p.id,
  );
  assert(p.media.length > 0 && p.mediaLabel, 'Image de secours manquante pour ' + p.id);
  assert(p.sections.length > 0 && p.ctx && p.team, 'Détails manquants pour ' + p.id);
  assert.equal((page.match(/<img /g) || []).length, p.media.length + Number(p.id === 'escalier'));
  assert(!page.includes('Projet suivant') && !page.includes('Tous les projets'));
  const vues = [...page.matchAll(/data-model="([^"]+)"/g)];
  const attendues = ['nerf', 'maison', 'skadis', 'visserie'].includes(p.id) ? [] : p.id === 'taipei' ? [p.id, 'pendule'] : [p.id];
  assert.deepEqual(
    vues.map(([, id]) => id),
    attendues,
    'Vues 3D de ' + p.id,
  );
  for (const [, id] of vues)
    assert(read('assets/portfolio/vue.js').includes((id.includes('-') ? "'" + id + "'" : id) + ': ['), 'Vue 3D inconnue : ' + id);
  modeles += vues.length;
  images += p.media.length;
  for (const [, file] of page.matchAll(/(?:href|src)="\.\.\/([^"#]+)(?:#[^"]*)?"/g)) {
    const chemin = file.split('?')[0];
    assert(existsSync(chemin), chemin + ' manquant');
  }
}
assert(existsSync('assets/maison/meuble-vin.glb'));
const vestiaire = readFileSync('assets/maison/vestiaire.glb');
const meuble = JSON.parse(vestiaire.toString('utf8', 20, 20 + vestiaire.readUInt32LE(12)));
assert.deepEqual(
  meuble.nodes.map((n) => n.extras?.abattant).filter(Number.isInteger).sort((a, b) => a - b),
  Array.from({ length: 12 }, (_, i) => i),
  'Les douze pivots du meuble à chaussures sont requis',
);
const servante = readFileSync('assets/maison/servante.glb');
const facom = JSON.parse(servante.toString('utf8', 20, 20 + servante.readUInt32LE(12)));
assert.deepEqual(
  facom.nodes.map((n) => n.extras?.tiroir).filter(Number.isInteger).sort((a, b) => a - b),
  [1, 2, 3, 4, 5],
  'Les cinq tiroirs mobiles de la servante sont requis',
);
assert(existsSync('training.html') && read('manifest.json').includes('training.html'));
console.log(
  `OK · Maison et ${projects.length} fiches, ${images} images et ${modeles} vues 3D. Liens locaux vérifiés.`,
);
