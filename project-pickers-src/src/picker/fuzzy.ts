// Small fuzzy matcher: subsequence match with bonuses for
// consecutive chars, word starts and prefix hits. Returns hit indices for highlighting.
export interface FuzzyHit { score: number; hits: number[] }

const isBoundary = (s: string, i: number) =>
  i === 0 || /[\s\-_/.]/.test(s[i - 1]!) || (s[i]! >= 'A' && s[i]! <= 'Z' && s[i - 1]! >= 'a' && s[i - 1]! <= 'z');

export function fuzzy(text: string, query: string): FuzzyHit | null {
  const q = query.trim().toLowerCase();
  if (!q) return { score: 0, hits: [] };
  const t = text.toLowerCase();

  // Fast path: contiguous substring gets a big bonus
  const idx = t.indexOf(q);
  if (idx !== -1) {
    const hits = Array.from({ length: q.length }, (_, k) => idx + k);
    return { score: 100 + (idx === 0 ? 50 : isBoundary(text, idx) ? 25 : 0) - idx, hits };
  }

  const hits: number[] = [];
  let score = 0, ti = 0, prev = -2;
  for (const ch of q) {
    if (ch === ' ') continue;
    let found = -1;
    // prefer a boundary match ahead, otherwise the next occurrence
    for (let j = ti; j < t.length; j++) {
      if (t[j] === ch && isBoundary(text, j)) { found = j; break; }
    }
    if (found === -1 || (prev >= 0 && t[prev + 1] === ch)) found = t.indexOf(ch, ti);
    if (found === -1) return null;
    score += 10;
    if (found === prev + 1) score += 15;
    if (isBoundary(text, found)) score += 20;
    score -= Math.min(found - ti, 10);
    hits.push(found);
    prev = found;
    ti = found + 1;
  }
  return { score, hits };
}
