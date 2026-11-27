// 21 Pick or create: no exact match? The last row offers to create it. ↵ on an empty result list creates straight away.
import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECTS, type Project } from '../picker/data';
import { usePicker, pushRecent, useOutside } from '../picker/usePicker';
import { Avatar, Icon, Kbd, OptionRow, type VariantProps } from '../picker/bits';
import './V21Create.css';

const COLORS = ['#2563eb', '#16a34a', '#db2777', '#ea580c', '#7c3aed', '#0891b2'];

export default function V21Create({ projects = PROJECTS, onChange }: VariantProps) {
  const [extra, setExtra] = useState<Project[]>([]);
  const [selected, setSelected] = useState<Project | null>(null);
  const [open, setOpen] = useState(false);
  const [onCreate, setOnCreate] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useOutside(wrap, open, close);

  const all = [...extra, ...projects];
  const choose = (p: Project) => { setSelected(p); setOpen(false); setOnCreate(false); onChange?.(p); pk.inputRef.current?.blur(); };
  const pk = usePicker({ items: all, onSelect: choose, onEscape: () => { setOpen(false); pk.inputRef.current?.blur(); } });

  const name = pk.query.trim();
  const canCreate = !!name && !all.some(p => p.name.toLowerCase() === name.toLowerCase());
  const createActive = canCreate && (onCreate || pk.results.length === 0);

  const create = () => {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const p: Project = {
      id: `new-${slug}-${Date.now()}`, name, path: `wpa/${slug}`, kind: 'repo', lang: 'TypeScript', group: 'New',
      color: COLORS[extra.length % COLORS.length]!, branch: 'main', updated: 'just now', description: 'Created just now',
    };
    setExtra(x => [p, ...x]);
    pushRecent(p.id);
    pk.setQuery('');
    choose(p);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const last = pk.results.length - 1;
    if (canCreate && e.key === 'ArrowDown' && pk.active === last && !onCreate) { e.preventDefault(); setOnCreate(true); return; }
    if (onCreate && e.key === 'ArrowUp') { e.preventDefault(); setOnCreate(false); return; }
    if (onCreate && e.key === 'ArrowDown') { e.preventDefault(); setOnCreate(false); pk.setActive(0); return; }
    if (createActive && e.key === 'Enter') { e.preventDefault(); create(); return; }
    pk.onKeyDown(e);
  };

  return (
    <div className="v21" ref={wrap}>
      <div className={`v21-field ${selected && !open ? 'has' : ''}`}>
        {selected && !open ? <Avatar p={selected} size={24} /> : <span className="v21-ic">{Icon.search()}</span>}
        <input {...pk.inputProps} aria-expanded={open} onKeyDown={onKeyDown}
          value={open ? pk.query : selected?.name ?? ''}
          placeholder={selected ? 'Switch or create…' : 'Pick a project or create one'}
          onFocus={() => setOpen(true)}
          onChange={e => { pk.setQuery(e.target.value); setOnCreate(false); setOpen(true); }} />
        {selected && !open && <span className="v21-badge">{selected.branch}</span>}
      </div>
      <AnimatePresence>
        {open && (
          <motion.div className="pk-pop" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.14 }}>
            <div className="pk-list" {...pk.listProps}>
              {pk.results.map((r, i) => (
                <div key={r.item.id} className="pk-opt" {...pk.optionProps(i)} data-active={(!createActive && i === pk.active) || undefined}
                  onMouseMove={() => { setOnCreate(false); pk.setActive(i); }}>
                  <OptionRow r={r} selected={r.item.id === selected?.id} />
                </div>
              ))}
              {canCreate && (
                <div className="pk-opt v21-create" role="option" aria-selected={createActive} data-active={createActive || undefined}
                  onMouseMove={() => setOnCreate(true)} onMouseDown={e => e.preventDefault()} onClick={create}>
                  <span className="v21-plus">{Icon.plus(16)}</span>
                  <span className="pk-opt-text"><span className="pk-opt-name">Create “{name}”</span><span className="pk-meta">New repo under wpa/</span></span>
                  <span className="pk-hint"><Kbd>↵</Kbd></span>
                </div>
              )}
              {!canCreate && !pk.results.length && <div className="pk-empty">Type a name to search or create</div>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
