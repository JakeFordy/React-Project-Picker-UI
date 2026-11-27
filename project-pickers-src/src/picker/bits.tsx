import type { Project } from './data';
import { initials } from './data';
import type { Result } from './usePicker';

export interface VariantProps {
  projects?: Project[];
  onChange?: (p: Project | null) => void;
}

/** The standard option row: avatar, highlighted name, path, enter hint. */
export function OptionRow({ r, selected }: { r: Result; selected?: boolean }) {
  const p = r.item;
  return (
    <>
      <Avatar p={p} />
      <span className="pk-opt-text">
        <span className="pk-opt-name"><Hl text={p.name} hits={r.hits} /></span>
        <span className="pk-meta"><Hl text={p.path} hits={r.pathHits} /></span>
      </span>
      {p.pinned && <span className="pk-pin" title="Pinned">{Icon.pin()}</span>}
      {selected ? <span style={{ color: 'var(--pk-accent)' }}>{Icon.check()}</span> : <span className="pk-hint"><Kbd>↵</Kbd></span>}
    </>
  );
}

/** Render text with matched characters wrapped in <mark>. */
export function Hl({ text, hits }: { text: string; hits: number[] }) {
  if (!hits.length) return <>{text}</>;
  const set = new Set(hits);
  const out: React.ReactNode[] = [];
  let buf = '', on = false;
  const flush = (k: number) => { if (buf) out.push(on ? <mark key={k}>{buf}</mark> : buf); buf = ''; };
  for (let i = 0; i < text.length; i++) {
    const h = set.has(i);
    if (h !== on) { flush(i); on = h; }
    buf += text[i];
  }
  flush(text.length);
  return <>{out}</>;
}

export function Avatar({ p, size = 28, round = false }: { p: Project; size?: number; round?: boolean }) {
  return (
    <span
      className="pk-avatar"
      style={{ width: size, height: size, background: p.color, borderRadius: round ? '50%' : size * 0.28, fontSize: size * 0.4 }}
      aria-hidden
    >
      {initials(p.name)}
    </span>
  );
}

const ICONS: Record<string, string> = {
  repo: 'M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5a2.5 2.5 0 0 0 0 5H20M6.5 19A2.5 2.5 0 0 0 4 21.5v-17',
  workspace: 'M3 7h7v7H3zM14 7h7v4h-7zM14 14h7v7h-7zM3 17h7v4H3z',
  docs: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5',
};
export function KindIcon({ kind, size = 16 }: { kind: Project['kind']; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={ICONS[kind]} />
    </svg>
  );
}

export const Icon = {
  search: (s = 16) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
  ),
  chevron: (s = 14) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m7 10 5 5 5-5" /></svg>
  ),
  check: (s = 14) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m5 12 5 5 9-10" /></svg>
  ),
  branch: (s = 13) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden><circle cx="6" cy="5" r="2" /><circle cx="6" cy="19" r="2" /><circle cx="18" cy="7" r="2" /><path d="M6 7v10M18 9c0 5-6 4-11 8" /></svg>
  ),
  pin: (s = 12) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M16 3l5 5-3 1-4 4 1 5-2 2-4-4-5 5-1-1 5-5-4-4 2-2 5 1 4-4z" /></svg>
  ),
  x: (s = 14) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
  ),
  plus: (s = 14) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden><path d="M12 5v14M5 12h14" /></svg>
  ),
  swap: (s = 14) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" /></svg>
  ),
};

export const Kbd = ({ children }: { children: React.ReactNode }) => <kbd className="pk-kbd">{children}</kbd>;

export function Empty({ query }: { query: string }) {
  return <div className="pk-empty">No projects match <b>“{query}”</b></div>;
}

/** Standard "selected project" summary row reused by several variants. */
export function SelectedRow({ p, onChange, label = 'Change' }: { p: Project; onChange: () => void; label?: string }) {
  return (
    <div className="pk-selrow">
      <Avatar p={p} size={34} />
      <div className="pk-selrow-text">
        <div className="pk-selrow-name">{p.name}</div>
        <div className="pk-meta">{p.path} · {Icon.branch()} {p.branch}</div>
      </div>
      <button className="pk-btn ghost" onClick={onChange}>{label}</button>
    </div>
  );
}
