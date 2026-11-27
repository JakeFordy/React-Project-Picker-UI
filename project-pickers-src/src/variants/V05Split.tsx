// 05 Split preview: list on the left, live details of the highlighted project on the right.
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECTS, type Project } from '../picker/data';
import { usePicker } from '../picker/usePicker';
import { Avatar, Empty, Hl, Icon, KindIcon, Kbd, SelectedRow, type VariantProps } from '../picker/bits';
import './V05Split.css';

function Details({ p }: { p: Project }) {
  return (
    <motion.div key={p.id} className="v05-detail"
      initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
      <Avatar p={p} size={44} />
      <h4>{p.name}</h4>
      <p>{p.description}</p>
      <dl>
        <dt>Path</dt><dd>{p.path}</dd>
        <dt>Branch</dt><dd>{p.branch}</dd>
        <dt>Language</dt><dd>{p.lang}</dd>
        <dt>Updated</dt><dd>{p.updated}</dd>
      </dl>
    </motion.div>
  );
}

export default function V05Split({ projects = PROJECTS, onChange }: VariantProps) {
  const [selected, setSelected] = useState<Project | null>(null);
  const [editing, setEditing] = useState(true);
  const pk = usePicker({
    items: projects,
    onSelect: p => { setSelected(p); setEditing(false); onChange?.(p); },
    onEscape: () => selected && setEditing(false),
  });
  const hover = pk.results[pk.active]?.item;

  return (
    <AnimatePresence mode="wait" initial={false}>
      {!editing && selected ? (
        <motion.div key="sel" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }}>
          <SelectedRow p={selected} label="Switch" onChange={() => setEditing(true)} />
        </motion.div>
      ) : (
        <motion.div key="pick" className="v05" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }}>
          <div className="v05-search">
            {Icon.search()}
            <input {...pk.inputProps} placeholder="Find a project…" autoFocus={!!selected} />
          </div>
          <div className="v05-body">
            <div className="pk-list v05-list" {...pk.listProps}>
              {pk.results.length === 0 && <Empty query={pk.query} />}
              {pk.results.map((r, i) => (
                <div key={r.item.id} className="pk-opt" {...pk.optionProps(i)}>
                  <span className="v05-kind" style={{ color: r.item.color }}><KindIcon kind={r.item.kind} /></span>
                  <span className="pk-opt-name"><Hl text={r.item.name} hits={r.hits} /></span>
                  {r.item.id === selected?.id && <span className="v05-cur">current</span>}
                </div>
              ))}
            </div>
            <div className="v05-pane">
              <AnimatePresence mode="popLayout">{hover && <Details p={hover} />}</AnimatePresence>
            </div>
          </div>
          <div className="pk-foot"><span><Kbd>↑</Kbd><Kbd>↓</Kbd> preview</span><span><Kbd>↵</Kbd> open</span></div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
