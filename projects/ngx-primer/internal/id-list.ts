/**
 * Joins ids into a space-separated ID reference list (`aria-describedby`, `aria-labelledby`), or
 * returns `null` (attribute removed) when there are none. Empty values are skipped.
 *
 * Internal: used by ngx-primer's own Components only.
 */
export function idList(...ids: (string | null | undefined | false)[]): string | null {
  return ids.filter(Boolean).join(' ') || null;
}
