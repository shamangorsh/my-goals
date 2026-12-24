import { weekday } from './time.js';
import { DAY_TYPES, ART, defaultHabits, defaultPlan } from './defaults.js';

// Everything is saved on this device only (localStorage).
const KEY = 'dilara-goals-v1';
const OLD_COPY = KEY + '-before-import';

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const VIDEOS = [
  ['My 2026 recap: month by month, ending with the move to Vietnam', 'sea'],
  ['Why I moved to Vietnam (I loved Russia, but winter was hard)', 'sea'],
  ['5 things that surprised me in my first month in Vietnam', 'sea'],
  ['Day 1 of learning a handstand (series)', 'moves'],
  ['Pull-ups: from 5 to 15 (series)', 'moves'],
  ['Building a game about a hamster with AI (series)', 'making'],
  ['Miniature of a Vietnamese street, scale 1:87', 'making'],
  ['A day in my life (work starts at 13:00)', 'sea'],
  ['What I spent in a week living by the sea', 'sea'],
  ['Trying to order phở in Vietnamese', 'languages'],
  ['Learning Japanese while living in Vietnam', 'languages'],
  ['Playing guitar on the beach at sunset', 'sea'],
  ['New Year at +30°C (Vlogmas)', 'sea'],
];

const LATER = [
  { id: 'l1', title: 'Piano', note: '', icon: 'piano', started: false, habit: '' },
  { id: 'l2', title: 'One European language', note: 'German, French, Spanish or Italian', icon: 'europe', started: false, habit: '' },
  { id: 'l3', title: 'Etsy shop', note: 'Digital products', icon: 'shop', started: false, habit: '' },
  { id: 'l4', title: 'My own course', note: 'When the blog is big', icon: 'course', started: false, habit: '' },
];
const newVideo = ([title, pillar], i) => ({ id: 'v' + (i + 1), title, pillar, status: 0, postedOn: null, note: '', hook: '', planDate: null, on: [], top: false });

// What the first owner of the app started with (data saved before accounts existed)
const firstOwner = () => ({
  version: 4,
  name: 'Dilara',
  lang: 'en',
  savedAt: 0,
  days: {},      // { "2026-12-22": { languages: true, rest: true, ... } }
  videos: VIDEOS.map(newVideo),
  results: [],   // { id, skill, date, value }
  goals: { pullups: 15 },
  study: {},     // { "2026-12-22": { japanese: 30 } } in minutes
  books: [{ id: 'b1', title: 'Anna Karenina', author: 'Leo Tolstoy', status: 'reading', doneOn: null, note: '', rating: 0, review: '', unit: 'pages', total: 0, read: 0 }],
  courses: [{ id: 'c1', title: 'Biology', watched: 0 }],
  later: LATER.map(l => ({ ...l })),
  reviews: {},   // { "2026-12-21": { good, change } }, the key is the Monday of the week
  lastBackup: null,
  habits: defaultHabits(),  // Settings → My habits
  plan: defaultPlan(),      // Settings → My day
  steps: {},     // { handstand: 2 } = 2 steps of the skill are done
  listAdded: false, // Dilara's list from the brief was added (Settings)
  theme: 'light', // light, dark or auto (dark in the evening)
  face: 0,         // profile picture: 0 = none, 1–10 = a flower (9 and 10 are the lilies)
  icons: 'petals', // petals (blurry close-up flowers) or mix (soft colors)
});

// A new person starts with the habits and the day plan as an example, and empty lists
const empty = () => ({
  ...firstOwner(), name: '', lang: globalThis.navigator?.language?.startsWith('ru') ? 'ru' : 'en', videos: [], goals: {}, books: [], courses: [], later: [],
});

const isObject = x => Boolean(x) && typeof x === 'object' && !Array.isArray(x);
const isDate = x => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x) && !Number.isNaN(Date.parse(x));
const text = x => (typeof x === 'string' ? x : '');
const whole = (x, max) => Math.min(max, Math.max(0, Math.round(Number(x)) || 0));
const clock = x => (/^([01]?\d|2[0-3]):[0-5]\d$/.test(x) ? x.replace(/^0(\d)/, '$1') : ''); // "08:00" → "8:00"
const PLATFORMS = ['tiktok', 'shorts', 'vk'];

