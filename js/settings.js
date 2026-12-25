import { now, shortDate, weekOf, weekday, toMinutes } from './time.js';
import { state, save, tidy, backupText, replaceAll, hasOldCopy, undoImport, newId, myList, addMyList } from './store.js';
import { DAY_TYPES, ART, defaultHabits } from './defaults.js';
import { habit, dayType, isPlanned } from './data.js';
import { icon, bigIcon } from './art.js';
import { esc, headline, filters, addButton, openSheet, changed, plural } from './ui.js';
import { ready, account, sync, logIn, signUp, choose, logOut, deleteOnline } from './sync.js';

const onHomeScreen = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const DAYS = [{ id: '1', name: 'Mon' }, { id: '2', name: 'Tue' }, { id: '3', name: 'Wed' }, { id: '4', name: 'Thu' }, { id: '5', name: 'Fri' }, { id: '6', name: 'Sat' }, { id: '0', name: 'Sun' }];
const THEMES = [{ id: 'light', name: 'Light' }, { id: 'dark', name: 'Dark' }, { id: 'auto', name: 'Dark in the evening' }];
const BUILT_IN = defaultHabits().map(h => h.id);
let type = null; // which day plan is open (null = today's plan)

// Gives a file to the user. Returns false when it did not work or the user closed the window.
async function giveFile(file) {
  try {
    // On a phone: the share window, so the file can go to Files, iCloud or Calendar
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] });
    } else {
      const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name });
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    }
    return true;
  } catch (error) {
    if (error.name !== 'AbortError') { console.error(error); changed(true, 'The file did not work. Please try again.'); }
    return false;
  }
}

async function exportBackup() {
  const t = now();
  if (!await giveFile(new File([backupText()], `my-goals-${t.key}.json`, { type: 'application/json' }))) return;
  state.lastBackup = t.key;
  changed(save(), 'Backup file is ready');
}

export async function importBackup(file) {
  let data;
  try {
    data = tidy(JSON.parse(await file.text()));
  } catch (error) {
    console.warn('Import refused:', error.message);
    return changed(true, 'This file is not a My Goals backup. Nothing was changed.');
  }
  openSheet({
    title: 'Use this backup?',
    note: `It has ${plural(Object.keys(data.days).length, 'day')} of habits, ${plural(data.results.length, 'gym result')}, ${plural(data.videos.length, 'video')} and ${plural(data.books.length, 'book')}.<br><br>It will replace everything in the app now. You can undo this later in Settings.`,
    button: 'Use backup',
    onSave: () => replaceAll(data),
    message: 'Your backup is in the app now',
  });
}

// ---------- Me and my account ----------
export function editName() {
  openSheet({
    title: 'What is your name?', message: 'Nice to meet you!',
    fields: [{ type: 'text', name: 'name', label: 'The app says hello with this name', value: state.name, max: 14, placeholder: 'Your first name' }],
    onSave({ name }) { state.name = name; return save(); },
  });
}

// Both the phone and the account have data: the person chooses
function askWhich() {
  openSheet({
    title: 'Which data do you want?',
    note: 'This device has data, and your account has data too. One of them will replace the other.',
    button: 'Choose',
    fields: [{ type: 'choice', name: 'keep', label: 'Keep', value: 'account', options: [{ id: 'account', name: 'The data in my account' }, { id: 'phone', name: 'The data on this device' }] }],
    async onSave({ keep }) {
      const result = await choose(keep === 'account');
      return result.error ? result : 'Done. Your data is in sync now.';
    },
  });
}

function openAccount(fresh) {
  openSheet({
    title: fresh ? 'Create my account' : 'Log in',
    note: fresh ? 'Your marks will be saved in your account, so you can use them on any device. Only you can see them.' : '',
    button: fresh ? 'Create account' : 'Log in',
    fields: [
      { type: 'email', name: 'email', label: 'Email' },
      { type: 'password', name: 'password', label: fresh ? 'Password (8 letters or more)' : 'Password', fresh },
    ],
    async onSave({ email, password }) {
      const result = await (fresh ? signUp(email, password) : logIn(email, password));
      if (result.error) return result;
      if (result.confirm) return 'Almost done: open the email we sent you, then log in here.';
      if (result.ask) { setTimeout(askWhich, 50); return true; }
      return fresh ? 'Your account is ready 🎉' : 'Welcome back!';
    },
  });
}

function removeOnline() {
  openSheet({
    title: 'Delete my online data?',
    note: 'The copy in your account will be deleted, and you will be logged out. The data on this device stays.',
    button: 'Delete online data',
    async onSave() {
      const result = await deleteOnline();
      return result.error ? result : 'Your online data is deleted';
    },
  });
}

