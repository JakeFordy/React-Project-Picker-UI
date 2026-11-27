// 03 Grouped popover: select-style trigger; popover has search on top and Recent / Pinned / All sections.
import { Fragment, useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECTS, type Project } from '../picker/data';
import { usePicker, focusSoon, useOutside } from '../picker/usePicker';
import { Avatar, Empty, Icon, Kbd, OptionRow, type VariantProps } from '../picker/bits';
import './V03Grouped.css';

export default function V03Grouped({ projects = PROJECTS, onChange }: VariantProps) {
  const [selected, setSelected] = useState<Project | null>(null);
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const closeFocus = useCallback(() => { setOpen(false); requestAnimationFrame(() => btn.current?.focus()); }, []);
  useOutside(wrap, open, close);

  const pk = usePicker({
    items: projects,
    onSelect: p => { setSelected(p); onChange?.(p); closeFocus(); },
    onEscape: closeFocus,
  });

  const section = (p: Project) =>
    pk.query ? 'Best matches' : pk.recent.includes(p.id) ? 'Recent' : p.pinned ? 'Pinned' : 'All projects';

  const toggle = () => { if (!open) { pk.setQuery(''); focusSoon(pk.inputRef); } setOpen(!open); };

  return (
    <div className="v03" ref={wrap}>
      <button ref={btn} className="v03-btn" aria-haspopup="listbox" aria-expanded={open} onClick={toggle}
        onKeyDown={e => { if (e.key === 'ArrowDown' || (e.key.length === 1 && !e.metaKey && !e.ctrlKey)) { e.preventDefault(); setOpen(true); pk.setQuery(e.key.length === 1 ? e.key : ''); focusSoon(pk.inputRef); } }}>
        {selected ? <><Avatar p={selected} size={22} /><span className="v03-val">{selected.name}</span></>
          : <span className="v03-ph">Choose project</span>}
        <span className={`v03-chev ${open ? 'up' : ''}`}>{Icon.chevron()}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div className="pk-pop v03-pop"
            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.2, 0.8, 0.2, 1] }}>
            <div className="v03-search">
              {Icon.search(15)}
              <input {...pk.inputProps} placeholder="Filter…" />
            </div>
            <div className="pk-list" {...pk.listProps}>
              {pk.results.length === 0 && <Empty query={pk.query} />}
              {pk.results.map((r, i) => {
                const s = section(r.item);
                const head = i === 0 || s !== section(pk.results[i - 1]!.item);
                return (
                  <Fragment key={r.item.id}>
                    {head && <div className="pk-group" role="presentation">{s}</div>}
                    <div className="pk-opt" {...pk.optionProps(i)}><OptionRow r={r} selected={r.item.id === selected?.id} /></div>
                  </Fragment>
                );
              })}
            </div>
            <div className="pk-foot"><span><Kbd>↵</Kbd> select</span><span>Type to filter</span></div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
