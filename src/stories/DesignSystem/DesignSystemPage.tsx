// Beware: this storybook view was vibecoded af.

import { useEffect, useState } from 'react';
import { ColorItem, ColorPalette } from '@storybook/addon-docs/blocks';
import { convert, ThemeProvider, themes } from 'storybook/theming';

import { borders, colorGroups, fontFamilies, headings, radii, spacing, typeScale } from './tokens';

import type { ColorGroup, ColorToken, ScaleToken } from './tokens';

// Read the live computed value of a CSS custom property (client-side only).
function useResolved(cssVar: string): string {
  const [value, setValue] = useState('');
  useEffect(() => {
    setValue(getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim());
  }, [cssVar]);
  return value;
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="h3 mb-1">{title}</h2>
      {hint && <p className="text-sm opacity-60 mb-4">{hint}</p>}
      {children}
    </section>
  );
}

// Resolve each token's live computed value so the swatches mirror runtime overrides.
function useResolvedColors(tokens: ColorToken[]): Record<string, string> {
  const [colors, setColors] = useState<Record<string, string>>({});
  useEffect(() => {
    const style = getComputedStyle(document.documentElement);
    setColors(Object.fromEntries(tokens.map((t) => [t.name, style.getPropertyValue(t.cssVar).trim()])));
  }, [tokens]);
  return colors;
}

function ColorGroupItem({ group }: { group: ColorGroup }) {
  const colors = useResolvedColors(group.tokens);
  return <ColorItem title={group.title} subtitle={group.hint ?? ''} colors={colors} />;
}

// ColorPalette/ColorItem are Storybook doc blocks styled against its theming
// context, which a plain story doesn't provide; wrap them so `theme.typography`
// resolves. Dark theme to stay legible on the app's dark base-100 background.
function Colors() {
  return (
    <ThemeProvider theme={convert(themes.dark)}>
      <ColorPalette>
        {colorGroups.map((group) => (
          <ColorGroupItem key={group.title} group={group} />
        ))}
      </ColorPalette>
    </ThemeProvider>
  );
}

function Typography() {
  return (
    <>
      <Section title="Headings" hint="Component classes defined in index.css">
        <div className="flex flex-col gap-3">
          {headings.map((h) => (
            <div key={h.className} className="flex flex-col gap-0.5">
              <div className={h.className}>Almost before we knew it, we had left the ground</div>
              <span className="text-[10px] font-mono opacity-50">
                .{h.className} — {h.role}
              </span>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Type scale">
        <div className="flex flex-col gap-2">
          {typeScale.map((t) => (
            <ScaleRow key={t.name} token={t} render={(v) => <span style={{ fontSize: v }}>{t.name}</span>} />
          ))}
        </div>
      </Section>
      <Section title="Font families">
        <div className="flex flex-col gap-3">
          {fontFamilies.map((f) => (
            <ScaleRow
              key={f.name}
              token={f}
              render={(v) => (
                <span style={{ fontFamily: v }} className="text-lg">
                  {f.name} — The quick brown fox jams groovy led zeppelin tunes
                </span>
              )}
            />
          ))}
        </div>
      </Section>
    </>
  );
}

function ScaleRow({ token, render }: { token: ScaleToken; render: (value: string) => React.ReactNode }) {
  const value = useResolved(token.cssVar);
  return (
    <div className="flex items-baseline gap-4">
      <span className="w-28 shrink-0 text-[10px] font-mono opacity-50">{value}</span>
      {render(value)}
    </div>
  );
}

function SpaceBar({ token }: { token: ScaleToken }) {
  const value = useResolved(token.cssVar);
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 text-xs font-mono">{token.name}</span>
      <div className="h-4 rounded-sm bg-grape-500" style={{ width: value }} />
      <span className="text-[10px] font-mono opacity-50">{value}</span>
    </div>
  );
}

function RadiusBox({ token }: { token: ScaleToken }) {
  const value = useResolved(token.cssVar);
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="w-16 h-16 bg-surface-4 border border-white/10" style={{ borderRadius: value }} />
      <span className="text-[10px] font-mono opacity-60">{token.name}</span>
      <span className="text-[10px] font-mono opacity-40">{value}</span>
    </div>
  );
}

function BorderRow({ token }: { token: ScaleToken }) {
  const value = useResolved(token.cssVar);
  return (
    <div className="flex items-center gap-3">
      <div className="w-24 h-10 rounded-md bg-surface-2" style={{ border: `1px solid var(${token.cssVar})` }} />
      <span className="text-xs font-mono">{token.name}</span>
      <span className="text-[10px] font-mono opacity-50 break-all">{value}</span>
    </div>
  );
}

function Metrics() {
  return (
    <>
      <Section title="Spacing scale">
        <div className="flex flex-col gap-2">
          {spacing.map((s) => (
            <SpaceBar key={s.name} token={s} />
          ))}
        </div>
      </Section>
      <Section title="Border radius">
        <div className="flex flex-wrap gap-4">
          {radii.map((r) => (
            <RadiusBox key={r.name} token={r} />
          ))}
        </div>
      </Section>
      <Section title="Borders">
        <div className="flex flex-col gap-2">
          {borders.map((b) => (
            <BorderRow key={b.name} token={b} />
          ))}
        </div>
      </Section>
    </>
  );
}

export default function DesignSystemPage() {
  return (
    <div className="bg-base-100 text-base-content min-h-screen p-6 lg:p-8">
      <header className="mb-8">
        <h1 className="h2">Design System</h1>
        <p className="text-sm opacity-60">Live reference for the Open Scrobbler theme tokens.</p>
      </header>
      <Colors />
      <Typography />
      <Metrics />
    </div>
  );
}
