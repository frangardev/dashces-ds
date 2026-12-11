# ds-dashces

Design system de interfaces de gestión (dashboards, CRM, herramientas internas). Se publica como paquetes npm y como Storybook público en Chromatic, con su servidor MCP.

Su primer tema es oscuro y nace de un CRM para empresas de servicios, pero el sistema debe servir para proyectos futuros con otra marca. **Cambiar la apariencia completa (colores, tipografía, formas, espaciado, texturas) debe requerir solo cambiar tokens, nunca tocar componentes.**

Alcance: tokens, componentes, documentación, patrones de ejemplo en Storybook y la capa para la IA. No se construyen páginas ni apps aquí.

El plan de trabajo por pasos está en `docs/PLAN.md`.

## Entorno

- Windows. Usa **npm** (workspaces). Los scripts deben funcionar en Windows: nada exclusivo de bash; para utilidades usa scripts de Node.
- Node 26 o superior (npm 11), TypeScript 6.0 estricto (typescript-eslint aún no soporta TS 7; subir cuando lo haga), ESM.

## Stack

- React 19.3. Íconos con `lucide-react`, trazo 1.5.
- Tailwind CSS 4.3 (`@tailwindcss/vite`) para el estilo de los componentes. Las utilidades salen del `@theme` generado desde los tokens.
- Storybook 11 (React + Vite) con `@storybook/addon-mcp`, `@storybook/addon-a11y` y `@storybook/addon-vitest`.
- Pruebas: Vitest (modo navegador con Playwright para las stories), Testing Library y `storybook/test` para las play functions.
- Build de paquetes con tsup 9 o Vite en modo librería. Los tipos `.d.ts` conservan el JSDoc.
- CI con GitHub Actions: lint, typecheck, pruebas, generación de docs y build en cada push.

## Estructura

```
ds-dashces/
├─ packages/
│  ├─ tokens/          tokens por capas y temas → CSS, @theme de Tailwind v4, TS
│  ├─ ui/              componentes React
│  └─ eslint-plugin/   reglas para apps que consumen el sistema
├─ apps/storybook/     configuración, fundamentos, temas y patrones
├─ ai/                 DESIGN.md y skill generados
├─ scripts/            generadores (docs desde la metadata, DESIGN.md, skill)
├─ docs/               PLAN.md y bitacora.md
└─ referencias/        referencias visuales (no se publican)
```

Nombres de paquete provisionales `@dashces/tokens`, `@dashces/ui` y `@dashces/eslint-plugin`: el scope vive en un solo lugar de la configuración.

Una app consumidora (Next.js + Tailwind v4) lo usa así:

```css
@import "tailwindcss";
@import "@dashces/tokens/theme.css";
@source "../node_modules/@dashces/ui";
```

## Tokens y temas: la base de todo

El sistema está pensado para cambiar de marca y de dirección visual sin tocar componentes.

**Tres capas, en formato DTCG 2025.10:**

1. **Primitivos:** valores crudos (escala de grises, colores de marca, escala tipográfica, escala de espaciado). Nadie los usa directamente.
2. **Semánticos:** el significado (`color.surface`, `color.text-muted`, `color.accent`, `color.danger`, `typography.headline`, `radius.card`…). Apuntan a primitivos. **Un tema es un conjunto de valores semánticos.**
3. **De componente:** decisiones por componente (`button.primary.background`, `card.radius`, `task-row.check.size`, `chart.texture.1.ink`…). Apuntan a semánticos.

**Reglas:**

- Los componentes solo consumen tokens semánticos o de componente, nunca primitivos ni valores sueltos.
- Prohibido en componentes: hex, rgb, px fuera de tokens, nombres de fuente escritos a mano, valores arbitrarios de Tailwind (`p-[13px]`) y estilos inline con valores. Un lint interno del repo lo hace cumplir.
- Los nombres de los tokens describen función, no apariencia: `accent`, nunca `amber`; `surface-raised`, nunca `gray-800`.
- Todo lo visual es token: colores, familias tipográficas, pesos, tamaños, interlineados, tracking, espaciado, radios, tamaños de controles, bordes, sombras, opacidades, duraciones de animación y la geometría de las texturas de gráficas (las texturas se arman leyendo tokens, no con SVG fijo).
- Los temas se aplican con un atributo en la raíz (`data-theme="..."`). El build genera un CSS por tema que solo redefine variables.
- Si falta un token, lo propones antes de crearlo.

`crm.tokens.json` es el punto de partida: reorganízalo en estas capas sin cambiar sus valores. El tema resultante se llama `dashces-dark`.

## Dirección visual del tema `dashces-dark`

1. Oscuro: fondo `canvas` #262626, tarjetas `surface` #111111, texto `text` #F5F5F5, secundario `text-muted` #8C8C8C.
2. El `accent` (ámbar) es escaso: solo para lo más importante y puntual de una vista (barra de progreso, insight clave de una gráfica, señal de compra). Máximo un uso por widget. Nunca decorativo, nunca en estados normales ni en botones.
3. El `danger` (coral) solo marca lo vencido o negativo.
4. Todo lo demás es escala de grises. La jerarquía se hace con tamaño, peso y contraste.
5. Las gráficas distinguen categorías y etapas con texturas, no con colores. Deben verse claramente.
6. Tipografía Inter Tight, con los estilos display, headline, title, body, label, caption y micro.
7. Tarjetas con radio 28 y padding interno de 8. Pills, botones y avatares totalmente redondos. Controles de 44 px de alto.

