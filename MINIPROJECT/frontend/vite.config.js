import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function attachProxyErrorHandler(proxy) {
  proxy.on('error', (_err, _req, res) => {
    if (res && !res.headersSent) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          error:
            'Unable to reach the SÉVÉN backend API on port 5000. Please ensure the backend server is running.',
        })
      );
    }
  });
}

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
        configure: attachProxyErrorHandler,
      },
      '/uploads': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
        configure: attachProxyErrorHandler,
      },
    },
  },
});
