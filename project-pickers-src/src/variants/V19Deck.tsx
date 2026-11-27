// 19 Card deck: results as a stack. ↑ ↓ (or scroll / click the back cards) flips through, ↵ picks the front card.
import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECTS, type Project } from '../picker/data';
import { usePicker } from '../picker/usePicker';
import { Avatar, Hl, Icon, Kbd, type VariantProps } from '../picker/bits';
import './V19Deck.css';

export default function V19Deck({ projects = PROJECTS, onChange }: VariantProps) {
  const [selected, setSelected] = useState<Project | null>(null);
  const [editing, setEditing] = useState(true);
  const wheelLock = useRef(0);
  const pk = usePicker({
    items: projects,
    onSelect: p => { setSelected(p); setEditing(false); onChange?.(p); },
    onEscape: () => selected && setEditing(false),
  });

  const n = pk.results.length;
  const visible = Array.from({ length: Math.min(4, n) }, (_, k) => pk.results[(pk.active + k) % n]!);

  if (selected && !editing) {
    return (
      <motion.button className="v19-card v19-done" onClick={() => setEditing(true)} initial={{ rotate: -2, scale: 0.97 }} animate={{ rotate: 0, scale: 1 }}
        style={{ ['--c' as string]: selected.color }}>
        <Avatar p={selected} size={44} />
        <div className="v19-title">{selected.name}</div>
        <div className="v19-desc">{selected.description}</div>
        <div className="v19-row"><span>{Icon.branch()} {selected.branch}</span><span>{Icon.swap()} Shuffle</span></div>
      </motion.button>
    );
  }

  return (
    <div className="v19">
      <div className="v19-in">
        {Icon.search(15)}
        <input {...pk.inputProps} autoFocus={!!selected} placeholder="Filter the deck…" />
        <span className="pk-meta">{n ? `${pk.active + 1}/${n}` : '0'}</span>
      </div>
      <div className="v19-stage" {...pk.listProps}
        onWheel={e => { const t = Date.now(); if (t - wheelLock.current < 180) return; wheelLock.current = t; pk.move(e.deltaY > 0 ? 1 : -1); }}>
        <AnimatePresence initial={false}>
          {visible.map((r, k) => {
            const i = (pk.active + k) % n;
            return (
              <motion.div key={r.item.id} className="v19-card" {...pk.optionProps(i)}
                onMouseMove={undefined}
                onClick={() => (k === 0 ? pk.select(r.item) : pk.setActive(i))}
                style={{ zIndex: 10 - k, ['--c' as string]: r.item.color }}
                initial={{ opacity: 0, y: 40, scale: 0.9 }}
                animate={{ opacity: k === 3 ? 0 : 1, y: k * 12, scale: 1 - k * 0.05 }}
                exit={{ opacity: 0, y: -30, scale: 1.02, rotate: -3 }}
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}>
                <Avatar p={r.item} size={44} />
                <div className="v19-title"><Hl text={r.item.name} hits={r.hits} /></div>
                <div className="v19-desc">{r.item.description}</div>
                <div className="v19-row"><span>{r.item.updated}</span>{k === 0 && <span><Kbd>↵</Kbd> pick</span>}</div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {!n && <div className="v19-none">No cards match</div>}
      </div>
    </div>
  );
}
