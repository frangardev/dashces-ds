// Copia el LICENSE de la raíz al paquete que se empaqueta (corre en prepack, con cwd = el paquete).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
fs.copyFileSync(path.join(root, 'LICENSE'), path.join(process.cwd(), 'LICENSE'));
