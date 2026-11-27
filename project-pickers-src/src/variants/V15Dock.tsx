// 15 Avatar dock: a swipeable strip of big project tiles (touch friendly). ← → to move, type to filter.
import { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { PROJECTS, type Project } from '../picker/data';
import { usePicker } from '../picker/usePicker';
import { Avatar, Hl, Icon, type VariantProps } from '../picker/bits';
import './V15Dock.css';

const spring = { type: 'spring', stiffness: 450, damping: 36 } as const;

export default function V15Dock({ projects = PROJECTS, onChange }: VariantProps) {
  const [selected, setSelected] = useState<Project | null>(null);
  const [editing, setEditing] = useState(true);
  const pk = usePicker({
    items: projects,
    onSelect: p => { setSelected(p); setEditing(false); onChange?.(p); },
    onEscape: () => selected && setEditing(false),
  });

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); pk.move(1); return; }
    if (e.key === 'ArrowLeft') { e.preventDefault(); pk.move(-1); return; }
    pk.onKeyDown(e);
  };

  return (
    <LayoutGroup id="v15">
      <AnimatePresence mode="popLayout" initial={false}>
        {selected && !editing ? (
          <motion.button key="sel" className="v15-sel" onClick={() => setEditing(true)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.span layoutId={`v15-${selected.id}`} transition={spring}><Avatar p={selected} size={52} round /></motion.span>
            <span className="v15-sel-text"><b>{selected.name}</b><span className="pk-meta">{selected.description}</span></span>
            <span className="v15-hint">Tap to change</span>
          </motion.button>
        ) : (
          <motion.div key="dock" className="v15" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="v15-top">
              {Icon.search(14)}
              <input {...pk.inputProps} onKeyDown={onKeyDown} autoFocus={!!selected} placeholder="Filter the dock…" />
              <span className="pk-meta">← → ↵</span>
            </div>
            <div className="v15-strip" {...pk.listProps} aria-orientation="horizontal">
              {pk.results.map((r, i) => (
                <div key={r.item.id} className="v15-tile" {...pk.optionProps(i)}>
                  <motion.span layoutId={`v15-${r.item.id}`} transition={spring}><Avatar p={r.item} size={52} round /></motion.span>
                  <span className="v15-name"><Hl text={r.item.name} hits={r.hits} /></span>
                </div>
              ))}
              {!pk.results.length && <div className="v15-none">No match</div>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </LayoutGroup>
  );
}
