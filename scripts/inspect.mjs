import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const browser = await chromium.launch({ headless: true })
const output = join(tmpdir(), 'noturn-inspection')
await mkdir(output, { recursive: true })
try {
  for (const width of [1440, 768, 375]) {
    const page = await browser.newPage({ viewport: { width, height: width === 1440 ? 900 : 850 }, reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto('http://localhost:5190/', { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: join(output, `hero-${width}.png`) })
    await page.screenshot({ path: join(output, `page-${width}.png`), fullPage: true })
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
      brokenImages: [...document.images].filter(image => !image.complete || image.naturalWidth === 0).length,
    }))
    if (width === 375) {
      await page.getByRole('button', { name: 'Index' }).click()
      await page.getByRole('navigation', { name: 'Collection index' }).getByRole('link', { name: /Scent Notes/ }).click()
    } else {
      await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Scent Notes' }).click()
    }
    await page.getByRole('button', { name: /Oud/ }).click()
    const selected = await page.getByRole('button', { name: /Oud/ }).getAttribute('aria-pressed')
    console.log(width, { ...dimensions, selected, hash: new URL(page.url()).hash, errors })
    if (dimensions.content > width || dimensions.brokenImages || selected !== 'true' || errors.length) process.exitCode = 1
    await page.close()
  }
  console.log('Screenshots:', output)
} finally {
  await browser.close()
}
