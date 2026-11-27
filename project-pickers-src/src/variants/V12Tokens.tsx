// 12 Filter tokens: type `kind:workspace`, `lang:c#`, `group:qa` or `is:pinned` (then space) to add a filter chip.
// ⌫ on an empty field removes the last chip.
import { useCallback, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECTS, type Project } from '../picker/data';
import { usePicker, useOutside } from '../picker/usePicker';
import { Empty, Icon, OptionRow, SelectedRow, type VariantProps } from '../picker/bits';
import './V12Tokens.css';

type Token = { key: 'kind' | 'lang' | 'group' | 'is'; value: string };
const TOKEN_RE = /^(kind|lang|group|is):(\S+)$/i;
const SUGGEST: Token[] = [
  { key: 'kind', value: 'repo' }, { key: 'kind', value: 'workspace' }, { key: 'lang', value: 'typescript' },
  { key: 'lang', value: 'c#' }, { key: 'group', value: 'pharos' }, { key: 'is', value: 'pinned' },
];

const matches = (p: Project, t: Token) => {
  const v = t.value.toLowerCase();
  if (t.key === 'kind') return p.kind.startsWith(v);
  if (t.key === 'lang') return p.lang.toLowerCase().startsWith(v === 'ts' ? 'typescript' : v);
  if (t.key === 'group') return p.group.toLowerCase().startsWith(v);
  return v === 'pinned' ? !!p.pinned : true;
};

export default function V12Tokens({ projects = PROJECTS, onChange }: VariantProps) {
  const [selected, setSelected] = useState<Project | null>(null);
  const [editing, setEditing] = useState(true);
  const [tokens, setTokens] = useState<Token[]>([]);
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useOutside(wrap, open, close);

  const filter = useMemo(() => (tokens.length ? (p: Project) => tokens.every(t => matches(p, t)) : undefined), [tokens]);
  const pk = usePicker({
    items: projects, filter,
    onSelect: p => { setSelected(p); setEditing(false); setOpen(false); onChange?.(p); },
    onEscape: () => { setOpen(false); if (selected) setEditing(false); },
  });

  const addToken = (t: Token) => {
    setTokens(ts => [...ts.filter(x => !(x.key === t.key && x.value === t.value)), t]);
    pk.setQuery('');
    setOpen(true);
    pk.inputRef.current?.focus();
  };

  const onChangeInput = (v: string) => {
    const m = v.endsWith(' ') && v.trim().match(TOKEN_RE);
    if (m) addToken({ key: m[1]!.toLowerCase() as Token['key'], value: m[2]! });
    else pk.setQuery(v);
    setOpen(true);
  };

  if (selected && !editing) return <SelectedRow p={selected} onChange={() => setEditing(true)} />;

  return (
    <div className="v12" ref={wrap}>
      <div className="v12-anchor">
      <div className="v12-field" onClick={() => pk.inputRef.current?.focus()}>
        {Icon.search()}
        {tokens.map((t, i) => (
          <span key={i} className={`v12-tok k-${t.key}`}>
            <span>{t.key}:</span>{t.value}
            <button aria-label={`Remove ${t.key} ${t.value}`} onClick={e => { e.stopPropagation(); setTokens(ts => ts.filter((_, j) => j !== i)); }}>{Icon.x(11)}</button>
          </span>
        ))}
        <input {...pk.inputProps} aria-expanded={open} autoFocus={!!selected}
          placeholder={tokens.length ? 'Refine…' : 'Search or filter, e.g. kind:workspace'}
          onFocus={() => setOpen(true)}
          onChange={e => onChangeInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Backspace' && !pk.query && tokens.length) { setTokens(ts => ts.slice(0, -1)); return; }
            if (!open && e.key === 'ArrowDown') setOpen(true);
            pk.onKeyDown(e);
          }} />
      </div>
      <AnimatePresence>
        {open && (
          <motion.div className="pk-pop v12-pop" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.14 }}>
            <div className="v12-count">{pk.results.length} of {projects.length} projects</div>
            <div className="pk-list" {...pk.listProps}>
              {pk.results.length === 0 && <Empty query={pk.query || 'those filters'} />}
              {pk.results.map((r, i) => (
                <div key={r.item.id} className="pk-opt" {...pk.optionProps(i)}><OptionRow r={r} selected={r.item.id === selected?.id} /></div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
      <div className="v12-sugs">
        {SUGGEST.filter(s => !tokens.some(t => t.key === s.key && t.value === s.value)).map(s => (
          <button key={s.key + s.value} className={`v12-add k-${s.key}`} onMouseDown={e => e.preventDefault()} onClick={() => addToken(s)}>
            {Icon.plus(11)} {s.key}:{s.value}
          </button>
        ))}
      </div>
    </div>
  );
}
