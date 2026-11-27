// 10 Spotlight bar: a floating bar that grows to show results while focused,
// and simply displays the chosen project when it isn't.
import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECTS, type Project } from '../picker/data';
import { usePicker } from '../picker/usePicker';
import { Avatar, Empty, Hl, Icon, KindIcon, Kbd, type VariantProps } from '../picker/bits';
import './V10Spotlight.css';

export default function V10Spotlight({ projects = PROJECTS, onChange }: VariantProps) {
  const [selected, setSelected] = useState<Project | null>(null);
  const [focused, setFocused] = useState(false);
  const input = useRef<HTMLInputElement | null>(null);
  const pk = usePicker({
    items: projects, limit: 6,
    onSelect: p => { setSelected(p); onChange?.(p); input.current?.blur(); },
    onEscape: () => input.current?.blur(),
  });

  return (
    <motion.div layout className={`v10 ${focused ? 'on' : ''}`} transition={{ type: 'spring', stiffness: 500, damping: 40 }}>
      <div className="v10-row" onMouseDown={e => { if (e.target !== input.current) { e.preventDefault(); input.current?.focus(); } }}>
        {!focused && selected ? <Avatar p={selected} size={30} /> : <span className="v10-icon">{Icon.search(20)}</span>}
        <input {...pk.inputProps} ref={el => { input.current = el; pk.inputRef.current = el; }}
          aria-expanded={focused}
          value={focused ? pk.query : selected?.name ?? ''}
          placeholder={selected ? 'Switch project…' : 'Spotlight: find a project'}
          onFocus={() => setFocused(true)}
          onBlur={() => { setFocused(false); pk.setQuery(''); }} />
        {!focused && selected && <span className="v10-sub">{selected.branch}</span>}
      </div>
      <AnimatePresence initial={false}>
        {focused && (
          <motion.div className="v10-results" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}>
            <div className="pk-list" {...pk.listProps}>
              {pk.results.length === 0 && <Empty query={pk.query} />}
              {pk.results.map((r, i) => (
                <div key={r.item.id} className="pk-opt v10-opt" {...pk.optionProps(i)}>
                  <span className="v10-k" style={{ background: r.item.color }}><KindIcon kind={r.item.kind} size={15} /></span>
                  <span className="pk-opt-text">
                    <span className="pk-opt-name"><Hl text={r.item.name} hits={r.hits} /></span>
                    <span className="pk-meta">{r.item.description}</span>
                  </span>
                  <span className="pk-hint v10-open">Open <Kbd>↵</Kbd></span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
