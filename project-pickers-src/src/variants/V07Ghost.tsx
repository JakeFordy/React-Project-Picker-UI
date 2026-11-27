// 07 Ghost autocomplete: the best match is previewed inline as ghost text. Tab / → accepts, ↵ picks.
import { useRef, useState } from 'react';
import { PROJECTS, type Project } from '../picker/data';
import { usePicker } from '../picker/usePicker';
import { Avatar, Hl, Kbd, type VariantProps } from '../picker/bits';
import './V07Ghost.css';

export default function V07Ghost({ projects = PROJECTS, onChange }: VariantProps) {
  const [selected, setSelected] = useState<Project | null>(null);
  const [editing, setEditing] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const pk = usePicker({
    items: projects, limit: 5,
    onSelect: p => { setSelected(p); setEditing(false); onChange?.(p); requestAnimationFrame(() => btn.current?.focus()); },
    onEscape: () => { if (selected) { setEditing(false); requestAnimationFrame(() => btn.current?.focus()); } },
  });

  const top = pk.results[pk.active]?.item;
  const q = pk.query;
  const ghost = q && top && top.name.toLowerCase().startsWith(q.toLowerCase()) ? top.name.slice(q.length) : '';

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const atEnd = e.currentTarget.selectionStart === q.length;
    if (ghost && (e.key === 'Tab' || (e.key === 'ArrowRight' && atEnd))) {
      e.preventDefault();
      pk.setQuery(top!.name);
      return;
    }
    pk.onKeyDown(e);
  };

  if (selected && !editing) {
    return (
      <button ref={btn} className="v07-box v07-done" onClick={() => setEditing(true)}
        onKeyDown={e => { if (e.key.length === 1 && !e.metaKey && !e.ctrlKey) { setEditing(true); pk.setQuery(e.key); e.preventDefault(); } }}>
        <Avatar p={selected} size={24} />
        <span className="v07-text">{selected.name}</span>
        <span className="v07-hint">click or type to change</span>
      </button>
    );
  }

  return (
    <div className="v07">
      <div className="v07-box">
        {top ? <Avatar p={top} size={24} /> : <span className="v07-blank" />}
        <div className="v07-stack">
          <span className="v07-ghost" aria-hidden><span>{q}</span>{ghost}</span>
          <input {...pk.inputProps} onKeyDown={onKeyDown} autoFocus={editing}
            onBlur={() => selected && setEditing(false)}
            placeholder={q ? '' : 'Start typing a project name…'} />
        </div>
        {ghost && <span className="v07-keys"><Kbd>tab</Kbd></span>}
      </div>
      <div className="v07-sugs" {...pk.listProps}>
        {q && pk.results.map((r, i) => (
          <button key={r.item.id} className="v07-sug" {...pk.optionProps(i)} tabIndex={-1}>
            <Hl text={r.item.name} hits={r.hits} />
          </button>
        ))}
        {q && !pk.results.length && <span className="pk-meta">No match</span>}
      </div>
    </div>
  );
}
