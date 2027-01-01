import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const output = join(root, 'dist');
const excluded = new Set(['.git', '.github', 'node_modules', 'dist', 'public', 'scripts']);
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

for (const entry of readdirSync(root, { withFileTypes: true })) {
  if (excluded.has(entry.name)) continue;
  cpSync(join(root, entry.name), join(output, entry.name), { recursive: true, dereference: true });
}

const publicDir = join(root, 'public');
if (existsSync(publicDir)) cpSync(publicDir, output, { recursive: true, force: true });
console.log('Averse static site built into dist/.');
