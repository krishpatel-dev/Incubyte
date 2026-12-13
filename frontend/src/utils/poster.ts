/** Maps an event's category and code deterministically to a vertical poster image. */
export function getEventPosterUrl(category: string, eventCode: string): string {
  const normalized = category.toLowerCase();
  const validCategories = ['concert', 'theatre', 'sports', 'conference'];
  const bucket = validCategories.includes(normalized) ? normalized : 'concert';

  let hash = 0;
  for (let i = 0; i < eventCode.length; i++) {
    hash = (hash * 31 + eventCode.charCodeAt(i)) >>> 0;
  }
  const variant = (hash % 2) + 1;
  return `/posters/${bucket}-${variant}.jpg`;
}
