// Run against Vite dev or set SITE to a local production preview.
import puppeteer from 'puppeteer-core'
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'

const url = process.env.SITE || 'http://127.0.0.1:5173/'
const replay = url + '?intro=1'
const options = process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {channel: 'chrome'}
const browser = await puppeteer.launch(options)
const errors = []

async function pageWith(viewport) {
  const page = await browser.newPage()
  await page.setViewport(viewport)
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
  page.setDefaultTimeout(6600)
  return page
}

async function ready(page) {
  await page.waitForSelector('#start:not([open])')
  await page.waitForSelector('#tour.ready')
  assert.equal(await page.$('dialog[open]'), null)
}

async function moved(page, number) {
  await page.waitForFunction(n => {
    const tour = document.querySelector('#tour')
    return Number(tour.dataset.zone) === n - 1 && tour.querySelector('.tour-wipe').style.transform.includes('102%')
  }, {}, number)
  assert.equal(await page.$eval('.tour-actions a', a => a.hash), '#zone-' + number)
}

const fill = page => page.$eval('#tour [aria-current=true]', button => button.style.getPropertyValue('--fill'))

async function auto() {
  const p = await pageWith({width: 1366, height: 768})
  await p.goto(url)
  await p.waitForSelector('#start[open].painting')
  assert.equal((await p.$$('#start .reel canvas')).length, 3)
  assert.equal(await p.$('#start .tour-art'), null)
  assert.equal(await p.$eval('#start', el => getComputedStyle(el).animationDuration), '2.1s')
  await ready(p)
  await p.waitForSelector('#tour .tour-art.live')
  const stats = await p.evaluate(async () => {
    const carousel = document.querySelector('#tour')
    const log = []
    const start = performance.now()
    while (log.length < 5 && performance.now() - start < 30000) {
      const now = performance.now()
      const zone = Number(carousel.dataset.zone)
      const fill = Number(carousel.querySelector('[aria-current=true]').style.getPropertyValue('--fill'))
      if (fill > 0 && zone !== log.at(-1)?.zone) {
        log.push({zone, name: carousel.querySelector('h1').textContent, start: now - fill * 5000})
      }
      if (fill === 1 && !log.at(-1)?.end) log.at(-1).end = now
      await new Promise(requestAnimationFrame)
    }
    return log.slice(0, -1).map(({zone, name, start, end}, i) => ({
      zone, name, hold: Math.round(end - start), cut: Math.round(log[i + 1].start - end)
    }))
  })
  console.table(stats)
  assert.deepEqual(stats.map(s => s.name), ['Time Rift', 'Interstellar Adventure', 'Detective Base', 'Noah’s Ark'])
  for (const s of stats) {
    assert.ok(Math.abs(s.hold - 5000) < 180)
    assert.ok(s.cut > 640 && s.cut < 1450)
  }
  assert.equal(await p.$eval('#tour', el => el.dataset.zone), '0')
  await p.hover('.tour-actions a')
  const hovered = await fill(p)
  await wait(350)
  assert.equal(await fill(p), hovered)
  await p.mouse.move(1000, 250)
  await wait(220)
  assert.notEqual(await fill(p), hovered)
  await p.click('.view')
  await p.waitForSelector('dialog[aria-label="Gallery"][open]')
  const frozen = await fill(p)
  await p.keyboard.press('ArrowRight')
  await wait(300)
  assert.equal(await fill(p), frozen)
  await p.keyboard.press('Escape')
  await p.waitForSelector('dialog[aria-label="Gallery"]:not([open])')
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await wait(300)
  const hidden = await fill(p)
  await wait(400)
  assert.equal(await fill(p), hidden)
  await p.goto(url)
  assert.equal(await p.$('#start[open]'), null)
  await ready(p)
  await p.close()
}

