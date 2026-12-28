// Contrôle hors ligne des fichiers à publier. Aucune dépendance externe.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { projects } from '../contenu/projets.mjs';
import { objets } from '../contenu/atelier.mjs';
import { favicon, icones, rouge, signature } from './identite.mjs';
import { fiche } from './fiche.mjs';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = (file) => readFileSync(file, 'utf8');
const accueil = read('index.html');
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
assert.equal(new Set(objets.map((o) => o.projet)).size, projects.length, 'Fiche sans objet');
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
  assert(page.includes(icones('../')) && page.includes(signature), 'Logo différent pour ' + p.id);
  assert.equal(page, fiche(p), 'Relancer node scripts/generer.mjs pour ' + p.id);
  assert.equal((page.match(/class="retour"/g) || []).length, 2);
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
  const attendues = ['nerf', 'solder'].includes(p.id) ? [] : p.id === 'taipei' ? [p.id, 'pendule'] : [p.id];
  assert.deepEqual(
    vues.map(([, id]) => id),
    attendues,
    'Vues 3D de ' + p.id,
  );
  for (const [, id] of vues)
    assert(read('assets/portfolio/vue.js').includes(id + ': ['), 'Vue 3D inconnue : ' + id);
  modeles += vues.length;
  images += p.media.length;
  for (const [, file] of page.matchAll(/(?:href|src)="\.\.\/([^"#]+)(?:#[^"]*)?"/g)) {
    const chemin = file.split('?')[0];
    assert(existsSync(chemin), chemin + ' manquant');
  }
}
assert(existsSync('training.html') && read('manifest.json').includes('training.html'));
console.log(
  `OK · ${objets.length} objets, ${projects.length} fiches, ${images} images et ${modeles} vues 3D. Liens locaux vérifiés.`,
);
