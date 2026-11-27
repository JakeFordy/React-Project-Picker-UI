// 08 Drill-down: browse by team/group first, or just type to search everything.
// ⌫ on an empty field steps back out of a group.
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECTS, type Project } from '../picker/data';
import { usePicker } from '../picker/usePicker';
import { Empty, Icon, Kbd, OptionRow, SelectedRow, type VariantProps } from '../picker/bits';
import './V08Drill.css';

export default function V08Drill({ projects = PROJECTS, onChange }: VariantProps) {
  const [selected, setSelected] = useState<Project | null>(null);
  const [editing, setEditing] = useState(true);
  const [group, setGroup] = useState<string | null>(null);
  const [gActive, setGActive] = useState(0);
  const [dir, setDir] = useState(1);
  const list = useRef<HTMLDivElement>(null);

  const groups = useMemo(() => {
    const m = new Map<string, Project[]>();
    projects.forEach(p => m.set(p.group, [...(m.get(p.group) ?? []), p]));
    return [...m.entries()];
  }, [projects]);

  const filter = useMemo(() => (group ? (p: Project) => p.group === group : undefined), [group]);
  const pk = usePicker({
    items: projects, filter,
    onSelect: p => { setSelected(p); setEditing(false); setGroup(null); onChange?.(p); },
    onEscape: () => { if (group) back(); else if (selected) setEditing(false); },
  });
  const browsingGroups = !group && !pk.query;

  const enter = (g: string) => { setDir(1); setGroup(g); pk.setQuery(''); };
  const back = () => { setDir(-1); setGroup(null); };

  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-g="${gActive}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [gActive]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !pk.query && group) { e.preventDefault(); back(); return; }
    if (browsingGroups) {
      const n = groups.length;
      if (e.key === 'ArrowDown') { e.preventDefault(); setGActive(a => (a + 1) % n); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); setGActive(a => (a - 1 + n) % n); return; }
      if (e.key === 'Enter' || e.key === 'ArrowRight' || e.key === 'Tab') { e.preventDefault(); enter(groups[gActive]![0]); return; }
      if (e.key === 'Escape' && selected) { setEditing(false); return; }
    }
    if (group && e.key === 'ArrowLeft' && !pk.query) { e.preventDefault(); back(); return; }
    pk.onKeyDown(e);
  };

  if (selected && !editing) return <SelectedRow p={selected} onChange={() => setEditing(true)} />;

  const view = browsingGroups ? 'groups' : group ?? 'search';
  return (
    <div className="v08">
      <div className="v08-head">
        <div className="v08-crumbs">
          <button className={`v08-crumb ${group ? '' : 'on'}`} onClick={() => { back(); pk.inputRef.current?.focus(); }} tabIndex={-1}>All</button>
          {group && <><span className="v08-sep">/</span><span className="v08-crumb on">{group}</span></>}
        </div>
        <input {...pk.inputProps} onKeyDown={onKeyDown} autoFocus={!!selected}
          aria-activedescendant={browsingGroups ? undefined : pk.inputProps['aria-activedescendant']}
          placeholder={group ? `Search in ${group}…` : 'Type to search, or browse'} />
      </div>
      <div className="v08-body" ref={list}>
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div key={view} custom={dir}
            initial={{ opacity: 0, x: 24 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 * dir }}
            transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}>
            {browsingGroups ? (
              <div className="pk-list" role="listbox">
                {groups.map(([g, ps], i) => (
                  <div key={g} className="pk-opt" role="option" aria-selected={i === gActive} data-g={i} data-active={i === gActive || undefined}
                    onMouseMove={() => setGActive(i)} onMouseDown={e => e.preventDefault()} onClick={() => enter(g)}>
                    <span className="v08-folder">{Icon.chevron(12)}</span>
                    <span className="pk-opt-text"><span className="pk-opt-name">{g}</span></span>
                    <span className="v08-count">{ps.length}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="pk-list" {...pk.listProps}>
                {pk.results.length === 0 && <Empty query={pk.query} />}
                {pk.results.map((r, i) => (
                  <div key={r.item.id} className="pk-opt" {...pk.optionProps(i)}><OptionRow r={r} selected={r.item.id === selected?.id} /></div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="pk-foot">
        {browsingGroups ? <span><Kbd>↵</Kbd> open group</span> : <span><Kbd>↵</Kbd> select</span>}
        {group && <span><Kbd>⌫</Kbd> back</span>}
      </div>
    </div>
  );
}
