import { build } from 'vite'
import { gzipSync } from 'node:zlib'

// Measure the larger standalone adapter, without the framework or CSS.
const sizes = await Promise.all(['index', 'vue'].map(async name => {
  const bundle = await build({
    configFile: false,
    logLevel: 'error',
    build: {
      write: false,
      minify: 'esbuild',
      rollupOptions: {
        input: 'dist/' + name + '.js',
        external: ['react', 'react/jsx-runtime', 'react-dom', 'vue'],
        preserveEntrySignatures: 'strict',
        output: { format: 'es', inlineDynamicImports: true },
      },
    },
  })
  return gzipSync(bundle.output[0].code).length
}))
process.env.VITE_GZIP_KIB = (Math.max(...sizes) / 1024).toFixed(1)
await build({ mode: 'site' })
await import('./prerender.mjs')
