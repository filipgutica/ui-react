import '@filipgutica/design-system/fonts.css';
import '@filipgutica/design-system/tokens.css';
import '../../dist/styles.css';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { commands, page } from 'vitest/browser';

declare module 'vitest/browser' {
  interface BrowserCommands {
    emulateColorScheme: (scheme: 'light' | 'dark') => Promise<void>;
    emulateForcedColors: (forcedColors: 'active' | 'none') => Promise<void>;
  }
}

afterEach(async () => {
  cleanup();
  await commands.emulateColorScheme('light');
  await commands.emulateForcedColors('none');
  await page.viewport(1200, 900);
});
