import { RuleTester, Linter } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, expect, it } from 'vitest';
import plugin from '../src/index.js';
import { utilityOf } from '../src/utils.js';

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const tester = new RuleTester({
  languageOptions: { ecmaVersion: 'latest', sourceType: 'module', parserOptions: { ecmaFeatures: { jsx: true } } },
});
const tsTester = new RuleTester({ languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } } });
const { rules } = plugin;

describe('utilityOf', () => {
  it('quita variantes, ! y negativos', () => {
    expect(utilityOf('md:hover:-mt-2')).toBe('mt-2');
    expect(utilityOf('!bg-surface')).toBe('bg-surface');
    expect(utilityOf('bg-surface!')).toBe('bg-surface');
    expect(utilityOf('data-[state=open]:bg-surface')).toBe('bg-surface');
    expect(utilityOf('[&:hover]:p-[3px]')).toBe('p-[3px]');
  });
});

tester.run('no-arbitrary-values', rules['no-arbitrary-values'], {
  valid: [
    '<div className="p-4 rounded-card bg-surface text-text-muted" />',
    '<div className="data-[open=true]:bg-surface aria-[sort=ascending]:text-text" />',
    '<div className="w-(--ds-size-sidebar) text-(length:--ds-typography-body-font-size)" />',
    '<div className={cn("p-4", activo && "bg-surface-raised", { "text-text": activo })} />',
    '<div className={estilos} />',
    '<div id="p-[13px]" />',
    'const x = otra("p-[13px]")',
    { code: '<div className="grid-cols-[2fr_1fr]" />', options: [{ allow: ['grid-cols-[2fr_1fr]'] }] },
  ],
  invalid: [
    { code: '<div className="p-[13px]" />', errors: [{ messageId: 'arbitrary', data: { cls: 'p-[13px]' } }] },
    { code: '<div className="md:hover:bg-[#ff0000] text-text" />', errors: [{ messageId: 'arbitrary' }] },
    { code: '<div class="[mask-type:luminance]" />', errors: [{ messageId: 'arbitrary' }] },
    { code: '<div className={`gap-[7px] ${a}`} />', errors: [{ messageId: 'arbitrary' }] },
    { code: '<div className={a ? "w-[300px]" : "w-full"} />', errors: [{ messageId: 'arbitrary' }] },
    { code: 'const c = clsx(["p-4", "m-[2px]"])', errors: [{ messageId: 'arbitrary' }] },
    { code: 'const c = cx({ "top-[3px]": a })', errors: [{ messageId: 'arbitrary' }] },
    { code: 'const c = utils.cn("p-[1rem]")', errors: [{ messageId: 'arbitrary' }] },
    { code: 'const b = cva("p-4", { variants: { tono: { fuerte: "bg-[red]" } } })', errors: [{ messageId: 'arbitrary' }] },
    { code: 'const c = cn([...extra, `x-[1px]`])', errors: [{ messageId: 'arbitrary' }] },
    { code: 'const c = cn({ [`p-[2px]`]: a })', errors: [{ messageId: 'arbitrary' }] },
    {
      code: '<div className="text-(--mi-color)" />',
      errors: [{ messageId: 'variable', data: { cls: 'text-(--mi-color)', name: '--mi-color' } }],
    },
  ],
});

tsTester.run('no-arbitrary-values (TypeScript)', rules['no-arbitrary-values'], {
  valid: ['const c = cn("p-4" as string)'],
  invalid: [
    { code: 'const c = cn(("p-[3px]" as const)!)', errors: [{ messageId: 'arbitrary' }] },
    { code: 'const c = cn({ a: "p-[3px]" } satisfies Record<string, string>)', errors: [{ messageId: 'arbitrary' }] },
  ],
});

tester.run('no-default-palette', rules['no-default-palette'], {
  valid: [
    '<div className="bg-surface text-text-muted border-border text-danger bg-surface-inverse" />',
    '<div className="text-label text-caption bg-chart-1-base" />',
  ],
  invalid: [
    { code: '<div className="bg-gray-800" />', errors: [{ messageId: 'palette', data: { cls: 'bg-gray-800' } }] },
    { code: '<div className="hover:text-white" />', errors: [{ messageId: 'palette' }] },
    { code: '<div className="border-t-zinc-200/50" />', errors: [{ messageId: 'palette' }] },
    { code: '<div className="ring-blue-500 fill-black" />', errors: [{ messageId: 'palette' }, { messageId: 'palette' }] },
    { code: 'const c = clsx("from-rose-50")', errors: [{ messageId: 'palette' }] },
  ],
});

