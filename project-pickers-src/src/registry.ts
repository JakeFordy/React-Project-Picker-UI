import type { ComponentType } from 'react';
import type { VariantProps } from './picker/bits';
import V01 from './variants/V01Inline';
import V02 from './variants/V02Modal';
import V03 from './variants/V03Grouped';
import V04 from './variants/V04Rail';
import V05 from './variants/V05Split';
import V06 from './variants/V06Grid';
import V07 from './variants/V07Ghost';
import V08 from './variants/V08Drill';
import V09 from './variants/V09Toolbar';
import V10 from './variants/V10Spotlight';
import V11 from './variants/V11Hero';
import V12 from './variants/V12Tokens';
import V13 from './variants/V13Numbers';
import V14 from './variants/V14Sidebar';
import V15 from './variants/V15Dock';
import V16 from './variants/V16Tabs';
import V17 from './variants/V17Sentence';
import V18 from './variants/V18Path';
import V19 from './variants/V19Deck';
import V20 from './variants/V20Terminal';
import V21 from './variants/V21Create';
import V22 from './variants/V22FormField';

export interface Variant {
  file: string;
  title: string;
  blurb: string;
  keys: string[];
  wide?: boolean;
  C: ComponentType<VariantProps>;
}

export const VARIANTS: Variant[] = [
  { file: 'V01Inline', title: 'Inline combobox', C: V01, keys: ['↑↓', '↵', 'esc'], blurb: 'The safe default. Search field with a dropdown that collapses into a chip once picked.' },
  { file: 'V02Modal', title: '⌘K palette', C: V02, keys: ['⌘K / Ctrl K', '↑↓', '↵'], blurb: 'A trigger button plus a full command palette over a dimmed page. ⌘K works from anywhere.' },
  { file: 'V03Grouped', title: 'Grouped popover', C: V03, keys: ['type on the button', '↵'], blurb: 'Select-style button. Popover splits Recent, Pinned and All; flattens into best matches when you type.' },
  { file: 'V04Rail', title: 'Recents rail', C: V04, keys: ['click a chip', 'or search'], blurb: 'One-click chips for recent and pinned projects. After picking, they stay as “jump to” shortcuts.' },
  { file: 'V05Split', title: 'Split preview', C: V05, wide: true, keys: ['↑↓ preview', '↵'], blurb: 'List on the left, live details of the highlighted project on the right. Good when names alone are ambiguous.' },
  { file: 'V06Grid', title: 'Card grid', C: V06, wide: true, keys: ['← → ↑ ↓', '↵'], blurb: '2D arrow navigation over tiles. The chosen card morphs into the header.' },
  { file: 'V07Ghost', title: 'Ghost autocomplete', C: V07, keys: ['tab / → accept', '↵'], blurb: 'The best match previews inline as ghost text, like a shell or browser bar.' },
  { file: 'V08Drill', title: 'Drill-down', C: V08, keys: ['↵ open group', '⌫ back'], blurb: 'Browse by team first, or skip it and type to search everything.' },
  { file: 'V09Toolbar', title: 'Title-bar pill', C: V09, keys: ['click', 'type', '↵'], blurb: 'Compact switcher for an app header, showing project and branch.' },
  { file: 'V10Spotlight', title: 'Spotlight bar', C: V10, keys: ['click', '↑↓', '↵'], blurb: 'A floating bar that grows while focused and just shows the project when it isn’t.' },
  { file: 'V11Hero', title: 'Hero morph', C: V11, wide: true, keys: ['type', '↵'], blurb: 'Empty-state hero with one big search. Picking shrinks it into a compact header.' },
  { file: 'V12Tokens', title: 'Filter tokens', C: V12, keys: ['kind:workspace␣', '⌫ remove'], blurb: 'Type kind:, lang:, group: or is:pinned to add chips, or click the suggestions.' },
  { file: 'V13Numbers', title: 'Number keys', C: V13, keys: ['1–9', 'Alt+1–9 while typing'], blurb: 'Every result gets a number. Once picked, focus the card and press 1–9 to hot-swap.' },
  { file: 'V14Sidebar', title: 'Sidebar navigation', C: V14, wide: true, keys: ['/', '↑↓', '↵'], blurb: 'The picker is permanent navigation; the main pane is the chosen project.' },
  { file: 'V15Dock', title: 'Avatar dock', C: V15, keys: ['← →', '↵', 'swipe'], blurb: 'Big touch-friendly tiles in a snapping strip. Type to filter the dock.' },
  { file: 'V16Tabs', title: 'Scoped tabs', C: V16, keys: ['← → tabs', 'Alt ← →'], blurb: 'Repos / Workspaces / Docs / Pinned tabs with live counts as you type.' },
  { file: 'V17Sentence', title: 'Inline sentence', C: V17, keys: ['click the name'], blurb: 'The project name sits in a sentence and becomes editable in place.' },
  { file: 'V18Path', title: 'Path finder', C: V18, keys: ['type a path', '↵'], blurb: 'VS Code quick-open feel. Matches full paths with a match-strength meter; result is a breadcrumb.' },
  { file: 'V19Deck', title: 'Card deck', C: V19, keys: ['↑↓ / scroll', '↵'], blurb: 'Flip through a stack of cards. Playful, good for small lists.' },
  { file: 'V20Terminal', title: 'Terminal cd', C: V20, keys: ['tab complete', '↵ cd'], blurb: 'For devs: cd into a project, and the prompt shows where you are.' },
  { file: 'V21Create', title: 'Pick or create', C: V21, keys: ['↓ to Create', '↵'], blurb: 'No exact match? The last row offers to create it, and ↵ on no results creates straight away.' },
  { file: 'V22FormField', title: 'Form field', C: V22, keys: ['type letters (closed)', 'space opens'], blurb: 'Native-select behaviour for forms: type-to-jump while closed, label, hint and validation.' },
];

const raw = import.meta.glob('./variants/*.{tsx,css}', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
export const source = (file: string, ext: 'tsx' | 'css') => raw[`./variants/${file}.${ext}`] ?? '';
const shared = import.meta.glob('./picker/*.{ts,tsx,css}', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
export const sharedSource = Object.entries(shared).map(([k, v]) => `// ===== src/${k.slice(2)} =====\n${v}`).join('\n\n');
