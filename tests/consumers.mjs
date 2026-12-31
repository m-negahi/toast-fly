import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs'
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
  const core = mkdtempSync(join(temp, 'core'))
  writeFileSync(join(core, 'package.json'), '{"private":true}')
  execFileSync('npm', ['install', '--ignore-scripts', '--no-audit', archive], { cwd: core })
  execFileSync('node', ['--input-type=module', '-e', `
    import {createStore} from '@spirket/toast-fly/core'
    const store = createStore(() => ({duration: 0}))
    store.api.push({title:'Ready'})
    if (store.snapshot()[0].title !== 'Ready') process.exit(1)
    store.dispose()
  `], { cwd: core })
  // Next.js hides the constants of a client file from Server Components.
  const dist = join(core, 'node_modules/@spirket/toast-fly/dist')
  for (const file of readdirSync(dist).filter(name => /\.c?js$/.test(name)))
    assert.equal(readFileSync(join(dist, file), 'utf8').startsWith('"use client"'), /^index\./.test(file), file)
  for (const framework of ['react', 'vue']) {
    const cwd = mkdtempSync(join(temp, framework))
    const entry = '@spirket/toast-fly/' + framework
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
        `if(!require('${entry}').ToastProvider) process.exit(1); require.resolve('@spirket/toast-fly/dist/style.css')`,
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
      toast.push({title:'Saved', content:'Body', icon:'/icon.svg', style:{'--rtf-bg':'#fff'}})
      toast.push({title:'Saved', type:'success', progress:'linear'})
      // @ts-expect-error only the known types
      toast.push({title:'Saved', type:'done'})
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
