// "My month" page: big goals, a calendar to mark past days, the month in numbers, all week reviews
import { now, niceDate, shortDate, weekday, weekOf, addDays, monthOf, monthDays, addMonths, monthTitle } from './time.js';
import { state, isDone, toggleHabit, setHabit } from './store.js';
import { habits, isFree, isRest, dayCount, bestStreak } from './data.js';
import { SKILLS, best } from './health.js';
import { icon } from './art.js';
import { esc, headline, track, plural } from './ui.js';
import { habitTiles, restButton, editReview } from './today.js';

let month = null;   // "2026-12" (null = this month)
let picked = null;  // day picked in the calendar

const HALF_YEAR = 3 * 26; // 3 videos a week for 6 months
const hours = min => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}`);
const studyMinutes = days => days.reduce((sum, d) => sum + Object.values(state.study[d] ?? {}).reduce((a, b) => a + b, 0), 0);

function bigGoals(today) {
  const year = today.slice(0, 4);
  const pull = SKILLS.find(s => s.id === 'pullups');
  const top = best(pull);
  const goal = state.goals.pullups;
  const posted = state.videos.filter(v => v.status === 4).length;
  const books = state.books.filter(b => b.doneOn?.startsWith(year)).length;
  const study = studyMinutes(Object.keys(state.study).filter(d => d.startsWith(year)));
  const row = (name, value, bar) => `<div class="long"><span><b>${name}</b><span>${value}</span></span>${bar}</div>`;
  return `<section class="panel">
    <div class="block-head"><h2>Big goals</h2><span>The long way</span></div>
    ${row('Pull-ups', goal ? `${top} now, goal ${goal}` : `${top} now`, goal ? track(top - pull.start, goal - pull.start) : '')}
    ${row('Blog', `${posted} of ${HALF_YEAR} videos in 6 months`, track(posted, HALF_YEAR))}
    ${row('Books', `${books} of 12 in ${year}`, track(books, 12))}
    ${row('Languages', `${hours(study)} in ${year}`, '')}
  </section>`;
}

function calendar(today) {
  const days = monthDays(month);
  const blanks = (weekday(days[0]) + 6) % 7; // Monday first
  return `<section class="block">
    <div class="block-head center">
      <h2>${monthTitle(month)}</h2>
      <button class="round small" data-do="month" data-by="-1" data-key="month-prev" aria-label="Month before">${icon('left')}</button>
      <button class="round small" data-do="month" data-by="1" data-key="month-next" aria-label="Month after" ${month >= monthOf(today) ? 'disabled' : ''}>${icon('right')}</button>
    </div>
    <div class="week month">
      ${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<span>${d}</span>`).join('')}
      ${'<span></span>'.repeat(blanks)}
      ${days.map(d => {
        const { done, total } = dayCount(d);
        return `<button class="${d === picked ? 'is-picked' : ''} ${isRest(d) ? 'is-rest' : ''}" data-do="pick" data-day="${d}" data-key="day-${d}"
          ${d > today ? 'disabled' : ''} aria-pressed="${d === picked}" aria-label="${niceDate(d)}, ${done} of ${total} habits done${isRest(d) ? ', rest day' : ''}">
          <i style="--part:${total ? done / total * 100 : 0}%"><b>${Number(d.slice(8))}</b></i></button>`;
      }).join('')}
    </div>
    ${picked && monthOf(picked) === month ? `
      <div class="block-head"><h3>${niceDate(picked)}</h3><span>${dayCount(picked).done} of ${dayCount(picked).total} done</span></div>
      <div class="row-links">${restButton(picked)}</div>
      ${habitTiles(picked, today)}`
      : '<p class="nothing">Tap a day to see it or to fix it.</p>'}
  </section>`;
}

function summary(today) {
  const days = monthDays(month).filter(d => d <= today);
  const posted = state.videos.filter(v => v.postedOn && monthOf(v.postedOn) === month).length;
  const books = state.books.filter(b => b.doneOn && monthOf(b.doneOn) === month).length;
  const rest = days.filter(isRest).length;
  const stat = (value, name) => `<div class="stat"><b>${value}</b><span>${name}</span></div>`;
  return `<section class="panel">
    <div class="block-head"><h2>This month in numbers</h2></div>
    <div class="stats">
      ${stat(days.filter(d => isDone(d, 'gym')).length, 'gym days')}
      ${stat(posted, 'videos posted')}
      ${stat(hours(studyMinutes(days)), 'of languages')}
      ${stat(books, books === 1 ? 'book finished' : 'books finished')}
    </div>
    ${habits().map(h => {
      const done = days.filter(d => isDone(d, h.id)).length;
      const planned = days.filter(d => !isFree(h, d) || isDone(d, h.id)).length;
      const top = bestStreak(h, today);
      return `<div class="long"><span><b>${esc(h.name)}</b><span>${done} of ${plural(planned, 'day')}${top ? ` · best ${top} in a row` : ''}</span></span>${track(done, planned)}</div>`;
    }).join('')}
    ${rest ? `<p class="muted">${plural(rest, 'rest day')} this month. Rest is part of the plan 🌿</p>` : ''}
  </section>`;
}

function reviews(today) {
  const mondays = [...new Set(monthDays(month).map(d => weekOf(d)[0]))].filter(m => m <= today).reverse();
  const text = (name, x) => (x ? `<dt>${name}</dt><dd>${esc(x)}</dd>` : '');
  return `<section class="panel">
    <div class="block-head"><h2>Week reviews</h2></div>
    ${mondays.map(m => {
      const r = state.reviews[m];
      const name = `${shortDate(m)} – ${shortDate(addDays(m, 6))}`;
      return r
        ? `<details><summary>${name}</summary><dl>${text('What went well', r.good)}${text('What to change', r.change)}</dl>
            <button class="link" data-do="review" data-day="${m}" data-key="review-${m}">Change this review</button></details>`
        : `<div class="review-empty"><span>${name}</span><button class="link" data-do="review" data-day="${m}" data-key="review-${m}">Write</button></div>`;
    }).join('')}
  </section>`;
}

export const progress = {
  render() {
    const t = now();
    month ??= monthOf(t.key);
    return `<header class="top"><a class="chip" href="#today" data-key="back">${icon('left')}Today</a></header>
      ${headline('Step', 'by step')}
      ${bigGoals(t.key)}
      ${calendar(t.key)}
      ${summary(t.key)}
      ${reviews(t.key)}`;
  },

  act(button) {
    const { do: action, day, id, by } = button.dataset;
    if (action === 'habit') return toggleHabit(day, id);
    if (action === 'rest') return setHabit(day, 'rest', !isRest(day));
    if (action === 'pick') picked = picked === day ? null : day;
    if (action === 'month') { month = addMonths(month, Number(by)); picked = null; }
    if (action === 'review') editReview(day);
    return true;
  },
};
