import { now, addDays, weekOf, monthName, shortDate, monthOf } from './time.js';
import { state, save, newId, find, remove, setHabit, isDone } from './store.js';
import { icon, bigIcon } from './art.js';
import { esc, headline, track, addButton, filters, openSheet, plural, hours } from './ui.js';

export const LANGUAGES = [
  { id: 'japanese', name: 'Japanese', note: '30 minutes a day', goal: 30 },
  { id: 'english', name: 'English', note: 'Writing and YouTube' },
  { id: 'vietnamese', name: 'Vietnamese', note: 'For daily life' },
];
const SHELVES = [{ id: 'reading', name: 'Reading' }, { id: 'want', name: 'To read' }, { id: 'done', name: 'Done' }];
let shelf = 'reading';

export const minutes = (day, language) => state.study[day]?.[language] ?? 0;

export function setMinutes(day, language, value) {
  const all = state.study[day] ??= {};
  const before = Object.keys(all).length;
  if (value > 0) all[language] = Math.min(1440, value);
  else delete all[language];
  const after = Object.keys(all).length;
  if (!after) delete state.study[day];
  // Study time also marks "Languages" on the Today page.
  // When the minutes go back to 0, only a mark made this way is removed: a mark made by hand stays.
  if (after && !isDone(day, 'languages')) return setHabit(day, 'languages', true, true);
  if (!after && before && state.days[day]?.byStudy) return setHabit(day, 'languages', false);
  return save();
}

export function studyStreak(language, today) {
  let day = minutes(today, language) ? today : addDays(today, -1);
  let count = 0;
  while (minutes(day, language)) { count++; day = addDays(day, -1); }
  return count;
}

export const monthMinutes = (language, today) => Object.entries(state.study)
  .reduce((sum, [day, x]) => sum + (monthOf(day) === monthOf(today) ? x[language] ?? 0 : 0), 0);

export const booksThisMonth = today => state.books.filter(b => b.doneOn?.slice(0, 7) === today.slice(0, 7)).length;

function editMinutes(language) {
  const t = now();
  openSheet({
    title: `${language.name} minutes`, message: 'Saved',
    note: 'Change the date to fix an earlier day.',
    fields: [
      { type: 'number', name: 'value', label: 'Minutes on that day', value: minutes(t.key, language.id), most: 1440 },
      { type: 'date', name: 'date', label: 'Date', value: t.key, maxDate: t.key },
    ],
    onSave: ({ value, date }) => setMinutes(date, language.id, value),
  });
}

// "120 of 400 pages" or "3 h 25 min listened". Empty when nothing is written yet.
function bookProgress(b) {
  if (!(b.read || b.total) || b.status === 'want') return '';
  if (b.unit === 'min') return b.total ? `${hours(b.read)} of ${hours(b.total)}` : `${hours(b.read)} listened`;
  return b.total ? `${b.read} of ${b.total} pages` : `${b.read} pages read`;
}

function editBook(book) {
  const t = now();
  const inUnit = (unit, value) => ((book?.unit ?? 'pages') === unit ? value ?? 0 : 0);
  const all = 'How much is in the whole book (0 = I do not know)';
  openSheet({
    title: book ? 'Change book' : 'New book', message: book ? 'Saved' : 'Book added',
    fields: [
      { type: 'text', name: 'title', label: 'Title', value: book?.title, required: true },
      { type: 'text', name: 'author', label: 'Author', value: book?.author },
      { type: 'choice', name: 'status', label: 'Where is it?', value: book?.status ?? 'want', options: SHELVES },
      ...(book?.status === 'done' ? [{ type: 'date', name: 'doneOn', label: 'Finished on', value: book.doneOn ?? t.key, maxDate: t.key }] : []),
      { type: 'choice', name: 'unit', label: 'I count in', value: book?.unit ?? 'pages', options: [{ id: 'pages', name: 'Pages' }, { id: 'min', name: 'Hours (audiobook)' }] },
      { type: 'number', name: 'read', label: 'How much is done', value: inUnit('pages', book?.read), most: 99999, when: ['unit', 'pages'] },
      { type: 'number', name: 'total', label: all, value: inUnit('pages', book?.total), most: 99999, when: ['unit', 'pages'] },
      { type: 'duration', name: 'heard', label: 'How much is done', value: inUnit('min', book?.read), when: ['unit', 'min'] },
      { type: 'duration', name: 'long', label: all, value: inUnit('min', book?.total), when: ['unit', 'min'] },
      { type: 'choice', name: 'rating', label: 'How was it?', value: String(book?.rating ?? 0), options: [{ id: '0', name: 'No mark' }, ...[1, 2, 3, 4, 5].map(n => ({ id: String(n), name: String(n) }))] },
      { type: 'area', name: 'review', label: 'My review', value: book?.review, placeholder: 'What did you like? Who should read it?' },
      { type: 'area', name: 'note', label: 'Notes', value: book?.note, placeholder: 'Ideas, quotes, what you felt...' },
    ],
    onSave({ title, author, status, doneOn, rating, note, review, unit, heard, long, ...pages }) {
      const [read, total] = unit === 'min' ? [heard, long] : [pages.read, pages.total];
      if (total && read > total) return { error: 'The done part is bigger than the whole book.' };
      const b = book ? find('books', book.id) : { id: newId(), doneOn: null };
      Object.assign(b, { title, author, status, note, review, unit, read, total, rating: Number(rating), doneOn: status === 'done' ? doneOn ?? b.doneOn ?? t.key : null });
      if (!book) state.books.unshift(b);
      shelf = status;
      return save();
    },
    onDelete: book && (() => remove('books', book.id)),
  });
}

