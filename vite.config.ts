import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    allowedHosts: ['.monkeycode-ai.live'],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules/xlsx')) return 'xlsx';
          if (id.includes('node_modules/pptxgenjs')) return 'pptx';
          if (id.includes('node_modules/recharts') || id.includes('node_modules/d3-')) return 'charts-d3';
        },
      },
    },
  },
})

