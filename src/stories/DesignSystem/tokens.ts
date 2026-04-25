// Design system reference data
//
// Beware: this storybook view was vibecoded af.

// Colors are parsed straight out of src/index.css (imported as raw text) so the
// swatch grids mirror the actual theme: add, rename, or regroup a color variable
// there and it shows up here. Values are still resolved live in the browser
// via getComputedStyle, so `var()` indirection and runtime overrides stay accurate.
//
// The non-color scales below (typography, spacing, radius) remain hand-listed;
// they render as bespoke widgets rather than swatches.

import cssText from '../../index.css?raw';

export interface ColorToken {
  name: string; // display label — the var name, minus the redundant `--color-` prefix
  cssVar: string; // custom property to render + resolve, e.g. "--color-surface-2"
  content?: string; // optional foreground var, for "text-on-color" pairs
}

export interface ColorGroup {
  title: string;
  hint?: string;
  tokens: ColorToken[];
}

// Values (or var() chains) that should render as a swatch.
const COLOR_RE = /^#|^(rgba?|hsla?|oklch|oklab|lab|lch|color-mix)\(|^transparent$/i;

// Section comments whose colors are shown elsewhere (borders live in Metrics).
const SKIP_SECTIONS = /border/i;

interface Decl {
  name: string;
  value: string;
  section: string;
  hint?: string;
}

// Turn a `/* … */` block into a section title + optional hint. Multi-line banner
// comments use a `NAME — description` first line between dashed dividers.
function parseSection(comment: string): { title: string; hint?: string } {
  const line = comment
    .split('\n')
    .map((l) => l.replace(/[*/]/g, '').trim())
    .find((l) => l && !/^-+$/.test(l));
  if (!line) return { title: '' };
  const [title, ...rest] = line.split('—');
  return { title: title.trim(), hint: rest.join('—').trim() || undefined };
}

// Walk index.css once, tagging every custom-property declaration with the most
// recent section header. Only line-leading comments count as headers, so inline
// trailing comments (e.g. `--text: #e8e; /* primary text */`) don't reset it.
function parseDeclarations(css: string): Decl[] {
  const decls: Decl[] = [];
  const re = /\/\*([\s\S]*?)\*\/|(@theme\s+inline)\b|(--[\w-]+)\s*:\s*([^;]+);/g;
  let section = '';
  let hint: string | undefined;
  let m: RegExpExecArray | null;
  while ((m = re.exec(css))) {
    const [, comment, themeInline, name, value] = m;
    const lineStart = css.slice(css.lastIndexOf('\n', m.index) + 1, m.index).trim() === '';
    if (comment !== undefined) {
      // Only line-leading banner comments are headers — not inline trailing
      // comments, and not commented-out declarations (`/* --foo: bar; */`).
      const parsed = lineStart ? parseSection(comment) : null;
      if (parsed && parsed.title && !parsed.title.startsWith('--')) ({ title: section, hint } = parsed);
    } else if (themeInline !== undefined) {
      section = 'Tailwind color utilities';
      hint = 'Custom utilities via @theme inline';
    } else if (name) {
      decls.push({ name, value: value.trim(), section, hint });
    }
  }
  return decls;
}

function isColor(value: string, byName: Map<string, string>, seen = new Set<string>()): boolean {
  const v = value.trim();
  if (COLOR_RE.test(v)) return true;
  const ref = v.match(/^var\(\s*(--[\w-]+)\s*\)$/);
  if (ref && !seen.has(ref[1]) && byName.has(ref[1])) {
    seen.add(ref[1]);
    return isColor(byName.get(ref[1])!, byName, seen);
  }
  return false;
}

const prettyName = (cssVar: string) => cssVar.replace(/^--(color-)?/, '');

function buildColorGroups(css: string): ColorGroup[] {
  const decls = parseDeclarations(css);
  const byName = new Map(decls.map((d) => [d.name, d.value]));

  const groups = new Map<string, ColorGroup>();
  const tokenByVar = new Map<string, ColorToken>();

  for (const d of decls) {
    if (SKIP_SECTIONS.test(d.section) || !isColor(d.value, byName)) continue;

    // `--x-content` is the foreground pair for `--x`; fold it in when present.
    if (d.name.endsWith('-content')) {
      const base = tokenByVar.get(d.name.replace(/-content$/, ''));
      if (base) {
        base.content = d.name;
        continue;
      }
    }

    let group = groups.get(d.section);
    if (!group) {
      group = { title: d.section || 'Colors', hint: d.hint, tokens: [] };
      groups.set(d.section, group);
    }
    const token: ColorToken = { name: prettyName(d.name), cssVar: d.name };
    tokenByVar.set(d.name, token);
    group.tokens.push(token);
  }

  return [...groups.values()].filter((g) => g.tokens.length > 0);
}

export const colorGroups: ColorGroup[] = buildColorGroups(cssText);

export interface HeadingSpec {
  className: string;
  role: string;
}

// Only .h2/.h3/.h4 are defined as component classes in src/index.css.
export const headings: HeadingSpec[] = [
  { className: 'h2', role: 'display · 28 / 700' },
  { className: 'h3', role: 'title · 18 / 600' },
  { className: 'h4', role: 'subtitle · 14 / 600 · muted' },
];

export interface ScaleToken {
  name: string;
  cssVar: string;
}

export const typeScale: ScaleToken[] = [
  { name: 'display', cssVar: '--text-display' },
  { name: 'title', cssVar: '--text-title' },
  { name: 'body', cssVar: '--text-body' },
  { name: 'label', cssVar: '--text-label' },
  { name: 'micro', cssVar: '--text-micro' },
  { name: 'mono', cssVar: '--text-mono' },
];

export const fontFamilies: ScaleToken[] = [
  { name: 'sans', cssVar: '--font-sans' },
  { name: 'mono', cssVar: '--font-mono' },
];

export const spacing: ScaleToken[] = Array.from({ length: 8 }, (_, i) => ({
  name: `space-${i + 1}`,
  cssVar: `--space-${i + 1}`,
}));

export const radii: ScaleToken[] = [
  { name: 'radius-input', cssVar: '--radius-input' },
  { name: 'radius-btn-in', cssVar: '--radius-btn-in' },
  { name: 'radius-btn-out', cssVar: '--radius-btn-out' },
  { name: 'radius-card', cssVar: '--radius-card' },
  { name: 'radius-box', cssVar: '--radius-box' },
  { name: 'radius-badge', cssVar: '--radius-badge' },
];

export const borders: ScaleToken[] = [
  { name: '--border-hairline', cssVar: '--border-hairline' },
  { name: '--border-medium', cssVar: '--border-medium' },
  { name: '--border-strong', cssVar: '--border-strong' },
];
