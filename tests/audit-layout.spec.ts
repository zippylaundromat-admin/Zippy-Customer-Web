import { prepareCustomerSession } from './helpers/session'
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { writeFile } from 'node:fs/promises'

test.beforeEach(async ({ page }) => {
  await prepareCustomerSession(page)
})

const routes = [
  '/',
  '/book',
  '/services',
  '/pricing',
  '/categories',
  '/locations',
  '/account',
  '/orders',
  '/orders/LN-2048',
  '/orders/LN-2048/tracking',
  '/orders/LN-2048/invoice',
  '/profile',
  '/addresses',
  '/wallet',
  '/notifications',
  '/reviews',
  '/support',
  '/settings',
  '/security-privacy',
  '/offers',
  '/membership',
  '/referrals',
  '/contact',
  '/about',
  '/legal',
  '/privacy',
  '/terms',
  '/information',
  '/cart',
  '/orders/missing-order',
  '/not-a-page',
]

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`all website pages render without errors or overflow at ${width}px`, async ({
    page,
  }, testInfo) => {
    test.setTimeout(120000)
    await page.setViewportSize({ width, height: 900 })
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    const failures: string[] = []
    for (const route of routes) {
      const response = await page.goto(route)
      expect(response?.status(), route).toBe(200)
      await expect(page.locator('main')).toBeVisible()
      const heading = page.getByRole('heading', { level: 1 })
      await expect(heading, route).toHaveCount(1)
      const size = await page.evaluate(() => ({
        viewport: innerWidth,
        document: document.documentElement.scrollWidth,
      }))
      if (size.document > size.viewport + 1)
        failures.push(`${route}: ${size.document}px > ${size.viewport}px`)
      const missingImages = await page.evaluate(async () => {
        await Promise.all(
          [...document.images].map((img) => {
            img.loading = 'eager'
            return img.decode().catch(() => undefined)
          }),
        )
        return [...document.images]
          .filter((img) => !img.naturalWidth)
          .map((img) => img.src)
      })
      expect(missingImages, route).toEqual([])
      if (
        [390, 768, 1440].includes(width) &&
        [
          '/',
          '/account',
          '/orders',
          '/orders/LN-2048/invoice',
          '/book',
        ].includes(route)
      ) {
        await page.screenshot({
          path: testInfo.outputPath(
            `${route === '/' ? 'home' : route.replaceAll('/', '-')}-${width}.png`,
          ),
          fullPage: true,
          animations: 'disabled',
        })
      }
    }
    expect(errors).toEqual([])
    expect(failures).toEqual([])
  })
}

for (const width of [390, 1440]) {
  test(`WCAG accessibility across customer and marketing pages at ${width}px`, async ({
    page,
  }, testInfo) => {
    test.setTimeout(180000)
    await page.setViewportSize({ width, height: 950 })
    const findings: {
      route: string
      violations: Awaited<ReturnType<AxeBuilder['analyze']>>['violations']
    }[] = []
    for (const route of routes.filter(
      (r) =>
        ![
          '/pricing',
          '/categories',
          '/information',
          '/orders/missing-order',
          '/not-a-page',
        ].includes(r),
    )) {
      await page.goto(route)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      if (result.violations.length)
        findings.push({ route, violations: result.violations })
    }
    await writeFile(
      testInfo.outputPath(`accessibility-${width}.json`),
      JSON.stringify(findings, null, 2),
    )
    expect(
      findings.map((f) => ({
        route: f.route,
        violations: f.violations.map(
          (v) => `${v.id} (${v.nodes.length} elements)`,
        ),
      })),
    ).toEqual([])
  })
}

for (const width of [320, 768, 1440]) {
  test(`200% text sizing remains readable without page overflow at ${width}px`, async ({
    page,
  }) => {
    test.setTimeout(60000)
    await page.setViewportSize({ width, height: 950 })
    const errors: string[] = []
    for (const route of [
      '/',
      '/book',
      '/account',
      '/orders',
      '/orders/LN-2048/invoice',
      '/wallet',
      '/profile',
      '/addresses',
      '/membership',
    ]) {
      await page.goto(route)
      const text = page.locator('main p').first()
      const before = await text.evaluate((element) =>
        parseFloat(getComputedStyle(element).fontSize),
      )
      await page.addStyleTag({ content: 'html { font-size: 200%; }' })
      const after = await text.evaluate((element) =>
        parseFloat(getComputedStyle(element).fontSize),
      )
      expect(after, route).toBeGreaterThanOrEqual(before * 1.9)
      const size = await page.evaluate(() => ({
        width: innerWidth,
        document: document.documentElement.scrollWidth,
      }))
      if (size.document > size.width + 1)
        errors.push(`${route}: ${size.document}px > ${size.width}px`)
    }
    expect(errors).toEqual([])
  })
}
