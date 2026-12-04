import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const templatePath = path.join(projectRoot, '.env.example');
const envPath = path.join(projectRoot, '.env');
const template = await readFile(templatePath, 'utf8');

try {
  await writeFile(envPath, template, { flag: 'wx', mode: 0o600 });
  console.log('Created .env from .env.example. Add your API keys, then restart the app.');
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
}
