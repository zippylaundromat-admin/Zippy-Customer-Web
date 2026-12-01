import { test, expect, type Page } from '@playwright/test'
import { prepareCustomerSession } from './helpers/session'

async function checkCompoundField(page: Page, selector: string) {
  const field = page.locator(selector)
  await expect(field).toBeVisible()
  const input = field.locator('input')
  const surface = await field.evaluate((element) => {
    const input = element.querySelector('input')!
    const outer = element.getBoundingClientRect()
    const inner = input.getBoundingClientRect()
    const style = getComputedStyle(input)
    return {
      outerBorder: getComputedStyle(element).borderTopWidth,
      innerBorders: [
        style.borderTopWidth,
        style.borderRightWidth,
        style.borderBottomWidth,
        style.borderLeftWidth,
      ],
      margin: style.marginTop,
      contained:
        inner.x >= outer.x &&
        inner.right <= outer.right + 1 &&
        inner.y >= outer.y &&
        inner.bottom <= outer.bottom + 1,
      fontSize: parseFloat(style.fontSize),
    }
  })
  expect(surface.outerBorder).toBe('1px')
  expect(surface.innerBorders).toEqual(['0px', '0px', '0px', '0px'])
  expect(surface.margin).toBe('0px')
  expect(surface.contained).toBe(true)
  expect(surface.fontSize).toBeGreaterThanOrEqual(16)
  await input.focus()
  expect(
    await field.evaluate((element) => getComputedStyle(element).outlineStyle),
  ).toBe('solid')
  await input.fill('9876543210')
  await expect(input).toHaveValue('9876543210')
}

for (const width of [320, 390, 768, 1440]) {
  test(`profile and booking fields have a single border at ${width}px`, async ({
    page,
  }, testInfo) => {
    await prepareCustomerSession(page)
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/profile')
    if (width <= 390) {
      const brand = await page.locator('.site-header .brand').boundingBox()
      const actions = await page.locator('.header-actions').boundingBox()
      expect(
        Math.abs(
          brand!.y + brand!.height / 2 - (actions!.y + actions!.height / 2),
        ),
      ).toBeLessThan(2)
    }
    await checkCompoundField(page, '.customer-form .phone-field')
    await page.screenshot({
      path: testInfo.outputPath(`profile-${width}.png`),
      fullPage: true,
    })
    await page.goto('/book')
    await page
      .getByRole('button', { name: 'Add one Wash & Fold', exact: true })
      .click()
    await page.getByRole('button', { name: 'Continue to pickup' }).click()
    await checkCompoundField(page, '.form-fields .phone-field')
    await page.screenshot({
      path: testInfo.outputPath(`booking-fields-${width}.png`),
      fullPage: true,
    })
    await page.goto('/addresses')
    await page
      .getByRole('button', { name: 'Add an address', exact: true })
      .click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    expect(
      await dialog.evaluate(
        (element) => element.scrollWidth <= element.clientWidth,
      ),
    ).toBe(true)
    await dialog.getByLabel('Mobile number').fill('9876543210')
    await expect(dialog.getByLabel('Mobile number')).toHaveValue('9876543210')
  })
}

test('login phone field shares the compound field styling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('/book')
  await page
    .getByRole('dialog', { name: 'Fresh care, near you.' })
    .getByRole('button', { name: 'Close dialog' })
    .click()
  await checkCompoundField(page, '.login-phone')
})
