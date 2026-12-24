import { now, shortDate, weekOf } from './time.js';
import { state, save, newId, find, remove } from './store.js';
import { icon } from './art.js';
import { esc, headline, track, addButton, filters, openSheet } from './ui.js';

export const STATUSES = ['Idea', 'Script', 'Filmed', 'Edited', 'Posted'];
const PILLARS = [
  { id: 'moves', name: 'Calisthenics' },
  { id: 'making', name: 'Making things' },
  { id: 'sea', name: 'Life by the sea' },
  { id: 'languages', name: 'Languages' },
];
const PLATFORMS = [{ id: 'tiktok', name: 'TikTok' }, { id: 'shorts', name: 'Shorts' }, { id: 'vk', name: 'VK Clips' }];
const FIRST_POST = 10;     // film 10 videos before the first post
const HALF_YEAR = 3 * 26;  // 3 videos a week for 6 months
let filter = 'all';
let query = '';

export function counts(today) {
  const week = weekOf(today);
  return {
    week: state.videos.filter(v => week.includes(v.postedOn)).length,
    filmed: state.videos.filter(v => v.status >= 2).length,
    posted: state.videos.filter(v => v.status === 4).length,
    byStatus: STATUSES.map((_, i) => state.videos.filter(v => v.status === i).length),
  };
}

export function setStatus(video, status, today) {
  video.status = status;
  video.postedOn = status === 4 ? video.postedOn ?? today : null;
}

function edit(video) {
  const t = now();
  openSheet({
    title: video ? 'Change video' : 'New video idea',
    message: video ? 'Saved' : 'Idea added',
    fields: [
      { type: 'area', name: 'title', label: 'What is the video about?', value: video?.title, placeholder: 'For example: my morning by the sea', required: true },
      { type: 'text', name: 'hook', label: 'First sentence (the hook)', value: video?.hook, placeholder: 'What do you say in the first 3 seconds?', max: 200 },
      { type: 'choice', name: 'pillar', label: 'Topic', value: video ? video.pillar : 'sea', options: PILLARS },
      { type: 'choice', name: 'status', label: 'Step', value: String(video?.status ?? 0), options: STATUSES.map((name, i) => ({ id: String(i), name })) },
      ...(video?.status === 4 ? [{ type: 'date', name: 'postedOn', label: 'Posted on', value: video.postedOn ?? t.key, maxDate: t.key }] : []),
      { type: 'date', name: 'planDate', label: 'Film it on (you can leave it empty)', value: video?.planDate ?? '', optional: true },
      { type: 'checks', name: 'on', label: 'Already posted on', value: video?.on ?? [], options: PLATFORMS },
      { type: 'check', name: 'top', label: 'Important: show it first', value: video?.top },
      { type: 'area', name: 'note', label: 'Notes', value: video?.note, placeholder: 'Script, places, music...' },
    ],
    onSave({ title, hook, pillar, status, postedOn, planDate, on, top, note }) {
      const v = video ? find('videos', video.id) : { id: newId(), postedOn: null };
      Object.assign(v, { title, hook, pillar, note, top, on, planDate: planDate || null });
      if (postedOn) v.postedOn = postedOn;
      setStatus(v, Number(status), t.key);
      if (!video) { state.videos.unshift(v); filter = 'all'; }
      return save();
    },
    onDelete: video && (() => remove('videos', video.id)),
  });
}

const words = v => `${v.title} ${v.hook} ${v.note}`.toLowerCase();
const matches = v => words(v).includes(query.trim().toLowerCase());

const card = v => `<li class="video" data-words="${esc(words(v))}" ${matches(v) ? '' : 'hidden'}>
  <button class="video-main" data-do="edit" data-id="${esc(v.id)}" data-key="v-${esc(v.id)}">
    <small>${PILLARS.find(p => p.id === v.pillar)?.name ?? 'Video'}${v.planDate && v.status < 2 ? ` · film on ${shortDate(v.planDate)}` : ''}${v.top ? ' · <span class="tag live">First</span>' : ''}</small>
    <b>${esc(v.title)}</b>
    ${v.hook ? `<span class="note hook">“${esc(v.hook)}”</span>` : ''}
    ${v.note ? `<span class="note">${esc(v.note)}</span>` : ''}
  </button>
  ${v.status === 4 ? `<div class="platforms">${PLATFORMS.map(p => `<button data-do="on" data-id="${esc(v.id)}" data-where="${p.id}" data-key="on-${esc(v.id)}-${p.id}" aria-pressed="${v.on.includes(p.id)}">${icon('check')}${p.name}</button>`).join('')}</div>` : ''}
  <div class="video-end">
    <span class="steps" aria-hidden="true">${STATUSES.map((_, i) => `<i class="${i <= v.status ? 'is-on' : ''}"></i>`).join('')}</span>
    <span class="step-name">${STATUSES[v.status]}${v.postedOn ? `, ${shortDate(v.postedOn)}` : ''}</span>
    ${v.status > 0 ? `<button class="round small back" data-do="back" data-id="${esc(v.id)}" data-key="back-${esc(v.id)}" aria-label="One step back to ${STATUSES[v.status - 1]}: ${esc(v.title)}">${icon('left')}</button>` : ''}
    ${v.status < 4 ? `<button class="next" data-do="next" data-id="${esc(v.id)}" data-key="next-${esc(v.id)}" aria-label="Move to ${STATUSES[v.status + 1]}: ${esc(v.title)}">${STATUSES[v.status + 1]}${icon('right')}</button>` : `<span class="ok">${icon('check')}</span>`}
  </div></li>`;

