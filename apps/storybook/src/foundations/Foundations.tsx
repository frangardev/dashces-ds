// Vistas de fundamentos. Todo se lee de @dashces/tokens: los nombres y
// descripciones del JSON generado y los valores vivos de las variables CSS
// del tema activo (por eso cambian al usar el selector de tema).
import { useId } from 'react';
import { tokens, type ThemeName, type TokenEntry } from '@dashces/tokens';

type Entries = [string, TokenEntry][];
const entries = (theme: ThemeName, filter: (name: string, t: TokenEntry) => boolean): Entries =>
  (Object.entries(tokens[theme]) as Entries).filter(([n, t]) => filter(n, t));
const cssVar = (t: TokenEntry) => `var(${t.cssVar as string})`;

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h2 className="text-headline">{title}</h2>
        <p className="text-body text-text-muted">{description}</p>
      </header>
      {children}
    </section>
  );
}

function Name({ name, value, description }: { name: string; value: string; description?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <code className="text-label">{name}</code>
      <span className="text-caption text-text-muted">{value}</span>
      {description && <span className="text-caption text-text-muted">{description}</span>}
    </div>
  );
}

export function Colors({ theme }: { theme: ThemeName }) {
  const groups: { title: string; items: Entries }[] = [
    { title: 'Semánticos', items: entries(theme, (n, t) => t.type === 'color' && n.startsWith('color.') && !n.startsWith('color.chart-')) },
    { title: 'Gráficas', items: entries(theme, (n, t) => t.type === 'color' && n.startsWith('color.chart-')) },
    { title: 'De componente', items: entries(theme, (n, t) => t.type === 'color' && t.layer === 'component') },
  ];
  return (
    <Section title="Colores" description="Escala de grises; accent y danger son escasos y con reglas.">
      {groups.map((g) => (
        <div key={g.title} className="flex flex-col gap-3">
          <h3 className="text-title">{g.title}</h3>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {g.items.map(([name, t]) => (
              <li key={name} className="flex items-center gap-3 rounded-row bg-surface p-3">
                <span
                  aria-hidden="true"
                  className="size-icon-circle shrink-0 rounded-pill border border-border-strong"
                  style={{ background: cssVar(t) }}
                />
                <Name name={name} value={String(t.value)} description={t.description} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Section>
  );
}

export function Typography({ theme }: { theme: ThemeName }) {
  const items = entries(theme, (n, t) => t.type === 'typography' && n.startsWith('typography.'));
  return (
    <Section title="Tipografía" description="La jerarquía se hace con tamaño, peso y contraste.">
      <ul className="flex flex-col gap-4">
        {items.map(([name, t]) => {
          const v = t.value as Record<string, string>;
          const vars = t.cssVar as Record<string, string>;
          return (
            <li key={name} className="flex flex-col gap-2 rounded-card bg-surface p-6">
              <span
                style={{
                  fontFamily: `var(${vars['font-family']})`,
                  fontSize: `var(${vars['font-size']})`,
                  fontWeight: `var(${vars['font-weight']})`,
                  lineHeight: `var(${vars['line-height']})`,
                  letterSpacing: `var(${vars['letter-spacing']})`,
                }}
              >
                Hoy tienes 4 pendientes.
              </span>
              <Name
                name={name}
                value={`${v['font-size']} / ${v['font-weight']} / ${v['line-height']} / ${v['letter-spacing']}`}
                description={t.description}
              />
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

function ScaleList({ items, render }: { items: Entries; render: (t: TokenEntry) => React.ReactNode }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map(([name, t]) => (
        <li key={name} className="flex items-center gap-6 rounded-row bg-surface p-3">
          <div className="w-1/3 shrink-0">
            <Name name={name} value={String(t.value)} description={t.description} />
          </div>
          {render(t)}
        </li>
      ))}
    </ul>
  );
}

export function Spacing({ theme }: { theme: ThemeName }) {
  return (
    <Section title="Espaciado y tamaños" description="Escala de espaciado y tamaños de controles.">
      <h3 className="text-title">Espaciado</h3>
      <ScaleList
        items={entries(theme, (n) => n.startsWith('space.'))}
        render={(t) => <span aria-hidden="true" className="h-4 bg-text-muted" style={{ width: cssVar(t) }} />}
      />
      <h3 className="text-title">Tamaños</h3>
      <ScaleList
        items={entries(theme, (n) => n.startsWith('size.') && n !== 'size.widget')}
        render={(t) => (
          <span aria-hidden="true" className="rounded-checkbox bg-surface-raised" style={{ width: cssVar(t), height: cssVar(t) }} />
        )}
      />
    </Section>
  );
}

export function Radii({ theme }: { theme: ThemeName }) {
  return (
    <Section title="Radios" description="Tarjetas de 28; pills, botones y avatares totalmente redondos.">
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {entries(theme, (n) => n.startsWith('radius.')).map(([name, t]) => (
          <li key={name} className="flex flex-col gap-3">
            <span aria-hidden="true" className="h-24 border border-border-strong bg-surface" style={{ borderRadius: cssVar(t) }} />
            <Name name={name} value={String(t.value)} description={t.description} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** Patrón SVG de una textura, armado solo con tokens chart.texture.N.*. */
export function TexturePattern({ theme, index, id }: { theme: ThemeName; index: number; id: string }) {
  const tk = tokens[theme] as Record<string, TokenEntry>;
  const get = (k: string) => tk[`chart.texture.${index}.${k}`];
  const num = (k: string) => Number(get(k)?.value ?? 0);
  const kind = String(get('kind')?.value);
  const spacing = num('spacing');
  const ink = `var(${get('ink')!.cssVar as string})`;
  const base = `var(${get('base')!.cssVar as string})`;
  const stroke = num('stroke-width');
  const angle = num('angle');
  return (
    <pattern
      id={id}
      width={spacing}
      height={spacing}
      patternUnits="userSpaceOnUse"
      patternTransform={angle ? `rotate(${-angle})` : undefined}
    >
      <rect width={spacing} height={spacing} style={{ fill: base }} />
      {kind === 'lines' && <line x1={0} y1={spacing / 2} x2={spacing} y2={spacing / 2} style={{ stroke: ink, strokeWidth: stroke }} />}
      {kind === 'crosshatch' && (
        <>
          <line x1={0} y1={0} x2={0} y2={spacing} style={{ stroke: ink, strokeWidth: stroke }} />
          <line x1={0} y1={0} x2={spacing} y2={0} style={{ stroke: ink, strokeWidth: stroke }} />
        </>
      )}
      {kind === 'dots' && <circle cx={spacing / 2} cy={spacing / 2} r={num('dot-radius')} style={{ fill: ink }} />}
    </pattern>
  );
}

export function Textures({ theme }: { theme: ThemeName }) {
  const uid = useId().replace(/:/g, '');
  const indexes = [
    ...new Set(
      Object.keys(tokens[theme])
        .filter((k) => k.startsWith('chart.texture.'))
        .map((k) => Number(k.split('.')[2])),
    ),
  ].sort();
  return (
    <Section
      title="Texturas"
      description="Las gráficas distinguen categorías y etapas con texturas, no con colores. De la más clara a la más oscura."
    >
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {indexes.map((i) => {
          const tk = tokens[theme] as Record<string, TokenEntry>;
          const geo = ['kind', 'spacing', 'stroke-width', 'angle', 'dot-radius']
            .map((k) => tk[`chart.texture.${i}.${k}`])
            .filter(Boolean)
            .map((t) => String(t!.value))
            .join(' · ');
          return (
            <li key={i} className="flex flex-col gap-3 rounded-card bg-surface p-card-padding">
              <svg role="img" aria-label={`Textura ${i}`} className="h-32 w-full rounded-panel">
                <defs>
                  <TexturePattern theme={theme} index={i} id={`${uid}-t${i}`} />
                </defs>
                <rect width="100%" height="100%" fill={`url(#${uid}-t${i})`} />
              </svg>
              <div className="px-2 pb-2">
                <Name name={`chart.texture.${i}`} value={geo} />
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
