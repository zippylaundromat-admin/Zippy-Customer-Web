import { prepareCustomerSession } from './helpers/session'
import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.beforeEach(async ({ page }) => {
  await prepareCustomerSession(page)
})

async function workspace(page: Page, path: string, label: string) {
  await expect(page.locator('.customer-workspace')).toBeVisible()
  const mobile = page.getByRole('combobox', { name: 'Your workspace' })
  if ((page.viewportSize()?.width ?? 1280) <= 980) {
    await expect(mobile).toBeVisible()
    await mobile.selectOption(path)
  } else
    await page
      .getByRole('navigation', { name: 'Customer pages' })
      .getByRole('link', { name: label, exact: false })
      .click()
  await expect(page).toHaveURL(
    new RegExp(path.replaceAll('/', '\\/') + '(?:\\?.*)?$'),
  )
}
async function finishBooking(page: Page, mode: 'pickup' | 'drop' = 'pickup') {
  await page.getByRole('button', { name: 'Continue to pickup' }).click()
  if (mode === 'drop')
    await page
      .getByRole('button', { name: 'Branch drop-off', exact: true })
      .click()
  await page.getByLabel('Full name', { exact: true }).fill('Audit Guest')
  await page.getByRole('textbox', { name: /Mobile number/ }).fill('9876543210')
  if (mode === 'pickup') {
    await page
      .getByRole('textbox', { name: 'Pickup address', exact: true })
      .fill('24, Main Road, Indiranagar, Bengaluru')
    await page.getByLabel('PIN code', { exact: true }).fill('560038')
  }
  const input = page.getByLabel(
    mode === 'pickup' ? 'Pickup date' : 'Drop-off date',
    { exact: true },
  )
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
  return (await page.locator('.receipt-id > span').innerText()).trim()
}
async function pay(
  page: Page,
  method: 'Wallet' | 'Mock online',
  outcome = 'success',
) {
  await page.getByRole('button', { name: 'Pay demo balance' }).click()
  await page
    .getByRole('dialog')
    .getByLabel('Payment method')
    .selectOption(method)
  if (method === 'Mock online')
    await page
      .getByRole('dialog')
      .getByLabel('Mock gateway result')
      .selectOption(outcome)
  await page.getByRole('button', { name: 'Run demo payment' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
}

test('booking connects to Orders, tracking, reviews, notification and PDF invoice', async ({
  page,
}, testInfo) => {
  await page.goto('/book')
  await page
    .getByRole('button', { name: 'Add one Dry Cleaning', exact: true })
    .click()
  const id = await finishBooking(page)
  await page.getByRole('link', { name: 'Track order', exact: true }).click()
  await expect(page).toHaveURL(`/orders/${id}/tracking`)
  await expect(page.locator('.order-timeline .current')).toContainText(
    'Order placed',
  )
  for (let stage = 0; stage < 9; stage++)
    await page.getByRole('button', { name: 'Preview next stage' }).click()
  await expect(
    page.getByRole('button', { name: 'Preview next stage' }),
  ).toHaveCount(0)
  await expect(page.locator('.order-status')).toHaveText('Delivered')
  await page.getByRole('link', { name: 'Share your review' }).click()
  const dialog = page.getByRole('dialog')
  await dialog
    .getByRole('radio', { name: '5 out of 5 for Service', exact: true })
    .check()
  await dialog
    .getByRole('radio', { name: '4 out of 5 for Delivery', exact: true })
    .check()
  await dialog
    .getByRole('radio', {
      name: '5 out of 5 for Overall experience',
      exact: true,
    })
    .check()
  await dialog
    .getByLabel('A few words')
    .fill('Very fresh, carefully packed demo care.')
  await dialog.getByRole('button', { name: 'Save demo review' }).click()
  await expect(dialog).toHaveCount(0)
  const card = page.locator('.review-order-card').filter({ hasText: id })
  await card.getByRole('button', { name: 'View your review' }).click()
  await expect(dialog.locator('blockquote')).toHaveText(
    'Very fresh, carefully packed demo care.',
  )
  await expect(
    dialog.getByRole('button', { name: 'Save demo review' }),
  ).toHaveCount(0)
  await dialog.getByRole('button', { name: 'Close dialog' }).click()
  await workspace(page, '/orders', 'Orders & tracking')
  await page.getByRole('tab', { name: /^Completed/ }).click()
  await page.getByRole('searchbox', { name: 'Search orders' }).fill(id)
  await expect(page.locator('.customer-order-card')).toHaveCount(1)
  await page
    .getByRole('link', { name: 'Bill & Invoice PDF', exact: true })
    .click()
  const downloadEvent = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download invoice PDF' }).click()
  const download = await downloadEvent
  expect(download.suggestedFilename()).toBe(`Zippy-Invoice-${id}.pdf`)
  await download.saveAs(testInfo.outputPath(download.suggestedFilename()))
  const stream = await download.createReadStream()
  const chunks: Buffer[] = []
  for await (const chunk of stream!) chunks.push(Buffer.from(chunk))
  const pdf = Buffer.concat(chunks).toString('ascii')
  expect(pdf).toMatch(/^%PDF-1.4/)
  expect(pdf).toContain(id)
  expect(pdf).toContain('INR 148.00')
  expect(pdf).toContain('%%EOF')
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.invoice-document')).toBeVisible()
  await expect(page.locator('.site-header')).toBeHidden()
  await page.emulateMedia({ media: 'screen' })
  await workspace(page, '/notifications', 'Notifications')
  await expect(
    page
      .locator('.notification-card')
      .filter({ hasText: 'Demo booking received' }),
  ).toContainText(id)
  await page.locator('.header-book').click()
  await page
    .getByRole('button', { name: 'Add one Dry Cleaning', exact: true })
    .click()
  await page.getByLabel('Have a little extra savings?').fill('ZIPPY30')
  await page.getByRole('button', { name: 'Apply', exact: true }).click()
  await expect(page.locator('.coupon-status')).toContainText('first booking')
  await page.getByLabel('Have a little extra savings?').fill('FRESH50')
  await page.getByRole('button', { name: 'Apply', exact: true }).click()
  await expect(page.locator('.coupon-status')).toContainText('Add ₹199')
})

test('wallet dues, top-ups, partial wallet and mock gateway outcomes stay consistent', async ({
  page,
}) => {
  await page.goto('/wallet')
  await page
    .getByRole('button', { name: 'Add demo money', exact: true })
    .click()
  await page.getByRole('dialog').getByLabel('Amount in rupees').fill('0.01')
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Add demo money', exact: true })
    .click()
  await expect(page.locator('.wallet-hero strong')).toHaveText('₹1,176.01')
  await page
    .getByRole('button', { name: 'Pay wallet dues', exact: true })
    .click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Pay ₹349 in demo dues' })
    .click()
  await expect(page.locator('.wallet-hero strong')).toHaveText('₹827.01')
  await page
    .locator('.customer-link-list')
    .getByRole('link')
    .filter({ hasText: 'LN-2048' })
    .first()
    .click()
  await pay(page, 'Wallet')
  await expect(page.locator('.invoice-totals')).toContainText('₹174')
  await expect(
    page.locator('.invoice-totals > div').filter({ hasText: 'Balance due' }),
  ).toContainText('₹175')
  await pay(page, 'Wallet')
  await expect(page.getByRole('status')).toContainText(
    'No eligible wallet credit remains',
  )
  await pay(page, 'Mock online', 'failed')
  await expect(
    page.locator('.invoice-totals > div').filter({ hasText: 'Balance due' }),
  ).toContainText('₹175')
  await pay(page, 'Mock online', 'cancelled')
  await expect(
    page.locator('.invoice-totals > div').filter({ hasText: 'Balance due' }),
  ).toContainText('₹175')
  await pay(page, 'Mock online', 'success')
  await expect(
    page.getByRole('button', { name: 'Pay demo balance' }),
  ).toHaveCount(0)
  await expect(
    page.locator('.invoice-totals > div').filter({ hasText: 'Balance due' }),
  ).toContainText('₹0')
  await workspace(page, '/wallet', 'Wallet & payments')
  await expect(page.locator('.wallet-hero strong')).toHaveText('₹653.01')
  const history = page.locator('.customer-panel').filter({
    has: page.getByRole('heading', { name: 'Mock online payment history' }),
  })
  await expect(history.getByRole('link')).toHaveCount(3)
  await expect(history).toContainText('Failed · no debit')
  await expect(history).toContainText('Cancelled · no debit')
  await expect(history).toContainText('Successful')
  await page.getByRole('button', { name: 'Credits', exact: true }).click()
  await expect(page.locator('.transaction-row')).toHaveCount(5)
})

test('cancellation refunds once and reorder respects current quantity limits', async ({
  page,
}) => {
  await page.goto('/orders/LN-2045')
  await page
    .getByRole('button', { name: 'Cancel demo order', exact: true })
    .click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Cancel demo order', exact: true })
    .click()
  await expect(page.locator('.order-status')).toHaveText('Cancelled')
  await expect(
    page.getByRole('button', { name: 'Cancel demo order', exact: true }),
  ).toHaveCount(0)
  await workspace(page, '/wallet', 'Wallet & payments')
  await expect(page.locator('.wallet-hero strong')).toHaveText('₹1,623')
  await workspace(page, '/orders', 'Orders & tracking')
  await page.getByRole('tab', { name: /^Completed/ }).click()
  await page.getByRole('searchbox', { name: 'Search orders' }).fill('LN-2032')
  await page.getByRole('link', { name: 'Order #LN-2032', exact: true }).click()
  await page.getByRole('button', { name: 'Book again' }).click()
  await expect(
    page
      .locator('.booking-service')
      .filter({ hasText: 'Steam Iron' })
      .locator('.quantity-control > span'),
  ).toHaveText('8')
  await page
    .getByRole('link', { name: 'Open My Zippy guest workspace' })
    .click()
  await workspace(page, '/orders', 'Orders & tracking')
  await page.getByRole('tab', { name: /^Completed/ }).click()
  await page.getByRole('link', { name: 'Order #LN-2032', exact: true }).click()
  await page.getByRole('button', { name: 'Book again' }).click()
  await expect(
    page
      .locator('.booking-service')
      .filter({ hasText: 'Steam Iron' })
      .locator('.quantity-control > span'),
  ).toHaveText('16')
  await page
    .getByRole('link', { name: 'Open My Zippy guest workspace' })
    .click()
  await workspace(page, '/orders', 'Orders & tracking')
  await page.getByRole('tab', { name: /^Completed/ }).click()
  await page.getByRole('link', { name: 'Order #LN-2032', exact: true }).click()
  await page.getByRole('button', { name: 'Book again' }).click()
  await expect(page).toHaveURL('/orders/LN-2032')
  await expect(page.getByRole('status')).toContainText('exceed 20')
})

test('mobile profile and address CRUD connect to authenticated booking', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/profile')
  await page.getByLabel('Full name').fill('Fresh Audit Guest')
  await page.getByLabel('Mobile number').fill('9876543210')
  await page.getByLabel('Email address').fill('audit@example.com')
  await page.getByRole('button', { name: 'Save guest details' }).click()
  await expect(page.locator('.profile-identity')).toContainText(
    'Fresh Audit Guest',
  )
  await workspace(page, '/addresses', 'Saved addresses')
  await page
    .getByRole('button', { name: 'Add an address', exact: true })
    .click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByLabel('Recipient name')).toHaveValue(
    'Fresh Audit Guest',
  )
  await dialog.getByLabel('Address type').selectOption('Other')
  await dialog
    .getByLabel('House / flat, building & street')
    .fill('101 Audit Building, Baner Road')
  await dialog.getByLabel('Area / locality').fill('Baner')
  await dialog.getByLabel('Service city').selectOption('Pune')
  await expect(dialog.getByLabel('State / region')).toHaveValue('Maharashtra')
  await dialog.getByLabel('PIN code').fill('411045')
  await dialog.getByLabel('Landmark').fill('Near the park')
  await dialog.getByRole('button', { name: 'Save address' }).click()
  let card = page
    .locator('.address-card')
    .filter({ hasText: '101 Audit Building' })
  await card.getByRole('button', { name: 'Set default' }).click()
  await expect(card.locator('.customer-pill')).toHaveText('DEFAULT')
  await card.getByRole('button', { name: 'Edit', exact: true }).click()
  await dialog
    .getByLabel('House / flat, building & street')
    .fill('102 Audit Building, Baner Road')
  await dialog.getByRole('button', { name: 'Save address' }).click()
  card = page.locator('.address-card').filter({ hasText: '102 Audit Building' })
  await card.getByRole('button', { name: 'Book a pickup here' }).click()
  await page
    .getByRole('button', { name: 'Add one Wash & Fold', exact: true })
    .click()
  await page.getByRole('button', { name: 'Continue to pickup' }).click()
  await expect(
    page.getByRole('textbox', { name: 'Pickup address', exact: true }),
  ).toHaveValue('102 Audit Building, Baner Road, Baner, Pune')
  await expect(page.getByLabel('Service city')).toHaveValue('Pune')
  await page
    .getByRole('link', { name: 'Open My Zippy guest workspace' })
    .click()
  await workspace(page, '/addresses', 'Saved addresses')
  await page
    .locator('.address-card')
    .filter({ hasText: '102 Audit Building' })
    .getByRole('button', { name: 'Delete', exact: true })
    .click()
  await dialog
    .getByRole('button', { name: 'Remove address', exact: true })
    .click()
  await expect(page.locator('.address-card')).toHaveCount(2)
})