// Videos with a filming date in this week or earlier, not filmed yet
function toFilm(today) {
  const sunday = weekOf(today)[6];
  const list = state.videos.filter(v => v.status < 2 && v.planDate && v.planDate <= sunday)
    .sort((a, b) => (a.planDate < b.planDate ? -1 : 1));
  if (!list.length) return '';
  return `<section class="block">
    <div class="block-head on-photo"><h2>Film this week</h2></div>
    <ul class="list">${list.map(v => `<li><button class="row" data-do="edit" data-id="${esc(v.id)}" data-key="f-${esc(v.id)}">
      <span class="when">${shortDate(v.planDate)}</span><span class="what"><b>${esc(v.title)}</b>${v.hook ? `<small>“${esc(v.hook)}”</small>` : ''}</span></button>
      <button class="next" data-do="filmed" data-id="${esc(v.id)}" data-key="filmed-${esc(v.id)}" aria-label="Filmed: ${esc(v.title)}">${icon('check')}Filmed</button></li>`).join('')}</ul>
  </section>`;
}

export const blog = {
  render() {
    const c = counts(now().key);
    const list = state.videos.filter(v => filter === 'all' || v.status === Number(filter));
    const far = '9999';
    // Posted videos go to the end. Before them: important first, then by filming date.
    list.sort((a, b) => (a.status === 4) - (b.status === 4) || b.top - a.top
      || (a.planDate ?? far).localeCompare(b.planDate ?? far));
    return `<header class="top"><span class="chip"><i></i>TikTok, Shorts, VK Clips</span></header>
    ${headline('Film it,', 'post it')}
    <div class="cols side"><div class="col"><div class="tiles">
      <div class="tile"><span class="tile-value"><b>${c.week}</b> / 3</span>
        <span class="tile-name">This week</span><span class="tile-note">${c.week >= 3 ? 'Goal reached! 🎉' : 'videos posted'}</span>${track(c.week, 3)}</div>
      ${c.filmed < FIRST_POST && !c.posted
        ? `<div class="tile"><span class="tile-value"><b>${c.filmed}</b> / ${FIRST_POST}</span>
          <span class="tile-name">Filmed</span><span class="tile-note">before the first post</span>${track(c.filmed, FIRST_POST)}</div>`
        : `<div class="tile"><span class="tile-value"><b>${c.posted}</b> / ${HALF_YEAR}</span>
          <span class="tile-name">All posted</span><span class="tile-note">goal for 6 months</span>${track(c.posted, HALF_YEAR)}</div>`}
    </div>
    ${toFilm(now().key)}</div>
    <div class="col"><section class="block">
      <div class="block-head center on-photo"><h2>Videos</h2>${addButton('new', 'Add a video idea')}</div>
      ${filters([{ id: 'all', name: 'All', count: state.videos.length }, ...STATUSES.map((name, i) => ({ id: String(i), name, count: c.byStatus[i] }))], filter)}
      <input class="search" type="search" data-key="search" value="${esc(query)}" placeholder="Search in videos" aria-label="Search in videos" autocomplete="off" enterkeyhint="search">
      ${list.length ? `<ul class="cards">${list.map(card).join('')}</ul>` : '<p class="nothing">Nothing here yet.</p>'}
      <p class="nothing" id="no-match" ${list.length && !list.some(matches) ? '' : 'hidden'}>No video with these words.</p>
    </section></div></div>`;
  },

  act(button) {
    const { do: action, id } = button.dataset;
    if (action === 'filter') filter = id;
    if (action === 'new') edit();
    if (action === 'edit') edit(find('videos', id));
    if (action === 'on') {
      const video = find('videos', id);
      const where = button.dataset.where;
      video.on = video.on.includes(where) ? video.on.filter(x => x !== where) : [...video.on, where];
      return save();
    }
    if (action === 'filmed') {
      setStatus(find('videos', id), 2, now().key);
      return save() && 'Filmed! 🎬';
    }
    if (action === 'back') {
      const video = find('videos', id);
      setStatus(video, video.status - 1, now().key);
      return save() && `Back to ${STATUSES[video.status]}`;
    }
    if (action === 'next') {
      const video = find('videos', id);
      const before = counts(now().key);
      setStatus(video, video.status + 1, now().key);
      if (!save()) return false;
      if (video.status === 4 && !before.posted && before.filmed < FIRST_POST) {
        return `Posted! Your rule was to film ${FIRST_POST} videos first, and you have ${before.filmed}.`;
      }
      return video.status === 4 ? 'Posted! 🎉' : `Moved to ${STATUSES[video.status]}`;
    }
    return true;
  },

  // Typing in the search box: hide the cards without these words (the page is not drawn again)
  input(box) {
    if (box.dataset.key !== 'search') return;
    query = box.value;
    const cards = [...document.querySelectorAll('.video')];
    for (const li of cards) li.hidden = !li.dataset.words.includes(query.trim().toLowerCase());
    document.getElementById('no-match').hidden = !cards.length || cards.some(li => !li.hidden);
  },
};
