// 02 ⌘K modal palette: a trigger button opens a centred command palette over a dimmed page.
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECTS, type Project } from '../picker/data';
import { usePicker, focusSoon } from '../picker/usePicker';
import { Avatar, Empty, Icon, Kbd, OptionRow, type VariantProps } from '../picker/bits';
import './V02Modal.css';

const isMac = typeof navigator !== 'undefined' && /Mac|iP/.test(navigator.platform);

export default function V02Modal({ projects = PROJECTS, onChange }: VariantProps) {
  const [selected, setSelected] = useState<Project | null>(null);
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => { setOpen(false); requestAnimationFrame(() => trigger.current?.focus()); }, []);
  const pk = usePicker({
    items: projects,
    onSelect: p => { setSelected(p); onChange?.(p); close(); },
    onEscape: close,
  });

  // ⌘K / Ctrl+K toggles from anywhere
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen(o => !o); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);
  useEffect(() => { if (open) { pk.setQuery(''); focusSoon(pk.inputRef); } }, [open]); // eslint-disable-line

  return (
    <>
      <button ref={trigger} className="v02-trigger" onClick={() => setOpen(true)}>
        {selected ? <Avatar p={selected} size={24} /> : <span className="v02-dot">{Icon.search(14)}</span>}
        <span className={selected ? 'v02-name' : 'v02-ph'}>{selected?.name ?? 'Select a project'}</span>
        <span className="v02-keys"><Kbd>{isMac ? '⌘' : 'Ctrl'}</Kbd><Kbd>K</Kbd></span>
      </button>

      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div className="v02-scrim" onMouseDown={close}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              <motion.div className="v02-panel" role="dialog" aria-modal aria-label="Select a project"
                onMouseDown={e => e.stopPropagation()}
                initial={{ opacity: 0, scale: 0.96, y: -8 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: -4 }} transition={{ type: 'spring', stiffness: 520, damping: 34 }}>
                <div className="v02-head">
                  {Icon.search(18)}
                  <input {...pk.inputProps} className="v02-input" placeholder="Search projects, repos, workspaces…" />
                  <Kbd>esc</Kbd>
                </div>
                <div className="pk-list v02-list" {...pk.listProps}>
                  {pk.results.length === 0 && <Empty query={pk.query} />}
                  {pk.results.map((r, i) => (
                    <div key={r.item.id} className="pk-opt" {...pk.optionProps(i)}>
                      <OptionRow r={r} selected={r.item.id === selected?.id} />
                    </div>
                  ))}
                </div>
                <div className="pk-foot">
                  <span><Kbd>↑</Kbd><Kbd>↓</Kbd> navigate</span>
                  <span><Kbd>↵</Kbd> open</span>
                  <span><Kbd>esc</Kbd> {pk.query ? 'clear' : 'close'}</span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
