import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Single-entry build used only for the self-contained standalone HTML demo.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    outDir: 'dist-standalone',
    emptyOutDir: true,
    rollupOptions: {
      input: { main: 'index.html' },
      output: { inlineDynamicImports: true },
    },
  },
})
