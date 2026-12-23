// Accounts and sync with Supabase.
// The whole data of one person is one row in the table "goals". The newest copy wins.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
import { state, tidy, hooks, applyRemote, hasContent } from './store.js';

const KEY = 'dilara-goals-v1-session';
export const ready = Boolean(SUPABASE_URL && SUPABASE_KEY);

let session = null; // { email, userId, access, refresh, expires, syncedAt }
try { session = JSON.parse(localStorage.getItem(KEY)); } catch { /* storage is off */ }
const remember = () => {
  try {
    if (session) localStorage.setItem(KEY, JSON.stringify(session));
    else localStorage.removeItem(KEY);
  } catch { /* storage is off */ }
};

export const account = () => (ready && session ? { email: session.email, syncedAt: session.syncedAt, problem: session.problem } : null);

const WORDS = { // answers of the server, in simple English
  invalid_credentials: 'The email or the password is not right.',
  user_already_exists: 'This email already has an account. Tap "Log in" instead.',
  email_exists: 'This email already has an account. Tap "Log in" instead.',
  weak_password: 'Please choose a longer password.',
  email_address_invalid: 'Please write a real email address.',
  over_request_rate_limit: 'Too many tries. Please wait a minute.',
  over_email_send_rate_limit: 'Too many tries. Please wait a minute.',
  signup_disabled: 'New accounts are closed right now.',
};

async function call(path, { method = 'GET', body, token, headers } = {}) {
  let answer;
  try {
    answer = await fetch(SUPABASE_URL + path, {
      method, body: body && JSON.stringify(body),
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
    });
  } catch {
    throw Object.assign(new Error('No internet. Please try again later.'), { offline: true });
  }
  const text = await answer.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { /* not JSON */ }
  if (!answer.ok) {
    const code = data?.error_code ?? data?.code ?? data?.error;
    throw Object.assign(new Error(WORDS[code] ?? 'Something went wrong. Please try again.'), { status: answer.status, code });
  }
  return data;
}

function open(data, email) {
  session = { email, userId: data.user.id, access: data.access_token, refresh: data.refresh_token,
    expires: Date.now() + data.expires_in * 1000, syncedAt: null };
  remember();
}

// A fresh key for the next requests. The old one lives about an hour.
async function token() {
  if (session.expires - 60000 > Date.now()) return session.access;
  try {
    const data = await call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: session.refresh } });
    Object.assign(session, { access: data.access_token, refresh: data.refresh_token, expires: Date.now() + data.expires_in * 1000 });
    remember();
    return session.access;
  } catch (error) {
    if (!error.offline && error.status < 500) { session = null; remember(); } // the login is too old: log in again
    throw error;
  }
}

const read = async key => (await call('/rest/v1/goals?select=data', { token: key }))[0]?.data ?? null;
const write = key => call('/rest/v1/goals', {
  method: 'POST', token: key, headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
  body: { user_id: session.userId, data: state, updated_at: new Date().toISOString() },
});

let busy = false;
let again = false;
let redraw = () => {};
export const onNewData = draw => { redraw = draw; };

// Compares this phone with the account and copies the newer data to the other side
export async function sync() {
  if (!ready || !session) return false;
  if (busy) { again = true; return false; }
  busy = true;
  try {
    const key = await token();
    const remote = await read(key);
    if (remote && (remote.savedAt ?? 0) > state.savedAt) {
      applyRemote(tidy(remote));
      redraw();
    } else if (!remote || state.savedAt > (remote.savedAt ?? 0)) {
      await write(key);
    }
    Object.assign(session, { syncedAt: Date.now(), problem: '' });
    remember();
    return true;
  } catch (error) {
    console.warn('Sync did not work:', error.message);
    if (session) { session.problem = error.message; remember(); }
    return false;
  } finally {
    busy = false;
    if (again) { again = false; sync(); }
  }
}

// After every change: wait a moment, then send it to the account
let timer;
hooks.saved = () => {
  if (!ready || !session) return;
  clearTimeout(timer);
  timer = setTimeout(sync, 2500);
};

// Returns { error } or { ask: true } when both the phone and the account have data
export async function logIn(email, password) {
  try {
    open(await call('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password } }), email);
    const remote = await read(session.access);
    if (remote && hasContent()) return { ask: true };
    if (remote) { applyRemote(tidy(remote)); redraw(); } else await write(session.access);
    Object.assign(session, { syncedAt: Date.now() });
    remember();
    return {};
  } catch (error) {
    return { error: error.message };
  }
}

// The answer to { ask: true }: which data to keep
export async function choose(keepAccount) {
  try {
    const key = await token();
    if (keepAccount) { applyRemote(tidy(await read(key))); redraw(); } else await write(key);
    Object.assign(session, { syncedAt: Date.now() });
    remember();
    return {};
  } catch (error) {
    return { error: error.message };
  }
}

export async function signUp(email, password) {
  try {
    const data = await call('/auth/v1/signup', { method: 'POST', body: { email, password } });
    if (!data.access_token) return { confirm: true }; // the server wants the email to be confirmed first
    open(data, email);
    await write(session.access);
    Object.assign(session, { syncedAt: Date.now() });
    remember();
    return {};
  } catch (error) {
    return { error: error.message };
  }
}

export async function logOut() {
  const key = session?.access;
  session = null;
  remember();
  clearTimeout(timer);
  if (key) await call('/auth/v1/logout', { method: 'POST', token: key }).catch(() => {});
}

// Removes the copy in the account. The data on this phone stays.
export async function deleteOnline() {
  try {
    const key = await token();
    await call(`/rest/v1/goals?user_id=eq.${session.userId}`, { method: 'DELETE', token: key });
    await logOut();
    return {};
  } catch (error) {
    return { error: error.message };
  }
}
