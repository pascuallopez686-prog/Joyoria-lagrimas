import { copyFileSync, mkdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const source = resolve('src/main.js');
const target = resolve('dist/src/main.js');

mkdirSync(dirname(target), { recursive: true });
copyFileSync(source, target);

const sourceSize = statSync(source).size;
const targetSize = statSync(target).size;

if (sourceSize !== targetSize) {
  throw new Error(`main.js copy failed: source ${sourceSize} bytes, target ${targetSize} bytes`);
}

console.log(`Copied classic script to ${target}`);