tester.run('no-raw-colors', rules['no-raw-colors'], {
  valid: [
    '<div style={{ "--progreso": "40%" }} />',
    '<div style={{ color: "var(--ds-color-text)" }} />',
    '<svg><path fill="currentColor" stroke="none" /></svg>',
    '<path fill={tinta} />',
    '<div title="Pedido #123" />',
    '<div style={estilos} />',
    '<div style={{ ...base }} />',
    '<div {...props} />',
    '<div data-x />',
    '<svg xlink:fill="#fff" />',
  ],
  invalid: [
    { code: '<div style={{ color: "#f5b24a" }} />', errors: [{ messageId: 'raw', data: { text: '#f5b24a' } }] },
    { code: '<div style={{ background: "rgb(0 0 0 / 0.5)" }} />', errors: [{ messageId: 'raw' }] },
    { code: '<div style={{ borderColor: a ? "oklch(0.7 0.1 80)" : "white" }} />', errors: [{ messageId: 'raw' }] },
    { code: '<path fill="#000" />', errors: [{ messageId: 'raw' }] },
    { code: '<path stroke={"red"} />', errors: [{ messageId: 'raw' }] },
    { code: '<stop stopColor={`hsl(10 50% 50%)`} />', errors: [{ messageId: 'raw' }] },
  ],
});

tester.run('no-style-values', rules['no-style-values'], {
  valid: [
    '<div style={{ width: "40%", height: alto, transform: `translateX(${x}px)` }} />',
    '<div style={{ "--progreso": "40%", padding: "var(--ds-space-4)" }} />',
    '<div style={{ margin: 0, border: "none", fontWeight: "inherit" }} />',
    '<div style={{ color: tinta }} />',
    '<div style={estilos} />',
  ],
  invalid: [
    { code: '<div style={{ padding: 12 }} />', errors: [{ messageId: 'value', data: { key: 'padding', text: '12' } }] },
    { code: '<div style={{ fontFamily: "Inter" }} />', errors: [{ messageId: 'value' }] },
    { code: '<div style={{ borderRadius: "8px", gap: "1rem" }} />', errors: [{ messageId: 'value' }, { messageId: 'value' }] },
    { code: '<div style={{ "font-size": "14px" }} />', errors: [{ messageId: 'value' }] },
    { code: '<div style={{ boxShadow: a ? "none" : "0 1px 2px black" }} />', errors: [{ messageId: 'value' }] },
  ],
});

tsTester.run('no-style-values (TypeScript)', rules['no-style-values'], {
  valid: [],
  invalid: [{ code: '<div style={{ color: "#fff" } as React.CSSProperties} />', errors: [{ messageId: 'value' }] }],
});

tester.run('prefer-components', rules['prefer-components'], {
  valid: [
    '<Button>Guardar</Button>',
    '<RecordTable rows={filas} />',
    '<input type="hidden" name="id" />',
    '<input type="file" />',
    '<input type={tipo} />',
    '<ui.button />',
    '<div role="button" />',
    { code: '<button type="button" />', options: [{ allow: ['button'] }] },
    { code: '<input type="checkbox" />', options: [{ allow: ['input:checkbox'] }] },
  ],
  invalid: [
    {
      code: '<button type="button">Guardar</button>',
      errors: [{ messageId: 'element', data: { element: 'button', replacement: '`Button` (o `IconButton` si solo lleva ícono)' } }],
    },
    { code: '<table />', errors: [{ messageId: 'element', data: { element: 'table', replacement: '`RecordTable`' } }] },
    { code: '<input />', errors: [{ messageId: 'element', data: { element: 'input type="text"', replacement: '`Input`' } }] },
    { code: '<input type="email" />', errors: [{ messageId: 'element' }] },
    { code: '<input type="checkbox" />', errors: [{ messageId: 'element' }] },
    { code: '<input type="search" />', errors: [{ messageId: 'element' }] },
    { code: '<input type="radio" />', errors: [{ messageId: 'element' }] },
    { code: '<><select /><textarea /><dialog /><progress /></>', errors: 4 },
  ],
});

describe('configuración recomendada', () => {
  it('activa todas las reglas como error y funciona con un Linter real', () => {
    const { recommended } = plugin.configs;
    expect(Object.keys(recommended.rules)).toHaveLength(Object.keys(plugin.rules).length);
    expect(Object.values(recommended.rules).every((level) => level === 'error')).toBe(true);
    const messages = new Linter().verify(
      'export const A = () => <button className="p-[3px] bg-gray-900" style={{ color: "#fff" }} />;',
      [recommended],
      'app/page.jsx',
    );
    expect(messages.map((m) => m.ruleId).sort()).toEqual([
      'dashces/no-arbitrary-values',
      'dashces/no-default-palette',
      'dashces/no-raw-colors',
      'dashces/no-style-values',
      'dashces/prefer-components',
    ]);
  });
});
