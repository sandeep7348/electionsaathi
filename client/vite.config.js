import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The browser sees one address, so the session cookie works and no cross-site access is opened.
  server: { port: 5173, strictPort: true, proxy: { '/api': process.env.API_URL || 'http://127.0.0.1:5000' } },
  // jest-dom is inlined so tests also pass on Windows when the folder was opened as c:\ and not C:\.
  test: { server: { deps: { inline: [/@testing-library\/jest-dom/] } }, environment: 'jsdom', setupFiles: './src/test/setup.js', css: false }
});
