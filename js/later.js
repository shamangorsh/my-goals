import { state, save, newId, find, remove } from './store.js';
import { bigIcon } from './art.js';
import { habit } from './data.js';
import { esc, headline, addButton, openSheet, plural } from './ui.js';

const PHOTOS = ['today', 'blog', 'studies', 'health', 'later'];

function edit(idea) {
  const linked = Boolean(idea?.habit && habit(idea.habit));
  openSheet({
    title: idea ? 'Change idea' : 'New idea for later', message: idea ? 'Saved' : 'Idea added',
    fields: [
      { type: 'text', name: 'title', label: 'Idea', value: idea?.title, max: 60, required: true },
      { type: 'area', name: 'note', label: 'Notes', value: idea?.note, placeholder: 'Links, first steps, prices...' },
      { type: 'check', name: 'started', label: 'I started this', value: idea?.started },
      ...(linked ? [] : [{ type: 'check', name: 'toHabit', label: 'Make it a daily habit on the Today page', value: false }]),
    ],
    note: linked ? 'This idea is one of your habits now. You can change its days in Settings.' : '',
    onSave({ toHabit, ...values }) {
      const l = idea ? find('later', idea.id) : { id: newId(), icon: 'idea', habit: '' };
      Object.assign(l, values);
      if (!idea) state.later.push(l);
      if (toHabit) {
        // The idea moves into the real goals: a new habit for work days
        l.habit = 'h' + newId();
        l.started = true;
        state.habits.push({ id: l.habit, name: l.title, note: '', due: [1, 2, 3, 4, 5], off: false, icon: l.icon });
      }
      return save() && (toHabit ? 'It is a habit now. Look at the Today page!' : true);
    },
    onDelete: idea && (() => remove('later', idea.id)),
  });
}

export const later = {
  render: () => `<header class="top"><span class="chip"><i></i>${plural(state.later.length, 'idea')} for the future</span></header>
    ${headline('Not now,', 'but later')}
    <section class="block first">
      <div class="block-head center on-photo"><h2>Ideas</h2>${addButton('new', 'Add an idea')}</div>
      ${state.later.length ? `<div class="tiles photo-grid">${state.later.map((l, i) => `
        <button class="tile photo" data-do="edit" data-id="${esc(l.id)}" data-key="l-${esc(l.id)}" style="background-image:url(img/page-${PHOTOS[i % PHOTOS.length]}.webp)">
          <span class="photo-top">${bigIcon(l.icon)}${l.habit && habit(l.habit) ? '<span class="tag live">Habit</span>' : l.started ? '<span class="tag live">Started</span>' : ''}</span>
          <span class="photo-text"><span class="tile-name">${esc(l.title)}</span><span class="tile-note">${esc(l.note) || 'Tap to add notes'}</span></span>
        </button>`).join('')}</div>` : '<p class="nothing">No ideas yet.</p>'}
    </section>`,

  act(button) {
    const { do: action, id } = button.dataset;
    if (action === 'new') edit();
    if (action === 'edit') edit(find('later', id));
    return true;
  },
};
