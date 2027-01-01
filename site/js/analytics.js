import './menu.js';
import { startTracking } from './tracker.js';
import { loadVisits, clearVisits } from './store.js';
import { primaryInput, summarise } from './visits.js';
import { sampleVisits } from './sample-data.js';

const $ = (id) => document.getElementById(id);
const make = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
};
const yesNo = (value) => (value ? 'Yes' : 'No');
const source = () => document.querySelector('input[name="source"]:checked').value;
const when = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

function drawNow(visit) {
  const facts = [
    ['Mainly used', primaryInput(visit)], ['Key presses', visit.keys], ['Clicks', visit.clicks],
    ['Skip link used', visit.skipLinks], ['Zoomed', yesNo(visit.zoomed)], ['Text size changed', yesNo(visit.textResized)],
    ['High contrast', yesNo(visit.highContrast)], ['Less motion', yesNo(visit.reducedMotion)],
    ['Browser', visit.browser], ['System', visit.system],
  ];
  $('now').replaceChildren(...facts.map(([name, value]) => {
    const tile = make('div');
    tile.append(make('dt', name), make('dd', String(value)));
    return tile;
  }));
}

function drawVisits() {
  const sample = source() === 'sample';
  const visits = sample ? sampleVisits : loadVisits();
  const note = sample
    ? ''
    : `Your own ${visits.length === 1 ? 'visit' : `${visits.length} visits`}, saved in this browser.`;
  // Only when it changes, so a screen reader is not told again on every key press.
  if ($('data-note').textContent !== note) $('data-note').textContent = note;
  $('data-note').hidden = sample;

  $('signals').replaceChildren(...summarise(visits).map(({ label, count, share }) => {
    const row = make('tr');
    const name = make('th', label);
    name.scope = 'row';
    const cell = make('td');
    const track = make('span', undefined, 'track');
    const bar = make('span', undefined, 'bar');
    bar.style.width = `${share * 100}%`;
    track.append(bar);
    cell.append(track, make('span', `${Math.round(share * 100)}%`, 'pct'));
    row.append(name, cell, make('td', `${count} of ${visits.length}`));
    return row;
  }));

  $('visits').replaceChildren(...visits.slice(0, 10).map((visit) => {
    const row = make('tr');
    row.append(
      make('td', when.format(new Date(visit.started))), make('td', visit.id), make('td', visit.browser),
      make('td', visit.system), make('td', primaryInput(visit)), make('td', String(visit.keys), 'n'), make('td', String(visit.clicks), 'n'),
    );
    return row;
  }));
}

// On live data there are no sample visitors to choose
if (window.LIVE_DATA_URL) {
  document.querySelector('input[value="mine"]').checked = true;
  $('source').hidden = true;
}

const tracking = startTracking((visit) => {
  drawNow(visit);
  if (source() === 'mine') drawVisits();
});
drawVisits();

for (const input of document.querySelectorAll('input[name="source"]')) input.addEventListener('change', drawVisits);
$('clear').addEventListener('click', () => {
  clearVisits();
  tracking.reset();
  $('status').textContent = 'Cleared. A new count has started.';
});
