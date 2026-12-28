import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createStore } from '../src/Toast/core.ts'
const setup = () => createStore(() => ({ duration: 0 }))
test('IDs are scoped to a provider, updates do not resurrect dismissed items', () => {
  const a = setup(),
    b = setup()
  const id = a.api.push({ title: 'one' })
  a.api.update(id, { title: 'updated' })
  assert.equal(a.snapshot()[0].title, 'updated')
  a.api.dismiss(id)
  a.api.update(id, { title: 'stale' })
  assert.equal(a.snapshot().length, 0)
  assert.equal(b.snapshot().length, 0)
})
test('confirm settles once, dismiss all and unmount cancel', async () => {
  const s = setup()
  const a = s.api.confirm({ title: 'a' })
  s.finish(s.snapshot()[0].id, true)
  s.finish('1')
  assert.equal(await a, true)
  const b = s.api.confirm({ title: 'b' })
  s.api.dismiss()
  assert.equal(await b, false)
  const c = s.api.confirm({ title: 'c' })
  s.dispose()
  assert.equal(await c, false)
  assert.equal(await createStore(() => ({ turn: false })).api.confirm({ title: 'hidden' }), false)
})
test('promise preserves value or rejection, no duplicate notifications', async () => {
  const s = setup()
  const messages = {
    loading: 'wait',
    success: (value) => 'ok ' + value,
    error: (reason) => reason.message,
  }
  assert.equal(await s.api.promise(Promise.resolve(42), messages), 42)
  assert.equal(s.snapshot()[0].title, 'ok 42')
  assert.equal(s.snapshot().length, 1)
  await assert.rejects(s.api.promise(Promise.reject(Error('offline')), messages), /offline/)
  assert.equal(s.snapshot()[0].title, 'offline')
  assert.equal(s.snapshot()[0].type, 'error')
})
test('overlapping pause reasons and timer reset', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const s = setup()
  const id = s.api.push({ title: 'one', duration: 500 })
  s.pause(id, 'focus', true)
  s.pause(id, 'hidden', true)
  s.pause(id, 'focus', false)
  t.mock.timers.tick(1000)
  assert.equal(s.snapshot().length, 1)
  s.pause(id, 'hidden', false)
  s.api.update(id, { duration: 300 })
  t.mock.timers.tick(299)
  assert.equal(s.snapshot().length, 1)
  t.mock.timers.tick(1)
  assert.equal(s.snapshot().length, 0)
})
