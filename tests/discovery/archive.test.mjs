import { test } from 'node:test';
import assert from 'node:assert/strict';
import { archiveResults, archiveUrl, filterCards, getAvailableTags, readArchive } from '../../src/lib/search.ts';

const cards = [
  {
    kind: 'writeups', title: 'Café investigation', label: 'Zulu', displayTitle: 'Zulu',
    description: 'Original description', tags: ['HTB', 'Hardware'], href: '/writeups/zulu/',
    deck: 'Inspecting a support request', displayHeadline: 'Who checks permissions?', os: 'Windows',
  },
  {
    kind: 'writeups', title: 'Second', label: 'Alpha', displayTitle: 'Alpha',
    description: 'Published notes', tags: ['htb'], href: '/writeups/alpha/', os: 'Linux',
  },
  {
    kind: 'blog', title: 'Third', label: 'Blog', displayTitle: 'Third',
    description: 'Miscellaneous', tags: [], href: '/blog/third/',
  },
];
const base = new URL('https://example.org/writeups/?utm=saved#main-content');
const defaults = readArchive(base);

test('multiword search spans original and display metadata, normalizing case and accents', () => {
  const query = 'CaFe  Zulu ORIGINAL htb Windows Support permissions';
  assert.deepEqual(filterCards(cards, { query, tag: 'hardware' }), [cards[0]]);
  assert.deepEqual(filterCards(cards, { query: 'zulu linux', tag: '' }), []);
  assert.deepEqual(getAvailableTags(cards), ['Hardware', 'HTB']);
});

test('OS and tag filters each combine with a search', () => {
  assert.deepEqual(filterCards(cards, { query: 'htb', tag: '', os: 'linux' }), [cards[1]]);
  assert.deepEqual(filterCards(cards, { query: 'notes', tag: 'HTB' }), [cards[1]]);
  assert.deepEqual(filterCards(cards, { query: 'third', tag: '' }), [cards[2]]);
});

test('sorting preserves the original order and an existing selection', () => {
  const results = sort => archiveResults(cards, { ...defaults, sort, selected: cards[0].href });
  assert.deepEqual(results('oldest').matches, [cards[2], cards[1], cards[0]]);
  assert.deepEqual(results('title').matches, [cards[1], cards[2], cards[0]]);
  assert.equal(results('title').selected, cards[0]);
  assert.deepEqual(results('newest').matches, [cards[0], cards[1], cards[2]]);
});

test('restore archive state from URL and history, falling back to the first remaining match', () => {
  const gallery = { ...defaults, os: 'Linux', query: 'htb', view: 'gallery', sort: 'oldest', selected: cards[0].href };
  const url = archiveUrl(base, gallery);
  assert.equal(url.searchParams.has('selected'), false);
  const restored = readArchive(url, gallery.selected);
  assert.deepEqual(restored, gallery);
  assert.equal(archiveResults(cards, restored).selected, cards[1]);
  assert.equal(archiveResults(cards, { ...restored, query: 'absent' }).selected, undefined);
  assert.deepEqual(archiveResults([], defaults).matches, []);
  assert.equal(archiveUrl(url, defaults).href, base.href);
});

test('existing tag URLs take precedence over conflicting OS filters, ignoring unknown modes', () => {
  const url = new URL('?q=cafe&tag=HTB&os=Linux&view=unknown&sort=unknown', base);
  const restored = readArchive(url);
  assert.deepEqual(restored, { ...defaults, query: 'cafe', tag: 'HTB' });
  assert.equal(archiveUrl(url, restored).search, '?q=cafe&tag=HTB');
});
