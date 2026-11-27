// 13 Number keys: every visible result gets a 1-9 shortcut. Press the number to pick instantly
// (Alt+number while typing). With a project chosen, focus the card and press 1-9 to hot-swap.
import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { PROJECTS, type Project } from '../picker/data';
import { usePicker } from '../picker/usePicker';
import { Avatar, Empty, Hl, Kbd, type VariantProps } from '../picker/bits';
import './V13Numbers.css';

export default function V13Numbers({ projects = PROJECTS, onChange }: VariantProps) {
  const [selected, setSelected] = useState<Project | null>(null);
  const [editing, setEditing] = useState(true);
  const card = useRef<HTMLDivElement>(null);
  const pk = usePicker({
    items: projects, limit: 9,
    onSelect: p => { setSelected(p); setEditing(false); onChange?.(p); requestAnimationFrame(() => card.current?.focus()); },
    onEscape: () => selected && setEditing(false),
  });

  const digit = (e: React.KeyboardEvent) => {
    const m = e.code.match(/^Digit([1-9])$/);
    return m ? Number(m[1]) - 1 : -1;
  };

  if (selected && !editing) {
    const others = pk.results.filter(r => r.item.id !== selected.id).slice(0, 4);
    return (
      <motion.div ref={card} tabIndex={0} className="v13-card" initial={{ scale: 0.98, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        onKeyDown={e => {
          const d = digit(e);
          if (d >= 0 && others[d]) { e.preventDefault(); pk.select(others[d]!.item); }
          else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setEditing(true); }
        }}>
        <div className="v13-top">
          <Avatar p={selected} size={38} />
          <div className="v13-t"><b>{selected.name}</b><span className="pk-meta">{selected.path}</span></div>
          <button className="pk-btn" onClick={() => setEditing(true)}>Change</button>
        </div>
        <div className="v13-swap">
          <span>Hot-swap</span>
          {others.map((r, i) => (
            <button key={r.item.id} className="v13-mini" onClick={() => pk.select(r.item)}><Kbd>{i + 1}</Kbd>{r.item.name}</button>
          ))}
        </div>
      </motion.div>
    );
  }

  return (
    <div className="v13">
      <input {...pk.inputProps} className="pk-input v13-input" autoFocus={!!selected} placeholder="Type, or just press a number"
        onKeyDown={e => {
          const d = digit(e);
          if (d >= 0 && (e.altKey || !pk.query) && pk.results[d]) { e.preventDefault(); pk.select(pk.results[d]!.item); return; }
          pk.onKeyDown(e);
        }} />
      <div className="v13-list" {...pk.listProps}>
        {pk.results.length === 0 && <Empty query={pk.query} />}
        {pk.results.map((r, i) => (
          <div key={r.item.id} className="v13-opt" {...pk.optionProps(i)}>
            <span className="v13-num">{i + 1}</span>
            <Avatar p={r.item} size={22} />
            <span className="v13-name"><Hl text={r.item.name} hits={r.hits} /></span>
          </div>
        ))}
      </div>
    </div>
  );
}
