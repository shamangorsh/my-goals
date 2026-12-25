import { weekday, weekOf, addDays, toMinutes } from './time.js';
import { state, isDone } from './store.js';

// Habits live in the saved data, so they can be changed in Settings
export const habits = () => state.habits.filter(h => !h.off);
export const habit = id => state.habits.find(h => h.id === id);

// A rest day (sick, travel) never breaks a streak
export const isRest = day => Boolean(state.days[day]?.rest);

// On a free day the habit is optional: it can add to the streak, but never break it
export const isFree = (h, day) => !h.due.includes(weekday(day)) || isRest(day);

// Habits that count on this day: free habits count only when they are done
export function dayCount(day) {
  const done = habits().filter(h => isDone(day, h.id)).length;
  const total = habits().filter(h => !isFree(h, day) || isDone(day, h.id)).length;
  return { done, total };
}

const firstDay = () => Object.keys(state.days).sort()[0];

export function streak(h, today) {
  const first = firstDay();
  if (!first) return 0;
  let count = 0;
  let day = isDone(today, h.id) ? today : addDays(today, -1); // today is not over yet
  for (; day >= first; day = addDays(day, -1)) {
    if (isDone(day, h.id)) count++;
    else if (!isFree(h, day)) break;
  }
  return count;
}

// The longest streak ever
export function bestStreak(h, today) {
  let best = 0;
  let run = 0;
  for (let day = firstDay() ?? today; day <= today; day = addDays(day, 1)) {
    if (isDone(day, h.id)) best = Math.max(best, ++run);
    else if (!isFree(h, day) && day !== today) run = 0;
  }
  return best;
}

// Which plan this day uses: Settings → My day
export function dayType(day) {
  const d = weekday(day);
  if (d === 6) return 'sat';
  if (d === 0) return 'sun';
  return habit('gym')?.due.includes(d) ? 'gym' : 'swim';
}

// One plan is used for several work days, so an activity is hidden on the free days of its habit.
// Saturday and Sunday have their own plans, and extra gym on "other work days" was added on purpose: these stay.
export function isPlanned(it, day) {
  const h = habit(it.habit);
  const type = dayType(day);
  if (!h || h.off || !h.due.length || type === 'sat' || type === 'sun' || (h.id === 'gym' && type === 'swim')) return true;
  return h.due.includes(weekday(day));
}

export function scheduleFor(day) {
  const list = state.plan[dayType(day)].filter(it => isPlanned(it, day)).map(it => ({
    ...it,
    habit: habit(it.habit) && !habit(it.habit).off ? it.habit : '',
    time: it.start ? (it.end ? `${it.start} – ${it.end}` : it.start) : 'Any time',
  }));
  if (!list.length) return [{ start: '', end: '', title: 'Free day', note: 'Nothing is planned', art: 'iris', habit: '', time: 'Any time' }];
  const timed = list.filter(it => it.start).sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
  return [...timed, ...list.filter(it => !it.start)];
}

// Which activity is on now, and which one is next
export function position(list, minutes) {
  let current = -1;
  let next = -1;
  list.forEach((it, i) => {
    if (!it.start) return;
    const start = toMinutes(it.start);
    const following = list[i + 1]?.start;
    const end = it.end ? toMinutes(it.end) : following ? toMinutes(following) : 24 * 60;
    if (minutes >= start && minutes < end) current = i;
    if (next < 0 && start > minutes) next = i;
  });
  return { current, next };
}

// Progress of the 3 main goals, for this week (Monday to Sunday)
export function weekGoals(today) {
  const week = weekOf(today);
  const count = id => week.filter(day => isDone(day, id)).length;
  const days = id => habit(id)?.due.length || 7;
  const posted = state.videos.filter(v => week.includes(v.postedOn)).length;
  return [
    { icon: 'blog', name: 'Blog', value: posted, goal: 3, unit: 'videos' },
    { icon: 'gym', name: 'Gym', value: count('gym'), goal: days('gym'), unit: 'days' },
    { icon: 'languages', name: 'Languages', value: count('languages'), goal: days('languages'), unit: 'days' },
  ];
}
