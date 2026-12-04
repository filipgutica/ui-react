// Fails on a dark: variant or a colour-scheme query in the library. Dark mode follows the design system's
// tokens, which switch on their own condition; a component that picks its own dark colours drifts from them.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const files = readdirSync('src', { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.(tsx?|css)$/.test(entry.name))
  .map((entry) => join(entry.parentPath, entry.name));

const rules = [
  { pattern: /(^|[\s"'`])dark:/, message: 'a dark: variant; use a token that switches with the theme' },
  { pattern: /prefers-color-scheme/, message: 'a prefers-color-scheme query; the tokens own the dark-mode condition' },
];

const problems = files.flatMap((file) =>
  readFileSync(file, 'utf8')
    .split('\n')
    .flatMap((line, index) => rules.filter(({ pattern }) => pattern.test(line)).map(({ message }) => `${file}:${index + 1}: ${message}`)),
);

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
