// Site-wide behaviour: copy buttons, downloads, full-screen diagrams.

const flash = (el: HTMLElement, state: string) => {
  el.dataset.state = state;
  window.clearTimeout(Number(el.dataset.t));
  el.dataset.t = String(window.setTimeout(() => delete el.dataset.state, 1500));
};

document.addEventListener('click', async (e) => {
  const target = e.target as HTMLElement;

  const copy = target.closest<HTMLElement>('[data-copy]');
  if (copy) {
    try {
      await navigator.clipboard.writeText(copy.dataset.copy ?? '');
      flash(copy, 'copied');
    } catch {
      flash(copy, 'failed');
    }
    return;
  }

  const dl = target.closest<HTMLElement>('[data-download]');
  if (dl) {
    const blob = new Blob([dl.dataset.content ?? ''], { type: dl.dataset.mime || 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = dl.dataset.download || 'download.txt';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    flash(dl, 'saved');
  }
});

// Diagrams: rendered at build time; the expand button opens one full screen with zoom.
let mmdDialog: HTMLDialogElement | null = null;
let mmdHome: { target: HTMLElement; holder: HTMLElement } | null = null;

function diagramDialog() {
  if (mmdDialog) return mmdDialog;
  const d = document.createElement('dialog');
  d.className = 'mmd-dialog';
  d.setAttribute('aria-label', 'Diagram viewer');
  d.innerHTML = `<div class="mmd-bar">
      <span class="mmd-cap"></span>
      <button type="button" class="icon-btn" data-zoom="-1" aria-label="Zoom out">&minus;</button>
      <button type="button" class="icon-btn mmd-pct" data-zoom="0" aria-label="Reset zoom">100%</button>
      <button type="button" class="icon-btn" data-zoom="1" aria-label="Zoom in">+</button>
      <button type="button" class="icon-btn" data-mmd-close aria-label="Close diagram">&times;</button>
    </div>
    <div class="mmd-stage"></div>`;
  document.body.append(d);
  const stage = d.querySelector<HTMLElement>('.mmd-stage')!;
  const pct = d.querySelector<HTMLElement>('.mmd-pct')!;
  let zoom = 1;
  let natural = 800;
  let start = 1;
  const apply = () => {
    stage.style.setProperty('--mmd-w', `${Math.round(natural * zoom)}px`);
    pct.textContent = `${Math.round(zoom * 100)}%`;
  };
  d.addEventListener('mmd-open', () => {
    const light = document.documentElement.dataset.theme === 'light';
    const svg = stage.querySelector<SVGSVGElement>(light ? '.mmd-light svg' : '.mmd-dark svg');
    natural = parseFloat(svg?.style.maxWidth || '') || svg?.viewBox.baseVal.width || 800;
    const fit = (stage.clientWidth - 32) / natural;
    start = zoom = Math.max(1, Math.min(fit, 2));
    apply();
  });
  d.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const z = t.closest<HTMLElement>('[data-zoom]');
    if (z) {
      const step = Number(z.dataset.zoom);
      zoom = step === 0 ? start : Math.min(4, Math.max(0.25, zoom * (step > 0 ? 1.25 : 0.8)));
      apply();
    } else if (t.closest('[data-mmd-close]') || t === d) d.close();
  });
  d.addEventListener('close', () => {
    if (!mmdHome) return;
    mmdHome.holder.replaceWith(mmdHome.target);
    mmdHome = null;
    stage.style.removeProperty('--mmd-w');
  });
  return (mmdDialog = d);
}

document.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest('[data-mmd-expand]');
  if (!btn) return;
  const fig = btn.closest<HTMLElement>('.mermaid-diagram');
  const target = fig?.querySelector<HTMLElement>('.mermaid-target');
  if (!fig || !target) return;
  const d = diagramDialog();
  const holder = document.createElement('div');
  holder.style.height = `${target.offsetHeight}px`;
  target.replaceWith(holder);
  mmdHome = { target, holder };
  d.querySelector('.mmd-stage')!.append(target);
  d.querySelector('.mmd-cap')!.textContent = fig.querySelector('figcaption')?.textContent ?? '';
  d.showModal();
  d.dispatchEvent(new Event('mmd-open'));
});
