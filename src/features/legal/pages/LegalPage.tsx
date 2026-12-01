import { Link } from 'react-router-dom'
import { CustomerPageHeading } from '@/components/ui/CustomerPageHeading'
export function LegalPage({
  privacy = false,
  terms = false,
}: {
  privacy?: boolean
  terms?: boolean
}) {
  return (
    <>
      <CustomerPageHeading
        title={
          privacy
            ? 'Your privacy, in plain words.'
            : terms
              ? 'Clear terms. Thoughtful care.'
              : 'Clear information, in one place.'
        }
        description="Preview information only. Approved live-service policies and business details are not configured."
      />
      <nav className="customer-tabs legal-tabs" aria-label="Legal topics">
        <Link className={!privacy && !terms ? 'active' : ''} to="/legal">
          Legal information
        </Link>
        <Link className={terms ? 'active' : ''} to="/terms">
          Terms
        </Link>
        <Link className={privacy ? 'active' : ''} to="/privacy">
          Privacy
        </Link>
      </nav>
      <article className="customer-panel legal-copy">
        {privacy ? (
          <>
            <h2>What stays in this browser</h2>
            <p>
              Profile details, saved addresses, orders, wallet entries, reviews,
              preferences, notifications, support tickets, and mock deletion
              requests are held in page memory. They remain while you navigate
              and reset on reload. Account data is not stored in local storage,
              submitted to a backend, or publicly posted.
            </p>
            <h2>Optional location access</h2>
            <p>
              Location access is requested only when you choose Allow Location.
              Your browser and device determine the position; its coordinates
              stay in page memory and are not sent to our backend or saved in
              browser storage. We use them to estimate straight-line distances
              to approximate branch area coordinates. Only your selected branch
              is saved in local storage on this device, so the welcome location
              popup does not repeat. You can change it from the location control
              or clear this website’s storage to remove the preference. Manual
              selection and booking do not require location permission.
            </p>
            <h2>Your choices</h2>
            <p>
              Booking requires login using your full name, mobile number, and
              static OTP verification. Login details are saved in session
              storage for this browser tab; no SMS is sent. Optional
              push-preview consent is separate from booking. You can withdraw it
              in Security & privacy and change channels in Communication
              preferences.
            </p>
            <h2>External actions</h2>
            <p>
              Calling, WhatsApp drafts, native sharing, clipboard copying, PDF
              downloading, and printing happen only when you select their
              controls. Your browser or device handles those actions. Fonts and
              images are served with the website.
            </p>
            <h2>Reset and deletion requests</h2>
            <p>
              Reset guest workspace discards local edits and restores original
              samples. A demo deletion request records a reference only; it does
              not contact a server or delete an account. The fixed demo code
              does not verify identity.
            </p>
            <Link className="text-link" to="/security-privacy">
              Manage privacy choices
            </Link>
          </>
        ) : (
          <>
            <h2>Demo service terms</h2>
            <p>
              This website demonstrates laundry booking with static services and
              sample branches. A demo confirmation does not reserve a pickup,
              create real laundry service, or trigger external communications.
            </p>
            <h2>Pricing, payments & rewards</h2>
            <p>
              Rates are estimates. Final garment quantities, weight, and charges
              would follow branch assessment. Packaging is ₹19 for new nonempty
              bookings. Coupons replace welcome savings and apply only to
              service charges. Taxes are unconfigured. Wallet entries, online
              payments, rewards, and memberships are mock data; no real money is
              collected.
            </p>
            <h2>Cancellation & refunds</h2>
            <p>
              The local demo permits cancellation before pickup or branch
              receipt. Recorded paid amounts are credited to the demo wallet.
              This is illustrative, not an approved live-service cancellation or
              refund policy.
            </p>
            <h2>Reviews and support</h2>
            <p>
              A completed order can be reviewed once. Reviews and support
              requests stay in memory and are not published or sent. Referral
              sharing does not credit money, and mock rewards cannot be
              redeemed.
            </p>
            <h2>Business information</h2>
            <p>
              Trading name: Zippy Laundry. Legal entity, registration number,
              GSTIN, and registered office are not configured. Sample branch
              locations are not a claimed registered office.
            </p>
            <h2>Website software</h2>
            <p>
              Built with React, React Router, Tailwind CSS, and Plus Jakarta
              Sans. This local website is independent of the Flutter Customer
              and Partner apps.
            </p>
            <div className="customer-actions">
              <Link to="/privacy" className="text-link">
                Read privacy notice
              </Link>
              <Link to="/contact" className="text-link">
                Branch directory
              </Link>
            </div>
          </>
        )}
      </article>
    </>
  )
}
export function PrivacyPage() {
  return <LegalPage privacy />
}
export function TermsPage() {
  return <LegalPage terms />
}