// Checks saved data, repairs it, and brings data from older versions up to date
export function tidy(saved) {
  if (!isObject(saved) || !isObject(saved.days)) throw new Error('This is not a My Goals backup');
  const start = saved.version >= 4 ? empty() : firstOwner();
  const list = (name, make) => {
    // The first version had an empty video list, because the Blog tab did not exist yet
    const missing = !Array.isArray(saved[name]) || (!(saved.version >= 2) && !saved[name].length);
    return missing ? start[name] : saved[name].filter(isObject).map(x => ({ id: text(x.id) || newId(), ...make(x) }));
  };
  const byDate = (value, make) => Object.fromEntries(Object.entries(isObject(value) ? value : {})
    .filter(([day, x]) => isDate(day) && isObject(x)).map(([day, x]) => [day, make(x)]));

  const days = byDate(saved.days, x => ({ ...x }));
  for (const [day, marks] of Object.entries(days)) {
    // Older versions had 3 language habits and "gym or swim"
    for (const old of ['japanese', 'english', 'vietnamese']) {
      if (marks[old]) marks.languages = true;
      delete marks[old];
    }
    if (marks.move && ![2, 4].includes(weekday(day))) marks.gym = true;
    delete marks.move;
  }

  const habits = Array.isArray(saved.habits) && saved.habits.length
    ? saved.habits.filter(isObject).map(h => ({
      id: text(h.id) || newId(), name: text(h.name) || 'Habit', note: text(h.note), off: Boolean(h.off), icon: text(h.icon),
      due: [...new Set((Array.isArray(h.due) ? h.due : []).filter(d => Number.isInteger(d) && d >= 0 && d <= 6))].sort(),
    }))
    : start.habits;
  const plan = Object.fromEntries(DAY_TYPES.map(({ id }) => [id, Array.isArray(saved.plan?.[id])
    ? saved.plan[id].filter(isObject).map((it, i) => ({
      id: text(it.id) || newId(), start: clock(it.start), end: clock(it.end), title: text(it.title) || 'No title', note: text(it.note),
      art: text(it.art) || ART[i % ART.length], habit: text(it.habit), remind: Boolean(it.remind),
    }))
    : start.plan[id]]));

  return {
    version: 4,
    name: (typeof saved.name === 'string' ? saved.name : start.name).trim().slice(0, 14),
    lang: ['en', 'ru'].includes(saved.lang) ? saved.lang : start.lang,
    savedAt: whole(saved.savedAt, 1e15), // when this data was last changed: the newest copy wins in sync
    days,
    videos: list('videos', v => {
      const status = whole(v.status, 4);
      return { title: text(v.title) || 'No title', pillar: text(v.pillar), status, note: text(v.note), hook: text(v.hook),
        planDate: isDate(v.planDate) ? v.planDate : null, top: Boolean(v.top),
        on: PLATFORMS.filter(p => Array.isArray(v.on) && v.on.includes(p)),
        postedOn: status === 4 && isDate(v.postedOn) ? v.postedOn : null };
    }),
    results: list('results', r => ({ skill: text(r.skill), date: r.date, value: whole(r.value, 9999), note: text(r.note) })).filter(r => isDate(r.date)),
    goals: isObject(saved.goals)
      ? Object.fromEntries(Object.entries(saved.goals).map(([k, v]) => [k, whole(v, 9999)]).filter(([, v]) => v))
      : start.goals,
    study: byDate(saved.study, x => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, whole(v, 1440)]).filter(([, v]) => v))),
    books: list('books', b => {
      const status = ['want', 'reading', 'done'].includes(b.status) ? b.status : 'want';
      const total = whole(b.total, 99999);
      return { title: text(b.title) || 'No title', author: text(b.author), status, note: text(b.note), rating: whole(b.rating, 5),
        review: text(b.review), unit: b.unit === 'min' ? 'min' : 'pages', total, read: Math.min(whole(b.read, 99999), total || 99999),
        doneOn: status === 'done' && isDate(b.doneOn) ? b.doneOn : null };
    }),
    courses: list('courses', c => ({ title: text(c.title) || 'No title', watched: whole(c.watched, 9999) })),
    later: list('later', l => ({ title: text(l.title) || 'No title', note: text(l.note), icon: text(l.icon), started: Boolean(l.started), habit: text(l.habit) })),
    reviews: byDate(saved.reviews, r => ({ good: text(r.good), change: text(r.change) })),
    lastBackup: isDate(saved.lastBackup) ? saved.lastBackup : null,
    habits,
    plan,
    steps: Object.fromEntries(Object.entries(isObject(saved.steps) ? saved.steps : {}).map(([k, v]) => [k, whole(v, 99)]).filter(([, v]) => v)),
    listAdded: Boolean(saved.listAdded),
    theme: ['light', 'dark', 'auto'].includes(saved.theme) ? saved.theme : 'light',
    icons: saved.icons === 'mix' ? 'mix' : 'petals',
    face: whole(saved.face, 10),
  };
}

