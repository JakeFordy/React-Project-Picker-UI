// 20 Terminal: `cd` into a project. ↑ ↓ choose, Tab completes, ↵ runs, and the prompt reflects where you are.
import { useState } from 'react';
import { PROJECTS, type Project } from '../picker/data';
import { usePicker } from '../picker/usePicker';
import { fuzzy } from '../picker/fuzzy';
import { Hl, type VariantProps } from '../picker/bits';
import './V20Terminal.css';

export default function V20Terminal({ projects = PROJECTS, onChange }: VariantProps) {
  const [selected, setSelected] = useState<Project | null>(null);
  const [log, setLog] = useState<string[]>(['Type a project, Tab to complete, Enter to cd.']);
  const pk = usePicker({
    items: projects, limit: 8,
    onSelect: p => {
      setSelected(p);
      setLog(l => [...l.slice(-3), `$ cd ~/${p.path}`, `→ on ${p.branch} · ${p.lang} · updated ${p.updated}`]);
      onChange?.(p);
    },
  });

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab' && pk.results.length) {
      // complete to the highlighted path (↑ ↓ first to choose another)
      e.preventDefault();
      pk.setQuery(pk.results[pk.active]!.item.path);
      return;
    }
    if (e.key === 'Escape') { pk.setQuery(''); return; }
    pk.onKeyDown(e);
  };

  const cwd = selected ? `~/${selected.path}` : '~';
  const active = pk.results[pk.active]?.item;

  return (
    <div className="v20" onClick={() => pk.inputRef.current?.focus()}>
      {log.map((l, i) => <div key={i} className={l.startsWith('$') ? 'v20-cmd' : 'v20-out'}>{l}</div>)}
      <div className="v20-line">
        <span className="v20-user">jake@pharos</span>:<span className="v20-cwd">{cwd}</span>
        {selected && <span className="v20-git"> ({selected.branch})</span>}
        <span className="v20-dollar">$</span>
        <span className="v20-cd">cd</span>
        <input {...pk.inputProps} onKeyDown={onKeyDown} placeholder={selected ? 'another project…' : 'pharos'} />
      </div>
      {pk.query && (
        <div className="v20-comp" {...pk.listProps}>
          {pk.results.map((r, i) => {
            const hits = fuzzy(r.item.path, pk.query)?.hits ?? [];
            return <span key={r.item.id} className="v20-c" {...pk.optionProps(i)}><Hl text={r.item.path} hits={hits} /></span>;
          })}
          {!pk.results.length && <span className="v20-err">cd: no such project: {pk.query}</span>}
        </div>
      )}
      {pk.query && active && <div className="v20-ghost">↹ {active.name}</div>}
    </div>
  );
}
