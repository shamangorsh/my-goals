import { now, shortDate, weekOf, dayName, dayNumber } from './time.js';
import { state, save, newId, find, remove, isDone, setHabit, toggleHabit } from './store.js';
import { habit, streak } from './data.js';
import { icon, bigIcon } from './art.js';
import { esc, headline, track, openSheet, plural } from './ui.js';

export const SKILLS = [
  { id: 'pullups', name: 'Pull-ups', unit: 'reps', start: 5 },
  { id: 'pushups', name: 'Push-ups', unit: 'reps', start: 0 },
  { id: 'handstand', name: 'Handstand', unit: 'sec', start: 0 },
  { id: 'lsit', name: 'L-sit', unit: 'sec', start: 0 },
];

// A skill grows in steps. Each finished step opens the next one.
export const STEPS = {
  handstand: [
    'Wall plank, feet on the wall: 30 sec',
    'Chest to the wall handstand: 30 sec',
    'Chest to the wall handstand: 60 sec',
    'Kick up to the wall, 5 times in a row',
    'Take one foot off the wall: 5 sec',
    'Take both feet off the wall: 3 sec',
    'Free handstand: 5 sec',
    'Free handstand: 15 sec',
    'Free handstand: 30 sec',
  ],
  lsit: [
    'Sit and push the floor, feet stay down: 20 sec',
    'Tuck sit, knees to the chest: 10 sec',
    'Tuck sit: 20 sec',
    'One leg straight: 10 sec each side',
    'L-sit: 5 sec',
    'L-sit: 15 sec',
    'L-sit: 30 sec',
  ],
};
let chosen = 'pullups';
let allResults = false;

export const resultsOf = skill => state.results.filter(r => r.skill === skill)
  .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
export const best = skill => Math.max(skill.start, ...resultsOf(skill.id).map(r => r.value));

// One point for each day: the best result of that day
export function points(skillId) {
  const days = new Map();
  for (const r of resultsOf(skillId)) days.set(r.date, Math.max(days.get(r.date) ?? 0, r.value));
  return [...days].map(([date, value]) => ({ date, value })).slice(-40);
}

const W = 320, H = 178, LEFT = 26, RIGHT = 14, TOP = 18, BOTTOM = 26;