function editCourse(course) {
  openSheet({
    title: course ? 'Change topic' : 'New topic', message: course ? 'Saved' : 'Topic added',
    fields: [
      { type: 'text', name: 'title', label: 'Topic', value: course?.title, placeholder: 'For example: Psychology', required: true },
      { type: 'number', name: 'watched', label: 'Videos watched', value: course?.watched ?? 0 },
    ],
    onSave(values) {
      if (course) Object.assign(find('courses', course.id), values);
      else state.courses.push({ id: newId(), ...values });
      return save();
    },
    onDelete: course && (() => remove('courses', course.id)),
  });
}

export const studies = {
  render() {
    const t = now();
    const week = weekOf(t.key);
    const total = LANGUAGES.reduce((sum, l) => sum + minutes(t.key, l.id), 0);
    const books = booksThisMonth(t.key);
    const list = state.books.filter(b => b.status === shelf);
    return `<header class="top"><span class="chip"><i></i>${total ? `${total} min of languages today` : 'No study time yet today'}</span></header>
    ${headline('Little', 'by little')}
    <div class="cols"><div class="col"><section class="panel">
      <div class="block-head"><h2>Languages</h2><span>Today</span></div>
      ${LANGUAGES.map(l => {
        const today = minutes(t.key, l.id);
        const sum = week.reduce((n, d) => n + minutes(d, l.id), 0);
        const inRow = studyStreak(l.id, t.key);
        return `<div class="language">
          <button class="language-main" data-do="minutes" data-id="${l.id}" data-key="min-${l.id}" aria-label="Change ${l.name} minutes">
            ${bigIcon(l.id)}<span class="what"><b>${l.name}</b><small>${inRow ? `${plural(inRow, 'day')} in a row 🔥` : l.note}</small></span></button>
          <button class="next" data-do="plus" data-id="${l.id}" data-key="plus-${l.id}" aria-label="Add 10 minutes of ${l.name}">${icon('plus')}10 min</button>
          ${track(today, l.goal ?? 30)}
          <small class="language-end"><span>${today}${l.goal ? ` of ${l.goal}` : ''} min today</span><span>${sum} min this week</span></small></div>`;
      }).join('')}
      <p class="muted">In ${monthName(t.key)}: ${LANGUAGES.map(l => `${l.name} ${monthMinutes(l.id, t.key)} min`).join(', ')}</p>
    </section></div>
    <div class="col"><section class="block">
      <div class="block-head center"><h2>Books</h2><span>${books} done in ${monthName(t.key)}, goal 1–2</span>${addButton('new-book', 'Add a book')}</div>
      ${filters(SHELVES.map(s => ({ ...s, count: state.books.filter(b => b.status === s.id).length })), shelf)}
      ${list.length ? `<ul class="list">${list.map(b => `<li><button class="row" data-do="book" data-id="${esc(b.id)}" data-key="b-${esc(b.id)}">
          <span class="what"><b>${esc(b.title)}</b><small>${esc([b.author, b.doneOn && `finished ${shortDate(b.doneOn)}`, b.rating && `${b.rating} of 5`].filter(Boolean).join(', '))}</small>
            ${bookProgress(b) ? `<small class="pages">${bookProgress(b)}${b.total ? ` · ${Math.round(b.read / b.total * 100)}%` : ''}</small>${b.total ? `<span class="track"><i style="width:${Math.min(100, b.read / b.total * 100)}%"></i></span>` : ''}` : ''}
            ${b.review ? `<small class="note review">${esc(b.review)}</small>` : ''}
            ${b.note ? `<small class="note">${esc(b.note)}</small>` : ''}</span></button>
          ${b.status === 'done' ? `<span class="ok">${icon('check')}</span>`
            : `<button class="next" data-do="move-book" data-id="${esc(b.id)}" data-key="mb-${esc(b.id)}">${b.status === 'want' ? 'Start' : 'Finish'}</button>`}</li>`).join('')}</ul>`
        : `<p class="nothing">${shelf === 'want' ? 'Add the books you want to read.' : 'Nothing here yet.'}</p>`}
    </section>
    <section class="block">
      <div class="block-head center"><h2>Crash Course</h2>${addButton('new-course', 'Add a Crash Course topic')}</div>
      ${state.courses.length ? `<ul class="list">${state.courses.map(c => `<li><button class="row" data-do="course" data-id="${esc(c.id)}" data-key="c-${esc(c.id)}">
          <span class="what"><b>${esc(c.title)}</b><small>${plural(c.watched, 'video')} watched</small></span></button>
          <button class="next" data-do="watched" data-id="${esc(c.id)}" data-key="w-${esc(c.id)}" aria-label="One more video watched: ${esc(c.title)}">${icon('plus')}1 video</button></li>`).join('')}</ul>`
        : '<p class="nothing">Add your first topic.</p>'}
    </section></div></div>`;
  },

  act(button) {
    const { do: action, id } = button.dataset;
    const t = now();
    if (action === 'filter') shelf = id;
    if (action === 'plus') return setMinutes(t.key, id, minutes(t.key, id) + 10);
    if (action === 'minutes') editMinutes(LANGUAGES.find(l => l.id === id));
    if (action === 'new-book') editBook();
    if (action === 'book') editBook(find('books', id));
    if (action === 'move-book') {
      const book = find('books', id);
      if (book.status === 'want') book.status = 'reading';
      else Object.assign(book, { status: 'done', doneOn: t.key, read: book.total || book.read });
      return save() && (book.status === 'done' ? 'Finished! 🎉' : 'Moved to Reading');
    }
    if (action === 'new-course') editCourse();
    if (action === 'course') editCourse(find('courses', id));
    if (action === 'watched') { find('courses', id).watched++; return save(); }
    return true;
  },
};
