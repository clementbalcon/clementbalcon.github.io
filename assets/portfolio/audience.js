import { base, cle } from './supabase-public.js';

// Seules ces sources générales sont retenues, jamais une URL complète.
function provenance() {
  if (!document.referrer) return 'direct';
  const h = new URL(document.referrer).hostname;
  const domaine = d => h === d || h.endsWith('.' + d);
  if (domaine('clementbalcon.fr')) return 'direct';
  if (/^(www\.)?google\.[a-z]{2,3}(\.[a-z]{2})?$/.test(h)) return 'google.com';
  if (h === 'lnkd.in') return 'linkedin.com';
  if (h === 't.co' || domaine('twitter.com')) return 'x.com';
  return ['linkedin.com', 'github.com', 'instagram.com', 'facebook.com', 'youtube.com', 'x.com',
    'bing.com', 'qwant.com', 'duckduckgo.com', 'chatgpt.com'].find(domaine) || 'autre';
}

const refus = 'portfolio-sans-statistiques';
const passage = 'portfolio-derniere-page';
const choix = document.getElementById('refus-audience');
function exclu() {
  return navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
}

function preference() {
  if (!choix) return;
  choix.checked = exclu() || localStorage.getItem(refus) === '1';
  choix.disabled = exclu();
  choix.addEventListener('change', () => {
    if (choix.checked) {
      localStorage.setItem(refus, '1');
      sessionStorage.removeItem(passage);
    } else localStorage.removeItem(refus);
  });
}

async function compter() {
  if (!['https://clementbalcon.fr', 'https://www.clementbalcon.fr'].includes(location.origin)
      || window.top !== window || navigator.webdriver || document.prerendering || exclu()
      || localStorage.getItem(refus) === '1') return;
  const page = location.pathname === '/index.html' ? '/' : location.pathname;
  // Les anciens liens /#solder et /#dossier-matra ouvrent directement une fiche.
  if ((page === '/' || page === '/atelier-original.html') && location.hash
      && !['#maison', '#contact', '#atelier'].includes(location.hash)) return;
  const maintenant = Date.now();
  const precedent = Number(sessionStorage.getItem(passage));
  const entree = !precedent || maintenant - precedent >= 30 * 60 * 1000;
  // Enregistrer le départ avant le réseau, même si le visiteur ouvre aussitôt une fiche.
  sessionStorage.setItem(passage, String(maintenant));
  try {
    const reponse = await fetch(base + '/rest/v1/rpc/portfolio_vue', {
      method: 'POST',
      headers: { apikey: cle, 'Content-Type': 'application/json' },
      credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true,
      body: JSON.stringify({ p_page: page, p_entree: entree, p_source: entree ? provenance() : 'direct' }),
    });
    if (reponse.ok) return;
  } catch { /* La navigation reste indépendante de la mesure. */ }
  if (entree && sessionStorage.getItem(passage) === String(maintenant)) sessionStorage.removeItem(passage);
}

// Une panne du service ou un stockage bloqué ne doit jamais interrompre la visite.
try { preference(); } catch { if (choix) choix.disabled = true; }
if (document.prerendering) document.addEventListener('prerenderingchange', () => compter().catch(() => {}), { once: true });
else compter().catch(() => {});
