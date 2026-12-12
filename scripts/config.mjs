// Único lugar donde vive el scope de los paquetes (nombres provisionales).
export const SCOPE = '@dashces';
export const packages = {
  tokens: `${SCOPE}/tokens`,
  ui: `${SCOPE}/ui`,
  eslintPlugin: `${SCOPE}/eslint-plugin`,
};

// Storybook público (Chromatic), sin barra final. Vacío mientras no esté publicado: la
// documentación generada solo enlaza a él cuando tiene valor.
export const STORYBOOK_URL = 'https://main--6b1d6a55b8c116bd1e6df473.chromatic.com';
