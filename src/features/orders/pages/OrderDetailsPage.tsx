import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useCustomer } from '@/features/account/context/CustomerContext'
import { useBooking } from '@/features/booking/context/BookingContext'
import {
  CustomerPageHeading,
  EmptyState,
} from '@/components/ui/CustomerPageHeading'
import { Modal } from '@/components/ui/Modal'
import { orderDue, orderStatusLabel } from '../data/orderStatus'
import { OrderTimeline } from '../components/OrderTimeline'
import { InvoiceDocument } from '../components/InvoiceDocument'
import { downloadInvoice } from '../utils/downloadInvoice'
import { services } from '@/features/services/data/services'
import { formatCurrency } from '@/utils/formatCurrency'
import { formatDate } from '@/utils/dateTime'
export function OrderDetailsPage({
  view = 'details',
}: {
  view?: 'details' | 'tracking' | 'invoice'
}) {
  const { orderId } = useParams(),
    { state, dispatch } = useCustomer(),
    booking = useBooking(),
    navigate = useNavigate()
  const [cancel, setCancel] = useState(false),
    [reason, setReason] = useState('Plans changed'),
    [pay, setPay] = useState(false),
    [method, setMethod] = useState<'Wallet' | 'Mock online'>('Mock online'),
    [outcome, setOutcome] = useState<'success' | 'failed' | 'cancelled'>(
      'success',
    )
  const order = state.orders.find((item) => item.id === orderId)
  if (!order)
    return (
      <EmptyState as="h1" title="This order isn’t here.">
        <p>
          The guest workspace may have reset. Find your current orders below.
        </p>
        <Link to="/orders" className="button button-primary">
          View orders
        </Link>
      </EmptyState>
    )
  function reorder() {
    if (!order) return
    const requests = order.lines.map((line) => ({
      line,
      service: services.find((s) => s.id === line.serviceId),
    }))
    if (
      requests.some(
        ({ line, service }) =>
          !service ||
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
    requests.forEach(({ line }) =>
      booking.setQuantity(
        line.serviceId,
        (booking.basket[line.serviceId] ?? 0) + line.quantity,
      ),
    )
    navigate('/book')
  }
  function cancelOrder(event: FormEvent) {
    event.preventDefault()
    dispatch({ type: 'cancelOrder', id: order!.id, reason })
    setCancel(false)
  }
  const due = orderDue(order)
  return (
    <>
      <Link to="/orders" className="text-link">
        Back to orders
      </Link>
      <CustomerPageHeading
        eyebrow={order.sample ? 'SAMPLE ORDER' : 'YOUR GUEST BOOKING'}
        title={`Order #${order.id}`}
        description={`${order.branch} · ${formatDate(order.createdAt)}`}
        action={
          <span className={`order-status status-${order.status}`}>
            {orderStatusLabel(order)}
          </span>
        }
      />
      <nav
        className="customer-tabs order-view-tabs"
        aria-label="Order sections"
      >
        {[
          ['Details', ''],
          ['Tracking', '/tracking'],
          ['Invoice & payment', '/invoice'],
        ].map(([label, suffix]) => (
          <Link
            className={
              (suffix === '' && view === 'details') ||
              (suffix === '/tracking' && view === 'tracking') ||
              (suffix === '/invoice' && view === 'invoice')
                ? 'active'
                : ''
            }
            key={label}
            to={`/orders/${order.id}${suffix}`}
          >
            {label}
          </Link>
        ))}
      </nav>
      {view === 'details' && (
        <>
          <div className="customer-panel">
            <div className="customer-section-title">
              <h2>Your order, just as you planned.</h2>
              <button className="text-link" onClick={reorder}>
                Book again
              </button>
            </div>
            <dl className="customer-detail-list">
              <div>
                <dt>Service</dt>
                <dd>
                  {order.lines
                    .map(
                      (line) => `${line.name} × ${line.quantity} ${line.unit}`,
                    )
                    .join(', ')}
                </dd>
              </div>
              <div>
                <dt>Handover</dt>
                <dd>
                  {order.mode === 'pickup'
                    ? 'Doorstep pickup & delivery'
                    : 'Branch drop-off & collection'}
                </dd>
              </div>
              <div>
                <dt>Requested window</dt>
                <dd>
                  {formatDate(order.date)} · {order.slot} IST
                </dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{order.address}</dd>
              </div>
              <div>
                <dt>Contact</dt>
                <dd>
                  {order.name} · +91 {order.phone}
                </dd>
              </div>
              <div>
                <dt>Expected ready date</dt>
                <dd>
                  {order.status === 'delivered'
                    ? 'Completed · sample record'
                    : order.status === 'cancelled'
                      ? 'Not applicable'
                      : 'To be confirmed after branch review'}
                </dd>
              </div>
              {order.notes && (
                <div>
                  <dt>Instructions</dt>
                  <dd>{order.notes}</dd>
                </div>
              )}
              <div>
                <dt>Balance due</dt>
                <dd>{formatCurrency(due)}</dd>
              </div>
            </dl>
            {order.status === 'cancelled' && (
              <p className="customer-callout">
                {order.cancellationReason} · {formatCurrency(order.refunded)}{' '}
                refunded.
              </p>
            )}
            <div className="customer-actions">
              <Link
                className="button button-primary"
                to={`/orders/${order.id}/tracking`}
              >
                Track this order
              </Link>
              <Link
                className="button button-outline"
                to={`/support?order=${order.id}`}
              >
                Report an issue
              </Link>
              {['placed', 'confirmed', 'scheduled'].includes(order.status) && (
                <button className="danger-link" onClick={() => setCancel(true)}>
                  Cancel demo order
                </button>
              )}
              {order.status === 'delivered' && (
                <Link className="text-link" to={`/reviews?order=${order.id}`}>
                  Rate your care
                </Link>
              )}
            </div>
          </div>
        </>
      )}
      {view === 'tracking' && (
        <>
          <OrderTimeline order={order} />
          {!['cancelled', 'delivered'].includes(order.status) && (
            <div className="customer-callout demo-controls">
              <div>
                <strong>Explore the next chapter.</strong>
                <p>
                  This control advances only the local demo timeline. No rider
                  or branch is contacted.
                </p>
              </div>
              <button
                className="button button-outline button-small"
                onClick={() => dispatch({ type: 'advanceOrder', id: order.id })}
              >
                Preview next stage
              </button>
            </div>
          )}
          {order.status === 'delivered' && (
            <Link
              className="button button-primary"
              to={`/reviews?order=${order.id}`}
            >
              Share your review
            </Link>
          )}
        </>
      )}
      {view === 'invoice' && (
        <>
          <div className="customer-actions invoice-actions">
            <button
              className="button button-primary"
              onClick={() => downloadInvoice(order)}
            >
              Download invoice PDF
            </button>
            <button
              className="button button-outline"
              onClick={() => window.print()}
            >
              Print / save PDF
            </button>
            {due > 0 && (
              <button
                className="button button-outline"
                onClick={() => setPay(true)}
              >
                Pay demo balance
              </button>
            )}
          </div>
          <InvoiceDocument order={order} />
          <p className="customer-callout">
            Wallet dues are separate from order invoices. Paying one does not
            settle the other.
          </p>
        </>
      )}
      {cancel && (
        <Modal title="Cancel this demo order?" onClose={() => setCancel(false)}>
          <form className="customer-form" onSubmit={cancelOrder}>
            <p>
              Only this local order changes. A recorded paid amount is credited
              to the demo wallet.
            </p>
            <label>
              Cancellation reason
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              >
                <option>Plans changed</option>
                <option>Wrong pickup window</option>
                <option>Booked by mistake</option>
              </select>
            </label>
            <div className="customer-actions">
              <button
                type="button"
                className="button button-outline"
                onClick={() => setCancel(false)}
              >
                Keep booking
              </button>
              <button className="button button-primary" type="submit">
                Cancel demo order
              </button>
            </div>
          </form>
        </Modal>
      )}
      {pay && (
        <Modal title="Preview a payment" onClose={() => setPay(false)}>
          <form
            className="customer-form"
            onSubmit={(e) => {
              e.preventDefault()
              dispatch({
                type: 'payOrder',
                id: order.id,
                method,
                outcome: method === 'Wallet' ? 'success' : outcome,
              })
              setPay(false)
            }}
          >
            <p>
              {formatCurrency(due)} outstanding. No real money is collected.
            </p>
            <label>
              Payment method
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as typeof method)}
              >
                <option>Mock online</option>
                <option>Wallet</option>
              </select>
            </label>
            {method === 'Mock online' && (
              <label>
                Mock gateway result
                <select
                  value={outcome}
                  onChange={(e) => setOutcome(e.target.value as typeof outcome)}
                >
                  <option value="success">Success</option>
                  <option value="failed">Failure</option>
                  <option value="cancelled">Cancellation</option>
                </select>
              </label>
            )}
            {method === 'Wallet' && (
              <p className="customer-callout">
                Clear wallet dues first. Wallet covers up to 50% of the order
                (100% at Koramangala) from ₹100, subject to balance and branch
                eligibility. Any remainder stays due.
              </p>
            )}
            <button className="button button-primary" type="submit">
              Run demo payment
            </button>
            <Link
              to="/wallet"
              className="text-link"
              onClick={() => setPay(false)}
            >
              View wallet
            </Link>
          </form>
        </Modal>
      )}
    </>
  )
}
export function OrderTrackingPage() {
  return <OrderDetailsPage view="tracking" />
}
export function OrderInvoicePage() {
  return <OrderDetailsPage view="invoice" />
}