function load() {
  let saved = null;
  try {
    saved = localStorage.getItem(KEY);
    return saved ? tidy(JSON.parse(saved)) : empty();
  } catch (error) {
    console.error('Could not read saved data', error);
    // Keep a copy of the broken data, so a new save does not destroy it
    try { if (saved) localStorage.setItem(KEY + '-broken', saved); } catch { /* storage is off */ }
    return empty();
  }
}

export const state = load();

// Returns false when the phone could not save
export const hooks = { saved: null }; // sync.js listens here

export function save() {
  try {
    state.savedAt = Date.now();
    localStorage.setItem(KEY, JSON.stringify(state));
    hooks.saved?.();
    return true;
  } catch (error) {
    console.error('Could not save', error);
    return false;
  }
}

export const find = (list, id) => state[list].find(x => x.id === id);

export function remove(list, id) {
  state[list] = state[list].filter(x => x.id !== id);
  return save();
}

// ---------- Dilara's list from the brief: video ideas and future goals ----------
const missing = (list, saved) => {
  const have = new Set(saved.map(x => x.title.trim().toLowerCase()));
  return list.filter(x => !have.has(x.title.toLowerCase()));
};
// What is not in the app yet. null = nothing to offer
export function myList() {
  if (state.listAdded || !['dilara', 'дилара'].includes(state.name.toLowerCase())) return null;
  const videos = missing(VIDEOS.map(newVideo), state.videos), later = missing(LATER, state.later);
  return videos.length || later.length ? { videos, later } : null;
}
// Only adds. Nothing that is already in the app is changed.
export function addMyList() {
  const list = myList();
  if (!list) return true;
  state.videos.push(...list.videos.map(v => ({ ...v, id: newId() })));
  state.later.push(...list.later.map(l => ({ ...l, id: newId() })));
  state.listAdded = true;
  return save();
}

// ---------- Habits ----------
export const isDone = (day, habit) => Boolean(state.days[day]?.[habit]);

// "byStudy" = the app made this mark itself, because study minutes were added
export function setHabit(day, habit, on, byStudy = false) {
  const marks = state.days[day] ??= {};
  if (on) marks[habit] = true;
  else delete marks[habit];
  if (habit === 'languages') {
    if (on && byStudy) marks.byStudy = true;
    else delete marks.byStudy;
  }
  if (!Object.keys(marks).length) delete state.days[day];
  return save();
}
export const toggleHabit = (day, habit) => setHabit(day, habit, !isDone(day, habit));

// ---------- Backup ----------
export const backupText = () => JSON.stringify(state, null, 2);

export function replaceAll(data) {
  try { localStorage.setItem(OLD_COPY, JSON.stringify(state)); } catch { return false; } // no safe copy, no import
  Object.assign(state, data);
  return save();
}

// Newer data came from the account. The time stamp of that data stays as it is.
export function applyRemote(data) {
  try {
    localStorage.setItem(KEY + '-before-sync', JSON.stringify(state));
    Object.assign(state, data);
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.error('Could not save', error);
    return false;
  }
}

// True when there is something worth keeping on this phone
export const hasContent = () => Boolean(Object.keys(state.days).length || Object.keys(state.study).length
  || state.results.length || state.videos.length || state.books.length || state.later.length || Object.keys(state.reviews).length);

export function hasOldCopy() {
  try { return Boolean(localStorage.getItem(OLD_COPY)); } catch { return false; }
}

export function undoImport() {
  Object.assign(state, tidy(JSON.parse(localStorage.getItem(OLD_COPY))));
  if (!save()) return false;
  localStorage.removeItem(OLD_COPY);
  return true;
}
