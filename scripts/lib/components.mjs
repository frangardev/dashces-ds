// Carga la metadata de cada componente (packages/ui/src/components/<Nombre>/<Nombre>.meta.ts).
// La usan docs:generate (los .mdx de Storybook) y ai:generate (DESIGN.md y la skill).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const ROOT = path.resolve(import.meta.dirname, '../..');
export const COMPONENTS = path.join(ROOT, 'packages/ui/src/components');

/**
 * @returns {Promise<{ dir: string, folder: string, meta?: import('../../packages/ui/src/meta/types').ComponentMeta, problems: string[] }[]>}
 */
export async function loadComponents() {
  const folders = fs
    .readdirSync(COMPONENTS, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
  const out = [];
  for (const dir of folders) {
    const folder = path.join(COMPONENTS, dir);
    const metaFile = path.join(folder, `${dir}.meta.ts`);
    const problems = [];
    if (!fs.existsSync(metaFile)) {
      out.push({ dir, folder, problems: [`${dir}: falta ${dir}.meta.ts`] });
      continue;
    }
    const mod = await import(pathToFileURL(metaFile).href);
    const metas = Object.values(mod).filter((v) => v && typeof v === 'object' && 'whenToUse' in v);
    if (metas.length !== 1) problems.push(`${dir}: el .meta.ts debe exportar una sola metadata`);
    out.push({ dir, folder, meta: metas[0], problems });
  }
  return out;
}
