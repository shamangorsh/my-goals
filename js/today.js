import { now, niceDate, shortDate, dayName, weekOf, addDays, dayNumber, monthName } from './time.js';
import { state, save, isDone, toggleHabit, setHabit } from './store.js';
import { habits, isFree, isRest, dayCount, streak, bestStreak, scheduleFor, position, weekGoals } from './data.js';
import { icon, bigIcon } from './art.js';
import { picture } from './flowers.js';
import { esc, headline, openSheet, plural, cols, group } from './ui.js';
import { editName } from './settings.js';
import { account } from './sync.js';

let shown = null;   // card the user is looking at (null = follow the clock)
let picked = null;  // day picked in the week row (null = today)
let lastDay = null;
let lastHome = null;

function greeting(hour) {
  const part = hour < 5 ? 'night' : hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
  return state.name ? [`Good ${part},`, esc(state.name)] : ['Hello!', `Good ${part}`];
}

function view() {
  const t = now();
  if (lastDay !== t.key) { shown = null; picked = null; lastDay = t.key; }
  const list = scheduleFor(t.key);
  const pos = position(list, t.minutes);
  const home = pos.current >= 0 ? pos.current : pos.next >= 0 ? pos.next : 0;
  if (lastHome !== home) { shown = null; lastHome = home; } // a new activity started
  return { t, list, pos, home, index: shown ?? home, day: picked ?? t.key };
}

function goals(today) {
  return `<section class="goals" aria-label="My goals this week">
    ${weekGoals(today).map(g => `
      <div class="goal">
        <span class="goal-name">${icon(g.icon)}${g.name}</span>
        <span class="goal-value"><b>${g.value}</b> / ${g.goal}</span>
        <span class="goal-unit">${g.unit} this week</span>
        <span class="track"><i style="width:${Math.min(100, g.value / g.goal * 100)}%"></i></span>
      </div>`).join('')}
  </section>
  <div class="more-links"><a class="chip more" href="#schedule" data-key="schedule">Schedule${icon('more')}</a>
    <a class="chip more" href="#progress" data-key="progress">My month and goals${icon('more')}</a></div>`;
}

// A kind reminder: the most common way to lose data is to forget the backup
function backupNote(today) {
  if (Object.keys(state.days).length < 3) return '';
  const days = state.lastBackup ? dayNumber(today) - dayNumber(state.lastBackup) : null;
  if (account() || (days !== null && days < 7)) return ''; // with an account the data is already safe online
  return `<a class="chip note-chip" href="#settings" data-key="backup-note"><i></i>${days === null ? 'No backup yet.' : `Last backup: ${days} days ago.`} <b>Save one</b></a>`;
}

// The habit boxes for one day. Also used on the "My month" page.
export function habitTiles(day, today) {
  return `<div class="tiles">
      ${habits().map(h => {
        const done = isDone(day, h.id);
        const count = streak(h, today);
        const best = bestStreak(h, today);
        const note = count ? `${count} in a row 🔥${best > count ? ` · best ${best}` : ''}`
          : isRest(day) ? 'Rest day'
          : isFree(h, day) ? 'Free day'
          : best ? `Best: ${plural(best, 'day')} in a row` : h.note || 'Start today';
        return `<button class="tile ${done ? 'is-done' : ''}" data-do="habit" data-day="${day}" data-id="${esc(h.id)}" data-key="habit-${esc(h.id)}" aria-pressed="${done}">
          <span class="tile-top">${bigIcon(h.icon || h.id)}<span class="tick">${icon('check')}</span></span>
          <span class="tile-name">${esc(h.name)}</span>
          <span class="tile-note">${esc(note)}</span>
        </button>`;
      }).join('')}
    </div>`;
}

export const restButton = day => `<button class="link" data-do="rest" data-day="${day}" data-key="rest" aria-pressed="${isRest(day)}">
  ${isRest(day) ? 'Rest day is on 🌿 Turn off' : 'Make it a rest day'}</button>`;

function stack({ t, list, pos, home, index }) {
  const it = list[index];
  const label = !it.start ? 'Today'
    : index === pos.current ? 'Now'
    : index === pos.next ? 'Next'
    : (pos.next < 0 || index < pos.next) ? 'Earlier' : 'Later';
  const behind = [list[index + 2], list[index + 1]];
  const done = it.habit && isDone(t.key, it.habit);
  const middle = it.habit
    ? `<button class="pill main ${done ? 'is-done' : ''}" data-do="habit" data-day="${t.key}" data-id="${esc(it.habit)}" data-key="card-main" aria-pressed="${Boolean(done)}">${icon('check')}${done ? 'Done' : 'Mark as done'}</button>`
    : index === home
      ? `<span class="pill">${index + 1} of ${list.length}</span>`
      : `<button class="pill main" data-do="home" data-key="card-main">Go back</button>`;
  return `<section class="stack" aria-label="Activity">
    ${behind.map((b, i) => b ? `<div class="behind behind-${i ? 'near' : 'far'}" aria-hidden="true">${esc(b.title)}</div>` : '').join('')}
    <article class="card">
      <div class="card-top"><span class="tag ${label === 'Now' ? 'live' : ''}">${label}</span><span>${it.time}</span></div>
      <h2>${esc(it.title)}</h2>
      <p>${esc(it.note)}</p>
      ${picture(it.art)}
    </article>
    <div class="controls">
      <button class="round" data-do="step" data-by="-1" data-key="prev" aria-label="Activity before" ${index === 0 ? 'disabled' : ''}>${icon('left')}</button>
      ${middle}
      <button class="round" data-do="step" data-by="1" data-key="next" aria-label="Activity after" ${index === list.length - 1 ? 'disabled' : ''}>${icon('right')}</button>
    </div>
  </section>`;
}

