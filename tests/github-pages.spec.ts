import { test, expect, type Page } from '@playwright/test'
import { prepareCustomerSession } from './helpers/session'

function route(baseURL: string | undefined, path = '') {
  return new URL(path, baseURL!).href
}
async function dismissLocation(page: Page) {
  await page
    .getByRole('dialog', { name: 'Fresh care, near you.' })
    .getByRole('button', { name: 'Close dialog' })
    .click()
}

test('all website images and routes work under the deployment base', async ({
  page,
  baseURL,
}) => {
  test.setTimeout(90000)
  await prepareCustomerSession(page)
  const failures: string[] = []
  page.on('pageerror', (error) => failures.push(error.message))
  page.on('response', (response) => {
    if (
      response.status() >= 400 &&
      /\.(jpg|png|svg|woff2|css|js)(\?|$)/.test(response.url())
    )
      failures.push(`${response.status()} ${response.url()}`)
  })
  for (const path of [
    '',
    'services',
    'pricing',
    'categories',
    'locations',
    'book',
    'account',
    'orders',
    'orders/LN-2048',
    'orders/LN-2048/tracking',
    'orders/LN-2048/invoice',
    'profile',
    'addresses',
    'wallet',
    'notifications',
    'reviews',
    'support',
    'settings',
    'security-privacy',
    'offers',
    'membership',
    'referrals',
    'contact',
    'about',
    'legal',
    'privacy',
    'terms',
    'information',
    'cart',
  ]) {
    await page.goto(route(baseURL, path))
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    const images = await page.evaluate(async () => {
      await Promise.all(
        [...document.images].map((image) => {
          image.loading = 'eager'
          return image.decode().catch(() => undefined)
        }),
      )
      return [...document.images].map((image) => ({
        src: image.src,
        loaded: image.naturalWidth > 0,
      }))
    })
    for (const image of images) {
      expect(image.loaded, image.src).toBe(true)
      expect(image.src.startsWith(route(baseURL, 'images/')), image.src).toBe(
        true,
      )
    }
    for (const href of await page
      .locator('a[href]')
      .evaluateAll((links) =>
        links.map((link) => (link as HTMLAnchorElement).href),
      )) {
      if (new URL(href).origin === new URL(baseURL!).origin)
        expect(href.startsWith(baseURL!), href).toBe(true)
    }
  }
  expect(failures).toEqual([])
})

test('manual location selection opens Services and remembers the selected branch', async ({
  page,
  baseURL,
}) => {
  await page.goto(route(baseURL))
  await page
    .getByRole('button', { name: 'Select Manually', exact: true })
    .click()
  await page.getByLabel('Service city', { exact: true }).selectOption('Pune')
  const selected = await page.getByLabel('Your branch').inputValue()
  await page
    .getByRole('button', { name: 'Use this location', exact: true })
    .click()
  await expect(page).toHaveURL(route(baseURL, 'services'))
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Good care.',
  )
  await expect(
    page.getByRole('link', { name: 'Back to Zippy', exact: true }),
  ).toHaveCount(0)
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem('zippy.location-choice.v1')!).branchId,
    ),
  ).toBe(selected)
  await page.reload()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Good care.',
  )
})

test('successful geolocation opens Services directly', async ({
  page,
  context,
  baseURL,
}) => {
  await context.grantPermissions(['geolocation'])
  await context.setGeolocation({
    latitude: 12.9719,
    longitude: 77.6412,
    accuracy: 25,
  })
  await page.goto(route(baseURL))
  await page
    .getByRole('button', { name: 'Allow Location', exact: true })
    .click()
  await expect(page).toHaveURL(route(baseURL, 'services'))
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem('zippy.location-choice.v1')!).branchId,
    ),
  ).toBe('demo-indiranagar')
})

test('branch selection opens Services without losing selected care', async ({
  page,
  baseURL,
}) => {
  await prepareCustomerSession(page)
  await page.goto(route(baseURL))
  await page
    .getByRole('button', { name: 'Add Wash & Fold', exact: true })
    .click()
  await page.getByLabel('Select service city').selectOption('Pune')
  await page
    .getByRole('button', { name: 'Select this branch', exact: true })
    .first()
    .click()
  await expect(page).toHaveURL(route(baseURL, 'services'))
  await expect(
    page.getByRole('link', { name: 'Review booking (1)', exact: true }),
  ).toBeVisible()
  await page
    .getByRole('link', { name: 'Review booking (1)', exact: true })
    .click()
  await page.getByRole('button', { name: 'Continue to pickup' }).click()
  await expect(
    page.getByRole('combobox', { name: 'Service city', exact: true }),
  ).toHaveValue('Pune')
  await page.getByLabel('Processing branch').selectOption({ index: 0 })
  await expect(page).toHaveURL(route(baseURL, 'book'))
  await expect(page.getByLabel('Full name', { exact: true })).toHaveValue(
    'Test Customer',
  )
})

test('login and booking complete under the deployment base', async ({
  page,
  baseURL,
}) => {
  await page.goto(route(baseURL, 'book'))
  await dismissLocation(page)
  await page.getByLabel('Full name', { exact: true }).fill('Pages Customer')
  await page.getByLabel('Mobile number', { exact: true }).fill('9876543210')
  await page.getByRole('button', { name: 'Continue to verification' }).click()
  await page.getByLabel('Verification code').fill('123456')
  await page.getByRole('button', { name: 'Verify & continue booking' }).click()
  await page
    .getByRole('button', { name: 'Add one Wash & Fold', exact: true })
    .click()
  await page.getByRole('button', { name: 'Continue to pickup' }).click()
  await page
    .getByRole('button', { name: 'Branch drop-off', exact: true })
    .click()
  const input = page.getByLabel('Drop-off date')
  const date = new Date(`${await input.inputValue()}T12:00:00+05:30`)
  if (date.getUTCDay() === 0) date.setUTCDate(date.getUTCDate() + 1)
  await input.fill(date.toISOString().slice(0, 10))
  await page.getByLabel('Preferred window (IST)').selectOption('morning')
  await page
    .getByRole('button', { name: 'Review booking', exact: true })
    .click()
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Confirm demo booking' }).click()
  await expect(
    page.getByRole('heading', { name: 'A fresh start, all set.' }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Track order', exact: true }).click()
  await expect(page).toHaveURL(
    new RegExp(`${new URL(baseURL!).pathname}orders/.*/tracking$`),
  )
  await expect(page.locator('.order-timeline')).toBeVisible()
})
