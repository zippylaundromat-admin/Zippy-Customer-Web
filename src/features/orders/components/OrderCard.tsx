import { Link } from 'react-router-dom'
import type { CustomerOrder } from '@/features/account/types'
import { orderDue, orderStatusLabel } from '../data/orderStatus'
import { serviceImage, services } from '@/features/services/data/services'
import { formatCurrency } from '@/utils/formatCurrency'
export function OrderCard({ order }: { order: CustomerOrder }) {
  const image =
    services.find((s) => s.id === order.lines[0]?.serviceId)?.image ??
    'wash-fold'
  return (
    <article className="customer-order-card">
      <div className="customer-order-top">
        <span className={`order-status status-${order.status}`}>
          {orderStatusLabel(order)}
        </span>
        <small>{order.sample ? 'SAMPLE ORDER' : 'GUEST BOOKING'}</small>
      </div>
      <div className="customer-order-main">
        <img src={serviceImage(image)} alt="" width="64" height="64" />
        <div>
          <Link to={`/orders/${order.id}`} className="order-id">
            #{order.id}
          </Link>
          <p>{order.lines.map((line) => line.name).join(' · ')}</p>
          <small>{order.branch}</small>
        </div>
        <strong>{formatCurrency(order.total)}</strong>
      </div>
      <div className="customer-order-meta">
        <span>
          {order.date} · {order.slot} IST
        </span>
        <span>
          {order.status === 'cancelled'
            ? `${formatCurrency(order.refunded)} refunded`
            : orderDue(order)
              ? `${formatCurrency(orderDue(order))} due`
              : 'Paid'}
        </span>
      </div>
      <div className="customer-actions">
        <Link
          to={`/orders/${order.id}/tracking`}
          className="button button-outline button-small"
        >
          Track order
        </Link>
        <Link to={`/orders/${order.id}/invoice`} className="text-link">
          Invoice & payment
        </Link>
      </div>
    </article>
  )
}
