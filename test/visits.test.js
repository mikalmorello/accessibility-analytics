import test from 'node:test';
import assert from 'node:assert/strict';
import { describeAgent, newVisit, primaryInput, summarise, SIGNALS } from '../site/js/visits.js';
import { sampleVisits } from '../site/js/sample-data.js';

test('names the browser and system from the user agent', () => {
  const cases = [
    ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0', 'Edge 143', 'Windows'],
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15', 'Safari 26', 'macOS'],
    ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/143.0.0.0 Mobile/15E148 Safari/604.1', 'Chrome 143', 'iOS'],
    ['Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36', 'Chrome 143', 'Android'],
    ['Mozilla/5.0 (X11; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0', 'Firefox 146', 'Linux'],
    ['', 'Unknown', 'Unknown'],
  ];
  for (const [agent, browser, system] of cases) assert.deepEqual(describeAgent(agent), { browser, system });
});

test('compares key presses with clicks', () => {
  assert.equal(primaryInput({ keys: 3, clicks: 1 }), 'Keyboard');
  assert.equal(primaryInput({ keys: 1, clicks: 3 }), 'Mouse or touch');
  assert.equal(primaryInput({ keys: 2, clicks: 2 }), 'Not clear');
});

test('counts the visits where each signal was seen', () => {
  const quiet = newVisit('a', '2026-01-01T00:00Z', '');
  const busy = { ...newVisit('b', '2026-01-01T00:00Z', ''), keys: 5, skipLinks: 2, zoomed: true };
  const result = Object.fromEntries(summarise([quiet, busy]).map((s) => [s.id, s.share]));
  assert.deepEqual(result, { keyboard: 0.5, skip: 0.5, zoom: 0.5, text: 0, contrast: 0, motion: 0 });
  assert.ok(summarise([]).every((s) => s.share === 0));
});

test('sample visits have the same fields as real ones, newest first', () => {
  const fields = Object.keys(newVisit('a', '', '')).sort();
  for (const visit of sampleVisits) assert.deepEqual(Object.keys(visit).sort(), fields);
  const times = sampleVisits.map((v) => Date.parse(v.started));
  assert.deepEqual(times, times.toSorted((a, b) => b - a));
  assert.equal(summarise(sampleVisits).filter((s) => s.count > 0).length, SIGNALS.length);
});