function accountPanel() {
  if (!ready) return '';
  const me = account();
  const time = me?.syncedAt ? new Date(me.syncedAt + 7 * 3600000).toISOString().slice(11, 16) : '';
  return `<section class="panel">
    <h2>My account</h2>
    ${me ? `<p>You are logged in as <b>${esc(me.email)}</b>. Your marks are copied to your account by themselves.</p>
      <p class="muted">${me.problem ? `Last try did not work: ${esc(me.problem)}` : time ? `Last sync: ${time}` : 'Not synced yet'}</p>
      <button class="pill main wide" data-do="sync" data-key="sync">Sync now</button>
      <button class="pill wide" data-do="logout" data-key="logout">Log out</button>
      <button class="link center" data-do="delete-online" data-key="delete-online">Delete my online data</button>`
    : `<p>With an account your marks are safe online, and you can use them on any phone or computer.</p>
      <button class="pill main wide" data-do="signup" data-key="signup">Create my account</button>
      <button class="pill wide" data-do="login" data-key="login">I have an account: log in</button>`}
  </section>`;
}

// ---------- Reminders: a calendar file for the iPhone Calendar ----------
const remindItems = () => DAY_TYPES.flatMap(t => state.plan[t.id].filter(it => it.remind && it.start).map(it => ({ ...it, type: t.id })));

