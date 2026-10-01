const WORDS_PER_MINUTE = 225;

/** Estimate reading time from a collection entry's raw Markdown or MDX body. */
export function readingMinutes(body: string): number {
  const withoutCode = body.replace(/```[\s\S]*?```|~~~[\s\S]*?~~~/g, ' ');
  const withoutMarkup = withoutCode
    .replace(/<[^>]*>/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[`*_#>|{}]/g, ' ');
  const words = withoutMarkup.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}
