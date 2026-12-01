# Zippy Laundry Web

A responsive React / TypeScript website using Tailwind CSS, bundled Plus Jakarta Sans, sky-blue (#008ACB) and vibrant-pink (#E83E83) branding. All source changes belong to ZippyWeb. Flutter Customer and Partner apps are untouched.

## Run locally

```sh
npm ci
npm run dev
```

`npm run build` produces the production bundle. The final audit on 26 November 2026 successfully built and browser-tested that bundle. Static hosting needs an `index.html` fallback for client routes. No backend, login service, real payment, or live pickup service is connected.

## GitHub Pages deployment paths

The deployment workflow builds with `--base=/Zippy-Customer-Web/`. Public image URLs use `assetUrl()` from `src/utils/assetUrl.ts`, and the router uses the same `import.meta.env.BASE_URL` as its basename. Local development and a default build continue to use `/`.

The workflow also copies the built HTML shell to `404.html` so direct links and reloads on client-side routes render the app on GitHub Pages. Pages still returns an HTTP 404 status for these fallback requests; in-app navigation uses the client router normally.

Verify the project-path build locally without publishing:

```sh
npm run build -- --base=/Zippy-Customer-Web/
npx playwright test --config=playwright.pages.config.ts
```

The Pages tests check public images across the website, local links, manual and automatic location selection, branch selection, and a complete login-to-booking flow under the project prefix. Completed location selections open `/services`; changing the processing branch inside booking keeps the current booking form.

## Routes

- `/`: marketing website; all original hero, services, pricing, promotions, locations, stories, FAQs, and booking CTAs remain.
- `/book`: guest checkout with editable quantities, saved-address selection, pickup/drop-off, IST scheduling, coupon validation, estimate, and confirmation.
- `/services`, `/pricing`, `/categories`, `/locations`: standalone catalogue and location entry points.
- `/account`: guest dashboard with latest orders, wallet, and saved addresses.
- `/orders`: searchable, filterable history; `/orders/:orderId`, `/orders/:orderId/tracking`, `/orders/:orderId/invoice` provide details, demo milestone controls, payment, print, and local PDF download.
- `/profile`, `/addresses`: editable guest details, address add/edit/delete/default, and address-linked booking.
- `/wallet`: top-ups, wallet dues, transaction filters, and invoice links.
- `/notifications`: read/unread/category filters, mark all/clear read, consent-based mock push preview.
- `/reviews`: one service/delivery/overall review per completed order.
- `/support`: searchable FAQs, order-linked mock support requests, and close-request action.
- `/offers`, `/membership`, `/referrals`: coupons, package previews, referral code sharing and separate reward history.
- `/settings`, `/security-privacy`: communication preferences, optional consent, rate-limited demo deletion request, and guest workspace reset.
- `/contact`, `/about`, `/legal`, `/terms`, `/privacy`, `/information`: branch contacts, company preview, and legal/privacy information.
- `/cart`: editable basket and estimate.

App-style paths `/saved-addresses`, `/offers-coupons`, `/help-support`, `/contact-us`, and `/legal-information` redirect to the matching website pages.

## Demo behavior

`CustomerProvider` holds the entire guest workspace in React memory. Navigation retains records; reloading clears changes and restores original samples. Account data uses no browser storage or backend. The optional location picker separately remembers only a selected branch in local storage; precise browser coordinates stay in page memory and are never sent to a backend. Geolocation is requested only by clicking Allow Location. Branch coordinates represent approximate demo area centres, so distances are labelled estimates. Guest booking remains available without identity verification or login.

Confirmed guest bookings become orders with immutable service/rate/address snapshots. Order progress can be advanced explicitly in tracking. Cancellation is allowed before pickup or branch receipt and credits any recorded payment to the demo wallet. Reordering reuses catalogue identifiers and respects the 20-unit basket limit.

Wallet amounts are tracked in paise. Dues are separate from invoice balances. Invoice wallet payments require cleared dues, eligible branches, a ₹100 minimum and a 50% cap (100% at Koramangala); Whitefield excludes wallet. Mock online success/failure/cancellation is selectable. Only success changes an invoice. Online attempts, including failures and cancellations, appear in a separate payment history. No real money moves.

The PDF utility downloads a local standard-font PDF with INR currency notation; browser print provides an alternative. Neither is a legal tax invoice. Memberships do not activate; referral rewards cannot be redeemed; reviews and requests are not published or sent.

Deletion-request demo code is 1234, valid five minutes, with a 30-second cooldown, three requests per 15 minutes, and five wrong attempts causing a five-minute lockout. It records a mock reference without deleting anything. Reset guest workspace is a separate confirmed action.

## Architecture

- `src/app`: application composition and providers.
- `src/components`: shared website layout, customer workspace, headings, dialogs, primitives.
- `src/features/account`: typed shared state, reducer, sample records and dashboard.
- Other `src/features/*`: pages, components, and data owned by each feature.
- `src/routes`: website routing and canonical paths.
- `src/theme`: design tokens, original website styles, blue/pink accents, responsive customer-page styles.
- `src/utils`: currency and India-time helpers.
- `public/images`: website-owned copies of read-only reference assets.

The new desktop workspace uses sidebar navigation; mobile uses a native page selector. Dialogs support keyboard focus and Escape. Forms use native validation; print rules isolate the invoice. Original marketing and booking layouts are preserved.

## Final audit — 26 November 2026

`npm run typecheck` and `npm run build` passed. All 24 Playwright tests passed against the production preview in headless Chrome, with no skipped, flaky, or failing tests. The browser suite checks 31 routes (including missing-order and unknown-route states) at 320, 390, 768, 1024, 1440, and 1920 pixels: no page overflow, runtime errors, or broken images were found. Enlarged 200% text passes on nine routes at 320, 768, and 1440 pixels.

Axe scans found zero violations on 26 marketing/customer pages at mobile and desktop sizes, plus five open dialogs. Keyboard checks cover the skip link, mobile navigation, Escape, modal focus containment and restoration. Desktop, tablet, and mobile screenshots were inspected manually; no full-page reference baseline was provided for pixel comparison. Chrome viewport emulation does not replace physical-device, Safari, Firefox, or screen-reader testing.

Functional scenarios cover guest pickup/drop-off, coupon eligibility and minimums, unavailable scheduling, booking-to-order, tracking to delivery, reviews, PDF download and print styles, cancellation/refund, reordering, wallet dues and payments, failed/cancelled online outcomes, profile/address CRUD, support, notifications/preferences, referrals, aliases, deletion verification, and workspace reset. First-order coupons reject subsequent guest bookings; seed sample orders do not consume eligibility.

`npm run lint` exits successfully with zero errors and four non-blocking warnings: two context files co-export hooks/providers, the footer reads the year during render, and the security page initializes its clock during render. These warnings remain documented in the structured audit.

Run the production browser verification after building:

```sh
PLAYWRIGHT_SERVER_MODE=production npm run test:e2e
```

Use Playwright's installed Chromium, or set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to an existing Chrome executable. The audit used `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`.

Evidence: [structured audit](docs/final-audit.json), `playwright-report/index.html`, and `test-results/results.json`. Route screenshots, the downloaded demo invoice, and accessibility findings are under `test-results/`. Generated browser artifacts are ignored by version control and replaced on the next run.

The final audit corrected contrast while retaining the exact blue/pink surfaces, standalone page headings, pricing routing, mobile menu closure, saved-address labeling, modal focus, workspace reset, and enlarged-text reflow. Sticky offsets now follow the actual header height. Only ZippyWeb was modified; Flutter apps and backend files were untouched.
