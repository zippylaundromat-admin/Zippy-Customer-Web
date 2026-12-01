import { Link } from 'react-router-dom'
import { useBooking } from '@/features/booking/context/BookingContext'
import { classNames } from '@/utils/classNames'
export function BookButton({
  children = 'Book Now',
  service,
  coupon,
  className = '',
  onClick,
}: {
  children?: React.ReactNode
  service?: string
  coupon?: string
  className?: string
  onClick?: () => void
}) {
  const booking = useBooking()
  return (
    <Link
      to="/book"
      className={classNames('button button-primary', className)}
      onClick={() => {
        if (service) booking.ensureService(service)
        if (coupon) booking.setCoupon(coupon)
        onClick?.()
      }}
    >
      {children}
    </Link>
  )
}
