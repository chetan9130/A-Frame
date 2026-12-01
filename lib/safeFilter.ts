/**
 * Values interpolated into PostgREST `.or("col.eq.VALUE,...")` strings can inject extra
 * clauses through `,` `(` `)` etc. These helpers strip everything that is not needed for
 * slugs, ids and emails, so a hostile value can never add conditions to the filter.
 */
export function filterSafe(value: unknown): string {
  return String(value ?? "")
    .normalize("NFKC")
    .replace(/[^A-Za-z0-9_\-@.+]/g, "")
    .slice(0, 200);
}

/** For free-text `ilike` search terms: drops filter syntax and wildcard characters. */
export function searchSafe(value: unknown): string {
  return String(value ?? "")
    .replace(/[,()%*\\:"'`;<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
}
