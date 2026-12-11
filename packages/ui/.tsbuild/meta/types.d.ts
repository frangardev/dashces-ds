/**
 * Metadata de uso de un componente. Es la fuente de verdad de su documentación:
 * `npm run docs:generate` la escribe como texto en el `.mdx` del componente, que
 * leen Storybook, su servidor MCP y la capa para la IA.
 *
 * Todo en español, con ejemplos reales (tareas, empresas, oportunidades, etapas de
 * venta) y con el detalle que necesita alguien que nunca ha visto el sistema.
 */
export interface ComponentMeta {
  /** Nombre exacto del componente exportado, p. ej. `"Button"`. */
  name: string;
  /** Familia del componente. */
  category: 'base' | 'compuesto' | 'gráfica' | 'estructura';
  /** Madurez de la API. */
  status: 'estable' | 'beta';
  /** Qué es y para qué sirve, en una frase. */
  summary: string;
  /** Situaciones concretas donde se usa. */
  whenToUse: string[];
  /** Situaciones donde no se usa, cada una con el componente correcto. */
  whenNotToUse: {
    situation: string;
    use: string;
  }[];
  /** Partes del componente y qué hace cada una. */
  anatomy: {
    part: string;
    description: string;
  }[];
  /** Cada variante y cuándo elegirla. */
  variants: {
    name: string;
    description: string;
    whenToChoose: string;
  }[];
  /** Estados (default, hover, focus, disabled, vacío, cargando, error, vencido…) y cómo se ve cada uno. */
  states: {
    name: string;
    description: string;
  }[];
  /** Interacción con mouse y teclado. */
  behavior: {
    mouse: string[];
    keyboard: {
      keys: string;
      action: string;
    }[];
  };
  /** Reglas de texto: longitud, tono, mayúsculas, fechas y montos en español de México. */
  content: string[];
  /** Rol, nombre accesible, teclado y anuncios para lector de pantalla. */
  accessibility: {
    role: string;
    accessibleName: string;
    keyboard: string;
    announcements: string;
    notes?: string[];
  };
  /** Si puede usar `accent` o `danger`, cuándo y con qué límite. */
  colorRules: {
    accent: string;
    danger: string;
    notes?: string[];
  };
  /** Tokens de componente que expone para personalizarlo por tema (ruta con puntos). */
  tokens: {
    name: string;
    description: string;
  }[];
  /** Con qué se combina y cómo. */
  composition: string[];
  /** Pares de "Sí" y "No" con ejemplos concretos. */
  doAndDont: {
    do: string;
    dont: string;
  }[];
  /** Ids de las stories que muestran cada caso (p. ej. `"base-button--primary"`). */
  examples: {
    storyId: string;
    description: string;
  }[];
  /** Componentes relacionados (nombres exportados). */
  relatedComponents: string[];
}
