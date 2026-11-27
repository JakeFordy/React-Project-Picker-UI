// 14 Sidebar: the picker is permanent navigation; the main pane shows whatever is chosen.
// Press / anywhere inside to jump to the filter.
import { Fragment, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECTS, type Project } from '../picker/data';
import { usePicker } from '../picker/usePicker';
import { Avatar, Hl, Icon, Kbd, KindIcon, type VariantProps } from '../picker/bits';
import './V14Sidebar.css';

const byGroup = (a: Project, b: Project) => a.group.localeCompare(b.group);

export default function V14Sidebar({ projects = PROJECTS, onChange }: VariantProps) {
  const [selected, setSelected] = useState<Project | null>(null);
  const pk = usePicker({ items: projects, emptySort: byGroup, onSelect: p => { setSelected(p); onChange?.(p); } });
  const sorted = pk.results;

  return (
    <div className="v14" onKeyDown={e => { if (e.key === '/' && e.target !== pk.inputRef.current) { e.preventDefault(); pk.inputRef.current?.focus(); } }}>
      <aside className="v14-side">
        <div className="v14-search">
          {Icon.search(14)}
          <input {...pk.inputProps} placeholder="Filter" />
          <Kbd>/</Kbd>
        </div>
        <div className="v14-list" {...pk.listProps}>
          {sorted.map((r, k) => {
            const head = !pk.query && (k === 0 || sorted[k - 1]!.item.group !== r.item.group);
            return (
              <Fragment key={r.item.id}>
                {head && <div className="v14-group">{r.item.group}</div>}
                <div className={`v14-item ${selected?.id === r.item.id ? 'cur' : ''}`} {...pk.optionProps(k)}>
                  <span className="v14-k" style={{ color: r.item.color }}><KindIcon kind={r.item.kind} size={14} /></span>
                  <Hl text={r.item.name} hits={r.hits} />
                </div>
              </Fragment>
            );
          })}
          {!sorted.length && <div className="v14-none">No match</div>}
        </div>
      </aside>
      <main className="v14-main">
        <AnimatePresence mode="wait">
          {selected ? (
            <motion.div key={selected.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }}>
              <Avatar p={selected} size={40} />
              <h4>{selected.name}</h4>
              <p>{selected.description}</p>
              <div className="pk-meta">{Icon.branch()} {selected.branch} · {selected.lang} · {selected.updated}</div>
            </motion.div>
          ) : (
            <motion.div key="none" className="v14-empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              Pick a project from the sidebar
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
