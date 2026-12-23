// Saigon time is always UTC+7 (no summer time), so we add 7 hours
// and then read the clock with the "UTC" functions.
const SAIGON = 7 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'];

const pad = n => String(n).padStart(2, '0');

export function now() {
  const d = new Date(Date.now() + SAIGON);
  return {
    key: d.toISOString().slice(0, 10),               // "2026-12-22"
    minutes: d.getUTCHours() * 60 + d.getUTCMinutes(), // minutes from midnight
    hour: d.getUTCHours(),
    clock: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`,
  };
}

const parse = key => new Date(key + 'T00:00:00Z');

export const addDays = (key, n) =>
  new Date(parse(key).getTime() + n * DAY).toISOString().slice(0, 10);

export const weekday = key => parse(key).getUTCDay(); // 0 = Sunday
export const dayName = key => DAYS[weekday(key)];

export function niceDate(key) {
  const d = parse(key);
  return `${DAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

export function shortDate(key) { // "22 Dec"
  const d = parse(key);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()].slice(0, 3)}`;
}
export const monthName = key => MONTHS[parse(key).getUTCMonth()];
export const dayNumber = key => parse(key).getTime() / DAY; // to measure time between dates

// The 7 days of the week that contains this day, Monday first
export function weekOf(key) {
  const monday = addDays(key, -((weekday(key) + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export const toMinutes = hhmm => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

// ---------- Months ("2026-12") ----------
export const monthOf = key => key.slice(0, 7);
export function monthDays(month) {
  const [y, m] = month.split('-').map(Number);
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return Array.from({ length: count }, (_, i) => `${month}-${pad(i + 1)}`);
}
export function addMonths(month, n) {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
}
export const monthTitle = month => `${MONTHS[Number(month.slice(5)) - 1]} ${month.slice(0, 4)}`;
