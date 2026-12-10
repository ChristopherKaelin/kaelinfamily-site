// src/utils/readingTime.ts
// Shared reading-time calculation used by ReadingTime.astro and the post page.

export const DEFAULT_WORDS_PER_MINUTE = 200;

export function calculateReadingTime(text: string, wpm: number = DEFAULT_WORDS_PER_MINUTE): string {
  const words = text.trim().split(/\s+/).length;
  const minutes = Math.ceil(words / wpm);
  return `${minutes} min read`;
}

// Plain text from a Sanity Portable Text body (block text only).
export function portableTextToPlainText(body: any[] = []): string {
  return body
    .filter((block) => block?._type === 'block')
    .map((block) => (block.children ?? []).map((child: any) => child.text ?? '').join(''))
    .join('\n');
}
