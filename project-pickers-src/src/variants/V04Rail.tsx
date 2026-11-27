// 04 Recents rail: one-click chips for recent/pinned projects, search for everything else.
// Once picked, the rail stays underneath as "jump to" shortcuts.
import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECTS, type Project } from '../picker/data';
import { usePicker, pushRecent, useOutside } from '../picker/usePicker';
import { Avatar, Empty, Icon, OptionRow, SelectedRow, type VariantProps } from '../picker/bits';
import './V04Rail.css';

export default function V04Rail({ projects = PROJECTS, onChange }: VariantProps) {
  const [selected, setSelected] = useState<Project | null>(null);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useOutside(wrap, open, close);

  const pick = (p: Project) => { pushRecent(p.id); setSelected(p); setSearching(false); setOpen(false); onChange?.(p); };
  const pk = usePicker({ items: projects, onSelect: pick, onEscape: () => { setOpen(false); if (selected) setSearching(false); } });

  const quick = [
    ...pk.recent.map(id => projects.find(p => p.id === id)).filter(Boolean) as Project[],
    ...projects.filter(p => p.pinned && !pk.recent.includes(p.id)),
  ].filter(p => p.id !== selected?.id).slice(0, 4);

  const showSearch = !selected || searching;

  return (
    <div className="v04" ref={wrap}>
      <AnimatePresence initial={false} mode="popLayout">
        {showSearch ? (
          <motion.div key="s" className="pk-field" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {Icon.search()}
            <input {...pk.inputProps} aria-expanded={open} className="pk-input" placeholder="Search all projects…"
              autoFocus={searching} onFocus={() => setOpen(true)}
              onChange={e => { pk.setQuery(e.target.value); setOpen(true); }} />
          </motion.div>
        ) : (
          <motion.div key="sel" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <SelectedRow p={selected!} label="Search" onChange={() => setSearching(true)} />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="v04-rail" aria-label={selected ? 'Jump to' : 'Quick pick'}>
        <span className="v04-label">{selected ? 'Jump to' : 'Recent'}</span>
        {quick.map(p => (
          <motion.button layout key={p.id} className="v04-chip" onClick={() => pick(p)}>
            <Avatar p={p} size={18} round />{p.name}
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {open && showSearch && (
          <motion.div className="pk-pop v04-pop" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.14 }}>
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