test('support validation, ticket close and review-once interactions', async ({
  page,
}) => {
  await page.goto('/support?order=LN-2048')
  const dialog = page.getByRole('dialog')
  await expect(
    dialog.getByRole('combobox', { name: 'Order', exact: true }),
  ).toHaveValue('LN-2048')
  await dialog.getByLabel('Issue type').selectOption('Billing')
  await dialog.getByLabel('What happened?').fill('           ')
  await dialog.getByRole('button', { name: 'Save mock request' }).click()
  await expect(dialog.getByRole('alert')).toContainText('10 non-space')
  await dialog
    .getByLabel('What happened?')
    .fill('Please clarify the estimated packaging charge.')
  await dialog.getByRole('button', { name: 'Save mock request' }).click()
  await expect(page.locator('.ticket-card')).toHaveCount(1)
  await expect(page.locator('.ticket-card')).toContainText('LN-2048')
  await page.getByRole('button', { name: 'Close demo request' }).click()
  await expect(page.locator('.ticket-card .customer-pill')).toHaveText('Closed')
  await page
    .getByRole('textbox', { name: 'Search help answers' })
    .fill('not-a-real-answer')
  await expect(
    page.getByRole('heading', { name: 'No answers found.' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Clear search', exact: true }).click()
  await expect(page.locator('.customer-faq details')).toHaveCount(8)
})

test('notification preferences, consent, unread filters and destinations', async ({
  page,
}) => {
  await page.goto('/notifications')
  await page.getByRole('button', { name: 'Enable push preview' }).click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Allow preview' })
    .click()
  await page.getByRole('button', { name: 'Send mock preview' }).click()
  await expect(
    page
      .locator('.notification-card')
      .filter({ hasText: 'A little freshness, on its way' }),
  ).toHaveCount(1)
  await workspace(page, '/settings', 'Communication preferences')
  await page.getByRole('checkbox', { name: /Push notifications/ }).uncheck()
  await workspace(page, '/notifications', 'Notifications')
  await page.getByRole('button', { name: 'Send mock preview' }).click()
  await expect(page.getByRole('status')).toContainText(
    'Enable optional consent',
  )
  await expect(
    page
      .locator('.notification-card')
      .filter({ hasText: 'A little freshness, on its way' }),
  ).toHaveCount(1)
  await page.getByRole('button', { name: 'Mark all as read' }).click()
  await page.getByRole('button', { name: 'Unread (0)', exact: true }).click()
  await expect(
    page.getByRole('heading', { name: 'You’re all caught up.' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Show all updates' }).click()
  await page
    .getByRole('combobox', { name: 'Notification category' })
    .selectOption('Payments')
  await page
    .locator('.notification-card')
    .getByRole('link', { name: 'View update' })
    .click()
  await expect(page).toHaveURL('/orders/LN-2048/invoice')
  await workspace(page, '/security-privacy', 'Security & privacy')
  await page.getByRole('button', { name: 'Withdraw optional consent' }).click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Withdraw consent' })
    .click()
  await workspace(page, '/notifications', 'Notifications')
  await page.getByRole('button', { name: 'Enable push preview' }).click()
  await expect(
    page.getByRole('dialog').getByRole('button', { name: 'Allow preview' }),
  ).toBeDisabled()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Not now' })
    .click()
})

test('keyboard navigation, modal focus trap, mobile menu and short landscape', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(
    page.getByRole('link', { name: 'Skip to content' }),
  ).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await page.keyboard.press('Escape')
  await expect(
    page.getByRole('button', { name: 'Open navigation' }),
  ).toBeFocused()
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await page.locator('.header-book').click()
  await expect(
    page.getByRole('navigation', { name: 'Mobile navigation' }),
  ).toHaveCount(0)
  await page.goto('/wallet')
  const opener = page.getByRole('button', {
    name: 'Add demo money',
    exact: true,
  })
  await opener.click()
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab')
    expect(
      await page.evaluate(
        () => document.activeElement?.closest('dialog') !== null,
      ),
    ).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(opener).toBeFocused()
  await page.setViewportSize({ width: 812, height: 375 })
  await page.goto('/account')
  await page
    .getByRole('combobox', { name: 'Your workspace' })
    .selectOption('/orders')
  await expect(
    page.getByRole('heading', { name: 'My Orders', exact: true }),
  ).toBeVisible()
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true)
})

test('deletion code cooldown, invalid attempts, expiry and success are guarded', async ({
  page,
}) => {
  await page.clock.install({ time: new Date('2026-11-26T09:00:00Z') })
  await page.goto('/security-privacy')
  await page.getByRole('button', { name: 'Request demo deletion' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Get demo code' }).click()
  await expect(
    dialog.getByRole('button', { name: 'Resend in 30s' }),
  ).toBeDisabled()
  await dialog.getByRole('checkbox').check()
  await dialog.getByLabel('Four-digit demo code').fill('0000')
  for (let i = 0; i < 5; i++)
    await dialog.getByRole('button', { name: 'Save mock request' }).click()
  await expect(
    dialog.getByRole('button', { name: 'Save mock request' }),
  ).toBeDisabled()
  await expect(dialog.getByRole('alert')).toContainText(
    'locked for five minutes',
  )
  await page.clock.fastForward(301000)
  await dialog.getByLabel('Four-digit demo code').fill('1234')
  await dialog.getByRole('button', { name: 'Save mock request' }).click()
  await expect(dialog.getByRole('alert')).toContainText(
    'expire after five minutes',
  )
  await dialog.getByRole('button', { name: 'Request fresh code' }).click()
  await dialog.getByLabel('Four-digit demo code').fill('1234')
  await dialog.getByRole('button', { name: 'Save mock request' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.locator('.customer-callout')).toContainText('MOCK-DEL-')
})

test('membership, referral sharing, cart, aliases and reset remain local', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/membership')
  await page.getByRole('button', { name: 'View package' }).first().click()
  await expect(page.getByRole('dialog')).toContainText(
    'does not activate a plan',
  )
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Keep exploring' })
    .click()
  await workspace(page, '/referrals', 'Refer & earn')
  await page.getByRole('button', { name: 'Copy code', exact: true }).click()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'ZP-FRESH123',
  )
  await workspace(page, '/offers', 'Offers & coupons')
  await page
    .locator('.coupon-card')
    .filter({ hasText: 'DRYCLEAN150' })
    .getByRole('link', { name: 'Use offer' })
    .click()
  await expect(page.locator('.coupon-status')).toContainText('at least ₹499')
  await page
    .getByRole('link', { name: 'Open My Zippy guest workspace' })
    .click()
  await workspace(page, '/security-privacy', 'Security & privacy')
  await page.getByRole('button', { name: 'Reset guest workspace' }).click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Reset demo workspace' })
    .click()
  await expect(page).toHaveURL('/account')
  await expect(page.locator('.customer-notice')).toContainText('reset')
  await page.locator('.header-book').click()
  await expect(
    page.getByRole('button', { name: 'Continue to pickup' }),
  ).toBeDisabled()
  for (const [alias, destination] of [
    ['/saved-addresses', '/addresses'],
    ['/offers-coupons', '/offers'],
    ['/help-support', '/support'],
    ['/contact-us', '/contact'],
    ['/legal-information', '/legal'],
  ]) {
    await page.goto(alias)
    await expect(page).toHaveURL(destination)
  }
})

test('open dialogs and guest form states meet WCAG checks', async ({
  page,
}) => {
  test.setTimeout(120000)
  for (const route of [
    '/wallet',
    '/addresses',
    '/reviews?order=LN-2032',
    '/support?order=LN-2048',
    '/security-privacy',
  ]) {
    await page.goto(route)
    if (route === '/wallet')
      await page
        .getByRole('button', { name: 'Add demo money', exact: true })
        .click()
    if (route === '/addresses')
      await page
        .getByRole('button', { name: 'Add an address', exact: true })
        .click()
    if (route === '/security-privacy')
      await page.getByRole('button', { name: 'Request demo deletion' }).click()
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(
      result.violations.map((v) => ({
        id: v.id,
        targets: v.nodes.map((n) => n.target),
      })),
      route,
    ).toEqual([])
  }
})
