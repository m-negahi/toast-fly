import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react()],
  build:
    mode === 'site'
      ? { outDir: 'site-dist' }
      : {
          copyPublicDir: false,
          lib: {
            entry: { index: 'library.ts', vue: 'vue.ts', core: 'src/Toast/core.ts' },
            formats: ['es', 'cjs'],
            fileName: (format, name) => name + (format === 'es' ? '.js' : '.cjs'),
          },
          rollupOptions: {
            external: ['vue', 'react', 'react/jsx-runtime'],
            // Only React needs it. In the other files it would hide the constants from Server Components.
            output: { banner: chunk => (chunk.name === 'index' ? '"use client";' : '') },
          },
        },
}))
