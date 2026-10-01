import type { ArticleCardData } from '../types/content';

export type SearchableCard = Pick<
  ArticleCardData,
  'kind' | 'title' | 'description' | 'tags' | 'label'
>;

export interface SearchFilters {
  query: string;
  tag: string;
}

const normalize = (value: string): string =>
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
  { query, tag }: SearchFilters,
): T[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const selectedTag = normalize(tag);

  return cards.filter((card) => {
    if (selectedTag && !card.tags.some((value) => normalize(value) === selectedTag)) {
      return false;
    }

    const fields = [
      card.title,
      card.description,
      ...card.tags,
      ...(card.kind === 'writeups' ? [card.label] : []),
    ].map(normalize);
    return words.every((word) => fields.some((field) => field.includes(word)));
  });
}
