/**
 * Serializes JSON for embedding inside an HTML <script> element.
 * JSON.stringify alone leaves `<`, `>` and `&` untouched, so attacker-controlled
 * values (such as the current pathname in breadcrumbs) can break out of the
 * script tag and become stored/reflected XSS.
 */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