Las reglas 2 a 5 son de comportamiento y valen en cualquier tema. Los valores concretos (colores, fuente, radios) son del tema y pueden cambiar.

Las referencias de `referencias/` mandan sobre cualquier suposición. Ábrelas antes de diseñar cada componente.

## Cada componente en su carpeta

```
packages/ui/src/components/TaskRow/
├─ TaskRow.tsx            componente, con JSDoc en el componente y en cada prop
├─ TaskRow.meta.ts        metadata de uso (fuente de verdad de su documentación)
├─ TaskRow.mdx            documentación de Storybook GENERADA desde .meta.ts (no se edita a mano)
├─ TaskRow.stories.tsx    una story por variante y estado, con play functions
├─ TaskRow.test.tsx       pruebas unitarias y de comportamiento
└─ index.ts               exporta componente, tipos y metadata
```

Los subcomponentes (`Card`, `CardHeader`, `CardFooter`) van en la misma carpeta y comparten metadata y stories.

## Metadata de uso

El tipo `ComponentMeta` vive en `packages/ui/src/meta/types.ts`. Cada `.meta.ts` lo llena con:

- `name`, `category` (base, compuesto, gráfica, estructura), `status` (estable, beta)
- `summary`: qué es y para qué sirve, en una frase
- `whenToUse`: situaciones concretas donde se usa
- `whenNotToUse`: situaciones donde no, cada una con el componente correcto
- `anatomy`: partes y qué hace cada una
- `variants`: cada variante y cuándo elegirla
- `states`: default, hover, focus, disabled, vacío, cargando, error, vencido… y cómo se ve cada uno
- `behavior`: interacción con mouse y teclado
- `content`: reglas de texto (longitud, tono, mayúsculas, fechas y montos en español de México)
- `accessibility`: rol, nombre accesible, teclado, anuncios para lector de pantalla
- `colorRules`: si puede usar `accent` o `danger`, cuándo y con qué límite
- `tokens`: tokens de componente que expone para personalizarlo por tema
- `composition`: con qué se combina y cómo
- `doAndDont`: pares de "Sí" y "No" con ejemplos concretos
- `examples`: ids de las stories que muestran cada caso
- `relatedComponents`

En español, con ejemplos reales (tareas, empresas, oportunidades, etapas de venta) y con el detalle que necesitaría alguien que nunca ha visto el sistema, sea persona o IA.

El MCP de Storybook lee el texto literal de los archivos, no lo que se renderiza. Por eso `npm run docs:generate` escribe la metadata como texto en cada `.mdx`, y CI falla si algún `.mdx` está desactualizado.

## Pruebas

- **UI:** cada story es una prueba en navegador real con `@storybook/addon-vitest`. Las stories interactivas llevan play function: clic, teclado (Tab, Enter, Espacio, Escape, flechas), foco visible, cambios de estado y callbacks con los argumentos correctos.
- **Accesibilidad:** `addon-a11y` con `parameters.a11y.test = 'error'`: una violación hace fallar la prueba.
- **Unitarias (`.test.tsx`):** render con props mínimas y completas, roles y nombres accesibles, lógica (cálculos, selección, formatos) y casos límite: textos largos, listas vacías, valores en cero, un elemento y muchos.
- **Temas:** las stories corren con cada tema disponible para comprobar que nada depende de un valor fijo.
- **Cobertura** mínima de 90% en `packages/ui`.
- `npm test` corre todo; `npm run test:watch` sirve mientras desarrollas.

## Cuándo un componente está terminado

1. Su carpeta tiene los 6 archivos.
2. Usa solo tokens semánticos o de componente, y pasa el lint interno.
3. Props tipadas con JSDoc (qué es, valores válidos, valor por defecto).
4. `.meta.ts` completo; `.mdx` generado y al día.
5. Stories por variante y estado con datos realistas en español, y play functions en las interactivas.
6. `.test.tsx` cubre render, accesibilidad, lógica y casos límite.
7. Se ve bien en todos los temas disponibles.
8. `npm test` en verde, sin violaciones de accesibilidad y con la cobertura mínima.
9. Se exporta desde el índice del paquete.

## Forma de trabajo

- Trabaja un paso de `docs/PLAN.md` a la vez. Al terminarlo, haz commit, resume lo hecho (con el resultado de `npm test` y la cobertura) y detente a esperar revisión.
- Pregunta antes de cualquier decisión que cambie la dirección visual o la arquitectura de tokens.
- Mantén `docs/bitacora.md`: al inicio y al final de cada paso anota la fecha y hora (obtenla con Node), lo que se hizo, las decisiones con su porqué, los problemas y el resultado de las pruebas. Breve y claro.
- El README de cada paquete npm solo explica la instalación. La documentación de uso vive en Storybook y en `ai/`.
