import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const temp = mkdtempSync(join(tmpdir(), 'toast-consumer-'))
try {
  const packed = execFileSync(
    'npm',
    ['pack', '--ignore-scripts', '--silent', '--pack-destination', temp],
    { encoding: 'utf8' },
  ).trim()
  const archive = join(temp, packed)
  const { devDependencies } = createRequire(import.meta.url)('../package.json')
  for (const framework of ['react', 'vue']) {
    const cwd = mkdtempSync(join(temp, framework))
    const entry = framework === 'vue' ? 'react-toast-fly/vue' : 'react-toast-fly'
    const deps =
      framework === 'vue' ? ['vue'] : ['react', 'react-dom', '@types/react', '@types/react-dom']
    writeFileSync(
      join(cwd, 'package.json'),
      JSON.stringify({ name: 'consumer', private: true, type: 'module' }),
    )
    execFileSync(
      'npm',
      [
        'install',
        '--no-audit',
        '--ignore-scripts',
        archive,
        ...deps.map((d) => d + '@' + devDependencies[d]),
      ],
      { cwd },
    )
    assert.ok(!existsSync(join(cwd, 'node_modules', framework === 'vue' ? 'react' : 'vue')))
    execFileSync(
      'node',
      [
        '-e',
        `if(!require('${entry}').ToastProvider) process.exit(1); require.resolve('react-toast-fly/dist/style.css')`,
      ],
      { cwd },
    )
    execFileSync(
      'node',
      ['--input-type=module', '-e', `import {ToastProvider,useToast} from '${entry}'`],
      { cwd },
    )
    writeFileSync(
      join(cwd, 'sample.ts'),
      `
      import { useToast, type ToastAPI } from '${entry}'
      const toast: ToastAPI = useToast()
      const answer: Promise<boolean> = toast.confirm({title:'OK?', motion:'pop'})
      toast.push({title:'Saved', style:{'--rtf-bg':'#fff'}})
      // @ts-expect-error titles must be strings
      toast.push({title: 7})
    `,
    )
    execFileSync(
      join(process.cwd(), 'node_modules', '.bin', 'tsc'),
      [
        '--strict',
        '--target',
        'es2022',
        '--module',
        'esnext',
        '--moduleResolution',
        'bundler',
        '--noEmit',
        'sample.ts',
      ],
      { cwd, stdio: 'inherit' },
    )
    console.log(framework, 'isolated consumer passed')
  }
} finally {
  rmSync(temp, { recursive: true, force: true })
}
