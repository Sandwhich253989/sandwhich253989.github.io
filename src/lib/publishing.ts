import type { ArticleCardData, ContentKind } from '../types/content';

export function compareNewest(a: { data: { pubDate: Date }; id: string }, b: { data: { pubDate: Date }; id: string }): number {
  return b.data.pubDate.getTime() - a.data.pubDate.getTime() || a.id.localeCompare(b.id);
}

export function articleHref(kind: ContentKind, id: string): string {
  return `/${kind}/${id.split('/').map(encodeURIComponent).join('/')}/`;
}

// Entries arrive in publication order with drafts already excluded.
export function selectFeatured(cards: ArticleCardData[], limit = 3): ArticleCardData[] {
  const featured = cards.filter((card) => card.featured);
  return (featured.length ? featured : cards).slice(0, Math.max(0, limit));
}
