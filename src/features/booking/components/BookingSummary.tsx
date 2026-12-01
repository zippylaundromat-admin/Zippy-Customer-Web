import { useState } from 'react'
import { useCustomer } from '@/features/account/context/CustomerContext'
import { useBooking } from '../context/BookingContext'
import { estimate } from '../utils/estimate'
import { services } from '@/features/services/data/services'
import { Icon } from '@/components/ui/Icon'
import { formatCurrency } from '@/utils/formatCurrency'
export function BookingSummary() {
  const booking = useBooking()
  const { state: customer } = useCustomer()
  const [code, setCode] = useState(booking.coupon)
  const bill = estimate(
    booking.basket,
    booking.coupon,
    !customer.orders.some((order) => !order.sample),
  )
  const selected = services.filter((item) => (booking.basket[item.id] ?? 0) > 0)
  return (
    <aside className="booking-summary">
      <span className="summary-icon">
        <Icon name="bag" size={24} />
      </span>
      <h2>Your fresh-start estimate</h2>
      <p>Made for your laundry list.</p>
      <div className="summary-lines">
        {selected.length ? (
          selected.map((service) => (
            <div key={service.id}>
              <span>
                {service.name}
                <small>
                  {booking.basket[service.id]} {service.unit}
                </small>
              </span>
              <strong>
                {formatCurrency(service.price * booking.basket[service.id]!)}
              </strong>
            </div>
          ))
        ) : (
          <p>Choose a service to see your estimate.</p>
        )}
      </div>
      <form
        className="coupon-form"
        onSubmit={(e) => {
          e.preventDefault()
          booking.setCoupon(code.trim().toUpperCase())
        }}
      >
        <label htmlFor="coupon">Have a little extra savings?</label>
        <div>
          <input
            id="coupon"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Coupon code"
            maxLength={30}
          />
          <button type="submit">Apply</button>
        </div>
      </form>
      {booking.coupon && (
        <div className="coupon-status">
          <p
            className={bill.problem ? 'field-error' : 'success-text'}
            role="status"
          >
            {bill.problem || `${booking.coupon} applied`}
          </p>
          <button
            className="text-link"
            onClick={() => {
              booking.setCoupon('')
              setCode('')
            }}
          >
            Remove
          </button>
        </div>
      )}
      <dl className="bill-lines">
        <div>
          <dt>Service subtotal</dt>
          <dd>{formatCurrency(bill.subtotal)}</dd>
        </div>
        <div>
          <dt>Pickup & delivery</dt>
          <dd className="success-text">FREE</dd>
        </div>
        <div>
          <dt>Care & packaging</dt>
          <dd>{formatCurrency(bill.packaging)}</dd>
        </div>
        <div>
          <dt>
            {booking.coupon && !bill.problem
              ? 'Coupon savings'
              : 'Welcome savings'}
          </dt>
          <dd className="success-text">−{formatCurrency(bill.discount)}</dd>
        </div>
        <div className="bill-total">
          <dt>Estimated total</dt>
          <dd>{formatCurrency(bill.total)}</dd>
        </div>
      </dl>
      <p className="fine-print">
        Sample starting rates. Final weight and garment assessment determine
        charges. Tax is not configured; no money is collected.
      </p>
      <div className="summary-reassurance">
        <Icon name="check" size={17} /> No advance payment.
      </div>
    </aside>
  )
}
