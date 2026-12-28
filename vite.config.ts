import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react()],
  build: mode === 'site' ? { outDir: 'site-dist' } : {
    copyPublicDir: false,
    lib: {
      entry: 'library.ts',
      formats: ['es', 'cjs'],
      fileName: format => format === 'es' ? 'index.js' : 'index.cjs',
    },
    rollupOptions: {
      external: ['react', 'react/jsx-runtime'],
      output: { banner: '"use client";' },
    },
  },
}))
