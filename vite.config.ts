import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          framework: ['react', 'react-dom'],
          storage: ['dexie', 'dexie-react-hooks'],
          validation: ['zod'],
        },
      },
    },
  },
});
