// Notices how someone uses the page. Records counts and yes/no answers only, never which keys were pressed.
import { newVisit } from './visits.js';
import { loadVisits, saveVisit, sessionId } from './store.js';

export function startTracking(onChange = () => {}) {
  const id = sessionId();
  const start = () => newVisit(id, new Date().toISOString(), navigator.userAgent);
  let visit = loadVisits().find((v) => v.id === id) ?? start();
  const highContrast = [matchMedia('(prefers-contrast: more)'), matchMedia('(forced-colors: active)')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const save = () => { saveVisit(visit); onChange(visit); };
  const readPreferences = () => {
    visit.highContrast ||= highContrast.some((q) => q.matches);
    visit.reducedMotion ||= reducedMotion.matches;
  };

  document.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    visit.keys++;
    save();
  });

  // Pressing Enter on a link or button also fires a click, with detail 0. Those are key presses, not clicks.
  document.addEventListener('click', (event) => {
    const skip = event.target.closest?.('.skip');
    if (skip) visit.skipLinks++;
    if (event.detail > 0) visit.clicks++;
    if (skip || event.detail > 0) save();
  });

  // Browser zoom changes the pixel ratio. So does moving to another screen, which cannot be told apart.
  let ratio = devicePixelRatio;
  addEventListener('resize', () => {
    if (devicePixelRatio === ratio) return;
    ratio = devicePixelRatio;
    visit.zoomed = true;
    save();
  });

  // A hidden box 10rem wide changes size when the reader changes their browser's text size.
  const probe = document.createElement('div');
  probe.className = 'text-probe';
  probe.setAttribute('aria-hidden', 'true');
  document.body.append(probe);
  let width;
  let probeRatio = devicePixelRatio;
  new ResizeObserver(() => {
    const next = probe.offsetWidth;
    if (width !== undefined && next !== width && devicePixelRatio === probeRatio) {
      visit.textResized = true;
      save();
    }
    width = next;
    probeRatio = devicePixelRatio;
  }).observe(probe);

  for (const query of [...highContrast, reducedMotion]) {
    query.addEventListener('change', () => { readPreferences(); save(); });
  }

  readPreferences();
  save();
  return { reset() { visit = start(); readPreferences(); save(); } };
}
