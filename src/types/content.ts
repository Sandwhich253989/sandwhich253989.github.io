import type { ImageMetadata } from 'astro';

export type ContentKind = 'blog' | 'writeups';

export interface ArticleCardData {
  kind: ContentKind;
  href: string;
  title: string;
  description: string;
  pubDate: Date;
  tags: string[];
  readingMinutes: number;
  label: string;
  displayTitle: string;
  displayHeadline?: string;
  deck?: string;
  artworkUrl: string;
  transitionName: string;
  os?: string;
  featured: boolean;
  cover?: ImageMetadata;
  coverAlt?: string;
}
