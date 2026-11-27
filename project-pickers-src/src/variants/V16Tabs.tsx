// 16 Tabbed types: scope tabs with live counts. ← → switch tabs when the field is empty (Alt+← → any time).
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECTS, type Project } from '../picker/data';
import { usePicker } from '../picker/usePicker';
import { fuzzy } from '../picker/fuzzy';
import { Empty, Icon, OptionRow, SelectedRow, type VariantProps } from '../picker/bits';
import './V16Tabs.css';

const TABS: { id: string; label: string; test: (p: Project) => boolean }[] = [
  { id: 'all', label: 'All', test: () => true },
  { id: 'repo', label: 'Repos', test: p => p.kind === 'repo' },
  { id: 'workspace', label: 'Workspaces', test: p => p.kind === 'workspace' },
  { id: 'docs', label: 'Docs', test: p => p.kind === 'docs' },
  { id: 'pinned', label: 'Pinned', test: p => !!p.pinned },
];

export default function V16Tabs({ projects = PROJECTS, onChange }: VariantProps) {
  const [selected, setSelected] = useState<Project | null>(null);
  const [editing, setEditing] = useState(true);
  const [tab, setTab] = useState(0);
  const filter = useMemo(() => TABS[tab]!.test, [tab]);
  const pk = usePicker({
    items: projects, filter,
    onSelect: p => { setSelected(p); setEditing(false); onChange?.(p); },
    onEscape: () => selected && setEditing(false),
  });

  const counts = TABS.map(t => projects.filter(p => t.test(p) && (!pk.query || fuzzy(p.name, pk.query) || fuzzy(p.path, pk.query))).length);
  const go = (d: number) => { setTab(t => (t + d + TABS.length) % TABS.length); pk.setActive(0); };

  if (selected && !editing) return <SelectedRow p={selected} onChange={() => setEditing(true)} />;

  return (
    <div className="v16">
      <div className="v16-search">
        {Icon.search()}
        <input {...pk.inputProps} autoFocus={!!selected} placeholder={`Search ${TABS[tab]!.label.toLowerCase()}…`}
          onKeyDown={e => {
            if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && (e.altKey || !pk.query)) { e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1); return; }
            pk.onKeyDown(e);
          }} />
      </div>
      <div className="v16-tabs" role="tablist">
        {TABS.map((t, i) => (
          <button key={t.id} role="tab" aria-selected={i === tab} tabIndex={-1} className="v16-tab"
            onMouseDown={e => e.preventDefault()} onClick={() => { setTab(i); pk.setActive(0); }}>
            {i === tab && <motion.span layoutId="v16-ink" className="v16-ink" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
            <span className="v16-label">{t.label}</span>
            <span className="v16-count">{counts[i]}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab} className="pk-list v16-list" {...pk.listProps}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.1 }}>
          {pk.results.length === 0 && <Empty query={pk.query || TABS[tab]!.label} />}
          {pk.results.map((r, i) => (
            <div key={r.item.id} className="pk-opt" {...pk.optionProps(i)}><OptionRow r={r} selected={r.item.id === selected?.id} /></div>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
