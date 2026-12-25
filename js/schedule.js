// "Schedule" page: what is planned for the next 7 days, or for a whole month.
// It only reads the plan from Settings → My day, so nothing has to be written twice.
import { now, niceDate, shortDate, dayName, weekday, addDays, monthOf, monthDays, addMonths, monthTitle } from './time.js';
import { state, isDone } from './store.js';
import { habits, habit, scheduleFor } from './data.js';
import { icon } from './art.js';
import { esc, headline, filters, cols } from './ui.js';

let kind = 'week';  // or 'month'
let show = 'habits'; // 'habits', 'all' or the id of one habit
let from = 0;       // the week starts this many days from today
let month = null;   // "2026-12" (null = this month)
let picked = null;  // day picked in the calendar (null = today)

const ICONS = ['gym', 'blog', 'languages', 'walk', 'reading', 'sleep'];
const habitIcon = id => icon(ICONS.includes(habit(id)?.icon) ? habit(id).icon : 'later');

// Everything for one day: the day plan, videos to film, and habits of this day that have no time yet
export function dayPlan(day) {
  const list = scheduleFor(day);
  const films = state.videos.filter(v => v.status < 2 && v.planDate === day)
    .map(v => ({ start: '', end: '', title: v.title, note: 'Film this video', habit: habit('blog')?.off ? '' : 'blog' }));
  const open = habits().filter(h => h.id !== 'sleep' && h.due.includes(weekday(day)) && ![...list, ...films].some(it => it.habit === h.id))
    .map(h => ({ start: '', end: '', title: h.name, note: h.note, habit: h.id, noTime: true }));
  return [...list, ...films, ...open];
}

const fits = it => show === 'all' || (show === 'habits' ? it.habit : it.habit === show);

const items = (list, day) => `<ul>${list.map(it => `<li>
  <span class="when">${it.start ? `${it.start}${it.end ? `<span class="until"> – ${it.end}</span>` : ''}` : 'Any time'}</span>
  <span class="what"><b>${esc(it.title)}</b>${it.note ? `<small>${esc(it.note)}</small>` : ''}</span>
  ${it.habit && isDone(day, it.habit) ? `<span class="ok">${icon('check')}<span class="hide">Done</span></span>` : ''}</li>`).join('')}</ul>`;

const arrows = (action, before, after) => `
  <button class="round small" data-do="${action}" data-by="-1" data-key="${action}-prev" aria-label="${before}">${icon('left')}</button>
  <button class="round small" data-do="${action}" data-by="1" data-key="${action}-next" aria-label="${after}">${icon('right')}</button>`;

function week(days, today) {
  return `<section class="block">
    <div class="block-head center on-flower"><h2>${shortDate(days[0])} – ${shortDate(days[6])}</h2>${arrows('week', 'Week before', 'Week after')}</div>
    <div class="agenda">${days.map(d => {
      const list = dayPlan(d).filter(fits);
      return `<section class="${d === today ? 'is-today' : ''}">
        <h3><span>${d === today ? 'Today' : dayName(d)}</span><small>${shortDate(d)}</small></h3>
        ${list.length ? items(list, d) : '<p class="muted">Nothing is planned</p>'}</section>`;
    }).join('')}</div>
  </section>`;
}

function calendar(days, day, today) {
  const blanks = (weekday(days[0]) + 6) % 7; // Monday first
  const one = show !== 'all' && show !== 'habits';
  const used = [...new Set(days.flatMap(d => dayPlan(d).map(it => it.habit)).filter(Boolean))];
  return `<section class="block">
    <div class="block-head center on-flower"><h2>${monthTitle(month)}</h2>${arrows('month', 'Month before', 'Month after')}</div>
    <div class="planner">
      ${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<span>${d}</span>`).join('')}
      ${'<span></span>'.repeat(blanks)}
      ${days.map(d => {
        const list = dayPlan(d).filter(it => it.habit && (!one || it.habit === show));
        const ids = [...new Set(list.map(it => it.habit))];
        return `<button class="${d === day ? 'is-picked' : ''} ${d === today ? 'is-today' : ''} ${one && !list.length ? 'is-empty' : ''}" data-do="pick" data-day="${d}" data-key="day-${d}" aria-pressed="${d === day}" aria-label="${niceDate(d)}">
          <b>${Number(d.slice(8))}</b><span class="marks">${one && list[0]?.start ? list[0].start : ids.map(habitIcon).join('')}</span></button>`;
      }).join('')}
      ${one ? '' : `<p class="legend">${used.map(id => `<span>${habitIcon(id)}<span>${esc(habit(id).name)}</span></span>`).join('')}</p>`}
    </div>
  </section>`;
}

const dayPanel = day => `<section class="panel agenda-day"><div class="block-head"><h2>${niceDate(day)}</h2></div>${items(dayPlan(day), day)}</section>`;

const hint = days => (days.some(d => dayPlan(d).some(it => it.noTime && fits(it)))
  ? '<p class="nothing hint">"Any time" means that this habit has no time in your plan yet. <a class="link" href="#settings" data-key="to-plan">Add a time in Settings</a></p>' : '');

export const schedule = {
  render() {
    const today = now().key;
    month ??= monthOf(today);
    if (!['all', 'habits'].includes(show) && !habits().some(h => h.id === show)) show = 'habits';
    const days = kind === 'week' ? Array.from({ length: 7 }, (_, i) => addDays(today, from + i)) : monthDays(month);
    const day = picked ?? (monthOf(today) === month ? today : days[0]);
    const all = days.flatMap(dayPlan);
    const list = [
      { id: 'habits', name: 'All habits', count: all.filter(it => it.habit).length },
      ...(kind === 'week' ? [{ id: 'all', name: 'Whole day', count: all.length }] : []),
      ...habits().filter(h => h.id !== 'sleep').map(h => ({ id: esc(h.id), name: esc(h.name), count: all.filter(it => it.habit === h.id).length })),
    ];
    return `<header class="top"><a class="chip" href="#today" data-key="back">${icon('left')}Today</a></header>
      ${headline('Day', 'by day')}
      <div class="switch">${[['week', 'Week'], ['month', 'Month']].map(([id, name]) => `<button data-do="kind" data-id="${id}" data-key="kind-${id}" aria-pressed="${kind === id}">${name}</button>`).join('')}</div>
      ${filters(list, show)}
      ${kind === 'week' ? week(days, today) : cols('wide-left', calendar(days, day, today), dayPanel(day))}
      ${hint(days)}`;
  },

  act(button) {
    const { do: action, id, day, by } = button.dataset;
    if (action === 'kind') { kind = id; if (kind === 'month' && show === 'all') show = 'habits'; }
    if (action === 'filter') show = id;
    if (action === 'week') from += 7 * Number(by);
    if (action === 'month') { month = addMonths(month, Number(by)); picked = null; }
    if (action === 'pick') picked = day;
    return true;
  },
};
