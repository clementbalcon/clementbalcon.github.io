import { AuthClient } from './supabase-auth.js';
import { base, cle } from './supabase-public.js';

// Session du tableau de bord limitée à cet onglet, indépendante de Training.
const auth = new AuthClient({
  url: base + '/auth/v1',
  headers: { apikey: cle },
  storageKey: 'portfolio-prive-v1',
  storage: window.sessionStorage,
  detectSessionInUrl: false,
  autoRefreshToken: true,
});

async function sessionActive() {
  const { data, error } = await auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function session() {
  return Boolean(await sessionActive());
}

export async function connexion(email, password) {
  const { error } = await auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function deconnexion() {
  const { error } = await auth.signOut({ scope: 'local' });
  if (error) throw error;
}

export async function bilan(jours) {
  const jeton = (await sessionActive())?.access_token;
  if (!jeton) throw Object.assign(new Error('Session expirée'), { status: 401 });
  const reponse = await fetch(base + '/rest/v1/rpc/portfolio_bilan', {
    method: 'POST',
    headers: { apikey: cle, Authorization: 'Bearer ' + jeton, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_jours: jours }),
    credentials: 'omit',
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
  });
  if (!reponse.ok) throw Object.assign(new Error('Bilan indisponible'), { status: reponse.status });
  return reponse.json();
}
