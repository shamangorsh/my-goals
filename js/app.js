import { now } from './time.js';
import { icon } from './art.js';
import { sheetIsOpen } from './ui.js';
import { today, dateText, facePicture } from './today.js';
import { health, readChart } from './health.js';
import { blog } from './blog.js';
import { studies } from './studies.js';
import { later } from './later.js';
import { settings, importBackup } from './settings.js';
import { progress } from './progress.js';
import { schedule } from './schedule.js';
import { state } from './store.js';
import { sync, onNewData } from './sync.js';
import { startLanguage } from './i18n.js';

const TABS = [
  { id: 'today', label: 'Today', page: today },
  { id: 'health', label: 'Health', page: health },
  { id: 'blog', label: 'Blog', page: blog },
  { id: 'studies', label: 'Studies', page: studies },
  { id: 'later', label: 'Later', page: later },
];
const HIDDEN = [{ id: 'settings', page: settings }, { id: 'progress', page: progress }, { id: 'schedule', page: schedule }]; // opened from the Today page

const page = document.getElementById('page');
const bar = document.getElementById('bar');
const toast = document.getElementById('toast');

const currentTab = () => [...TABS, ...HIDDEN].find(t => '#' + t.id === location.hash) ?? TABS[0];

function sky(hour) {
  if (hour >= 5 && hour < 16) return 'day';
  if (hour >= 16 && hour < 19) return 'sunset';
  return 'night';
}

let drawnAt = '';
const showLanguage = startLanguage(); // Russian or English: Settings → Look

function draw() {
  const focused = document.activeElement?.dataset?.key; // keep the keyboard focus
  const scrolled = page.querySelector('[data-keep]')?.scrollLeft;
  const t = now();
  const tab = currentTab();
  drawnAt = t.key + t.clock;
  const dark = state.theme === 'dark' || (state.theme === 'auto' && sky(t.hour) === 'night');
  Object.assign(document.documentElement.dataset, { sky: sky(t.hour), tab: tab.id, theme: dark ? 'dark' : 'light' });
  document.querySelector('meta[name=theme-color]').content =
    getComputedStyle(document.documentElement).getPropertyValue('--top').trim();
  page.innerHTML = tab.page.render();
  // The name, the date with the time, and Settings at the bottom show only in the side menu on big screens
  bar.innerHTML = `<a class="brand wide-only" href="#today" data-key="brand"><img src="img/icon-192.png" alt="">My Goals</a>
    <a class="who wide-only" href="#settings" data-key="who"><span class="who-face">${facePicture()}</span><span><b>${dateText(t.key)}</b><small>${t.clock}</small></span></a>` + TABS.map(x => `
    <a href="#${x.id}" data-key="tab-${x.id}" ${x === tab ? 'aria-current="page"' : ''}>${icon(x.id)}<span>${x.label}</span></a>`).join('')
    + `<a class="wide-only last" href="#settings" data-key="tab-settings" ${tab.id === 'settings' ? 'aria-current="page"' : ''}>${icon('settings')}<span>Settings</span></a>`;
  showLanguage();
  if (scrolled) page.querySelector('[data-keep]')?.scrollTo(scrolled, 0);
  if (focused) document.querySelector(`[data-key="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
}

let toastTimer;
function say(text) {
  toast.textContent = text;
  toast.classList.add('is-open');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-open'), 3500);
}

// "saved" can be false (the phone could not save), true, or a text to show
function report(saved, message) {
  if (!saved) say('Your device did not save this. Is private mode on?');
  else if (message ?? typeof saved === 'string') say(message ?? saved);
}

page.addEventListener('click', event => {
  const button = event.target.closest('[data-do]');
  if (!button) return;
  const saved = currentTab().page.act(button);
  if (!sheetIsOpen()) draw();
  report(saved);
});
document.addEventListener('changed', ({ detail }) => { draw(); report(detail.saved, detail.message); });

page.addEventListener('change', event => {
  if (event.target.id === 'import' && event.target.files[0]) importBackup(event.target.files[0]);
});
for (const type of ['pointerdown', 'pointermove']) page.addEventListener(type, readChart);
// Swipe the day cards on the Today page with a finger (or drag with the mouse): left = next, right = before.
let swipe = null;
page.addEventListener('pointerdown', event => {
  const stack = event.target.closest('.stack');
  if (stack && event.isPrimary && !event.target.closest('.controls')) swipe = { stack, x: event.clientX, y: event.clientY, id: event.pointerId, moved: 0 };
});
page.addEventListener('pointermove', event => {
  if (!swipe || event.pointerId !== swipe.id) return;
  swipe.moved = event.clientX - swipe.x;
  const card = swipe.stack.querySelector('.card');
  if (card && Math.abs(swipe.moved) > 8) card.style.transform = `translateX(${swipe.moved * .5}px) rotate(${swipe.moved * .02}deg)`; // the card follows the finger
});
const endSwipe = event => {
  if (!swipe || event.pointerId !== swipe.id) return;
  const { stack, moved, y } = swipe;
  swipe = null;
  const card = stack.querySelector('.card');
  if (card) card.style.transform = '';
  if (event.type === 'pointercancel' || Math.abs(moved) < 45 || Math.abs(event.clientY - y) > Math.abs(moved)) return;
  const noTap = stop => { stop.stopPropagation(); stop.preventDefault(); }; // a swipe is not a tap
  page.addEventListener('click', noTap, true);
  setTimeout(() => {
    page.removeEventListener('click', noTap, true);
    stack.querySelector(`[data-key=${moved < 0 ? 'next' : 'prev'}]:not([disabled])`)?.click();
  }, 0);
};
page.addEventListener('pointerup', endSwipe);
page.addEventListener('pointercancel', endSwipe);
page.addEventListener('input', event => currentTab().page.input?.(event.target)); // typing in a search box

let lastTab = currentTab();
window.addEventListener('hashchange', () => {
  if (lastTab !== currentTab()) window.scrollTo(0, 0);
  lastTab = currentTab();
  draw();
});

// Data was changed in another window: show the newest data
window.addEventListener('storage', () => { if (!sheetIsOpen()) location.reload(); });

// Follow the clock
const tick = () => {
  const t = now();
  if (!document.hidden && !sheetIsOpen() && drawnAt !== t.key + t.clock) draw();
};
setInterval(tick, 5000);
document.addEventListener('visibilitychange', tick);

draw();

// With an account: take newer data when the app opens or comes back to the screen
onNewData(() => { if (!sheetIsOpen()) draw(); });
sync();
document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });

// Work without internet (only possible on a safe https address or on this PC)
navigator.serviceWorker?.register('sw.js').catch(error => console.warn('Offline mode is off:', error.message));
navigator.storage?.persist?.().catch(() => {}); // ask the browser not to clean our data
