import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  define: {
    global: 'globalThis',
    // Define process for browser compatibility
    'process.env': {}
  },
  resolve: {
    alias: {
      stream: 'stream-browserify',
      events: 'events',
      timers: 'timers-browserify',
      buffer: 'buffer',
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Split vendor libraries
          vendor: ['react', 'react-dom', 'react-router-dom'],
          // Split chart libraries
          charts: ['recharts'],
          // Split utility libraries
          utils: ['date-fns', 'zustand'],
          // Split UI libraries
          ui: ['lucide-react', 'framer-motion'],
          // Split authentication/admin
          auth: ['bcryptjs', 'jsonwebtoken'],
          // Split export utilities
          export: ['jspdf', 'html2canvas']
        }
      }
    },
    // Optimize chunk size warning limit
    chunkSizeWarningLimit: 1000,
    // Enable source maps for debugging (can be disabled in production)
    sourcemap: false,
    // Optimize minification
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    }
  }
});
