// Style guards. Fails on:
// - a dark: variant or a colour-scheme query in src/: dark mode follows the design system's tokens, which
//   switch on their own condition, and a component that picks its own dark colours drifts from them;
// - a compiled selector in dist/styles.css outside the library's namespace (.ui-*, or Base UI's
//   .base-ui-*): the stylesheet loads on every consumer page, so a bare .table or .hidden would restyle it.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const problems = [];

const sources = readdirSync('src', { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.(tsx?|css)$/.test(entry.name))
  .map((entry) => join(entry.parentPath, entry.name));
const sourceRules = [
  { pattern: /(^|[\s"'`])dark:/, message: 'a dark: variant; use a token that switches with the theme' },
  { pattern: /prefers-color-scheme/, message: 'a prefers-color-scheme query; the tokens own the dark-mode condition' },
];
for (const file of sources) {
  readFileSync(file, 'utf8')
    .split('\n')
    .forEach((line, index) => {
      for (const { pattern, message } of sourceRules) if (pattern.test(line)) problems.push(`${file}:${index + 1}: ${message}`);
    });
}

/** Splits a selector list on commas outside parentheses. */
const splitSelectors = (list) => {
  const parts = [];
  let depth = 0;
  let current = '';
  for (const char of list) {
    if (char === '(') depth += 1;
    if (char === ')') depth -= 1;
    if (char === ',' && depth === 0) {
      parts.push(current);
      current = '';
    } else current += char;
  }
  return [...parts, current].map((part) => part.trim()).filter(Boolean);
};

const compiled = 'dist/styles.css';
if (!existsSync(compiled)) {
  problems.push(`${compiled} is missing; run pnpm build first`);
} else {
  const css = readFileSync(compiled, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  // Each text run before "{" is an at-rule prelude or a selector list.
  for (const match of css.matchAll(/(?:^|[{};])\s*([^{};]+)\{/g)) {
    const prelude = match[1].trim();
    if (prelude.startsWith('@') || /^(from|to|\d+%)$/.test(prelude)) continue;
    for (const selector of splitSelectors(prelude)) {
      if (!/\.(ui|base-ui)-/.test(selector)) problems.push(`${compiled}: selector "${selector}" is outside .ui-*; scope it to a component class`);
    }
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
