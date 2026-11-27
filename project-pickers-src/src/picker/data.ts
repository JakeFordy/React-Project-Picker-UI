// Sample data only - swap for your real projects/workspaces.
export type ProjectKind = 'repo' | 'workspace' | 'docs';

export interface Project {
  id: string;
  name: string;
  path: string;
  kind: ProjectKind;
  lang: string;
  color: string;
  branch: string;
  updated: string;
  pinned?: boolean;
  group: string;
  description: string;
}

export const PROJECTS: Project[] = [
  { id: 'pharos-desktop', name: 'Pharos Desktop', path: 'wpa/pharos-desktop', kind: 'repo', lang: 'TypeScript', color: '#2563eb', branch: 'feat/artifacts', updated: '4m ago', pinned: true, group: 'Pharos', description: 'Electron app for Copilot and Agent mode' },
  { id: 'pharos-web', name: 'Pharos Web', path: 'wpa/pharos-web', kind: 'repo', lang: 'TypeScript', color: '#0891b2', branch: 'main', updated: '1h ago', group: 'Pharos', description: 'Guided Mode, scheduling and admin' },
  { id: 'pharos-api', name: 'Pharos API', path: 'wpa/pharos-api', kind: 'repo', lang: 'C#', color: '#7c3aed', branch: 'develop', updated: '3h ago', pinned: true, group: 'Pharos', description: 'ASP.NET backend, tools and cloud workers' },
  { id: 'pharos-skills', name: 'Pharos Skills', path: 'wpa/pharos-skills', kind: 'docs', lang: 'Markdown', color: '#db2777', branch: 'main', updated: 'yesterday', group: 'Pharos', description: 'Shared skills for IT and devs' },
  { id: 'nexus-test', name: 'NexusTest', path: 'wpa/nexus-test', kind: 'repo', lang: 'TypeScript', color: '#16a34a', branch: 'main', updated: '2d ago', group: 'QA', description: 'Internal test management system' },
  { id: 'themis', name: 'Themis', path: 'wpa/themis', kind: 'repo', lang: 'C#', color: '#ea580c', branch: 'feat/re-review', updated: '5h ago', group: 'Pharos', description: 'Automated PR reviewer on ADO' },
  { id: 'atlas', name: 'Atlas', path: 'data/atlas', kind: 'repo', lang: 'Python', color: '#ca8a04', branch: 'main', updated: '6h ago', group: 'Data', description: 'Insurance workflow AI' },
  { id: 'risk-assessor', name: 'QA Risk Assessor', path: 'qa/risk-assessor', kind: 'repo', lang: 'C#', color: '#dc2626', branch: 'hotfix/rules', updated: '1w ago', group: 'QA', description: 'Grades stories and plans by risk' },
  { id: 'claims-portal', name: 'Claims Portal', path: 'wpa/claims-portal', kind: 'repo', lang: 'TypeScript', color: '#0d9488', branch: 'release/4.2', updated: '3d ago', group: 'Members', description: 'Member-facing claims submission' },
  { id: 'member-app', name: 'Member App', path: 'wpa/member-app', kind: 'repo', lang: 'TypeScript', color: '#4f46e5', branch: 'main', updated: '4d ago', group: 'Members', description: 'Mobile app for plan members' },
  { id: 'databricks-jobs', name: 'Databricks Jobs', path: 'data/databricks-jobs', kind: 'repo', lang: 'Python', color: '#e11d48', branch: 'main', updated: '2w ago', group: 'Data', description: 'Scheduled pipelines and notebooks' },
  { id: 'platform-ws', name: 'Platform workspace', path: 'workspaces/platform', kind: 'workspace', lang: 'Multi', color: '#475569', branch: '3 repos', updated: '20m ago', pinned: true, group: 'Workspaces', description: 'Pharos Desktop + API + Skills' },
  { id: 'qa-ws', name: 'QA workspace', path: 'workspaces/qa', kind: 'workspace', lang: 'Multi', color: '#65a30d', branch: '2 repos', updated: '1d ago', group: 'Workspaces', description: 'NexusTest + Risk Assessor' },
  { id: 'design-system', name: 'WPA Design System', path: 'wpa/design-system', kind: 'repo', lang: 'TypeScript', color: '#c026d3', branch: 'main', updated: '1w ago', group: 'Platform', description: 'Tokens, components and branding' },
  { id: 'infra', name: 'Inference Infra', path: 'platform/inference', kind: 'repo', lang: 'YAML', color: '#334155', branch: 'sglang', updated: '2d ago', group: 'Platform', description: 'SGLang configs for the B200s' },
  { id: 'handbook', name: 'Dev Handbook', path: 'docs/handbook', kind: 'docs', lang: 'Markdown', color: '#9333ea', branch: 'main', updated: '3w ago', group: 'Platform', description: 'Standards, onboarding, runbooks' },
];

export const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]!.toUpperCase()).join('');
