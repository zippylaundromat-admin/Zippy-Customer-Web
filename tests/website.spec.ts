import { prepareCustomerSession } from './helpers/session'
import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await prepareCustomerSession(page)
})

test('home sections, local assets, and responsive layouts', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 950 })
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Fresh clothes.',
    )
    for (const id of [
      'services',
      'how-it-works',
      'pricing',
      'offers',
      'locations',
      'testimonials',
      'faq',
    ]) {
      await expect(page.locator(`#${id}`)).toBeAttached()
    }
    await page.evaluate(async () => {
      await Promise.all(
        [...document.images].map((image) => {
          image.loading = 'eager'
          return image.decode().catch(() => undefined)
        }),
      )
    })
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true)
    expect(
      await page.evaluate(() =>
        [...document.images]
          .filter((image) => image.naturalWidth === 0)
          .map((image) => image.src),
      ),
    ).toEqual([])
    if (width === 1440 || width === 390) {
      await page.screenshot({
        path: `test-results/zippy-home-${width}.png`,
        fullPage: true,
        animations: 'disabled',
      })
    }
  }
  expect(errors).toEqual([])
})

test('pricing and locations work with mobile navigation and authenticated drop-off', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await page
    .getByRole('navigation', { name: 'Mobile navigation' })
    .getByRole('link', { name: 'Pricing', exact: true })
    .click()
  await expect(
    page.getByRole('navigation', { name: 'Mobile navigation' }),
  ).toHaveCount(0)
  await page.getByRole('button', { name: 'Ironing', exact: true }).click()
  await page
    .getByRole('button', { name: 'Add Shirt / T-Shirt', exact: true })
    .click()
  await page
    .getByRole('combobox', { name: 'Select service city' })
    .selectOption('Pune')
  await page
    .getByRole('button', { name: 'Select this branch', exact: true })
    .first()
    .click()
  await page.getByRole('link', { name: 'Review booking (1)' }).click()
  await expect(
    page.getByRole('heading', { name: 'Let’s take laundry off your list.' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Continue to pickup' }).click()
  await page
    .getByRole('button', { name: 'Branch drop-off', exact: true })
    .click()
  await page.getByRole('textbox', { name: 'Full name' }).fill('Demo Guest')
  await page.getByRole('textbox', { name: 'Mobile number' }).fill('9876543210')
  await expect(page.getByLabel('Service city')).toHaveValue('Pune')
  // Use a future non-Sunday inside the current 30-day service window.
  const current = await page.getByLabel('Drop-off date').inputValue()
  const chosen = new Date(`${current}T12:00:00+05:30`)
  if (chosen.getUTCDay() === 0) chosen.setUTCDate(chosen.getUTCDate() + 1)
  const chosenDate = chosen.toISOString().slice(0, 10)
  await page.getByLabel('Drop-off date').fill(chosenDate)
  await page.getByLabel('Preferred window (IST)').selectOption('morning')
  await page
    .getByRole('button', { name: 'Review booking', exact: true })
    .click()
  await expect(
    page.getByRole('heading', { name: 'One last look.' }),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Confirm demo booking' }),
  ).toBeDisabled()
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Confirm demo booking' }).click()
  await expect(
    page.getByRole('heading', { name: 'A fresh start, all set.' }),
  ).toBeVisible()
  await expect(page.locator('.receipt-details')).toContainText(
    'Shirt / T-Shirt × 1 pc',
  )
  await expect(page.locator('.receipt-details')).toContainText('₹31')
  await expect(page.locator('.confirmation-card')).toContainText(
    'No pickup has been scheduled',
  )
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true)
  await page.screenshot({
    path: 'test-results/zippy-confirmation-mobile.png',
    fullPage: true,
    animations: 'disabled',
  })
})

test('authenticated pickup validates coupons and rechecks unavailable schedule', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('/book')
  await expect(
    page.getByRole('button', { name: 'Continue to pickup' }),
  ).toBeDisabled()
  for (let i = 0; i < 4; i++)
    await page
      .getByRole('button', { name: 'Add one Dry Cleaning', exact: true })
      .click()
  await page.getByLabel('Have a little extra savings?').fill('DRYCLEAN150')
  await page.getByRole('button', { name: 'Apply', exact: true }).click()
  await expect(page.locator('.bill-total')).toContainText('₹465')
  await page
    .getByRole('button', { name: 'Add one Wash & Fold', exact: true })
    .click()
  await expect(page.locator('.coupon-status')).toContainText(
    'dry cleaning only',
  )
  await page
    .getByRole('button', { name: 'Remove one Wash & Fold', exact: true })
    .click()
  await expect(page.locator('.coupon-status')).toContainText(
    'DRYCLEAN150 applied',
  )
  await page.getByRole('button', { name: 'Continue to pickup' }).click()
  await page.getByLabel('Full name').fill('Demo Pickup Guest')
  await page.getByLabel('Mobile number').fill('9876543210')
  await page
    .getByLabel('Pickup address')
    .fill('24, 12th Main Road, Indiranagar, Bengaluru')
  await page.getByLabel('PIN code', { exact: true }).fill('560038')
  const initial = await page
    .getByLabel('Pickup date', { exact: true })
    .inputValue()
  const sunday = new Date(`${initial}T12:00:00+05:30`)
  while (sunday.getUTCDay() !== 0) sunday.setUTCDate(sunday.getUTCDate() + 1)
  await page
    .getByLabel('Pickup date', { exact: true })
    .fill(sunday.toISOString().slice(0, 10))
  await expect(
    page.getByRole('status').filter({ hasText: 'No windows' }),
  ).toBeVisible()
  const nextDay = new Date(sunday)
  nextDay.setUTCDate(nextDay.getUTCDate() + 1)
  await page
    .getByLabel('Pickup date', { exact: true })
    .fill(nextDay.toISOString().slice(0, 10))
  await page.getByLabel('Preferred window (IST)').selectOption('morning')
  await page
    .getByRole('button', { name: 'Review booking', exact: true })
    .click()
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Confirm demo booking' }).click()
  await expect(
    page.getByRole('heading', { name: 'A fresh start, all set.' }),
  ).toBeVisible()
  await expect(page.locator('.receipt-details')).toContainText('₹465')
  await expect(page.locator('.receipt-details')).toContainText('560038')
  expect(
    await page.evaluate(() => ({
      local: Object.keys(localStorage),
      session: Object.keys(sessionStorage),
    })),
  ).toEqual({
    local: ['zippy.location-choice.v1'],
    session: ['zippy.login.v1'],
  })
  await page.reload()
  await expect(
    page.getByRole('button', { name: 'Continue to pickup' }),
  ).toBeDisabled()
})
