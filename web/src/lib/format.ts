export const formatPrice = (n: number) => `₹${n.toLocaleString('en-IN')}`;
export const discountPct = (price: number, mrp: number) => (mrp > price && mrp > 0 ? Math.round((1 - price / mrp) * 100) : 0);
export const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));

// Deterministic placeholder artwork until real photography is uploaded.
const PALETTES: [string, string][] = [['#54283B', '#D7A96E'], ['#7a3552', '#D7A96E'], ['#3d3436', '#D7A96E'], ['#8a4a62', '#F8F2E9'], ['#b8884e', '#54283B'], ['#6a3249', '#D7A96E']];
export function placeholderBackground(seed: string): string {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const [a, b] = PALETTES[h % PALETTES.length];
  return `repeating-linear-gradient(135deg, rgba(255,255,255,.06) 0 14px, transparent 14px 28px), linear-gradient(160deg, ${a}, ${b})`;
}
