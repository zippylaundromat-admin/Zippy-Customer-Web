import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

async function dismissLocation(page: Page) {
  const location = page.getByRole('dialog', { name: 'Fresh care, near you.' })
  if (await location.isVisible())
    await location.getByRole('button', { name: 'Close dialog' }).click()
}
async function enterDetails(page: Page) {
  const dialog = page.getByRole('dialog', { name: 'Welcome to Zippy' })
  await dialog.getByLabel('Full name').fill('Aarav Sharma')
  await dialog.getByLabel('Mobile number').fill('9876543210')
  await dialog.getByRole('button', { name: 'Continue to verification' }).click()
}
async function verify(page: Page) {
  await page.getByLabel('Verification code').fill('123456')
  await page.getByRole('button', { name: 'Verify & continue booking' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
}

test('direct booking requires verified login and keeps login across reloads', async ({
  page,
}) => {
  await page.goto('/book?address=home')
  await dismissLocation(page)
  await expect(
    page.getByRole('heading', { name: 'What needs a fresh start?' }),
  ).toHaveCount(0)
  await page.getByRole('button', { name: 'Continue to verification' }).click()
  await expect(page.getByRole('alert')).toContainText('full name')
  await page.getByLabel('Full name', { exact: true }).fill('Aarav Sharma')
  await page.getByLabel('Mobile number', { exact: true }).fill('1234567890')
  await page.getByRole('button', { name: 'Continue to verification' }).click()
  await expect(page.getByRole('alert')).toContainText('valid 10-digit')
  await enterDetails(page)
  await expect(page.getByLabel('Verification code')).toBeFocused()
  await page.getByLabel('Verification code').fill('000000')
  await page.getByRole('button', { name: 'Verify & continue booking' }).click()
  await expect(page.getByRole('alert')).toContainText('Incorrect OTP')
  await expect(page.locator('.booking-form-card')).toHaveCount(0)
  await page.getByRole('button', { name: 'Edit name or mobile number' }).click()
  await expect(page.getByLabel('Full name', { exact: true })).toHaveValue(
    'Aarav Sharma',
  )
  await enterDetails(page)
  await verify(page)
  await expect(page).toHaveURL(/\/book\?address=home$/)
  await expect(
    page.getByRole('heading', { name: 'What needs a fresh start?' }),
  ).toBeVisible()
  await page.reload()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.locator('.booking-form-card')).toBeVisible()
  await page.goto('/')
  await page
    .getByRole('link', { name: 'Book Now', exact: true })
    .first()
    .click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.locator('.booking-form-card')).toBeVisible()
})

test('login preserves basket and coupon and completes an authenticated booking', async ({
  page,
}) => {
  await page.goto('/')
  await dismissLocation(page)
  await page
    .getByRole('button', { name: 'Add Wash & Fold', exact: true })
    .click()
  await page.getByRole('link', { name: 'Use ZIPPY30', exact: true }).click()
  await enterDetails(page)
  await verify(page)
  await expect(page.getByLabel('Wash & Fold quantity')).toHaveText('1')
  await expect(page.locator('.coupon-status')).toContainText('ZIPPY30 applied')
  await page.getByRole('button', { name: 'Continue to pickup' }).click()
  await expect(page.getByLabel('Full name', { exact: true })).toHaveValue(
    'Aarav Sharma',
  )
  await expect(
    page.getByRole('textbox', { name: /Mobile number/ }),
  ).toHaveValue('9876543210')
  await page
    .getByRole('button', { name: 'Branch drop-off', exact: true })
    .click()
  const dateInput = page.getByLabel('Drop-off date')
  const date = await dateInput.inputValue()
  const chosen = new Date(`${date}T12:00:00+05:30`)
  if (chosen.getUTCDay() === 0) chosen.setUTCDate(chosen.getUTCDate() + 1)
  await dateInput.fill(chosen.toISOString().slice(0, 10))
  await page.getByLabel('Preferred window (IST)').selectOption('morning')
  await page
    .getByRole('button', { name: 'Review booking', exact: true })
    .click()
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Confirm demo booking' }).click()
  await expect(
    page.getByRole('heading', { name: 'A fresh start, all set.' }),
  ).toBeVisible()
})

test('closing login leaves booking inaccessible', async ({ page }) => {
  await page.goto('/book')
  await dismissLocation(page)
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL('/')
  await page.goto('/book')
  await expect(
    page.getByRole('dialog', { name: 'Welcome to Zippy' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Close dialog' }).click()
  await expect(page).toHaveURL('/')
})

for (const width of [320, 390, 768, 1440]) {
  test(`login popup fits ${width}px and passes accessibility checks`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 740 })
    await page.goto('/book')
    await dismissLocation(page)
    for (const step of ['details', 'otp']) {
      if (step === 'otp') await enterDetails(page)
      const dialog = page.getByRole('dialog')
      const box = await dialog.boundingBox()
      expect(box!.x).toBeGreaterThanOrEqual(0)
      expect(box!.x + box!.width).toBeLessThanOrEqual(width)
      expect(
        await dialog.evaluate(
          (element) => element.scrollWidth <= element.clientWidth,
        ),
      ).toBe(true)
      expect(
        (await new AxeBuilder({ page }).include('dialog').analyze()).violations,
      ).toEqual([])
      await page.screenshot({ path: `test-results/login-${step}-${width}.png` })
    }
  })
}
