const VALID_CATEGORIES = ['concert', 'theatre', 'sports', 'conference'] as const;

function normalizeCategory(category: string): (typeof VALID_CATEGORIES)[number] {
  const lower = category.toLowerCase();
  return (VALID_CATEGORIES as readonly string[]).includes(lower)
    ? (lower as (typeof VALID_CATEGORIES)[number])
    : 'concert';
}

/** Returns the unique vertical poster path for each seeded event. */
export function getEventPosterUrl(_category: string, eventCode: string): string {
  return `/posters/${encodeURIComponent(eventCode.trim())}.svg`;
}

/** Fallback vertical poster artwork for newly created custom events. */
export function getFallbackPosterUrl(category: string): string {
  return `/posters/${normalizeCategory(category)}-1.jpg`;
}

/** Returns the wide horizontal 16:9 banner image for the Featured Carousel. */
export function getHeroBannerUrl(category: string): string {
  return `/posters/hero-${normalizeCategory(category)}.jpg`;
}
