import { useAuth } from '@/features/auth/AuthContext'
import { useBranchLocation } from '@/features/branches/context/LocationContext'
import {
  nearestBranches,
  distanceKm,
  formatDistance,
} from '@/features/branches/utils/location'
import { useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useCustomer } from '@/features/account/context/CustomerContext'
import { orderFromReceipt } from '@/features/orders/utils/orderFromReceipt'
import { Icon } from '@/components/ui/Icon'
import { useBooking } from '../context/BookingContext'
import { estimate } from '../utils/estimate'
import { QuantityControl } from '../components/QuantityControl'
import { services, serviceImage } from '@/features/services/data/services'
import { branches, cities } from '@/features/branches/data/branches'
import { formatCurrency } from '@/utils/formatCurrency'
import { availableSlots, dateAfter, serviceToday } from '@/utils/bookingDates'
import type { Details, Receipt } from '../types'
import { BookingConfirmation } from '../components/BookingConfirmation'
import { BookingSummary } from '../components/BookingSummary'
export function BookingPage() {
  const { user } = useAuth()
  const booking = useBooking()
  const branchLocation = useBranchLocation()
  const { state: customer, dispatch: customerDispatch } = useCustomer()
  const [params] = useSearchParams()
  const initialAddress = customer.addresses.find(
    (address) => address.id === params.get('address'),
  )
  const [step, setStep] = useState(0)
  const [details, setDetails] = useState<Details>({
    name:
      user?.name || customer.profile.name || initialAddress?.recipient || '',
    phone: user?.phone || customer.profile.phone || initialAddress?.phone || '',
    address: initialAddress
      ? `${initialAddress.line}, ${initialAddress.locality}, ${initialAddress.city}`
      : '',
    pin: initialAddress?.pin || '',
    mode: 'pickup',
    date: dateAfter(1),
    slot: '',
    notes: '',
  })
  const [error, setError] = useState('')
  const [terms, setTerms] = useState(false)
  const [receipt, setReceipt] = useState<Receipt | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const branch = branches.find((item) => item.id === booking.branchId)!
  const bill = estimate(
    booking.basket,
    booking.coupon,
    !customer.orders.some((order) => !order.sample),
  )
  const selected = services.filter((item) => (booking.basket[item.id] ?? 0) > 0)
  const slots = availableSlots(details.date)
  function go(next: number) {
    setError('')
    setStep(next)
    requestAnimationFrame(() => {
      heading.current?.focus()
      heading.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    })
  }
  function change<K extends keyof Details>(key: K, value: Details[K]) {
    setDetails((old) => ({
      ...old,
      [key]: value,
      ...(key === 'date' ? { slot: '' } : {}),
    }))
  }
  function validateDetails() {
    if (!details.name.trim() || !/^[6-9][0-9]{9}$/.test(details.phone))
      return 'Enter your name and a valid 10-digit Indian mobile number.'
    if (
      details.mode === 'pickup' &&
      (details.address.trim().length < 10 ||
        !/^[1-9][0-9]{5}$/.test(details.pin))
    )
      return 'Enter a complete pickup address and a valid six-digit PIN code.'
    if (
      details.date < serviceToday() ||
      details.date > dateAfter(29) ||
      !availableSlots(details.date).some((slot) => slot.id === details.slot)
    )
      return 'Choose an available date and pickup window. All times are in IST.'
    return ''
  }
  function next(event: FormEvent) {
    event.preventDefault()
    const problem = validateDetails()
    if (problem) {
      setError(problem)
      return
    }
    go(2)
  }
  function confirm(event: FormEvent) {
    event.preventDefault()
    if (!user || receipt) return
    const problem = validateDetails()
    if (problem) {
      setError(problem)
      setStep(1)
      return
    }
    if (!booking.count || bill.problem || !terms) {
      setError(
        bill.problem ||
          'Please review your services and accept the demo booking terms.',
      )
      return
    }
    const confirmed: Receipt = {
      id: `ZP-DEMO-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      details: { ...details },
      branchId: branch.id,
      branch: branch.name,
      city: booking.city,
      slotLabel: slots.find((slot) => slot.id === details.slot)!.label,
      services: selected.map((service) => ({
        serviceId: service.id,
        unitPrice: service.price,
        amount: service.price * booking.basket[service.id]!,
        name: service.name,
        quantity: booking.basket[service.id]!,
        unit: service.unit,
      })),
      total: bill.total,
      billing: {
        subtotal: bill.subtotal,
        packaging: bill.packaging,
        discount: bill.discount,
        coupon: booking.coupon,
      },
    }
    customerDispatch({ type: 'order', value: orderFromReceipt(confirmed) })
    setReceipt(confirmed)
    booking.clearBasket()
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  if (receipt) return <BookingConfirmation receipt={receipt} />
  return (
    <section className="booking-section">
      <div className="page-container">
        <Link to="/" className="back-link">
          Back to Zippy
        </Link>
        <div className="booking-intro">
          <p className="eyebrow">YOUR NEXT FRESH START</p>
          <h1>Let’s take laundry off your list.</h1>
          <p>A few details, a little less to do.</p>
        </div>
        <div className="booking-grid">
          <div className="booking-main">
            <ol className="booking-progress" aria-label="Booking progress">
              {['Choose care', 'Pickup details', 'Review'].map(
                (label, index) => (
                  <li
                    key={label}
                    aria-current={step === index ? 'step' : undefined}
                    className={step >= index ? 'active' : ''}
                  >
                    <span>
                      {step > index ? (
                        <Icon name="check" size={15} />
                      ) : (
                        index + 1
                      )}
                    </span>
                    {label}
                  </li>
                ),
              )}
            </ol>
            <div className="booking-form-card">
              <h2 ref={heading} tabIndex={-1}>
                {
                  [
                    'What needs a fresh start?',
                    'A little about your pickup.',
                    'One last look.',
                  ][step]
                }
              </h2>
              {step === 0 && (
                <>
                  <p className="form-description">
                    Select your care and estimated quantities. Adjust them any
                    time.
                  </p>
                  <div className="booking-services">
                    {services.map((service) => (
                      <div
                        className={`booking-service ${booking.basket[service.id] ? 'chosen' : ''}`}
                        key={service.id}
                      >
                        <img
                          src={serviceImage(service.image)}
                          width="56"
                          height="56"
                          alt=""
                        />
                        <div>
                          <strong>{service.name}</strong>
                          <span>
                            {formatCurrency(service.price)} / {service.unit}
                          </span>
                        </div>
                        <QuantityControl
                          name={service.name}
                          quantity={booking.basket[service.id] ?? 0}
                          onChange={(value) =>
                            booking.setQuantity(service.id, value)
                          }
                        />
                      </div>
                    ))}
                  </div>
                  <div className="form-nav">
                    <span className="fine-print">
                      Up to 20 units per service.
                    </span>
                    <button
                      className="button button-primary"
                      disabled={!booking.count}
                      onClick={() => go(1)}
                    >
                      Continue to pickup
                    </button>
                  </div>
                </>
              )}
              {step === 1 && (
                <form onSubmit={next}>
                  {details.mode === 'pickup' &&
                    customer.addresses.length > 0 && (
                      <div className="saved-address-shortcut">
                        <label htmlFor="booking-saved-address">
                          Use a saved address (optional)
                        </label>
                        <select
                          id="booking-saved-address"
                          defaultValue={initialAddress?.id ?? ''}
                          onChange={(event) => {
                            const address = customer.addresses.find(
                              (item) => item.id === event.target.value,
                            )
                            if (!address) return
                            booking.setCity(address.city)
                            setDetails((old) => ({
                              ...old,
                              name: address.recipient,
                              phone: address.phone,
                              address: `${address.line}, ${address.locality}, ${address.city}`,
                              pin: address.pin,
                            }))
                          }}
                        >
                          <option value="">Enter an address below</option>
                          {customer.addresses.map((address) => (
                            <option key={address.id} value={address.id}>
                              {address.label} · {address.locality},{' '}
                              {address.city}
                              {customer.defaultAddress === address.id
                                ? ' (default)'
                                : ''}
                            </option>
                          ))}
                        </select>
                        <Link to="/addresses" className="text-link">
                          Manage saved addresses
                        </Link>
                      </div>
                    )}
                  <div
                    className="handover-options"
                    role="group"
                    aria-label="Handover method"
                  >
                    <button
                      type="button"
                      className={details.mode === 'pickup' ? 'active' : ''}
                      aria-pressed={details.mode === 'pickup'}
                      onClick={() => change('mode', 'pickup')}
                    >
                      <Icon name="truck" size={20} />
                      Doorstep pickup
                    </button>
                    <button
                      type="button"
                      className={details.mode === 'drop' ? 'active' : ''}
                      aria-pressed={details.mode === 'drop'}
                      onClick={() => change('mode', 'drop')}
                    >
                      <Icon name="pin" size={20} />
                      Branch drop-off
                    </button>
                  </div>
                  <div className="form-fields">
                    <label>
                      Full name
                      <input
                        autoComplete="name"
                        required
                        maxLength={60}
                        value={details.name}
                        onChange={(e) => change('name', e.target.value)}
                        placeholder="Your name"
                      />
                    </label>
                    <label>
                      Mobile number
                      <div className="phone-field">
                        <span>+91</span>
                        <input
                          type="tel"
                          autoComplete="tel-national"
                          inputMode="numeric"
                          required
                          pattern="[6-9][0-9]{9}"
                          maxLength={10}
                          value={details.phone}
                          onChange={(e) =>
                            change('phone', e.target.value.replace(/\D/g, ''))
                          }
                          placeholder="98765 43210"
                        />
                      </div>
                    </label>
                    <label>
                      Service city
                      <select
                        value={booking.city}
                        onChange={(e) =>
                          branchLocation.selectCity(e.target.value)
                        }
                      >
                        {cities.map((city) => (
                          <option key={city}>{city}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Processing branch
                      <select
                        value={booking.branchId}
                        onChange={(e) => {
                          const selected = branches.find(
                            (branch) => branch.id === e.target.value,
                          )
                          if (selected) branchLocation.selectBranch(selected)
                        }}
                      >
                        {nearestBranches(
                          branchLocation.position,
                          booking.city,
                        ).map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                            {branchLocation.position
                              ? ` · ${formatDistance(distanceKm(branchLocation.position, item))}`
                              : ''}
                          </option>
                        ))}
                      </select>
                    </label>
                    {details.mode === 'pickup' ? (
                      <>
                        <label className="full-field">
                          Pickup address
                          <textarea
                            required
                            minLength={10}
                            maxLength={300}
                            autoComplete="street-address"
                            rows={3}
                            value={details.address}
                            onChange={(e) => change('address', e.target.value)}
                            placeholder="House / flat, building, street, and locality"
                          />
                        </label>
                        <label>
                          PIN code
                          <input
                            required
                            inputMode="numeric"
                            autoComplete="postal-code"
                            pattern="[1-9][0-9]{5}"
                            maxLength={6}
                            value={details.pin}
                            onChange={(e) =>
                              change('pin', e.target.value.replace(/\D/g, ''))
                            }
                            placeholder="560038"
                          />
                        </label>
                        <p className="field-help">
                          Pickup is selected for {booking.city}. Coverage is
                          illustrative in this demo.
                        </p>
                      </>
                    ) : (
                      <div className="full-field branch-address">
                        <Icon name="pin" />
                        <p>
                          <strong>{branch.name}</strong>
                          <br />
                          {branch.address}
                          <br />
                          <small>{branch.hours} · IST</small>
                        </p>
                      </div>
                    )}
                    <label>
                      {details.mode === 'pickup'
                        ? 'Pickup date'
                        : 'Drop-off date'}
                      <input
                        type="date"
                        required
                        min={serviceToday()}
                        max={dateAfter(29)}
                        value={details.date}
                        onChange={(e) => change('date', e.target.value)}
                      />
                    </label>
                    <label>
                      Preferred window (IST)
                      <select
                        required
                        value={details.slot}
                        onChange={(e) => change('slot', e.target.value)}
                      >
                        <option value="">Choose a time</option>
                        {slots.map((slot) => (
                          <option value={slot.id} key={slot.id}>
                            {slot.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    {!slots.length && (
                      <p role="status" className="field-error full-field">
                        No windows on this date. Choose another day; Sundays are
                        unavailable.
                      </p>
                    )}
                    <label className="full-field">
                      Anything we should know?{' '}
                      <span className="optional">(optional)</span>
                      <textarea
                        maxLength={500}
                        rows={2}
                        value={details.notes}
                        onChange={(e) => change('notes', e.target.value)}
                        placeholder="Delicate fabrics, access instructions, or special care notes"
                      />
                    </label>
                  </div>
                  <p className="fine-print">
                    Your booking details stay in this workspace until reload and
                    are never sent to a server.
                  </p>
                  {error && (
                    <p role="alert" className="field-error">
                      {error}
                    </p>
                  )}
                  <div className="form-nav">
                    <button
                      className="button button-outline"
                      type="button"
                      onClick={() => go(0)}
                    >
                      Back
                    </button>
                    <button className="button button-primary" type="submit">
                      Review booking
                    </button>
                  </div>
                </form>
              )}
              {step === 2 && (
                <form onSubmit={confirm}>
                  <p className="form-description">
                    Your fresh start, just as you like it.
                  </p>
                  <div className="review-block">
                    <div>
                      <h3>Your care</h3>
                      <button
                        type="button"
                        className="text-link"
                        onClick={() => go(0)}
                      >
                        Edit services
                      </button>
                    </div>
                    {selected.map((service) => (
                      <p key={service.id}>
                        <span>
                          {service.name} × {booking.basket[service.id]}{' '}
                          {service.unit}
                        </span>
                        <strong>
                          {formatCurrency(
                            service.price * booking.basket[service.id]!,
                          )}
                        </strong>
                      </p>
                    ))}
                  </div>
                  <div className="review-block">
                    <div>
                      <h3>
                        {details.mode === 'pickup'
                          ? 'Doorstep pickup'
                          : 'Branch drop-off'}
                      </h3>
                      <button
                        type="button"
                        className="text-link"
                        onClick={() => go(1)}
                      >
                        Edit details
                      </button>
                    </div>
                    <p>
                      {details.name} · +91 {details.phone}
                    </p>
                    <p>
                      {branch.name}, {booking.city}
                    </p>
                    {details.mode === 'pickup' && (
                      <p>
                        {details.address} · {details.pin}
                      </p>
                    )}
                    <p>
                      {details.date} ·{' '}
                      {slots.find((slot) => slot.id === details.slot)?.label}{' '}
                      IST
                    </p>
                    {details.notes && (
                      <p className="notes-preview">{details.notes}</p>
                    )}
                  </div>
                  <label className="terms-checkbox">
                    <input
                      type="checkbox"
                      required
                      checked={terms}
                      onChange={(e) => setTerms(e.target.checked)}
                    />
                    <span>
                      I understand this is a demo booking. No real pickup or
                      payment will be initiated.{' '}
                      <Link
                        to="/information"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Read terms & privacy
                      </Link>
                      .
                    </span>
                  </label>
                  {error && (
                    <p role="alert" className="field-error">
                      {error}
                    </p>
                  )}
                  <div className="form-nav">
                    <button
                      type="button"
                      className="button button-outline"
                      onClick={() => go(1)}
                    >
                      Back
                    </button>
                    <button
                      className="button button-primary"
                      type="submit"
                      disabled={!terms || !booking.count || !!bill.problem}
                    >
                      Confirm demo booking
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
          <BookingSummary />
        </div>
      </div>
    </section>
  )
}
