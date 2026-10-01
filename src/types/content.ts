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
  featured: boolean;
  cover?: ImageMetadata;
  coverAlt?: string;
}
