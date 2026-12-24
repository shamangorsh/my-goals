// Small parts that all pages use
import { icon } from './art.js';

// Text written by the user must never be read as page code
const CODES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = x => String(x ?? '').replace(/[&<>"']/g, c => CODES[c]);

export const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

export const headline = (first, second) => `<h1 class="focus" aria-label="${first} ${second}">
  ${[first, second].map(l => `<span data-text="${l}" aria-hidden="true">${l}</span>`).join('')}</h1>`;

// Columns for iPad and laptop. On a phone they are invisible: everything stays in one line, in the same order.
export const cols = (kind, ...parts) => `<div class="cols ${kind}">${parts.map(x => `<div class="col">${x}</div>`).join('')}</div>`;
export const group = (...parts) => parts.map(x => `<div class="col">${x}</div>`).join('');

export const track = (value, goal) => `<span class="track"><i style="width:${goal ? Math.min(100, value / goal * 100) : 0}%"></i></span>`;

export const addButton = (action, label) =>
  `<button class="round small main" data-do="${action}" data-key="${action}" aria-label="${label}">${icon('plus')}</button>`;

export const filters = (list, chosen) => `<div class="filters" data-keep="filters">
  ${list.map(f => `<button data-do="filter" data-id="${f.id}" data-key="filter-${f.id}" aria-pressed="${f.id === chosen}">${f.name}<small>${f.count}</small></button>`).join('')}
</div>`;

// Tell the app that data changed. "saved" is false when the phone could not save.
export const changed = (saved, message) =>
  document.dispatchEvent(new CustomEvent('changed', { detail: { saved, message } }));

// ---------- Pop-up form ----------
const sheet = document.createElement('dialog');
sheet.className = 'sheet';
sheet.setAttribute('aria-labelledby', 'sheet-title');
document.body.append(sheet);
let current = null;

const control = {
  text: f => `<input type="text" name="${f.name}" value="${esc(f.value)}" maxlength="${f.max ?? 120}" placeholder="${esc(f.placeholder)}" autocomplete="off" ${f.required ? 'required' : ''}>`,
  area: f => `<textarea name="${f.name}" rows="3" maxlength="2000" placeholder="${esc(f.placeholder)}">${esc(f.value)}</textarea>`,
  date: f => `<input type="date" name="${f.name}" value="${esc(f.value)}" max="${f.maxDate ?? ''}" ${f.optional ? '' : 'required'}>`,
  email: f => `<input type="email" name="${f.name}" value="${esc(f.value)}" maxlength="120" autocomplete="email" autocapitalize="off" required>`,
  password: f => `<input type="password" name="${f.name}" minlength="8" maxlength="72" autocomplete="${f.fresh ? 'new-password' : 'current-password'}" required>`,
  time: f => `<input type="time" name="${f.name}" value="${esc(f.value ? f.value.padStart(5, '0') : '')}">`,
  number: f => `<span class="stepper">
      <button type="button" class="round small" data-step="-1" aria-label="Less">${icon('minus')}</button>
      <input type="number" inputmode="numeric" name="${f.name}" value="${f.value}" min="${f.min ?? 0}" max="${f.most ?? 9999}" step="1" required>
      <button type="button" class="round small" data-step="1" aria-label="More">${icon('plus')}</button></span>`,
  choice: f => `<span class="choices">${f.options.map(o =>
      `<label><input type="radio" name="${f.name}" value="${o.id}" ${o.id === f.value ? 'checked' : ''}><span>${o.name}</span></label>`).join('')}</span>`,
  checks: f => `<span class="choices">${f.options.map(o =>
      `<label><input type="checkbox" name="${f.name}" value="${o.id}" ${f.value?.includes(o.id) ? 'checked' : ''}><span>${o.name}</span></label>`).join('')}</span>`,
};

const row = f => f.type === 'check'
  ? `<label class="check"><input type="checkbox" name="${f.name}" ${f.value ? 'checked' : ''}><span>${f.label}</span></label>`
  : f.type === 'choice' || f.type === 'checks'
    ? `<fieldset class="field"><legend>${f.label}</legend>${control[f.type](f)}</fieldset>`
    : `<div class="field"><label for="f-${f.name}">${f.label}</label>${control[f.type](f).replace(' name=', ` id="f-${f.name}" name=`)}</div>`;

// onSave gets the values and returns true (saved) or false (phone could not save)
export function openSheet({ title, note, fields = [], button = 'Save', onSave, onDelete, message }) {
  current = { fields, onSave, onDelete, message };
  sheet.innerHTML = `<form method="dialog" novalidate>
    <div class="sheet-top"><h2 id="sheet-title">${esc(title)}</h2>
      <button type="button" class="round small" data-close aria-label="Close">${icon('close')}</button></div>
    ${note ? `<p>${note}</p>` : ''}
    ${fields.map(row).join('')}
    <p class="error" role="alert"></p>
    <div class="sheet-end">
      ${onDelete ? '<button type="button" class="pill plain" data-delete>Delete</button>' : ''}
      <button type="submit" class="pill main">${button}</button>
    </div>
  </form>`;
  sheet.showModal();
}
export const sheetIsOpen = () => sheet.open;

function finish(saved, message) {
  sheet.close();
  changed(saved, typeof saved === 'string' ? saved : message); // a page can give its own message
}

sheet.addEventListener('click', event => {
  if (event.target === sheet) return sheet.close(); // tap outside
  const button = event.target.closest('button');
  if (!button) return;
  if ('close' in button.dataset) sheet.close();
  if (button.dataset.step) {
    const input = button.parentElement.querySelector('input');
    const value = (Number(input.value) || 0) + Number(button.dataset.step);
    input.value = Math.min(Number(input.max), Math.max(Number(input.min), value));
  }
  if ('delete' in button.dataset) {
    if (button.dataset.sure) return finish(current.onDelete(), 'Deleted');
    button.dataset.sure = '1';
    button.textContent = 'Tap again to delete';
  }
});

// A 0 in a number box goes away when you tap the box, so it does not mix with the new number.
// If nothing is written, the 0 comes back.
sheet.addEventListener('focusin', ({ target }) => {
  if (target.type === 'number' && target.value !== '' && Number(target.value) === 0) {
    target.value = '';
    target.placeholder = '0';
  }
});
const zeroBack = input => { if (input.type === 'number' && input.placeholder === '0' && !input.value && !input.validity.badInput) input.value = '0'; };
sheet.addEventListener('focusout', event => zeroBack(event.target));

sheet.addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.target;
  [...form.elements].forEach(zeroBack);
  const data = new FormData(form);
  const short = current.fields.find(f => f.type === 'password' && String(data.get(f.name)).length < 8);
  const bad = [...form.elements].find(x => x.willValidate && !x.checkValidity()) ?? (short && form.elements[short.name]);
  const empty = current.fields.find(f => f.required && !String(data.get(f.name)).trim());
  if (bad || empty) {
    const input = bad ?? form.elements[empty.name];
    const field = current.fields.find(f => f.name === input.name);
    form.querySelector('.error').textContent = field.type === 'number'
      ? `Please write a whole number from ${field.min ?? 0} to ${field.most ?? 9999}.`
      : field.type === 'date' ? (field.maxDate ? 'Please choose a date, not in the future.' : 'Please choose a date.')
      : field.type === 'email' ? 'Please write a real email address.'
      : field.type === 'password' ? 'The password needs 8 letters or more.' : 'Please write something here first.';
    return input.focus();
  }
  const values = Object.fromEntries(current.fields.map(f => [f.name,
    f.type === 'check' ? data.has(f.name)
    : f.type === 'checks' ? data.getAll(f.name)
    : f.type === 'number' ? Number(data.get(f.name))
    : f.type === 'password' ? String(data.get(f.name))
    : String(data.get(f.name) ?? '').trim()]));
  // onSave may need the internet: wait for it. It can answer { error: '...' } to keep the form open.
  const button = form.querySelector('[type=submit]');
  const opened = current;
  button.disabled = true;
  const result = await opened.onSave(values);
  if (current !== opened || !sheet.open) return; // the form was closed while waiting
  button.disabled = false;
  if (result?.error) { form.querySelector('.error').textContent = result.error; return; }
  finish(result, opened.message);
});