function chart(skill) {
  const list = points(skill.id);
  if (!list.length) {
    return `<div class="empty">${bigIcon(skill.id)}<p>No results yet.<br>Add your first one, and your chart will grow here.</p></div>`;
  }
  const goal = state.goals[skill.id];
  const top = Math.max(4, goal ?? 0, ...list.map(p => p.value)) * 1.08;
  const step = [1, 2, 5, 10, 20, 30, 60, 120, 300, 600, 1200, 3000].find(s => top / s <= 4) ?? 5000;
  const first = dayNumber(list[0].date), last = dayNumber(list.at(-1).date);
  const x = p => (first === last ? (LEFT + W - RIGHT) / 2 : LEFT + 8 + (dayNumber(p.date) - first) / (last - first) * (W - LEFT - RIGHT - 16));
  const y = v => H - BOTTOM - v / top * (H - TOP - BOTTOM);
  const dots = list.map(p => ({ ...p, x: x(p), y: y(p.value) }));
  const path = dots.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');
  const end = dots.at(-1);
  const lines = Array.from({ length: Math.floor(top / step) + 1 }, (_, i) => i * step);
  return `<div class="chart" data-points='${JSON.stringify(dots.map(p => [Math.round(p.x), Math.round(p.y), `${shortDate(p.date)}: ${p.value} ${skill.unit}`]))}'>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${skill.name}: ${plural(list.length, 'day')} on the chart, last result ${end.value} ${skill.unit}">
      ${lines.map(v => `<path class="grid" d="M${LEFT} ${y(v)}H${W - RIGHT}"/><text x="${LEFT - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
      ${goal ? `<path class="goal-line" d="M${LEFT} ${y(goal)}H${W - RIGHT}"/><text x="${LEFT + 4}" y="${y(goal) - 5}">Goal ${goal}</text>` : ''}
      <path class="line" d="${path}"/>
      ${(dots.length > 12 ? [end] : dots).map(p => `<circle class="dot" cx="${p.x}" cy="${p.y}" r="5"/>`).join('')}
      <path class="cross" d=""/>
      <text x="${dots[0].x}" y="${H - 6}" text-anchor="${first === last ? 'middle' : 'start'}">${shortDate(list[0].date)}</text>
      ${first === last ? '' : `<text x="${end.x}" y="${H - 6}" text-anchor="end">${shortDate(end.date)}</text>`}
    </svg><output class="tip" hidden></output></div>`;
}

function editResult(result) {
  const t = now();
  const skill = SKILLS.find(s => s.id === (result?.skill ?? chosen));
  const latest = resultsOf(skill.id).at(-1)?.value ?? skill.start;
  openSheet({
    title: result ? `Change ${skill.name.toLowerCase()} result` : `New ${skill.name.toLowerCase()} result`,
    message: result ? 'Saved' : 'Result saved. Well done!',
    fields: [
      { type: 'number', name: 'value', label: skill.unit === 'sec' ? 'How many seconds?' : 'How many reps?', value: result?.value ?? latest, min: 1, most: 999 },
      { type: 'date', name: 'date', label: 'Date', value: result?.date ?? t.key, maxDate: t.key },
      { type: 'text', name: 'note', label: 'Note (if you want)', value: result?.note, placeholder: 'For example: felt tired, new bar', max: 200 },
      ...(result ? [] : [{ type: 'check', name: 'gym', label: 'Mark this day as a gym day', value: true }]),
    ],
    onSave({ value, date, note, gym }) {
      if (result) Object.assign(find('results', result.id), { value, date, note });
      else state.results.push({ id: newId(), skill: skill.id, date, value, note });
      return gym ? setHabit(date, 'gym', true) : save();
    },
    onDelete: result && (() => remove('results', result.id)),
  });
}

function editGoal() {
  const skill = SKILLS.find(s => s.id === chosen);
  openSheet({
    title: `Goal for ${skill.name.toLowerCase()}`,
    note: 'Write 0 if you do not want a goal.',
    message: 'Goal saved',
    fields: [{ type: 'number', name: 'goal', label: skill.unit === 'sec' ? 'Seconds' : 'Reps', value: state.goals[chosen] ?? 0, most: 999 }],
    onSave({ goal }) {
      if (goal) state.goals[skill.id] = goal;
      else delete state.goals[skill.id];
      return save();
    },
  });
}

function steps(skill) {
  const list = STEPS[skill.id];
  if (!list) return '';
  const done = Math.min(list.length, state.steps[skill.id] ?? 0);
  return `<section class="block">
    <div class="block-head"><h2>Steps</h2><span>${done} of ${list.length} done</span></div>
    <ol class="list">${list.map((name, i) => `<li class="${i < done ? 'is-past' : i === done ? 'is-now' : 'is-locked'}">
      <span class="when">${i < done ? `<span class="ok">${icon('check')}</span>` : `Step ${i + 1}`}</span>
      <span class="what"><b>${name}</b></span>
      ${i === done ? `<button class="next" data-do="step" data-by="1" data-key="step-done">${icon('check')}Done</button>` : ''}</li>`).join('')}</ol>
    ${done === list.length ? '<p class="nothing">All steps done. You are amazing! 🎉</p>' : ''}
    ${done ? '<button class="link center" data-do="step" data-by="-1" data-key="step-undo">Undo the last step</button>' : ''}
  </section>`;
}

export const health = {
  render() {
    const t = now();
    const skill = SKILLS.find(s => s.id === chosen);
    const top = best(skill);
    const goal = state.goals[chosen];
    const list = resultsOf(chosen).reverse();
    const short = allResults ? list : list.slice(0, 5);
    const gymDays = weekOf(t.key).filter(d => isDone(d, 'gym'));
    const gym = habit('gym');
    const inRow = gym ? streak(gym, t.key) : 0;
    const gymGoal = gym?.due.length || 3;
    const gymNames = gym?.due.map(d => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d]).join(', ') ?? '';
    return `<header class="top"><span class="chip"><i></i>${gymDays.length} of ${gymGoal} gym days this week</span></header>
    ${headline('A little', 'stronger')}
    <div class="cols"><div class="col"><div class="tiles">
      ${SKILLS.map(s => `<button class="tile ${s.id === chosen ? 'is-chosen' : ''}" data-do="skill" data-id="${s.id}" data-key="skill-${s.id}" aria-pressed="${s.id === chosen}">
        <span class="tile-top">${bigIcon(s.id)}<span class="tile-value">${best(s) || '–'}</span></span>
        <span class="tile-name">${s.name}</span>
        <span class="tile-note">${state.goals[s.id] ? `Goal ${state.goals[s.id]} ${s.unit}` : `Best, ${s.unit}`}</span></button>`).join('')}
    </div>
    <section class="panel">
      <div class="block-head"><h2>${skill.name}</h2><button class="link" data-do="goal" data-key="goal">${goal ? 'Change goal' : 'Set a goal'}</button></div>
      <p class="hero-number"><b>${top || '–'}</b> ${top ? `${skill.unit}, your best` : 'no result yet'}${goal ? `<span>${top >= goal ? 'Goal reached! 🎉' : `${goal - top} to go`}</span>` : ''}</p>
      ${goal ? track(top, goal) : ''}
      ${chart(skill)}
      <button class="pill main wide" data-do="add" data-key="add">${icon('plus')}Add result</button>
    </section></div>
    <div class="col"><section class="block">
      <div class="block-head"><h2>Gym this week</h2><span>${inRow ? `${plural(inRow, 'day')} in a row 🔥` : gymNames}</span></div>
      <div class="week">${weekOf(t.key).map(d => {
        const on = isDone(d, 'gym');
        return `<button class="${on ? 'is-on' : ''}" data-do="gym" data-id="${d}" data-key="gym-${d}" aria-pressed="${on}" ${d > t.key ? 'disabled' : ''} aria-label="Gym on ${dayName(d)}">
          <i style="--part:${on ? 100 : 0}%"><b>${on ? icon('check') : Number(d.slice(8))}</b></i>${dayName(d).slice(0, 3)}</button>`;
      }).join('')}</div>
    </section>
    ${list.length ? `<section class="block">
      <div class="block-head"><h2>Results</h2><span>${skill.name}</span></div>
      <ul class="list">${short.map(r => `<li><button class="row" data-do="edit" data-id="${esc(r.id)}" data-key="r-${esc(r.id)}">
        <span class="when">${shortDate(r.date)}</span><span class="what"><b>${r.value} ${skill.unit}</b>${r.note ? `<small>${esc(r.note)}</small>` : ''}</span>
        ${r.value === top ? '<span class="tag live">Best</span>' : ''}${icon('more')}</button></li>`).join('')}</ul>
      ${list.length > 5 ? `<button class="link center" data-do="all" data-key="all">${allResults ? 'Show less' : `Show all ${list.length}`}</button>` : ''}
    </section>` : ''}
    ${steps(skill)}</div></div>`;
  },

  act(button) {
    const { do: action, id } = button.dataset;
    if (action === 'skill') { chosen = id; allResults = false; }
    if (action === 'goal') editGoal();
    if (action === 'add') editResult();
    if (action === 'edit') editResult(find('results', id));
    if (action === 'all') allResults = !allResults;
    if (action === 'step') {
      const count = Math.max(0, (state.steps[chosen] ?? 0) + Number(button.dataset.by));
      if (count) state.steps[chosen] = Math.min(STEPS[chosen].length, count);
      else delete state.steps[chosen];
      return save() && (button.dataset.by === '1' ? 'Step done. The next one is open!' : true);
    }
    if (action === 'gym') return toggleHabit(id, 'gym');
    return true;
  },
};

// Touch the chart to read a point
export function readChart(event) {
  const box = event.target.closest?.('.chart');
  if (!box) return;
  const list = JSON.parse(box.dataset.points);
  const area = box.querySelector('svg').getBoundingClientRect();
  const scale = area.width / W;
  const at = (event.clientX - area.left) / scale;
  const [x, y, label] = list.reduce((a, b) => (Math.abs(b[0] - at) < Math.abs(a[0] - at) ? b : a));
  box.querySelector('.cross').setAttribute('d', `M${x} ${TOP}V${H - BOTTOM}`);
  const tip = box.querySelector('.tip');
  tip.hidden = false;
  tip.textContent = label;
  const half = tip.offsetWidth / 2;
  tip.style.left = Math.min(area.width - half, Math.max(half, x * scale)) + 'px';
  tip.style.top = Math.max(0, y * scale - 44) + 'px';
}
