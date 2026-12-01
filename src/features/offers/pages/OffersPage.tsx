import { Link } from 'react-router-dom'
import { useCustomer } from '@/features/account/context/CustomerContext'
import { BookButton } from '@/components/ui/BookButton'
import { CustomerPageHeading } from '@/components/ui/CustomerPageHeading'
import { useBooking } from '@/features/booking/context/BookingContext'
export function OffersPage() {
  const booking = useBooking(),
    { dispatch } = useCustomer()
  const offers = [
    {
      code: 'ZIPPY30',
      title: '30% off a fresh start',
      detail:
        'Up to ₹200 off your service subtotal. Sample first-order promotion.',
    },
    {
      code: 'DRYCLEAN150',
      title: 'A little love for your occasion wear',
      detail: '₹150 off a dry-cleaning-only basket from ₹499.',
    },
    {
      code: 'FRESH50',
      title: 'A little extra freshness',
      detail: '₹50 off services from ₹199.',
    },
  ]
  async function copy(code: string) {
    try {
      await navigator.clipboard.writeText(code)
      dispatch({
        type: 'message',
        value: `${code} copied. Apply it to an eligible basket at checkout.`,
      })
    } catch {
      dispatch({
        type: 'message',
        value: 'Select the visible coupon code to copy it manually.',
      })
    }
  }
  return (
    <>
      <CustomerPageHeading
        title="Fresh clothes. Sweeter savings."
        description="A few little extras for your next fresh start. One coupon per demo booking."
      />
      <div className="customer-hero-card offer-account-hero">
        <div>
          <p className="eyebrow">ZIPPY PRIME · PREVIEW</p>
          <h2>Make everyday care a little easier.</h2>
          <p>
            Explore sample monthly packages. Your branch would confirm
            activation and availability.
          </p>
          <Link className="button button-primary button-small" to="/membership">
            Explore membership
          </Link>
        </div>
      </div>
      <div className="coupon-grid">
        {offers.map((offer) => (
          <article className="customer-panel coupon-card" key={offer.code}>
            <span className="customer-pill">DEMO OFFER</span>
            <h2>{offer.title}</h2>
            <p>{offer.detail}</p>
            <code>{offer.code}</code>
            <div className="customer-actions">
              <BookButton
                coupon={offer.code}
                service={offer.code === 'DRYCLEAN150' ? 'dry-clean' : undefined}
                className="button-small"
              >
                Use offer
              </BookButton>
              <button className="text-link" onClick={() => copy(offer.code)}>
                Copy code
              </button>
            </div>
          </article>
        ))}
      </div>
      <p className="customer-callout">
        Selected city: {booking.city}. Eligibility is checked against your
        services and minimum subtotal at checkout. Coupons replace welcome
        savings; packaging is excluded. These offers do not create real
        discounts or transactions.
      </p>
      <div className="customer-quick-links">
        <Link to="/referrals">Share care. Explore rewards.</Link>
        <Link to="/wallet">Your demo wallet</Link>
      </div>
    </>
  )
}
