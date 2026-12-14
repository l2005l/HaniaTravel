import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

test('insurance link searches by destination only and sends no personal details', () => {
  const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  const code = html.match(/var INS_PAGE=[^\n]+\nfunction insUrl\(d\)[^\n]+/)[0];
  const context = { S: { date: '2026-11-15', fam: [{ a: 38, name: 'PRIVATE' }, { a: 8, name: 'PRIVATE' }] }, AFF: {}, nights: () => 4, addDays: () => '2026-11-19', location: { origin: 'https://travel.hania360.com' }, encodeURIComponent };
  vm.runInNewContext(code, context);
  const url = new URL(context.insUrl({ n: 'Rome' }));
  assert.equal(url.origin + url.pathname, 'https://www.google.com/search');
  assert.deepEqual(Object.fromEntries(url.searchParams), { q: 'travel insurance for Rome' });
  assert.ok(!url.href.includes('PRIVATE'));
});