function habitBlock({ t, day }) {
  const picked = dayCount(day);
  const isToday = day === t.key;
  return `<section class="block">
    <div class="block-head">
      <h2>${isToday ? 'Daily habits' : dayName(day)}</h2>
      <span>${picked.done} of ${picked.total} done</span>
    </div>
    <div class="week">
      ${weekOf(t.key).map(d => {
        const { done, total } = dayCount(d);
        const part = total ? done / total * 100 : 0;
        return `<button class="${d === day ? 'is-picked' : ''}" data-do="pick" data-day="${d}" data-key="day-${d}"
          ${d > t.key ? 'disabled' : ''} aria-pressed="${d === day}" aria-label="${niceDate(d)}, ${done} of ${total} habits done">
          <i style="--part:${part}%"><b>${Number(d.slice(8))}</b></i>${dayName(d).slice(0, 3)}</button>`;
      }).join('')}
    </div>
    <div class="row-links">${restButton(day)}<a class="link" href="#progress" data-key="past">Past days</a></div>
    ${habitTiles(day, t.key)}
  </section>`;
}

function schedule({ t, list, pos }) {
  const timed = list.some(it => it.start);
  return `<section class="block">
    <div class="block-head"><h2>My day</h2><span>${timed ? 'Saigon time' : 'No fixed times'}</span></div>
    <ol class="list">
      ${list.map((it, i) => {
        const past = timed && i !== pos.current && (pos.next < 0 || i < pos.next);
        return `<li class="${i === pos.current ? 'is-now' : past ? 'is-past' : ''}" ${i === pos.current ? 'aria-current="time"' : ''}>
          ${timed ? `<span class="when">${it.start}</span>` : ''}
          <span class="what"><b>${esc(it.title)}</b><small>${esc(it.note)}</small></span>
          ${i === pos.current ? '<span class="tag live">Now</span>'
            : it.habit && isDone(t.key, it.habit) ? `<span class="ok">${icon('check')}<span class="hide">Done</span></span>` : ''}
        </li>`;
      }).join('')}
    </ol>
  </section>`;
}

// Weekly review: two short questions about this week
function review({ t }) {
  const [monday, , , , , , sunday] = weekOf(t.key);
  const saved = state.reviews[monday];
  const before = state.reviews[addDays(monday, -7)];
  const text = (name, x) => (x ? `<dt>${name}</dt><dd>${esc(x)}</dd>` : '');
  const answers = r => `<dl>${text('What went well', r.good)}${text('What to change', r.change)}</dl>`;
  return `<section class="panel">
    <div class="block-head"><h2>Week review</h2><span>${shortDate(monday)} – ${shortDate(sunday)}</span></div>
    ${saved ? answers(saved) : '<p>On Sunday, take a quiet moment. What went well? What do you want to change?</p>'}
    <button class="pill ${saved ? '' : 'main'} wide" data-do="review" data-key="review">${saved ? 'Change my review' : 'Write my review'}</button>
    ${before ? `<details><summary>Last week</summary>${answers(before)}</details>` : ''}
    <a class="link center" href="#progress" data-key="reviews">All my reviews</a>
  </section>`;
}

export function editReview(monday = weekOf(now().key)[0]) {
  const saved = state.reviews[monday];
  openSheet({
    title: monday === weekOf(now().key)[0] ? 'How was this week?' : `Week of ${shortDate(monday)}`, message: 'Review saved',
    fields: [
      { type: 'area', name: 'good', label: 'What went well?', value: saved?.good, placeholder: 'Small things count too' },
      { type: 'area', name: 'change', label: 'What do you want to change?', value: saved?.change, placeholder: 'One thing is enough' },
    ],
    onSave(answers) {
      if (answers.good || answers.change) state.reviews[monday] = answers;
      else delete state.reviews[monday];
      return save();
    },
  });
}

// Also used in the side menu on big screens
export const dateText = key => `${dayName(key).slice(0, 3)}, ${shortDate(key).split(' ')[0]} ${monthName(key)}`;
export const facePicture = () => state.face ? `<img class="face" src="img/face-${state.face}.webp" alt="">` : icon('settings');

export const today = {
  render() {
    const v = view();
    const lines = greeting(v.t.hour);
    return `
      <header class="top">
        <span class="chip"><i></i>${dateText(v.t.key)}</span>
        <span class="chip clock">${v.t.clock}</span>
        <a class="round small${state.face ? ' has-face' : ''}" href="#settings" data-key="settings" aria-label="Settings and backup">${facePicture()}</a>
      </header>
      ${state.name ? '' : '<button class="chip note-chip" data-do="name" data-key="name"><i></i>Hello! What is your name? <b>Tell me</b></button>'}
      ${backupNote(v.t.key)}
      ${headline(...lines)}
      ${cols('three', group(goals(v.t.key) + stack(v), habitBlock(v)), schedule(v) + review(v))}`;
  },

  // Returns false when the data could not be saved
  act(button) {
    const { do: action, day, id, by } = button.dataset;
    if (action === 'habit') return toggleHabit(day, id);
    if (action === 'rest') return setHabit(day, 'rest', !isRest(day));
    if (action === 'review') editReview();
    if (action === 'name') editName();
    if (action === 'pick') picked = day;
    if (action === 'home') shown = null;
    if (action === 'step') {
      const v = view();
      const index = Math.min(v.list.length - 1, Math.max(0, v.index + Number(by)));
      shown = index === v.home ? null : index;
    }
    return true;
  },
};
