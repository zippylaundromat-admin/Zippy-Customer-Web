import type { Page } from '@playwright/test'

// Existing workspace/regression tests start after login and location selection.
// booking-login.spec.ts exercises the actual unauthenticated flow separately.
export async function prepareCustomerSession(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem(
      'zippy.location-choice.v1',
      JSON.stringify({ branchId: 'demo-indiranagar' }),
    )
    sessionStorage.setItem(
      'zippy.login.v1',
      JSON.stringify({ name: 'Test Customer', phone: '9876543210' }),
    )
  })
}
