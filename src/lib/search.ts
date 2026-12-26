import type { ArticleCardData } from '../types/content';

export type SearchableCard = Pick<
  ArticleCardData,
  'kind' | 'title' | 'description' | 'tags' | 'label' | 'displayHeadline' | 'deck' | 'os'
>;

interface SearchFilters {
  query: string;
  tag: string;
  os?: string;
}

export interface ArchiveState extends SearchFilters {
  view: 'index' | 'gallery';
  sort: 'newest' | 'oldest' | 'title';
  selected?: string;
}

export const normalize = (value: string): string =>
  value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().trim();

export function getAvailableTags(cards: readonly SearchableCard[]): string[] {
  const tags = new Map<string, string>();
  for (const card of cards) {
    for (const tag of card.tags) {
      const key = normalize(tag);
      if (key && !tags.has(key)) tags.set(key, tag);
    }
  }
  return [...tags.values()].sort((a, b) => a.localeCompare(b));
}

export function filterCards<T extends SearchableCard>(
  cards: readonly T[],
  { query, tag, os }: SearchFilters,
): T[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const selectedTag = normalize(tag);

  return cards.filter((card) => {
    if (os && normalize(card.os ?? '') !== normalize(os)) return false;
    if (selectedTag && !card.tags.some((value) => normalize(value) === selectedTag)) return false;

    const fields = [
      card.title,
      card.description,
      card.displayHeadline ?? '',
      card.deck ?? '',
      card.os ?? '',
      ...card.tags,
      ...(card.kind === 'writeups' ? [card.label] : []),
    ].map(normalize);
    return words.every((word) => fields.some((field) => field.includes(word)));
  });
}

// The collection query supplies newest-first order, including the tie-breaker.
export function archiveResults<T extends SearchableCard & { displayTitle: string; href: string }>(
  cards: readonly T[],
  state: ArchiveState,
) {
  const matches = filterCards(cards, state);
  if (state.sort === 'oldest') matches.reverse();
  if (state.sort === 'title') matches.sort((a, b) => a.displayTitle.localeCompare(b.displayTitle));
  const selected = matches.find(card => card.href === state.selected) ?? matches[0];
  return { matches, selected };
}

export function readArchive(url: URL, selected?: string): ArchiveState {
  const params = url.searchParams;
  const sort = params.get('sort');
  const tag = params.get('tag') ?? '';
  return {
    query: params.get('q') ?? '',
    tag,
    os: tag ? '' : params.get('os') ?? '',
    sort: sort === 'oldest' || sort === 'title' ? sort : 'newest',
    view: params.get('view') === 'gallery' ? 'gallery' : 'index',
    selected,
  };
}

export function archiveUrl(current: URL, state: ArchiveState): URL {
  const url = new URL(current);
  const params = {
    q: state.query.trim(),
    tag: state.tag,
    os: state.os,
    sort: state.sort === 'newest' ? '' : state.sort,
    view: state.view === 'index' ? '' : state.view,
  };
  for (const [key, value] of Object.entries(params)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  return url;
}
