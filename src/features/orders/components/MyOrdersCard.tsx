import { Link, useNavigate } from 'react-router-dom'
import type { CustomerOrder } from '@/features/account/types'
import { useCustomer } from '@/features/account/context/CustomerContext'
import { useBooking } from '@/features/booking/context/BookingContext'
import { services } from '@/features/services/data/services'
import { Icon } from '@/components/ui/Icon'
import { formatCurrency } from '@/utils/formatCurrency'
import { formatDate } from '@/utils/dateTime'
import { orderStatusLabel } from '../data/orderStatus'

// This presentation belongs only to My Orders; dashboard cards stay unchanged.
export function MyOrdersCard({ order }: { order: CustomerOrder }) {
  const { state, dispatch } = useCustomer()
  const booking = useBooking()
  const navigate = useNavigate()
  const cancelled = order.status === 'cancelled'
  const completed = order.status === 'delivered'
  const processing = [
    'pickedUp',
    'received',
    'cleaning',
    'qualityCheck',
    'ready',
    'outForDelivery',
  ].includes(order.status)
  const active = !cancelled && !completed
  const reviewed = state.reviews.some((review) => review.orderId === order.id)
  const items = order.lines.reduce((sum, line) => sum + line.quantity, 0)
  const service = order.lines.map((line) => line.name).join(', ')
  const description = order.sample
    ? `${service} • ${items} items`
    : active
      ? `${order.branch} • ${items} Selected Items`
      : `${service} • ${order.lines.map((line) => `${line.quantity} ${line.name}`).join(', ')}`
  const date =
    active && !order.sample
      ? `${formatDate(order.date)} • ${order.slot}`
      : formatDate(completed ? order.date : order.createdAt)
  const stage =
    order.status === 'outForDelivery'
      ? 3
      : ['qualityCheck', 'ready'].includes(order.status)
        ? 2
        : order.status === 'cleaning'
          ? 1
          : 0
  const steps = [
    order.mode === 'drop'
      ? 'Branch Drop-off & Digital Weighing'
      : 'Doorstep Pickup & Digital Weighing',
    'Fabric Sorting & Cleaning',
    'Ironing & Quality Check',
    order.mode === 'drop' ? 'Ready for Collection' : 'Out for Delivery',
  ]
  function reorder() {
    if (
      order.lines.some(
        (line) =>
          !services.some((service) => service.id === line.serviceId) ||
          (booking.basket[line.serviceId] ?? 0) + line.quantity > 20,
      )
    ) {
      dispatch({
        type: 'message',
        value:
          'A service is unavailable or would exceed 20 units. Adjust your basket before reordering.',
      })
      return
    }
    booking.setCity(order.city)
    booking.setBranchId(order.branchId)
    order.lines.forEach((line) =>
      booking.setQuantity(
        line.serviceId,
        (booking.basket[line.serviceId] ?? 0) + line.quantity,
      ),
    )
    navigate('/book')
  }
  return (
    <article
      className={`customer-order-card my-orders-card ${cancelled ? 'is-cancelled' : completed ? 'is-completed' : processing ? 'is-processing' : 'is-scheduled'}`}
      aria-labelledby={`order-card-${order.id}`}
    >
      <div className="my-orders-card-header">
        <span className="my-orders-status">
          {processing
            ? 'Live Processing'
            : order.status === 'confirmed'
              ? 'Confirmed'
              : orderStatusLabel(order)}
        </span>
        <span className="my-orders-date">{date}</span>
      </div>
      <div className="my-orders-card-body">
        <div>
          <h2 id={`order-card-${order.id}`}>
            <Link to={`/orders/${order.id}`}>Order #{order.id}</Link>
          </h2>
          <p>{description}</p>
        </div>
        <strong>
          {cancelled ? (
            <s>{formatCurrency(order.total)}</s>
          ) : (
            formatCurrency(order.total)
          )}
        </strong>
      </div>
      {processing && (
        <Link
          to={`/orders/${order.id}/tracking`}
          className="my-orders-tracking"
        >
          <span className="sr-only">Track order {order.id}</span>
          <ol aria-label="Order progress">
            {steps.map((label, index) => (
              <li
                key={label}
                className={
                  index < stage
                    ? 'is-done'
                    : index === stage
                      ? 'is-current'
                      : 'is-pending'
                }
                aria-current={index === stage ? 'step' : undefined}
              >
                <span className="my-orders-step-icon">
                  {index < stage ? (
                    <Icon name="check" size={13} />
                  ) : index === 2 ? (
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      aria-hidden="true"
                    >
                      <path d="M13 3c1 5-5 6-3 10 1-1 2-2 2-4 4 3 7 5 6 9a6 6 0 0 1-12-1c0-5 5-7 7-14Z" />
                    </svg>
                  ) : (
                    <Icon name="truck" size={13} />
                  )}
                </span>
                <span className="my-orders-step-label">{label}</span>
                <span className="my-orders-step-state">
                  {index < stage
                    ? 'Completed'
                    : index === stage
                      ? 'In Progress'
                      : 'Pending'}
                </span>
              </li>
            ))}
          </ol>
        </Link>
      )}
      {cancelled && (
        <div className="my-orders-cancellation">
          <p>
            Reason:{' '}
            {order.sample
              ? 'Not recorded'
              : order.cancellationReason || 'Not recorded'}
          </p>
          <strong>
            {order.refunded > 0
              ? `${formatCurrency(order.refunded)} Refunded • ${order.paymentMethod}`
              : 'No refund recorded'}
          </strong>
        </div>
      )}
      {completed ? (
        <div className="my-orders-completed-actions">
          <div>
            <Link
              className="my-orders-invoice"
              to={`/orders/${order.id}/invoice`}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <path d="M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 16h6" />
              </svg>
              Bill &amp; Invoice PDF
            </Link>
            <button
              type="button"
              className="my-orders-reorder"
              onClick={reorder}
            >
              Reorder
            </button>
          </div>
          <Link
            className="my-orders-review"
            to={`/reviews?order=${encodeURIComponent(order.id)}`}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              {reviewed ? (
                <path d="m12 2 3 2 4 .5.5 4L22 12l-2.5 3.5-.5 4-4 .5-3 2-3-2-4-.5-.5-4L2 12l2.5-3.5.5-4L9 4Z M8 12l3 3 5-6" />
              ) : (
                <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z" />
              )}
            </svg>
            {reviewed ? 'View your review' : 'Rate this order'}
          </Link>
        </div>
      ) : (
        <nav
          className="my-orders-web-actions"
          aria-label={`Actions for order ${order.id}`}
        >
          <Link to={`/orders/${order.id}/tracking`}>Track order</Link>
          <Link to={`/orders/${order.id}/invoice`}>Invoice &amp; payment</Link>
        </nav>
      )}
    </article>
  )
}