// The text of an .ics file: one event for each reminder, repeated every week
export function calendarText(today) {
  const CODES = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  const safe = x => String(x).replace(/\\/g, '\\\\').replace(/[,;]/g, '\\$&').replace(/\r?\n/g, '\\n');
  const stamp = (day, minutes) => `${day.replaceAll('-', '')}T${String(Math.floor(minutes / 60)).padStart(2, '0')}${String(minutes % 60).padStart(2, '0')}00`;
  const week = weekOf(today);
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//My Goals//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:My Goals',
    'BEGIN:VTIMEZONE', 'TZID:Asia/Ho_Chi_Minh', 'BEGIN:STANDARD', 'DTSTART:19700101T000000',
    'TZOFFSETFROM:+0700', 'TZOFFSETTO:+0700', 'TZNAME:+07', 'END:STANDARD', 'END:VTIMEZONE'];
  for (const it of remindItems()) {
    const days = week.filter(d => dayType(d) === it.type && isPlanned(it, d));
    if (!days.length) continue;
    const start = toMinutes(it.start);
    const end = it.end && toMinutes(it.end) > start ? toMinutes(it.end) : start + 15;
    lines.push('BEGIN:VEVENT', `UID:${it.id}@my-goals`, `DTSTAMP:${stamp(today, 0)}Z`,
      `DTSTART;TZID=Asia/Ho_Chi_Minh:${stamp(days[0], start)}`, `DTEND;TZID=Asia/Ho_Chi_Minh:${stamp(days[0], end)}`,
      `RRULE:FREQ=WEEKLY;BYDAY=${days.map(d => CODES[weekday(d)]).join(',')}`,
      `SUMMARY:${safe(it.title)}`, ...(it.note ? [`DESCRIPTION:${safe(it.note)}`] : []),
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${safe(it.title)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}

async function exportCalendar() {
  if (await giveFile(new File([calendarText(now().key)], 'my-goals-reminders.ics', { type: 'text/calendar' }))) changed(true, 'Calendar file is ready');
}

// ---------- My habits ----------
function editHabit(h) {
  const builtIn = h && BUILT_IN.includes(h.id);
  openSheet({
    title: h ? 'Change habit' : 'New habit', message: h ? 'Saved' : 'Habit added',
    note: 'On the days you choose, a missed habit ends the streak. On other days it is free.',
    fields: [
      { type: 'text', name: 'name', label: 'Name', value: h?.name, max: 30, required: true },
      { type: 'text', name: 'note', label: 'Small note', value: h?.note, max: 40, placeholder: 'For example: by the sea' },
      { type: 'checks', name: 'due', label: 'Days', value: (h?.due ?? [1, 2, 3, 4, 5]).map(String), options: DAYS },
      ...(h ? [{ type: 'check', name: 'show', label: 'Show it on the Today page', value: !h.off }] : []),
    ],
    onSave({ name, note, due, show = true }) {
      const values = { name, note, due: due.map(Number).sort(), off: !show };
      if (h) Object.assign(habit(h.id), values);
      else state.habits.push({ id: 'h' + newId(), icon: 'idea', ...values });
      return save();
    },
    // Habits that came with the app are only hidden, because other pages use them
    onDelete: h && !builtIn && (() => {
      state.habits = state.habits.filter(x => x.id !== h.id);
      return save();
    }),
  });
}

const dueText = h => (h.due.length === 7 ? 'Every day' : DAYS.filter(d => h.due.includes(Number(d.id))).map(d => d.name).join(', ') || 'Only when you want');

// ---------- My day ----------
function editItem(it) {
  const list = state.plan[type];
  openSheet({
    title: it ? 'Change activity' : 'New activity', message: it ? 'Saved' : 'Activity added',
    fields: [
      { type: 'text', name: 'title', label: 'Name', value: it?.title, max: 40, required: true },
      { type: 'text', name: 'note', label: 'Small note', value: it?.note, max: 60 },
      { type: 'time', name: 'start', label: 'Start (empty = any time)', value: it?.start },
      { type: 'time', name: 'end', label: 'End (you can leave it empty)', value: it?.end },
      { type: 'choice', name: 'habit', label: 'Marks this habit as done', value: it?.habit ?? '',
        options: [{ id: '', name: 'No habit' }, ...state.habits.filter(h => !h.off).map(h => ({ id: h.id, name: esc(h.name) }))] },
      { type: 'check', name: 'remind', label: 'Put it in my reminders file', value: it?.remind },
    ],
    onSave(values) {
      const clock = x => x.replace(/^0(\d)/, '$1');
      Object.assign(values, { start: clock(values.start), end: values.start ? clock(values.end) : '' });
      if (it) Object.assign(list.find(x => x.id === it.id), values);
      else list.push({ id: newId(), art: ART[list.length % ART.length], ...values });
      return save();
    },
    onDelete: it && (() => {
      state.plan[type] = list.filter(x => x.id !== it.id);
      return save();
    }),
  });
}

function dayPlan() {
  const list = [...state.plan[type]].sort((a, b) => (a.start ? toMinutes(a.start) : 9999) - (b.start ? toMinutes(b.start) : 9999));
  return `<section class="block">
    <div class="block-head center"><h2>My day</h2>${addButton('new-item', 'Add an activity')}</div>
    ${filters(DAY_TYPES.map(t => ({ ...t, count: state.plan[t.id].length })), type)}
    ${list.length ? `<ul class="list">${list.map(it => `<li><button class="row" data-do="item" data-id="${esc(it.id)}" data-key="i-${esc(it.id)}">
      <span class="when">${it.start || 'Any time'}</span>
      <span class="what"><b>${esc(it.title)}</b><small>${esc([it.note, it.remind && it.start ? 'reminder' : ''].filter(Boolean).join(' · '))}</small></span>${icon('more')}</button></li>`).join('')}</ul>`
      : '<p class="nothing">Nothing is planned for these days.</p>'}
    <p class="muted on-page">Gym days are the days of your Gym habit: ${dueText(habit('gym') ?? { due: [] })}.</p>
    <p class="muted on-page">From Monday to Friday, an activity is hidden on the free days of its habit.</p>
    <a class="chip more" href="#schedule" data-key="schedule">See my week and month${icon('more')}</a>
  </section>`;
}

function listPanel() {
  const list = myList();
  if (!list) return '';
  return `<section class="panel">
    <h2>Your ideas are waiting</h2>
    <p>${list.videos.length ? `<b>${plural(list.videos.length, 'video idea')}</b>${list.later.length ? ' + ' : ' '}` : ''}${list.later.length ? `<b>${plural(list.later.length, 'future goal')}</b> ` : ''}<span>from your first plan. Nothing in the app will be changed or deleted.</span></p>
    <button class="pill main wide" data-do="my-list" data-key="my-list">${icon('plus')}Add them to my app</button>
  </section>`;
}

export const settings = {
  render() {
    type ??= dayType(now().key);
    const reminders = remindItems().length;
    return `<header class="top"><a class="chip" href="#today" data-key="back">${icon('left')}Today</a></header>
    ${headline('Make it', 'yours')}
    <div class="cols three right"><div class="col">${listPanel()}${accountPanel()}
    <section class="panel">
      <h2>Backup</h2>
      <p>${account() ? 'Your data is also in your account. A backup file is one more safe copy.' : 'Your data lives only on this device. Save a backup file once a week, so you never lose it.'}</p>
      <p class="muted">${state.lastBackup ? `Last backup: ${shortDate(state.lastBackup)}` : 'No backup yet'}</p>
      <button class="pill main wide" data-do="export" data-key="export">${icon('up')}Save a backup</button>
      <label class="pill wide" for="import">${icon('down')}Open a backup<input class="hide" type="file" id="import" data-key="import" accept=".json,application/json"></label>
      ${hasOldCopy() ? '<button class="link center" data-do="undo" data-key="undo">Undo the last import</button>' : ''}
    </section>
    <section class="panel">
      <h2>Me</h2>
      <div class="me">${state.face ? `<img class="face big" src="img/face-${state.face}.webp" alt="">` : ''}
        <p>${state.name ? `The app calls you <b>${esc(state.name)}</b>.` : 'The app does not know your name yet.'}</p></div>
      <h2 class="second">My picture</h2>
      <div class="faces">${[9, 10, 1, 2, 3, 4, 5, 6, 7, 8].map(n => `<button data-do="face" data-id="${n}" data-key="face-${n}" aria-pressed="${state.face === n}" aria-label="Picture ${n}"><img class="face" src="img/face-${n}.webp" alt="" loading="lazy"></button>`).join('')}</div>
      ${state.face ? '<button class="link" data-do="face" data-id="0" data-key="face-0">No picture</button>' : ''}
      <button class="pill wide" data-do="name" data-key="name">${state.name ? 'Change my name' : 'Tell my name'}</button>
    </section>
    <section class="panel">
      <h2>Look</h2>
      <div class="choices look">${THEMES.map(t => `<button data-do="theme" data-id="${t.id}" data-key="theme-${t.id}" aria-pressed="${state.theme === t.id}">${t.name}</button>`).join('')}</div>
      <p class="muted">"Dark in the evening" turns on at 19:00 and off at 5:00.</p>
      <h2 class="second">Icons</h2>
      <div class="choices look">${[['mix', 'Soft colors'], ['petals', 'Flower petals']].map(([id, name]) => `<button data-do="icons" data-id="${id}" data-key="icons-${id}" aria-pressed="${state.icons === id}">${name}</button>`).join('')}</div>
      <h2 class="second">Language</h2>
      <div class="choices look">${[['en', 'English'], ['ru', 'Русский']].map(([id, name]) => `<button data-do="lang" data-id="${id}" data-key="lang-${id}" aria-pressed="${state.lang === id}" lang="${id}" translate="no">${name}</button>`).join('')}</div>
    </section></div>
    <div class="col"><div class="col"><section class="block">
      <div class="block-head center"><h2>My habits</h2>${addButton('new-habit', 'Add a habit')}</div>
      <ul class="list">${state.habits.map(h => `<li class="${h.off ? 'is-locked' : ''}"><button class="row" data-do="habit" data-id="${esc(h.id)}" data-key="h-${esc(h.id)}">
        ${bigIcon(h.icon || h.id)}<span class="what"><b>${esc(h.name)}</b><small>${h.off ? 'Hidden' : dueText(h)}</small></span>${icon('more')}</button></li>`).join('')}</ul>
    </section></div>
    <div class="col">${dayPlan()}
    <section class="panel">
      <h2>Reminders</h2>
      <p>The app cannot send notifications. But your iPhone Calendar can: save this file, open it, and tap <b>Add All</b>.</p>
      <p class="muted">${reminders ? `${plural(reminders, 'activity', 'activities')} with a reminder. Each one repeats every week.` : 'No activity has a reminder yet. Open an activity in "My day" and turn it on.'}
        Tip: add them to a new calendar with the name "My Goals". Then you can delete them all in one tap.</p>
      <button class="pill main wide" data-do="calendar" data-key="calendar" ${reminders ? '' : 'disabled'}>${icon('up')}Make the reminders file</button>
    </section>
    ${onHomeScreen() ? '' : `<section class="panel">
      <h2>Put it on your home screen</h2>
      <ol class="how"><li>Open this page in <b>Safari</b> on your iPhone or iPad.</li><li>Tap the <b>Share</b> button.</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol>
      <p class="muted">The home screen app and Safari keep separate data. Start using the home screen app, and move old data with a backup file.</p>
    </section>`}</div></div></div>`;
  },

  act(button) {
    const { do: action, id } = button.dataset;
    if (action === 'my-list') return addMyList() && 'Added! Look at Blog and Later.';
    if (action === 'export') exportBackup();
    if (action === 'calendar') exportCalendar();
    if (action === 'undo') return undoImport() && 'Your old data is back';
    if (action === 'theme') { state.theme = id; return save(); }
    if (action === 'lang') { state.lang = id; return save(); }
    if (action === 'face') { state.face = Number(id); return save(); }
    if (action === 'icons') { state.icons = id; return save(); }
    if (action === 'filter') type = id;
    if (action === 'name') editName();
    if (action === 'signup') openAccount(true);
    if (action === 'login') openAccount(false);
    if (action === 'delete-online') removeOnline();
    if (action === 'logout') { logOut(); return 'You are logged out. Your data stays on this device.'; }
    if (action === 'sync') sync().then(ok => changed(true, ok ? 'Everything is in sync' : 'Sync did not work. Is the internet on?'));
    if (action === 'new-habit') editHabit();
    if (action === 'habit') editHabit(habit(id));
    if (action === 'new-item') editItem();
    if (action === 'item') editItem(state.plan[type].find(x => x.id === id));
    return true;
  },
};
