// Builds dist/: per-component JavaScript and declarations with tsc, then dist/styles.css with Tailwind.
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';

const run = (command, args) => execFileSync(command, args, { stdio: 'inherit' });

rmSync('dist', { recursive: true, force: true });
run('tsc', ['-p', 'tsconfig.build.json']);
run('tailwindcss', ['--input', 'src/styles.css', '--output', 'dist/styles.css', '--minify']);
