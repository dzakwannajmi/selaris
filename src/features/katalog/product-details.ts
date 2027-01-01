/** Shown when the seller gave no code of their own. Short, and the same for as long as the product exists. */
export function toSku(id: string): string {
  return `SLR-${id.slice(0, 8).toUpperCase()}`;
}
