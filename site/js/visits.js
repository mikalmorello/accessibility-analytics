// What a visit is, and how visits are summarised. No browser APIs here, so it can be tested in Node.

export const SIGNALS = [
  { id: 'keyboard', label: 'Mainly used the keyboard', seen: (v) => primaryInput(v) === 'Keyboard' },
  { id: 'skip', label: 'Used the skip link', seen: (v) => v.skipLinks > 0 },
  { id: 'zoom', label: 'Zoomed the page', seen: (v) => v.zoomed },
  { id: 'text', label: 'Changed the text size', seen: (v) => v.textResized },
  { id: 'contrast', label: 'Asked for high contrast', seen: (v) => v.highContrast },
  { id: 'motion', label: 'Asked for less motion', seen: (v) => v.reducedMotion },
];

export function newVisit(id, started, userAgent) {
  return {
    id, started, ...describeAgent(userAgent),
    keys: 0, clicks: 0, skipLinks: 0,
    zoomed: false, textResized: false, highContrast: false, reducedMotion: false,
  };
}

export function primaryInput({ keys, clicks }) {
  if (keys > clicks) return 'Keyboard';
  if (clicks > keys) return 'Mouse or touch';
  return 'Not clear';
}

export function summarise(visits) {
  return SIGNALS.map(({ id, label, seen }) => {
    const count = visits.filter(seen).length;
    return { id, label, count, share: visits.length ? count / visits.length : 0 };
  });
}

// Order matters: Edge and Opera also say "Chrome", Chrome also says "Safari",
// iPhones also say "Mac OS X", and Android also says "Linux".
const BROWSERS = [
  ['Edge', /Edg(?:e|A|iOS)?\/(\d+)/], ['Opera', /OPR\/(\d+)/], ['Samsung Internet', /SamsungBrowser\/(\d+)/],
  ['Firefox', /(?:Firefox|FxiOS)\/(\d+)/], ['Chrome', /(?:Chrome|CriOS)\/(\d+)/], ['Safari', /Version\/(\d+).*Safari/],
];
const SYSTEMS = [
  ['iOS', /iPhone|iPad|iPod/], ['Android', /Android/], ['Windows', /Windows/],
  ['macOS', /Mac OS X|Macintosh/], ['ChromeOS', /CrOS/], ['Linux', /Linux/],
];

export function describeAgent(userAgent) {
  let browser = 'Unknown';
  for (const [name, pattern] of BROWSERS) {
    const match = pattern.exec(userAgent);
    if (match) { browser = `${name} ${match[1]}`; break; }
  }
  const system = SYSTEMS.find(([, pattern]) => pattern.test(userAgent))?.[0] ?? 'Unknown';
  return { browser, system };
}
