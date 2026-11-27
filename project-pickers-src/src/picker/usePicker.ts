import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { KeyboardEvent } from 'react';
import type { Project } from './data';
import { fuzzy } from './fuzzy';

/* ---------- recents (shared across every picker on the page) ---------- */
const KEY = 'picker-recents';
let recents: string[] = (() => {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
})();
const subs = new Set<() => void>();
export function pushRecent(id: string) {
  recents = [id, ...recents.filter(r => r !== id)].slice(0, 5);
  try { localStorage.setItem(KEY, JSON.stringify(recents)); } catch { /* storage may be blocked */ }
  subs.forEach(f => f());
}
export function useRecents() {
  return useSyncExternalStore(
    f => { subs.add(f); return () => { subs.delete(f); }; },
    () => recents,
  );
}

/* ---------- the hook ---------- */
export interface Result {
  item: Project;
  score: number;
  /** indices into item.name to highlight */
  hits: number[];
  /** indices into item.path to highlight (when the match came from the path) */
  pathHits: number[];
}

export interface PickerOptions {
  items: Project[];
  onSelect: (p: Project) => void;
  /** extra filter applied before search (tabs, tokens, etc.) */
  filter?: (p: Project) => boolean;
  /** called on Escape when the query is already empty */
  onEscape?: () => void;
  /** max results, default unlimited */
  limit?: number;
  /** order when query is empty: recents, then pinned, then the rest */
  recentsFirst?: boolean;
  /** custom order for the empty-query list (overrides recentsFirst) */
  emptySort?: (a: Project, b: Project) => number;
}

export function usePicker({ items, onSelect, filter, onEscape, limit, recentsFirst = true, emptySort }: PickerOptions) {
  const [query, setQueryRaw] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const recent = useRecents();
  const uid = useId();

  const results: Result[] = useMemo(() => {
    const pool = filter ? items.filter(filter) : items;
    let out: Result[];
    if (!query.trim()) {
      const rank = (p: Project) => {
        const r = recent.indexOf(p.id);
        if (recentsFirst && r !== -1) return r;
        return p.pinned ? 10 : 20;
      };
      out = pool
        .map(item => ({ item, score: 0, hits: [], pathHits: [] }))
        .sort((a, b) => (emptySort ? emptySort(a.item, b.item) : rank(a.item) - rank(b.item)));
    } else {
      out = [];
      for (const item of pool) {
        const n = fuzzy(item.name, query);
        const p = fuzzy(item.path, query);
        const d = item.description.toLowerCase().includes(query.trim().toLowerCase());
        const best = Math.max(n?.score ?? -1e9, (p?.score ?? -1e9) - 15, d ? 5 : -1e9);
        if (best <= -1e9) continue;
        const boost = (recent.includes(item.id) ? 8 : 0) + (item.pinned ? 4 : 0);
        out.push({ item, score: best + boost, hits: n?.hits ?? [], pathHits: n ? [] : p?.hits ?? [] });
      }
      out.sort((a, b) => b.score - a.score);
    }
    return limit ? out.slice(0, limit) : out;
  }, [items, filter, query, recent, recentsFirst, limit, emptySort]);

  const setQuery = useCallback((q: string) => { setQueryRaw(q); setActive(0); }, []);

  // keep active option in range + scrolled into view
  useEffect(() => { if (active >= results.length) setActive(Math.max(0, results.length - 1)); }, [results.length, active]);
  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    el?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [active]);

  const select = useCallback((p: Project | undefined) => {
    if (!p) return;
    pushRecent(p.id);
    onSelect(p);
    setQueryRaw('');
    setActive(0);
  }, [onSelect]);

  const move = useCallback((delta: number) => {
    setActive(a => {
      const n = results.length;
      if (!n) return 0;
      return (a + delta + n) % n;
    });
  }, [results.length]);

  const onKeyDown = useCallback((e: KeyboardEvent) => {
    const k = e.key;
    if (k === 'ArrowDown' || (e.ctrlKey && k === 'n')) { e.preventDefault(); move(1); }
    else if (k === 'ArrowUp' || (e.ctrlKey && k === 'p')) { e.preventDefault(); move(-1); }
    else if (k === 'PageDown') { e.preventDefault(); setActive(a => Math.min(results.length - 1, a + 5)); }
    else if (k === 'PageUp') { e.preventDefault(); setActive(a => Math.max(0, a - 5)); }
    else if (k === 'Enter') { e.preventDefault(); select(results[active]?.item); }
    else if (k === 'Escape') {
      if (query) { e.preventDefault(); e.stopPropagation(); setQuery(''); }
      else onEscape?.();
    }
  }, [move, results, active, select, query, setQuery, onEscape]);

  const listId = `${uid}-list`;
  const optId = (i: number) => `${uid}-opt-${i}`;

  const inputProps = {
    ref: inputRef,
    value: query,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value),
    onKeyDown,
    role: 'combobox' as const,
    'aria-expanded': true,
    'aria-controls': listId,
    'aria-activedescendant': results.length ? optId(active) : undefined,
    'aria-autocomplete': 'list' as const,
    autoComplete: 'off',
    spellCheck: false,
  };

  const listProps = {
    ref: (el: HTMLElement | null) => { listRef.current = el; },
    id: listId,
    role: 'listbox' as const,
  };

  const optionProps = (i: number) => ({
    id: optId(i),
    role: 'option' as const,
    'aria-selected': i === active,
    'data-index': i,
    'data-active': i === active || undefined,
    // mousemove (not enter) so keyboard scrolling doesn't steal the highlight
    onMouseMove: () => { if (i !== active) setActive(i); },
    onMouseDown: (e: React.MouseEvent) => e.preventDefault(),
    onClick: () => select(results[i]?.item),
  });

  return { query, setQuery, results, active, setActive, move, select, onKeyDown, inputRef, inputProps, listProps, optionProps, recent };
}

/** Focus an input on the next frame (after mount/animation start). */
export function focusSoon(ref: React.RefObject<HTMLInputElement | null>) {
  requestAnimationFrame(() => ref.current?.focus());
}

/** Close a popover on outside click. */
export function useOutside(ref: React.RefObject<HTMLElement | null>, open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const h = (e: PointerEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) close(); };
    document.addEventListener('pointerdown', h);
    return () => document.removeEventListener('pointerdown', h);
  }, [ref, open, close]);
}
