// 11 Hero morph: an empty-state hero with one big search. Picking shrinks it into a compact header.
import { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { PROJECTS, type Project } from '../picker/data';
import { usePicker } from '../picker/usePicker';
import { Avatar, Hl, Icon, Kbd, type VariantProps } from '../picker/bits';
import './V11Hero.css';

const spring = { type: 'spring', stiffness: 380, damping: 34 } as const;

export default function V11Hero({ projects = PROJECTS, onChange }: VariantProps) {
  const [selected, setSelected] = useState<Project | null>(null);
  const [editing, setEditing] = useState(true);
  const pk = usePicker({
    items: projects, limit: 4,
    onSelect: p => { setSelected(p); setEditing(false); onChange?.(p); },
    onEscape: () => selected && setEditing(false),
  });
  const compact = !!selected && !editing;

  return (
    <LayoutGroup id="v11">
      <motion.div layout className={`v11 ${compact ? 'compact' : ''}`} transition={spring}>
        {compact ? (
          <>
            <motion.div layoutId="v11-mark" transition={spring}><Avatar p={selected!} size={36} /></motion.div>
            <motion.div layoutId="v11-title" className="v11-ctitle" transition={spring}>
              <span className="v11-eyebrow">Working in</span>
              <b>{selected!.name}</b>
            </motion.div>
            <button className="pk-btn" onClick={() => setEditing(true)}>{Icon.swap()} Switch</button>
          </>
        ) : (
          <>
            <motion.div layoutId="v11-mark" className="v11-mark" transition={spring}>
              {selected ? <Avatar p={selected} size={36} /> : <span className="v11-glyph">{Icon.search(20)}</span>}
            </motion.div>
            <motion.h3 layoutId="v11-title" transition={spring}>What are we working on?</motion.h3>
            <div className="v11-field">
              <input {...pk.inputProps} className="v11-input" autoFocus={!!selected} placeholder="Search projects" />
              <span className="v11-enter"><Kbd>↵</Kbd></span>
            </div>
            <div className="v11-sugs" {...pk.listProps}>
              <AnimatePresence initial={false} mode="popLayout">
                {pk.results.map((r, i) => (
                  <motion.div layout key={r.item.id} className="v11-sug" {...pk.optionProps(i)}
                    initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.15 }}>
                    <Avatar p={r.item} size={20} />
                    <Hl text={r.item.name} hits={r.hits} />
                  </motion.div>
                ))}
              </AnimatePresence>
              {!pk.results.length && <span className="pk-meta">Nothing matches “{pk.query}”</span>}
            </div>
          </>
        )}
      </motion.div>
    </LayoutGroup>
  );
}
