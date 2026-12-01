import { Link } from 'react-router-dom'
import { useBooking } from '@/features/booking/context/BookingContext'
import {
  CustomerPageHeading,
  EmptyState,
} from '@/components/ui/CustomerPageHeading'
import { services, serviceImage } from '@/features/services/data/services'
import { QuantityControl } from '@/features/booking/components/QuantityControl'
import { BookingSummary } from '@/features/booking/components/BookingSummary'
import { formatCurrency } from '@/utils/formatCurrency'
export function CartPage() {
  const booking = useBooking(),
    lines = services.filter((s) => booking.basket[s.id])
  return (
    <>
      <CustomerPageHeading
        title="Your fresh-start basket."
        description="A little of this, a little of that. Adjust your care before checkout."
        action={
          <Link to="/book" className="button button-primary">
            Continue booking
          </Link>
        }
      />
      {lines.length ? (
        <div className="customer-basket-grid">
          <div className="customer-panel">
            {lines.map((service) => (
              <div className="booking-service" key={service.id}>
                <img
                  src={serviceImage(service.image)}
                  alt=""
                  width="48"
                  height="48"
                />
                <div>
                  <strong>{service.name}</strong>
                  <span>
                    {formatCurrency(service.price)} / {service.unit}
                  </span>
                </div>
                <QuantityControl
                  name={service.name}
                  quantity={booking.basket[service.id]!}
                  onChange={(value) => booking.setQuantity(service.id, value)}
                />
              </div>
            ))}
            <div className="customer-actions">
              <Link to="/book" className="button button-primary">
                Continue to checkout
              </Link>
              <button className="text-link" onClick={booking.clearBasket}>
                Clear basket
              </button>
            </div>
          </div>
          <BookingSummary />
        </div>
      ) : (
        <EmptyState title="Your basket is ready for a fresh start.">
          <p>Add a service from pricing or start a booking.</p>
          <Link to="/book" className="button button-primary">
            Choose your care
          </Link>
        </EmptyState>
      )}
    </>
  )
}