async function interaction() {
  const p = await pageWith({width:1440, height:900, deviceScaleFactor:2})
  await p.goto(replay)
  await p.click('.tour-skip')
  await ready(p)
  await p.click('.tour-autoplay')
  await p.waitForSelector('.tour-art.live')
  const paused = await fill(p)
  await wait(5100)
  assert.equal(await fill(p), paused)
  await p.mouse.click(1030, 360)
  await moved(p, 2)
  await p.click('.tour-back')
  await moved(p, 1)
  await p.keyboard.press('ArrowLeft')
  await moved(p, 4)
  await p.keyboard.press('ArrowRight')
  await moved(p, 1)
  await p.click('.tour-track button:nth-child(3)')
  await moved(p, 3)
  await p.click('.tour-next')
  await moved(p, 4)
  await p.click('.tour-next')
  await moved(p, 1)
  await p.click('.tour-actions a')
  await p.waitForSelector('[data-filter="1"][aria-pressed=true]')
  await p.goto(replay)
  await p.keyboard.press('Escape')
  await ready(p)
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion', value:'reduce'}])
  await p.goto(replay)
  await ready(p)
  assert.equal(await p.$eval('.tour-autoplay', el => el.title), 'Play tour')
  await p.click('.tour-next')
  assert.equal(await p.$eval('#tour', el => el.dataset.zone), '1')
  await p.emulateMediaFeatures([])
  await p.goto(replay + '#main')
  await ready(p)
  await p.close()
  console.log('Brush skip, pause, navigation, gallery, reduced motion and deep links passed')
}

async function regularCanvas() {
  const p = await pageWith({width:1512, height:850, deviceScaleFactor:2})
  await p.evaluateOnNewDocument(() => {
    HTMLCanvasElement.prototype.transferControlToOffscreen = undefined
    window.OffscreenCanvas = undefined
  })
  await p.goto(url + '#main')
  await ready(p)
  await p.waitForSelector('.tour-art.live canvas')
  await p.click('.tour-autoplay')
  await p.click('.tour-next')
  await moved(p, 2)
  assert.ok(await p.$eval('.tour-art.live canvas', c => {
    const center = c.getContext('2d').getImageData(c.width/2, c.height/2, 1, 1)
    return c.width > c.clientWidth && center.data[3] > 0
  }))
  await p.close()
  console.log('Main-thread WebGL and high-density display passed')
}

async function fallback() {
  const p = await pageWith({width:1280, height:720})
  await p.evaluateOnNewDocument(() => {
    HTMLCanvasElement.prototype.transferControlToOffscreen = undefined
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : original.call(this, type, ...args)
    }
  })
  await p.goto(url + '#main')
  await ready(p)
  await p.click('.tour-autoplay')
  for (const number of [1, 2, 3, 4]) {
    if (number !== 1) {
      await p.click('.tour-next')
      await moved(p, number)
    }
    await p.waitForFunction(n => {
      const poster = document.querySelector('.tour-art img')
      return poster.src.endsWith('zone-' + n + '.webp') && poster.complete && poster.naturalWidth > 0
    }, {}, number)
    for (const [width, height] of [[1280,620], [1366,768], [1440,900], [1920,1080]]) {
      await p.setViewport({width, height})
      await p.evaluate(() => window.scrollTo(0,0))
      const problems = await p.evaluate(() => {
        const hero = document.querySelector('#tour')
        const bounds = hero.getBoundingClientRect()
        const clipped = [...hero.querySelectorAll('button,.tour-actions a,h1,.tour-art img')].filter(el => {
          const r = el.getBoundingClientRect()
          return r.left < -1 || r.top < bounds.top - 1 || r.right > innerWidth + 1 || r.bottom > bounds.bottom + 1 || r.width < 24
        }).map(el => el.className || el.tagName)
        if (document.documentElement.scrollWidth > innerWidth + 1) clipped.push('horizontal overflow')
        return clipped
      })
      assert.deepEqual(problems, [], number + ' @ ' + width + 'x' + height + ': ' + problems)
    }
  }
  await p.close()
  console.log('Fallback images and responsive layouts passed')
}
try {
  await auto()
  await interaction()
  await regularCanvas()
  await fallback()
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
