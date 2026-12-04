import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/** The hub's page policy (council round 2, section 3). `vite preview` serves the built docs under it. */
export const CSP =
  "default-src 'none'; script-src 'self'; style-src 'self'; style-src-attr 'none'; font-src 'self'; img-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

export default defineConfig({
  plugins: [react()],
  // React, Base UI, and Recharts in one docs bundle; the library's consumers split their own routes.
  build: { modulePreload: { polyfill: false }, chunkSizeWarningLimit: 1000 },
  preview: { host: '127.0.0.1', strictPort: true, headers: { 'Content-Security-Policy': CSP } },
  server: { host: '127.0.0.1' },
});
