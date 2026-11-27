// 18 Path finder: VS Code "quick open" feel. Matches against full paths, shows match strength,
// and the chosen project renders as a breadcrumb you click to reopen.
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECTS, type Project } from '../picker/data';
import { usePicker } from '../picker/usePicker';
import { fuzzy } from '../picker/fuzzy';
import { Empty, Hl, KindIcon, type VariantProps } from '../picker/bits';
import './V18Path.css';

export default function V18Path({ projects = PROJECTS, onChange }: VariantProps) {
  const [selected, setSelected] = useState<Project | null>(null);
  const [editing, setEditing] = useState(true);
  const pk = usePicker({
    items: projects,
    onSelect: p => { setSelected(p); setEditing(false); onChange?.(p); },
    onEscape: () => selected && setEditing(false),
  });
  const max = Math.max(1, ...pk.results.map(r => r.score));

  if (selected && !editing) {
    const parts = selected.path.split('/');
    return (
      <button className="v18-crumb" onClick={() => setEditing(true)} title="Change project">
        <span className="v18-k" style={{ color: selected.color }}><KindIcon kind={selected.kind} /></span>
        {parts.map((s, i) => (
          <span key={i} className={i === parts.length - 1 ? 'last' : ''}>{s}{i < parts.length - 1 && <i>/</i>}</span>
        ))}
        <span className="v18-br">@{selected.branch}</span>
      </button>
    );
  }

  return (
    <div className="v18">
      <div className="v18-in">
        <span className="v18-prompt">›</span>
        <input {...pk.inputProps} autoFocus={!!selected} placeholder="wpa/pharos…" />
        <span className="v18-n">{pk.results.length}</span>
      </div>
      <div className="pk-list v18-list" {...pk.listProps}>
        {pk.results.length === 0 && <Empty query={pk.query} />}
        <AnimatePresence initial={false}>
          {pk.results.map((r, i) => {
            const ph = pk.query ? fuzzy(r.item.path, pk.query)?.hits ?? [] : [];
            return (
              <motion.div layout="position" key={r.item.id} className="v18-opt" {...pk.optionProps(i)} transition={{ duration: 0.15 }}>
                <span className="v18-k" style={{ color: r.item.color }}><KindIcon kind={r.item.kind} size={14} /></span>
                <span className="v18-name"><Hl text={r.item.name} hits={r.hits} /></span>
                <span className="v18-path"><Hl text={r.item.path} hits={ph} /></span>
                {pk.query && <span className="v18-meter"><span style={{ width: `${Math.max(8, (r.score / max) * 100)}%` }} /></span>}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
