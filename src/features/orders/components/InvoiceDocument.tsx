import type { CustomerOrder } from '@/features/account/types'
import { orderDue } from '../data/orderStatus'
import { formatCurrency } from '@/utils/formatCurrency'
import { formatDate } from '@/utils/dateTime'
export function InvoiceDocument({ order }: { order: CustomerOrder }) {
  return (
    <article className="invoice-document">
      <div className="invoice-brand">
        <div>
          <span>Zippy Laundry</span>
          <p>
            {order.branch}, {order.city}
          </p>
        </div>
        <div>
          <strong>
            {order.sample ? 'SAMPLE INVOICE' : 'ESTIMATED INVOICE'}
          </strong>
          <p>DEMO-INV-{order.id}</p>
        </div>
      </div>
      <div className="invoice-meta">
        <div>
          <small>BILLED TO</small>
          <strong>{order.name || 'Guest customer'}</strong>
          <p>{order.address}</p>
        </div>
        <div>
          <small>ORDER DATE</small>
          <strong>{formatDate(order.createdAt)}</strong>
          <p>Order #{order.id}</p>
        </div>
      </div>
      <div
        className="customer-table-wrap"
        tabIndex={0}
        role="region"
        aria-label="Invoice line items"
      >
        <table>
          <thead>
            <tr>
              <th scope="col">Service</th>
              <th scope="col">Quantity</th>
              <th scope="col">Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.lines.map((line, index) => (
              <tr key={line.serviceId + index}>
                <td>
                  {line.name}
                  <small>
                    {line.unitPrice
                      ? `${formatCurrency(line.unitPrice)} / ${line.unit}`
                      : 'Recorded sample assessment'}
                  </small>
                </td>
                <td>
                  {line.quantity} {line.unit}
                </td>
                <td>{formatCurrency(line.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="invoice-totals">
        <div>
          <dt>Service subtotal</dt>
          <dd>{formatCurrency(order.subtotal)}</dd>
        </div>
        <div>
          <dt>Care & packaging</dt>
          <dd>{formatCurrency(order.packaging)}</dd>
        </div>
        <div>
          <dt>{order.coupon || 'Savings'}</dt>
          <dd>−{formatCurrency(order.discount)}</dd>
        </div>
        <div>
          <dt>Pickup & delivery</dt>
          <dd>FREE</dd>
        </div>
        <div>
          <dt>Tax (not configured)</dt>
          <dd>₹0</dd>
        </div>
        <div className="invoice-total">
          <dt>Estimated total</dt>
          <dd>{formatCurrency(order.total)}</dd>
        </div>
        <div>
          <dt>Paid · {order.paymentMethod}</dt>
          <dd>{formatCurrency(order.paid)}</dd>
        </div>
        {order.walletPaid > 0 && (
          <div>
            <dt>Included wallet credit</dt>
            <dd>{formatCurrency(order.walletPaid)}</dd>
          </div>
        )}
        {order.refunded > 0 && (
          <div>
            <dt>Refunded</dt>
            <dd>{formatCurrency(order.refunded)}</dd>
          </div>
        )}
        <div>
          <dt>Balance due</dt>
          <dd>{formatCurrency(orderDue(order))}</dd>
        </div>
      </dl>
      <p className="invoice-note">
        Demo invoice only. No legal tax invoice is issued. Final charges follow
        garment assessment; no real money is collected in this preview.
      </p>
    </article>
  )
}
