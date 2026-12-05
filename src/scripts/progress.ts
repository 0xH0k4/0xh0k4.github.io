// Learning path progress. Kept in this browser only (localStorage): no cookies, nothing is sent.
//   <input type="checkbox" data-done="post:some-id">      toggles one step
//   <div data-progress-keys="k1|k2|k3">                    gets --p (0..1) and a "x of n done" label
//   <a data-continue='[{"key","url","title"}]'>            points at the first step not done yet
//   <button data-progress-reset="k1|k2">                   clears those steps
const KEY = 'h0k4-done';

function read(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY) ?? '[]') as string[]);
  } catch {
    return new Set();
  }
}
function write(s: Set<string>) {
  try {
    localStorage.setItem(KEY, JSON.stringify([...s]));
  } catch {
    /* private mode: progress just does not stick */
  }
}

function render() {
  const done = read();
  for (const i of document.querySelectorAll<HTMLInputElement>('input[data-done]')) {
    i.checked = done.has(i.dataset.done!);
    i.closest('[data-step]')?.classList.toggle('is-done', i.checked);
  }
  for (const el of document.querySelectorAll<HTMLElement>('[data-progress-keys]')) {
    const keys = el.dataset.progressKeys!.split('|');
    const n = keys.filter((k) => done.has(k)).length;
    el.style.setProperty('--p', String(n / keys.length));
    el.classList.toggle('is-started', n > 0);
    el.classList.toggle('is-complete', n === keys.length);
    const label = el.querySelector('[data-progress-label]');
    if (label) label.textContent = n === keys.length ? 'All done' : `${n} of ${keys.length} done`;
  }
  for (const a of document.querySelectorAll<HTMLAnchorElement>('[data-continue]')) {
    const steps = JSON.parse(a.dataset.continue!) as { key: string; url: string; title: string }[];
    const next = steps.find((s) => !done.has(s.key));
    a.hidden = !next;
    if (!next) continue;
    a.href = next.url;
    a.querySelector('[data-continue-title]')!.textContent = next.title;
    a.querySelector('[data-continue-verb]')!.textContent = steps.some((s) => done.has(s.key)) ? 'Continue' : 'Start';
  }
}

document.addEventListener('change', (e) => {
  const i = (e.target as HTMLElement).closest<HTMLInputElement>('input[data-done]');
  if (!i) return;
  const s = read();
  if (i.checked) s.add(i.dataset.done!);
  else s.delete(i.dataset.done!);
  write(s);
  render();
});
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-progress-reset]');
  if (!b) return;
  const s = read();
  b.dataset.progressReset!.split('|').forEach((k) => s.delete(k));
  write(s);
  render();
});
window.addEventListener('storage', (e) => e.key === KEY && render());
render();
