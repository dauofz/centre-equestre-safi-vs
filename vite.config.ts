import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import { visualizer } from 'rollup-plugin-visualizer';

// Function to create custom chunks for vendor libraries
function getChunks({ name, moduleId }: { name: string; moduleId: string }) {
  // Split vendor libraries into separate chunks
  if (moduleId?.includes('node_modules')) {
    // Group common libraries together
    if (moduleId.includes('lodash')) return 'lodash';
    if (moduleId.includes('d3')) return 'd3';
    if (moduleId.includes('recharts')) return 'recharts';
    if (moduleId.includes('jspdf')) return 'jspdf';
    if (moduleId.includes('motion')) return 'motion';
    if (moduleId.includes('lucide-react')) return 'lucide';
    if (moduleId.includes('firebase')) return 'firebase';
    if (moduleId.includes('react-i18next') || moduleId.includes('i18next')) return 'i18n';
    if (moduleId.includes('@tanstack/react-query')) return 'react-query';
    // Otherwise, vendor chunk
    return 'vendor';
  }
  // Don't split application code
  return undefined;
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    visualizer({
      filename: './stats.html',
      gzip: true,
      brotli: true
    })
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
    allowedHosts: true
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    include: ['src/**/*.{test,spec}.{ts,tsx}']
  },
  optimizeDeps: {
    exclude: []
  },
  build: {
    sourcemap: false,
    rollupOptions: {
      external: ['html2canvas'],
      output: {
        globals: {
          html2canvas: 'html2canvas'
        },
        manualChunks: getChunks
      }
    }
  }
});