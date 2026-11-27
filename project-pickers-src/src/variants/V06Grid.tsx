// 06 Card grid: visual tiles with 2D arrow-key movement. The picked card morphs into the header.
import { useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { PROJECTS, type Project } from '../picker/data';
import { usePicker } from '../picker/usePicker';
import { Avatar, Empty, Hl, Icon, type VariantProps } from '../picker/bits';
import './V06Grid.css';

export default function V06Grid({ projects = PROJECTS, onChange }: VariantProps) {
  const [selected, setSelected] = useState<Project | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const picked = useRef<HTMLButtonElement>(null);
  const [reopened, setReopened] = useState(false);
  const pk = usePicker({
    items: projects, limit: 9,
    onSelect: p => { setSelected(p); onChange?.(p); requestAnimationFrame(() => picked.current?.focus()); },
  });

  const cols = () => {
    const g = grid.current;
    return g ? getComputedStyle(g).gridTemplateColumns.split(' ').length : 3;
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const n = pk.results.length;
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols(), ArrowUp: -cols() }[e.key];
    // left/right only steal the caret when the input is empty
    if (step && n && !((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && pk.query)) {
      e.preventDefault();
      pk.setActive(a => Math.min(n - 1, Math.max(0, a + step)));
      return;
    }
    pk.onKeyDown(e);
  };

  return (
    <LayoutGroup id="v06">
      <AnimatePresence mode="popLayout" initial={false}>
        {selected ? (
          <motion.button key="sel" layoutId={`v06-${selected.id}`} ref={picked} className="v06-picked" onClick={() => { setSelected(null); setReopened(true); }}
            transition={{ type: 'spring', stiffness: 420, damping: 36 }}>
            <Avatar p={selected} size={40} />
            <span className="v06-picked-text">
              <b>{selected.name}</b>
              <span className="pk-meta">{selected.description}</span>
            </span>
            <span className="v06-change">{Icon.swap()} Change</span>
          </motion.button>
        ) : (
          <motion.div key="grid" className="v06" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="pk-field">
              {Icon.search()}
              <input {...pk.inputProps} onKeyDown={onKeyDown} className="pk-input" placeholder="Search, then arrow around the grid…" autoFocus={reopened} />
            </div>
            <div className="v06-grid" ref={el => { grid.current = el; pk.listProps.ref(el); }} id={pk.listProps.id} role="listbox">
              {pk.results.length === 0 && <Empty query={pk.query} />}
              {pk.results.map((r, i) => (
                <motion.div key={r.item.id} layoutId={`v06-${r.item.id}`} className="v06-card" {...pk.optionProps(i)}
                  transition={{ type: 'spring', stiffness: 420, damping: 36 }}>
                  <Avatar p={r.item} size={32} />
                  <div className="v06-name"><Hl text={r.item.name} hits={r.hits} /></div>
                  <div className="pk-meta">{r.item.updated}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </LayoutGroup>
  );
}
