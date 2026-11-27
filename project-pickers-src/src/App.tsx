import { useState } from 'react';
import { VARIANTS, source, sharedSource, type Variant } from './registry';
import { useRecents } from './picker/usePicker';
import { PROJECTS } from './picker/data';
import './App.css';

function CopyBtn({ label, text }: { label: string; text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button className="g-copy" onClick={async () => {
      try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1400); } catch { /* blocked */ }
    }}>{done ? 'Copied' : label}</button>
  );
}

function Card({ v, n }: { v: Variant; n: number }) {
  const [key, setKey] = useState(0);
  const [last, setLast] = useState<string | null>(null);
  const { C } = v;
  return (
    <section className={`g-card ${v.wide ? 'wide' : ''}`} id={`v${n}`}>
      <header className="g-head">
        <span className="g-num">{String(n).padStart(2, '0')}</span>
        <div className="g-t">
          <h2>{v.title}</h2>
          <p>{v.blurb}</p>
        </div>
      </header>
      <div className="g-keys">{v.keys.map(k => <span key={k}>{k}</span>)}</div>
      <div className="g-stage">
        <C key={key} onChange={p => setLast(p?.name ?? null)} />
      </div>
      <footer className="g-foot">
        <span className="g-event">{last ? <>onChange → <b>{last}</b></> : 'onChange not fired yet'}</span>
        <button className="g-copy" onClick={() => { setKey(k => k + 1); setLast(null); }}>Reset</button>
        <CopyBtn label="Copy TSX" text={source(v.file, 'tsx')} />
        <CopyBtn label="Copy CSS" text={source(v.file, 'css')} />
      </footer>
    </section>
  );
}

export default function App() {
  const recent = useRecents();
  const names = recent.map(id => PROJECTS.find(p => p.id === id)?.name).filter(Boolean);
  return (
    <div className="g">
      <header className="g-hero">
        <h1>Project picker, 22 ways</h1>
        <p>
          Every variant runs on the same <code>usePicker</code> hook: fuzzy search over name and path, keyboard nav,
          ARIA combobox wiring and shared recents. Pick something in one and it jumps up the “recent” order in all the others.
        </p>
        <div className="g-row">
          <CopyBtn label="Copy shared core (hook, fuzzy, data, bits, CSS)" text={sharedSource} />
          <span className="g-recents">{names.length ? <>Recents: {names.join(' · ')}</> : 'No recents yet'}</span>
        </div>
        <nav className="g-nav">
          {VARIANTS.map((v, i) => <a key={v.file} href={`#v${i + 1}`}>{String(i + 1).padStart(2, '0')} {v.title}</a>)}
        </nav>
        <p className="g-note">Sample projects only. Each variant is a self-contained TSX + CSS pair on top of the shared core; deps are React 19 and <code>motion</code>.</p>
      </header>
      <main className="g-grid">
        {VARIANTS.map((v, i) => <Card key={v.file} v={v} n={i + 1} />)}
      </main>
    </div>
  );
}
