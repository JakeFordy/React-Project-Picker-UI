// 01 Inline combobox: classic search field + dropdown. Picking collapses it to a chip.
import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECTS, type Project } from '../picker/data';
import { usePicker, focusSoon, useOutside } from '../picker/usePicker';
import { Avatar, Empty, Icon, OptionRow, type VariantProps } from '../picker/bits';
import './V01Inline.css';

export default function V01Inline({ projects = PROJECTS, onChange }: VariantProps) {
  const [selected, setSelected] = useState<Project | null>(null);
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const closeKeepFocus = useCallback(() => { setOpen(false); requestAnimationFrame(() => chip.current?.focus()); }, []);
  useOutside(wrap, open, close);

  const pk = usePicker({
    items: projects,
    onSelect: p => { setSelected(p); closeKeepFocus(); onChange?.(p); },
    onEscape: closeKeepFocus,
  });

  const editing = !selected || open;

  return (
    <div className="v01" ref={wrap}>
      {editing ? (
        <div className="pk-field">
          {Icon.search()}
          <input
            {...pk.inputProps}
            aria-expanded={open}
            className="pk-input"
            placeholder={selected ? `Switch from ${selected.name}…` : 'Search projects…'}
            onFocus={() => setOpen(true)}
            onClick={() => setOpen(true)}
            onKeyDown={e => { if (!open && e.key === 'ArrowDown') setOpen(true); pk.onKeyDown(e); }}
            autoFocus={!!selected}
          />
        </div>
      ) : (
        <button ref={chip} className="v01-chip" onClick={() => { setOpen(true); focusSoon(pk.inputRef); }}>
          <Avatar p={selected!} size={26} />
          <span className="v01-chip-name">{selected!.name}</span>
          <span className="pk-meta">{selected!.branch}</span>
          <span className="v01-chip-chev">{Icon.chevron()}</span>
        </button>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            className="pk-pop"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.14, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <div className="pk-list" {...pk.listProps}>
              {pk.results.length === 0 && <Empty query={pk.query} />}
              {pk.results.map((r, i) => (
                <div key={r.item.id} className="pk-opt" {...pk.optionProps(i)}>
                  <OptionRow r={r} selected={r.item.id === selected?.id} />
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
