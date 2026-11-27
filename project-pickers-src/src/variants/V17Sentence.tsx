// 17 Inline sentence: the project name sits inside a sentence and becomes editable in place.
import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECTS, type Project } from '../picker/data';
import { usePicker, useOutside } from '../picker/usePicker';
import { Empty, Hl, Icon, type VariantProps } from '../picker/bits';
import './V17Sentence.css';

export default function V17Sentence({ projects = PROJECTS, onChange }: VariantProps) {
  const [selected, setSelected] = useState<Project | null>(null);
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const closeFocus = useCallback(() => { setOpen(false); requestAnimationFrame(() => btn.current?.focus()); }, []);
  useOutside(wrap, open, close);
  const pk = usePicker({ items: projects, limit: 7, onSelect: p => { setSelected(p); onChange?.(p); closeFocus(); }, onEscape: closeFocus });

  const width = Math.max((pk.query || selected?.name || 'a project').length, 6) + 1;

  return (
    <div className="v17">
      You’re working in{' '}
      <span className="v17-slot" ref={wrap}>
        {open ? (
          <input {...pk.inputProps} className="v17-input" autoFocus style={{ width: `${width}ch` }}
            placeholder={selected?.name ?? 'a project'} onBlur={close} />
        ) : (
          <button ref={btn} className={`v17-name ${selected ? '' : 'empty'}`} style={selected ? { ['--c' as string]: selected.color } : undefined}
            onClick={() => { pk.setQuery(''); setOpen(true); }}>
            {selected?.name ?? 'choose a project'}{Icon.chevron(14)}
          </button>
        )}
        <AnimatePresence>
          {open && (
            <motion.div className="pk-pop v17-pop" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.13 }}>
              <div className="pk-list" {...pk.listProps}>
                {pk.results.length === 0 && <Empty query={pk.query} />}
                {pk.results.map((r, i) => (
                  <div key={r.item.id} className="pk-opt v17-opt" {...pk.optionProps(i)}>
                    <span className="v17-dot" style={{ background: r.item.color }} />
                    <span className="pk-opt-name"><Hl text={r.item.name} hits={r.hits} /></span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </span>
      {selected ? <> on <code>{selected.branch}</code>, last touched {selected.updated}.</> : '.'}
    </div>
  );
}
