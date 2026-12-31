import { projets } from '../maison/projets.js';

const el = (id) => document.getElementById(id);
const nombre = new Intl.NumberFormat('fr-FR');
const jour = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const date = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const regions = new Intl.DisplayNames(['fr'], { type: 'region', fallback: 'none' });
const noms = new Map([
  ['/', 'Accueil · Maison 3D'],
  ['/atelier-original.html', 'Atelier d’origine'],
  ...projets.filter(p => p.url).map(p => ['/' + p.url, p.titre]),
]);
const pays = (code) => /^[A-Z]{2}$/.test(code) && code !== 'XX' ? regions.of(code) : null;
const quantite = (n, nom) => nombre.format(n) + ' ' + nom + (n > 1 ? 's' : '');
const plages = document.querySelectorAll('[data-jours]');
const formulaire = el('connexion');
let acces;
let jours = 7;
let requete = 0;

function message(id, texte, erreur = false) {
  el(id).classList.toggle('erreur', erreur);
  el(id).textContent = texte;
}

function classement(id, lignes, valeur, libelle) {
  const elements = lignes.filter(l => l[valeur] > 0).sort((a, b) => b[valeur] - a[valeur]);
  const total = elements.reduce((s, l) => s + l[valeur], 0);
  const corps = el(id);
  corps.replaceChildren();
  if (!elements.length) {
    const cellule = corps.insertRow().insertCell();
    cellule.colSpan = 2;
    cellule.textContent = 'Aucune donnée';
  }
  for (const l of elements) {
    const ligne = corps.insertRow();
    const nom = ligne.insertCell();
    nom.textContent = libelle(l);
    nom.style.setProperty('--part', (l[valeur] / total) * 100 + '%');
    ligne.insertCell().textContent = nombre.format(l[valeur]);
  }
}

function graphique(journal) {
  el('tendance').hidden = journal.length < 2;
  if (journal.length < 2) return;
  const max = Math.max(1, ...journal.map(j => Math.max(j.visits, j.views)));
  const barres = el('barres');
  const curseur = el('curseur');
  const fin = journal.length - 1;
  curseur.max = fin;
  barres.replaceChildren();
  journal.forEach((j, i) => {
    const barre = document.createElement('div');
    barre.style.setProperty('--visites', 100 * j.visits / max + '%');
    barre.style.setProperty('--vues', 100 * j.views / max + '%');
    barre.append(document.createElement('i'), document.createElement('i'));
    if (fin < 7 || [0, 7, 14, 21, fin].includes(i)) {
      const repere = document.createElement('span');
      repere.textContent = j.day.slice(-2);
      barre.append(repere);
    }
    barres.append(barre);
  });

  function selection(index) {
    curseur.value = index;
    const j = journal[index];
    const visites = quantite(j.visits, 'visite');
    const vues = quantite(j.views, 'vue');
    const libelle = jour.format(new Date(j.day));
    curseur.setAttribute('aria-valuetext', [libelle, visites, vues].join(', '));
    barres.querySelector('.actif')?.classList.remove('actif');
    barres.children[index].classList.add('actif');
    const v = document.createElement('span');
    const p = document.createElement('span');
    v.textContent = visites;
    p.textContent = vues;
    el('jour').replaceChildren(libelle, v, p);
  }
  curseur.oninput = () => selection(curseur.valueAsNumber);
  curseur.onpointermove = (e) => {
    if (e.pointerType === 'mouse' && !e.buttons)
      selection(Math.max(0, Math.min(fin, Math.floor(e.offsetX * journal.length / curseur.clientWidth))));
  };
  selection(fin);
}

