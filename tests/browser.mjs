import playwright from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'

const server = await preview({
  mode: 'site',
  build: { outDir: 'site-dist' },
  preview: { host: '127.0.0.1' },
})
// chromium, firefox or webkit
const engine = process.env.BROWSER ?? 'chromium'
const browser = await playwright[engine].launch(engine === 'chromium' ? { executablePath: process.env.CHROMIUM_PATH } : {})
try {
  const staticPage = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 1200, height: 630 },
  })
  await staticPage.goto(server.resolvedUrls.local[0])
  assert.match(await staticPage.locator('main').innerText(), /Control the lifecycle/)
  await staticPage.screenshot({ path: 'site-dist/preview.png' })
  await staticPage.close()
  const guide = await browser.newPage()
  const problems = []
  guide.on('pageerror', err => problems.push(err.message))
  const xml = await (await guide.request.get(server.resolvedUrls.local[0] + 'sitemap.xml')).text()
  const routes = [...xml.matchAll(/<loc>https:\/\/spirket.github.io\/toast-fly\/(.*?)<\/loc>/g)]
  assert.ok(routes.length >= 15)
  for (const [, path] of routes) {
    await guide.goto(server.resolvedUrls.local[0]+path)
    assert.equal(await guide.locator('h1').count(),1)
    // The other pages that a page links to, in both languages, are in the sitemap.
    const links = await guide.locator('a').evaluateAll(all => all.map(a => a.href))
    for (const link of links) {
      const page = link.match(/^(?:http:\/\/(?:localhost|127\.0\.0\.1):\d+|https:\/\/spirket\.github\.io\/toast-fly)\/([^#]*)/)
      assert.ok(!page || routes.some(([, route]) => route === page[1]), path + ' links to ' + link)
    }
    if (path === 'examples/action/') {
      await guide.getByText('Run example').click()
      await guide.getByRole('button',{name:'View order'}).click()
      await guide.getByText('Closed: action').waitFor()
    }
    if (path === 'examples/confirm/') {
      await guide.getByText('Run example').click()
      await guide.getByRole('button',{name:'Keep editing'}).click()
      await guide.getByText('Kept editing.').waitFor()
    }
  }
  // The links to the sections of the old Persian page open their pages.
  for (const [from, to] of [['fa/#style', 'fa/customization/'], ['fa/#install', 'fa/installation/']]) {
    await guide.goto('about:blank')
    await guide.goto(server.resolvedUrls.local[0]+from, { waitUntil: 'commit' })
    await guide.waitForURL(server.resolvedUrls.local[0]+to)
  }
  // The Persian home page has its own texts and a playground that starts from right to left.
  await guide.setViewportSize({ width: 360, height: 800 })
  await guide.goto('about:blank')
  await guide.goto(server.resolvedUrls.local[0] + 'fa/')
  assert.equal(await guide.evaluate(() => document.documentElement.scrollWidth), 360)
  await guide.getByLabel('دکمه‌ی دلخواه').check()
  await guide.getByLabel('آیکون دلخواه').check()
  await guide.getByRole('button', { name: 'نمایش اعلان' }).click()
  assert.equal(await guide.locator('.rtf-toast').getAttribute('dir') ?? await guide.locator('.rtf-toast').evaluate(e => getComputedStyle(e).direction), 'rtl')
  assert.ok(await guide.locator('.rtf-toast img').evaluate(async img => { await img.decode(); return img.naturalWidth > 0 }))
  await guide.getByRole('button', { name: 'دیدن سفارش' }).click()
  await guide.getByText('سفارش باز شد').waitFor()
  assert.deepEqual(problems, [])
  await guide.close()
  for (const framework of ['React', 'Vue']) {
    const page = await browser.newPage({hasTouch:true})
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.setDefaultTimeout(6000)
    await page.goto(server.resolvedUrls.local[0])
    await page.getByLabel('Framework').selectOption(framework)
    const button = (name) => page.getByRole('button', { name, exact: true })
    const notice = page.locator('.rtf-toast[data-leaving=false]')
    await page.getByLabel('Duration').selectOption('0')
    await page.getByLabel('Visible limit').selectOption('1')
    await page.getByLabel('Prevent duplicates').check()
    await page.getByLabel('Offer Undo').check()
    await button('Show toast').click()
    await button('Show toast').click()
    await button('Info').click()
    await button('Show toast').click()
    assert.equal(await notice.count(), 1)
    await button('Undo').click()
    await notice.filter({hasText:'New message'}).waitFor()
    assert.equal(await page.locator('.demo output').innerText(),'Changes undone')
    const box = await notice.boundingBox()
    await page.mouse.move(box.x+80,box.y+24)
    await page.mouse.down()
    await page.mouse.move(box.x+250,box.y+24,{steps:5})
    await page.mouse.up()
    await page.locator('.rtf-toast').first().waitFor({state:'detached'})
    await button('Success').click()
    await page.getByLabel('Visible limit').selectOption('3')
    await page.getByLabel('Prevent duplicates').uncheck()
    await page.getByLabel('Offer Undo').uncheck()
    // Playwright sends a finger that moves only to Chromium.
    if (engine === 'chromium') {
      const session = await page.context().newCDPSession(page)
      const swipe = async () => {
        const {x,y,width} = await notice.boundingBox()
        for (const [type,fraction] of [['touchStart',.8],['touchMove',.5],['touchMove',.2],['touchEnd',0]])
          await session.send('Input.dispatchTouchEvent', {
            type, touchPoints: fraction ? [{x:x+width*fraction,y:y+30}] : [],
          })
      }
      await button('Show toast').click()
      await swipe()
      await notice.waitFor({state:'detached'})
      await page.getByLabel('Swipe to dismiss').uncheck()
      await button('Show toast').click()
      await swipe()
      assert.equal(await notice.count(),1)
      await button('Clear all').click()
      await page.locator('.rtf-toast').first().waitFor({state:'detached'})
      await page.getByLabel('Swipe to dismiss').check()
    }
    // Keep the pointer inside the stack, including the space between cards.
    await page.getByLabel('Duration').selectOption('0')
    for (let i = 0; i < 3; i++) await button('Show toast').click()
    const stack = page.locator('.rtf-region:visible')
    const layout = () => stack.evaluate((el) => getComputedStyle(el).display)
    assert.equal(await layout(), 'grid')
    await notice.first().hover()
    assert.equal(await layout(), 'flex')
    const cards = await notice.evaluateAll((elements) =>
      elements.map((el) => el.getBoundingClientRect().toJSON()).sort((a, b) => a.top - b.top),
    )
    assert.equal(cards.length, 3)
    for (const [i, card] of cards.slice(1).entries()) {
      const gap = (cards[i].bottom + card.top) / 2
      assert.ok(gap > cards[i].bottom)
      await page.mouse.move(card.left + card.width / 2, gap, { steps: 8 })
      assert.ok(await stack.evaluate((el) => el.matches(':hover')), 'gap lost stack hover')
      assert.equal(await layout(), 'flex')
    }
    assert.deepEqual(await notice.evaluateAll(all => all.map(el => el.dataset.paused)), ['true', 'true', 'true'])
    // The cards slide to their place when the stack closes.
    await page.mouse.move(1, 1)
    assert.equal(await layout(), 'grid')
    assert.ok(await stack.evaluate(el => el.getAnimations({ subtree: true }).some(a => a.effect.composite === 'add')))
    await page.waitForTimeout(300)
    assert.deepEqual(await notice.evaluateAll(all => all.map(el => el.dataset.paused)), ['false', 'false', 'false'])
    // A tall card behind a short one shows only its edge.
    const edges = await notice.evaluateAll(all => all.map(el => el.getBoundingClientRect().bottom))
    assert.ok(Math.abs(edges[1] - edges[0] - 12) < 1 && Math.abs(edges[2] - edges[0] - 24) < 1, edges.join())
    // A short drag springs back. A flick leaves in its own direction.
    const front = await notice.first().boundingBox()
    const at = { x: front.x + 120, y: front.y + 20 }
    await page.mouse.move(at.x, at.y)
    await page.waitForTimeout(300)
    const target = await notice.first().boundingBox()
    await page.mouse.move(target.x + 120, target.y + 20)
    await page.mouse.down()
    await page.mouse.move(target.x + 160, target.y + 20, { steps: 4 })
    await page.waitForTimeout(120)
    await page.mouse.up()
    assert.equal(await notice.count(), 3)
    assert.equal(await notice.first().evaluate(el => el.style.translate + el.style.opacity), '')
    await notice.first().evaluate((el) => {
      const send = (type, x) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, isPrimary: true, pointerId: 9, clientX: x, clientY: 0 }))
      el.setPointerCapture = () => {}
      send('pointerdown', 200)
      send('pointermove', 170)
      send('pointerup', 170)
    })
    assert.equal(await notice.count(), 2)
    assert.equal(
      await page.locator('.rtf-toast[data-leaving=true]').evaluate(el => el.style.getPropertyValue('--rtf-exit')),
      '-110% 0',
    )
    await page.mouse.move(1, 1)
    await button('Clear all').click()
    await page.locator('.rtf-toast').first().waitFor({ state: 'detached' })
    await page.getByLabel('Duration').selectOption('5000')
    await button('Show toast').click()
    assert.equal(await notice.locator('strong').innerText(), 'Changes saved')
    assert.equal(
      await notice.evaluate((el) => getComputedStyle(el.parentElement).position),
      'fixed',
    )
    await button('Update last').click()
    await notice.getByText('Updated').waitFor()
    await page.keyboard.press('F8')
    assert.equal(await page.evaluate(() => document.activeElement.className), 'rtf-close')
    await page.keyboard.press('Escape')
    await notice.waitFor({ state: 'detached' })
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Update last')
    await page.getByLabel('Direction').selectOption('rtl')
    await button('Manager top-left').click()
    await button('Error').click()
    await button('Show toast').click()
    assert.equal(await page.getByRole('alert').innerText(), 'ارسال ناموفق بود')
    assert.equal(await notice.evaluate((el) => getComputedStyle(el).direction), 'rtl')
    await button('Clear all').click()
    await page.locator('.rtf-toast').first().waitFor({ state: 'detached' })
    await button('Promise').click()
    await button('Show toast').click()
    await notice.getByText('در حال ذخیره…').waitFor()
    await notice.getByText('ذخیره شد').waitFor()
    assert.equal(await notice.count(), 1)
    await button('Clear all').click()
    await page.locator('.rtf-toast').first().waitFor({ state: 'detached' })
    await button('Info').click()
    await page.getByLabel('Duration').selectOption('2000')
    await button('Show toast').click()
    await notice.hover()
    await page.waitForTimeout(2100)
    assert.equal(await notice.count(), 1)
    await page.mouse.move(600, 500)
    await notice.waitFor({ state: 'detached' })
    await page.getByLabel('Direction').selectOption('ltr')
    await button('Confirm').click()
    await page.getByLabel('Body', { exact: true }).fill('This replaces your previous draft.')
    await page.getByLabel('Custom SVG icon').check()
    await page.getByLabel('Theme').selectOption('Midnight')
    await page.getByLabel('Motion').selectOption('pop')
    await button('Show toast').click()
    assert.equal(
      await notice.evaluate((el) => getComputedStyle(el).backgroundColor),
      'rgb(23, 35, 60)',
    )
    assert.equal(await notice.getAttribute('data-motion'), 'pop')
    assert.equal(await notice.locator('.rtf-detail').innerText(), 'This replaces your previous draft.')
    await notice.locator('.rtf-icon img').evaluate(img => img.decode())
    await button('Save').click()
    await page.locator('output').getByText('Confirmed').waitFor()
    await page.locator('.rtf-toast').first().waitFor({ state: 'detached' })
    await button('Show toast').click()
    await button('Cancel').click()
    await page.locator('output').getByText('Cancelled').waitFor()
    await page.locator('.rtf-toast').first().waitFor({ state: 'detached' })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await button('Show toast').click()
    assert.equal(await notice.evaluate((el) => getComputedStyle(el).animationName), 'none')
    await page.keyboard.press('F8')
    await page.keyboard.press('Escape')
    await notice.waitFor({ state: 'detached' })
    await button('Success').click()
    await page.getByLabel('Duration').selectOption('0')
    await page.getByLabel('Visible limit').selectOption('1')
    await page.getByLabel('HTML message').check()
    await page.getByLabel('HTML body').fill('<strong class="bad">Ready</strong><br><em>Now</em><img src="bad"><script>bad</script>')
    await button('This toast center').click()
    await page.getByRole('group', {name:'This toast only', exact:true}).getByLabel('Full width').check()
    await button('Show toast').click()
    const center = page.locator('.rtf-region[data-position=center]')
    assert.equal(await center.locator('.rtf-detail strong').innerText(), 'Ready')
    assert.equal(await center.locator('.rtf-detail strong').getAttribute('class'), null)
    assert.equal(await center.locator('.rtf-detail img, .rtf-detail script').count(), 0)
    assert.ok((await center.locator('.rtf-toast').boundingBox()).width > 1000)
    await button('Use manager settings').click()
    await button('Show toast').click()
    assert.equal(await page.locator('.rtf-region').count(), 2)
    assert.equal(await page.locator('[data-position=top-left] .rtf-toast').getAttribute('data-full'), 'false')
    await button('Clear all').click()
    await page.getByLabel('HTML message').uncheck()
    for (const manager of ['pnpm', 'Yarn', 'Bun', 'npm']) {
      await button(manager).click()
      assert.ok(
        (await page.locator('#docs pre').first().innerText()).startsWith(
          manager.toLowerCase() + ' ',
        ),
      )
    }
    for (const width of [320, 390, 820, 1280]) {
      await page.setViewportSize({ width, height: 820 })
      const variantOffset = () => page.locator('.demo .variants').evaluate((row) =>
        row.getBoundingClientRect().top - row.closest('.demo').getBoundingClientRect().top,
      )
      const top = await variantOffset()
      for (const variant of ['Promise', 'Success', 'Confirm']) {
        await button(variant).click()
        assert.equal(await variantOffset(), top, `${framework}: ${variant} moved the controls at ${width}px`)
      }
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        'overflow at ' + width,
      )
    }
    assert.deepEqual(errors, [])
    await page.close()

    // A click on × gives the focus back and doesn't hold the other cards.
    const clicks = await browser.newPage({ hasTouch: true })
    clicks.setDefaultTimeout(6000)
    await clicks.goto(server.resolvedUrls.local[0])
    await clicks.getByLabel('Framework').selectOption(framework)
    const show = clicks.getByRole('button', { name: 'Show toast', exact: true })
    const open = clicks.locator('.rtf-toast[data-leaving=false]')
    await clicks.getByLabel('Duration').selectOption('2000')
    await show.click()
    await show.click()
    const typing = clicks.getByLabel('Duration')
    await typing.focus()
    await open.first().hover()
    await clicks.waitForTimeout(300)
    await open.first().locator('.rtf-close').click()
    assert.equal(await open.count(), 1)
    assert.ok(await typing.evaluate(el => el === document.activeElement), 'the click kept the focus')
    await clicks.mouse.move(1, 1)
    await open.waitFor({ state: 'detached' })
    // A tap holds a card only while the finger is down.
    await show.click()
    await clicks.waitForTimeout(300)
    await open.tap()
    assert.equal(await open.getAttribute('data-paused'), 'false')
    await open.waitFor({ state: 'detached' })
    // A card on its way in doesn't make the region scroll, and only three cards draw a stack.
    await clicks.getByLabel('Duration').selectOption('0')
    await clicks.getByLabel('Visible limit').selectOption('5')
    for (let i = 0; i < 5; i++) await show.click()
    assert.equal(await clicks.locator('.rtf-region[data-scrolls]').count(), 0)
    await clicks.mouse.move(1, 1)
    assert.deepEqual(
      await open.evaluateAll(all => all.map(el => getComputedStyle(el).opacity === '0' && el.dataset.depth === '3')),
      [false, false, false, true, true],
    )
    await clicks.close()
    console.log(
      framework,
      'Passed toast lifecycle, keyboard, RTL, promise, hover and layout checks',
    )
  }
} finally {
  await browser.close()
  server.httpServer.close()
}
