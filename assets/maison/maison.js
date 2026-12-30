import { projets, parId } from './projets.js?v=facom1';

const el = (id) => document.getElementById(id);
const stockage = 'maison-02-v1';
const niveaux = [...document.querySelectorAll('button[data-floor]')];
const anciens = { am25: 'taipei', tn06: 'cric', matra: 'solder', cardashboard: 'dashboard' };
const liste = el('liste'),
  pins = new Map(),
  aide = el('aide'),
  vue = el('visite');
let etage = 0,
  atelier = false,
  scene = null,
  reperes = true,
  actif = '';
const courriel = el('coordonnees');

function adresse() {
  const cle = location.hash.slice(1).replace(/^dossier-/, '');
  if (cle === 'contact') courriel.showPopover();
  else if (cle !== 'maison' && parId[anciens[cle] || cle]?.url)
    location.replace(parId[anciens[cle] || cle].url);
}
adresse();
window.addEventListener('hashchange', adresse);
function garder() {
  if (!scene) return;
  try {
    sessionStorage.setItem(stockage, JSON.stringify({ ...scene.memoriser(), reperes }));
  } catch {}
}
function ouvrir(id) {
  if (id === 'contact') {
    courriel.showPopover();
    return;
  }
  garder();
  location.assign(parId[id].url);
}
function survol(id, x, y) {
  const tip = el('legende');
  if (actif !== id) {
    if (actif) pins.get(actif).pin.classList.remove('active');
    actif = id;
    scene?.survol(id);
    tip.hidden = !id;
    if (id) {
      pins.get(id).pin.classList.add('active');
      tip.textContent = parId[id].titre;
    }
  }
  if (!id) return;
  const p = pins.get(id);
  const borne = tip.offsetWidth / 2 + 12;
  const px = x ?? p.x,
    py = y ?? p.y;
  tip.style.left = Math.max(borne, Math.min(innerWidth - borne, px)) + 'px';
  tip.style.top = (py < 80 ? py + 71 : py - 23) + 'px';
}
function placer(projeter) {
  const places = [];
  const distance = matchMedia('(pointer:coarse)').matches ? 43 : 37;
  const bord = el('reperes').clientHeight;
  for (const [id, p] of pins) {
    const xyz = parId[id].positions[etage];
    const [x0, y0] = xyz ? projeter(xyz, id) : [-100, -100];
    const visible =
      !!xyz && (!atelier || xyz[0] < -3.5) && reperes && x0 > 0 && x0 < innerWidth && y0 > 0 && y0 < bord;
    p.pin.hidden = !visible;
    p.fil.hidden = true;
    if (!visible) {
      if (actif === id) survol('');
      continue;
    }
    let x = x0,
      y = y0 - (id === 'contact' ? 31 : 21);
    // Décaler les pastilles voisines à l’écran, avec un filet vers la pièce réelle.
    function libre(a, b) {
      return (
        a > 17 &&
        a < innerWidth - 17 &&
        b > 18 &&
        b < bord - 17 &&
        places.every(([u, v]) => Math.hypot(a - u, b - v) > distance)
      );
    }
    if (!libre(x, y)) {
      recherche: for (let r = distance; r < 170; r += distance * 0.6) {
        for (let i = 0; i < 16; i++) {
          const a = -Math.PI / 2 + (i * Math.PI) / 8;
          const u = x0 + r * Math.cos(a),
            v = y0 + r * Math.sin(a);
          if (libre(u, v)) {
            x = u;
            y = v;
            break recherche;
          }
        }
      }
    }
    if (x !== x0 || y !== y0) {
      p.fil.hidden = false;
      p.fil.style.width = Math.hypot(x - x0, y - y0) + 'px';
      p.fil.style.transform =
        'translate(' + x0 + 'px,' + y0 + 'px) rotate(' + Math.atan2(y - y0, x - x0) + 'rad)';
    }
    p.x = x;
    p.y = y;
    p.pin.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    places.push([x, y]);
    if (actif === id && document.activeElement === p.pin) survol(id);
  }
}
for (const p of projets) {
  const pin = document.createElement(p.url ? 'a' : 'button');
  const fil = document.createElement('span');
  fil.className = 'fil';
  pin.className = 'pin';
  pin.setAttribute('aria-label', p.titre);
  pin.dataset.objet = p.id;
  if (p.url) {
    pin.href = p.url;
    pin.addEventListener('click', garder);
  } else {
    pin.classList.add('mail');
    pin.innerHTML = el('contact').innerHTML;
    pin.setAttribute('popovertarget', 'coordonnees');
  }
  pin.hidden = fil.hidden = true;
  for (const ev of ['pointerenter', 'focus']) pin.addEventListener(ev, () => survol(p.id));
  for (const ev of ['pointerleave', 'blur']) pin.addEventListener(ev, () => survol(''));
  pins.set(p.id, { pin, fil });
  el('reperes').append(fil, pin);
}
for (const lien of liste.querySelectorAll('a')) lien.addEventListener('click', garder);
function choisir(i, focus = false, instant = false, retour = null) {
  survol('');
  etage = i;
  atelier = focus && i === 3;
  niveaux.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  el('atelier').hidden = i !== 3;
  el('atelier').querySelector('span').textContent = atelier ? 'Tout le sous-sol' : 'Voir l’atelier';
  scene?.changer(i, atelier, instant, retour);
}
function afficherReperes(valeur) {
  reperes = valeur;
  el('repere').setAttribute('aria-pressed', valeur);
  const titre = (valeur ? 'Masquer' : 'Afficher') + ' les repères';
  el('repere').title = titre;
  el('repere').setAttribute('aria-label', titre);
  el('reperes').hidden = !valeur;
  document.querySelector('#gestes span:last-child').hidden = !valeur;
  if (!valeur) survol('');
  else scene?.raf();
}
niveaux.forEach((b, i) => b.addEventListener('click', () => choisir(i)));
el('accueil').onclick = (ev) => {
  ev.preventDefault();
  choisir(0);
};
el('atelier').onclick = () => choisir(3, !atelier);
el('recentrer').onclick = () => choisir(etage);
el('repere').onclick = () => afficherReperes(!reperes);
el('zoom').onclick = () => scene?.zoom(1.33);
el('moins').onclick = () => scene?.zoom(1 / 1.33);
window.addEventListener('pagehide', garder);
window.addEventListener('pageshow', (ev) => {
  if (ev.persisted) {
    for (const a of document.querySelectorAll('aside:popover-open')) a.hidePopover();
    survol('');
  }
});
// Conserver les liens et les coupes, même si le navigateur n’a pas accès à la puce graphique.
async function images() {
  const { largeur, hauteur, points } = await fetch('./assets/maison/vues/points.json?v=facom1').then((r) =>
    r.json(),
  );
  const image = document.createElement('img');
  let index = 0;
  image.alt = 'Vue fixe de la maison';
  vue.replaceChildren(image);
  vue.classList.add('fixe');
  el('recentrer').hidden = true;
  document.querySelector('.zoom').hidden = true;
  el('gestes').innerHTML = '<span>Vue fixe · Sélectionner un étage ou un point rouge</span>';
  const raf = () => {
    const rect = image.getBoundingClientRect();
    const vue = points[index];
    placer((xyz, id) => {
      const p = vue[id];
      return p
        ? [rect.left + (p[0] * rect.width) / largeur, rect.top + (p[1] * rect.height) / hauteur]
        : [-100, -100];
    });
  };
  window.addEventListener('resize', raf);
  image.onload = raf;
  return {
    raf,
    changer(i, focus, instant, retour) {
      index = focus ? 4 : i;
      if (retour?.cellier && points[5]) index = 5;
      if (retour?.vin && points[6]) index = 6;
      if (retour?.chaussures && points[7]) index = 7;
      if (retour?.servante && points[8]) index = 8;
      image.src = './assets/maison/vues/' + index + '.png?v=palissade2';
      image.alt =
        ['Atelier', 'Escalier inox devant le cellier', 'Meuble à vin du sous-sol', 'Meuble à chaussures du sous-sol', 'Servante FACOM dans l’atelier'][index - 4] ??
        niveaux[i].textContent;
      raf();
    },
    survol() {},
    memoriser() {
      return { etage, atelier, cellier: index === 5, vin: index === 6, chaussures: index === 7, servante: index === 8 };
    },
  };
}
async function demarrer() {
  let retour = null;
  if (
    ['#maison', '#atelier'].includes(location.hash) ||
    performance.getEntriesByType('navigation')[0]?.type === 'back_forward'
  ) {
    try {
      retour = JSON.parse(sessionStorage.getItem(stockage));
    } catch {}
  }
  if (!niveaux[retour?.etage]) retour = null;
  // Un lien direct précise le cadrage. Les retours 3D conservent la caméra réelle.
  const vueDemandee = !retour ? new URLSearchParams(location.search).get('vue') : null;
  const [sx, sy, sz] = parId.servante.positions[3];
  const meuble = [
    { vue: 'vin', centre: [2.848, -1.54, 2.58], azimut: 193, elevation: 36, dimensions: [1.29, 1.6705, 0.374] },
    { vue: 'chaussures', centre: [-1.21, -1.378, 0.5745], azimut: 177, elevation: 60, dimensions: [2.36, 1.96, 0.431] },
    {
      vue: 'servante', centre: [sx, sy - 0.486, sz], azimut: 110, elevation: 33,
      orientation: parId.servante.orientation, dimensions: [0.779, 0.972, 0.515],
    },
  ].find((m) => retour?.[m.vue] || vueDemandee === m.vue);
  if (meuble || retour?.cellier || vueDemandee === 'cellier') {
    const [x, y, z] = parId.escalier.positions[0];
    const azimut = ((meuble?.azimut ?? 200) * Math.PI) / 180;
    const elevation = ((meuble?.elevation ?? 33) * Math.PI) / 180;
    retour = {
      etage: meuble ? 3 : 0,
      atelier: meuble?.vue === 'servante',
      [meuble?.vue ?? 'cellier']: true,
      centre: meuble?.centre ?? [x, y + 0.55, z],
      dir: [
        Math.sin(azimut) * Math.cos(elevation),
        Math.sin(elevation),
        Math.cos(azimut) * Math.cos(elevation),
      ],
      ratio: meuble ? 1 : 9,
      reperes: retour?.reperes ?? true,
    };
    if (meuble) {
      // Projeter les trois dimensions pour laisser les pieds et le sommet dans le cadre.
      const angle = azimut - ((meuble.orientation ?? 0) * Math.PI) / 180;
      const a = Math.abs(Math.sin(angle)),
        b = Math.abs(Math.cos(angle));
      const [l, h, p] = meuble.dimensions;
      const largeur = l * b + p * a;
      const hauteur = h * Math.cos(elevation) + (l * a + p * b) * Math.sin(elevation);
      const paysage = matchMedia('(max-height:540px) and (orientation:landscape)').matches;
      const compact = matchMedia('(max-width:850px),(max-aspect-ratio:1/1)').matches;
      const libre = vue.clientHeight - (paysage ? 116 : compact ? 232 : 171);
      retour.zoom = Math.min((0.64 * libre) / hauteur, (0.9 * vue.clientWidth) / largeur);
    }
  }
  afficherReperes(retour?.reperes ?? true);
  try {
    const { scene3D } = await import('./scene.js?v=palissade2');
    scene = await scene3D(vue, { placer, survol, ouvrir });
  } catch (e) {
    console.warn('Vue fixe utilisée pour la maison', e);
    try {
      scene = await images();
    } catch (erreur) {
      aide.textContent = 'La 3D est indisponible. Retrouve les fiches dans « Projets ».';
      return;
    }
  }
  choisir(retour?.etage ?? etage, retour?.atelier ?? atelier, true, retour?.centre ? retour : null);
  aide.hidden = true;
}
demarrer();
