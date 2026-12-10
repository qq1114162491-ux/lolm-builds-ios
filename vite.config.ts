import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { handleApiRequest } from './server/officialApi.mjs';

function lolmOfficialApiPlugin() {
  return {
    name: 'lolm-official-api-middleware',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url && req.url.startsWith('/api/')) {
          const handled = await handleApiRequest(req, res);
          if (handled) return;
        }
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url && req.url.startsWith('/api/')) {
          const handled = await handleApiRequest(req, res);
          if (handled) return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), lolmOfficialApiPlugin()],
  server: {
    port: 5173,
    strictPort: true,
    watch: {
      ignored: ['**/server/.cache/**', '**/release/**', '**/dist/**', '**/build/**'],
    },
  },
});
