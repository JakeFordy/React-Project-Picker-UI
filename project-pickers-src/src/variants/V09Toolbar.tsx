// 09 Toolbar pill: a compact switcher that lives in an app title bar (like Pharos Desktop's header).
import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECTS, type Project } from '../picker/data';
import { usePicker, focusSoon, useOutside } from '../picker/usePicker';
import { Empty, Hl, Icon, type VariantProps } from '../picker/bits';
import './V09Toolbar.css';

export default function V09Toolbar({ projects = PROJECTS, onChange }: VariantProps) {
  const [selected, setSelected] = useState<Project | null>(null);
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const closeFocus = useCallback(() => { setOpen(false); requestAnimationFrame(() => btn.current?.focus()); }, []);
  useOutside(wrap, open, close);
  const pk = usePicker({ items: projects, onSelect: p => { setSelected(p); onChange?.(p); closeFocus(); }, onEscape: closeFocus });

  return (
    <div className="v09-bar">
      <span className="v09-dots"><i /><i /><i /></span>
      <div className="v09-wrap" ref={wrap}>
        <button ref={btn} className="v09-pill" aria-expanded={open}
          onClick={() => { if (!open) { pk.setQuery(''); focusSoon(pk.inputRef); } setOpen(!open); }}>
          <span className="v09-swatch" style={{ background: selected?.color ?? 'var(--pk-ink-3)' }} />
          <span className="v09-name">{selected?.name ?? 'No project'}</span>
          {selected && <span className="v09-branch">{Icon.branch(11)} {selected.branch}</span>}
          {Icon.chevron(12)}
        </button>
        <AnimatePresence>
          {open && (
            <motion.div className="pk-pop v09-pop"
              initial={{ opacity: 0, scale: 0.95, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 600, damping: 38 }}>
              <input {...pk.inputProps} className="v09-input" placeholder="Switch project…" />
              <div className="pk-list" {...pk.listProps}>
                {pk.results.length === 0 && <Empty query={pk.query} />}
                {pk.results.map((r, i) => (
                  <div key={r.item.id} className="pk-opt v09-opt" {...pk.optionProps(i)}>
                    <span className="v09-swatch" style={{ background: r.item.color }} />
                    <span className="pk-opt-name"><Hl text={r.item.name} hits={r.hits} /></span>
                    <span className="v09-upd">{r.item.id === selected?.id ? Icon.check(12) : r.item.updated}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <span className="v09-spacer" />
      <span className="v09-fake">Copilot</span><span className="v09-fake on">Agent</span>
    </div>
  );
}