function afficher({ days, sources, countries, pages }) {
  if (!days.length) {
    message('info', 'Aucune donnée pour cette période.');
    return;
  }
  el('periode').textContent = date.formatRange(new Date(days[0].day), new Date(days.at(-1).day));
  const vues = days.reduce((s, j) => s + j.views, 0);
  if (!vues) {
    message('info', 'Aucune page vue sur cette période.');
    return;
  }
  message('info', '');
  el('visites').textContent = nombre.format(days.reduce((s, j) => s + j.visits, 0));
  el('vues').textContent = nombre.format(vues);
  el('nb-pays').textContent = nombre.format(countries.filter(c => c.visits && pays(c.country)).length);
  graphique(days);
  classement('pages', pages, 'views', p => noms.get(p.path) ?? p.path);
  classement('pays', countries, 'visits', c => pays(c.country) ?? 'Inconnu');
  classement('sources', sources, 'visits', s => s.source === 'direct' ? 'Accès direct ou inconnu' : s.source);
  el('contenu').hidden = false;
}

function effacer() {
  el('contenu').hidden = true;
  for (const id of ['periode', 'visites', 'vues', 'nb-pays', 'barres', 'jour', 'pages', 'pays', 'sources'])
    el(id).replaceChildren();
  el('curseur').oninput = el('curseur').onpointermove = null;
  el('curseur').removeAttribute('aria-valuetext');
}

function entree(texte = '', erreur = false) {
  requete++;
  effacer();
  el('quitter').hidden = el('tableau').hidden = true;
  el('entree').hidden = formulaire.hidden = false;
  formulaire.reset();
  message('etat', texte, erreur);
}

async function charger() {
  const numero = ++requete;
  el('entree').hidden = el('contenu').hidden = true;
  el('quitter').hidden = el('tableau').hidden = false;
  el('periode').textContent = '';
  for (const b of plages) b.setAttribute('aria-pressed', Number(b.dataset.jours) === jours);
  message('info', 'Chargement des statistiques…');
  try {
    const stats = await acces.bilan(jours);
    if (numero === requete) afficher(stats);
  } catch (e) {
    if (numero !== requete) return;
    if (e.status === 401) entree('Session expirée. Reconnecte-toi.');
    else if (e.status === 403) message('info', 'Ce compte n’a pas accès aux statistiques.', true);
    else message('info', 'Impossible de charger les statistiques. Réessaie avec « Actualiser ».', true);
  }
}

for (const b of plages) b.onclick = () => {
  jours = Number(b.dataset.jours);
  charger();
};
el('actualiser').onclick = charger;
el('quitter').onclick = async () => {
  requete++;
  effacer();
  el('tableau').hidden = el('quitter').hidden = true;
  el('entree').hidden = false;
  formulaire.hidden = true;
  message('etat', 'Déconnexion…');
  try {
    await acces.deconnexion();
    entree();
  } catch {
    el('entree').hidden = true;
    el('tableau').hidden = el('quitter').hidden = false;
    message('info', 'La déconnexion a échoué. Réessaie avant de quitter cette page.', true);
  }
};
formulaire.onsubmit = async (e) => {
  e.preventDefault();
  const bouton = formulaire.querySelector('button');
  if (bouton.disabled) return;
  bouton.disabled = true;
  message('etat', 'Connexion…');
  try {
    const { email, password } = formulaire.elements;
    const connexion = acces.connexion(email.value.trim(), password.value);
    password.value = '';
    await connexion;
    formulaire.reset();
    charger();
  } catch {
    message('etat', 'Connexion impossible. Vérifie tes identifiants et ta connexion internet.', true);
  } finally {
    bouton.disabled = false;
  }
};

// Ne pas réafficher un bilan mis en cache après une déconnexion.
window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
window.addEventListener('pagehide', effacer);
try {
  message('etat', 'Vérification de la session…');
  acces = await import('./acces-stats.js');
  if (await acces.session()) charger();
  else entree();
} catch {
  if (acces) entree('Vérification de la session impossible. Reconnecte-toi.', true);
  else message('etat', 'Impossible de charger le module de connexion. Recharge la page.', true);
}
