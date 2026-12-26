import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import type { BrowserCommand } from 'vitest/node';
import { defineConfig } from 'vitest/config';

/** Switches prefers-color-scheme, for the dark-mode tests. */
const emulateColorScheme: BrowserCommand<[scheme: 'light' | 'dark']> = async (context, scheme) => {
  if (context.provider.name !== 'playwright') throw new Error('emulateColorScheme needs the playwright provider');
  await context.page.emulateMedia({ colorScheme: scheme });
};

/** Switches forced-colors, as Windows contrast themes do. */
const emulateForcedColors: BrowserCommand<[forcedColors: 'active' | 'none']> = async (context, forcedColors) => {
  if (context.provider.name !== 'playwright') throw new Error('emulateForcedColors needs the playwright provider');
  await context.page.emulateMedia({ forcedColors });
};

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['test/*.test.{ts,tsx}'],
          environment: 'jsdom',
          setupFiles: ['./test/setup.ts'],
        },
      },
      {
        // Layout, colour, and focus need a real browser and the compiled stylesheet (dist/styles.css).
        extends: true,
        test: {
          name: 'browser',
          include: ['test/browser/*.test.{ts,tsx}'],
          setupFiles: ['./test/browser/setup.ts'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
            commands: { emulateColorScheme, emulateForcedColors },
          },
        },
      },
    ],
  },
});
