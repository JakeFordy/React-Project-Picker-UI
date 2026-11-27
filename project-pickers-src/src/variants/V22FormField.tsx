// 22 Form field: behaves like a native <select> for forms. Closed, typing letters jumps straight to a match
// (no popup needed). Space / ↵ / ↓ opens a searchable list. Includes label, hint and required validation.
import { useCallback, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECTS, type Project } from '../picker/data';
import { usePicker, focusSoon, pushRecent, useOutside } from '../picker/usePicker';
import { Avatar, Empty, Icon, OptionRow, type VariantProps } from '../picker/bits';
import './V22FormField.css';

export default function V22FormField({ projects = PROJECTS, onChange }: VariantProps) {
  const [selected, setSelected] = useState<Project | null>(null);
  const [open, setOpen] = useState(false);
  const [touched, setTouched] = useState(false);
  const [flash, setFlash] = useState(false);
  const buf = useRef({ s: '', t: 0 });
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const id = useId();
  const close = useCallback(() => setOpen(false), []);
  const closeFocus = useCallback(() => { setOpen(false); requestAnimationFrame(() => btn.current?.focus()); }, []);
  useOutside(wrap, open, close);

  const set = (p: Project) => { setSelected(p); onChange?.(p); setFlash(true); setTimeout(() => setFlash(false), 350); };
  const pk = usePicker({ items: projects, recentsFirst: false, onSelect: p => { set(p); closeFocus(); }, onEscape: closeFocus });

  const openList = () => { pk.setQuery(''); setOpen(true); focusSoon(pk.inputRef); };

  const typeahead = (ch: string) => {
    const now = Date.now();
    buf.current = { s: now - buf.current.t > 600 ? ch : buf.current.s + ch, t: now };
    const s = buf.current.s.toLowerCase();
    const hit = projects.find(p => p.name.toLowerCase().startsWith(s));
    if (hit) { pushRecent(hit.id); set(hit); }
  };

  const error = touched && !selected;

  return (
    <div className="v22" ref={wrap}>
      <label className="v22-label" htmlFor={id}>Project <span aria-hidden>*</span></label>
      <button id={id} ref={btn} type="button" className={`v22-btn ${error ? 'err' : ''} ${flash ? 'flash' : ''}`}
        aria-haspopup="listbox" aria-expanded={open} aria-invalid={error} aria-describedby={`${id}-hint`}
        onClick={() => (open ? close() : openList())}
        onBlur={() => !open && setTouched(true)}
        onKeyDown={e => {
          if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openList(); }
          else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); typeahead(e.key); }
        }}>
        {selected ? <><Avatar p={selected} size={22} /><span className="v22-val">{selected.name}</span></> : <span className="v22-ph">Select…</span>}
        {Icon.chevron()}
      </button>
      <div id={`${id}-hint`} className={`v22-hint ${error ? 'err' : ''}`}>
        {error ? 'Choose a project to continue.' : 'Tip: focus the field and type the first letters.'}
      </div>
      <AnimatePresence>
        {open && (
          <motion.div className="pk-pop v22-pop" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.13 }}>
            <div className="v22-search">{Icon.search(14)}<input {...pk.inputProps} placeholder="Search…" /></div>
            <div className="pk-list" {...pk.listProps}>
              {pk.results.length === 0 && <Empty query={pk.query} />}
              {pk.results.map((r, i) => (
                <div key={r.item.id} className="pk-opt" {...pk.optionProps(i)}><OptionRow r={r} selected={r.item.id === selected?.id} /></div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
