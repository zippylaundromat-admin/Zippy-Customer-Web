import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '@/components/ui/Icon'
import { formatCurrency } from '@/utils/formatCurrency'
import type { Receipt } from '../types'
export function BookingConfirmation({ receipt }: { receipt: Receipt }) {
  const [copied, setCopied] = useState(false)
  return (
    <section className="booking-section">
      <div className="page-container confirmation-wrap">
        <div className="confirmation-card" role="status">
          <span className="confirmation-icon">
            <Icon name="check" size={36} />
          </span>
          <p className="eyebrow">YOUR DEMO BOOKING</p>
          <h1>A fresh start, all set.</h1>
          <p>
            This is your demo receipt. No pickup has been scheduled and no
            payment has been collected.
          </p>
          <div className="receipt-id">
            <span>{receipt.id}</span>
            <button
              className="text-link"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(receipt.id)
                  setCopied(true)
                } catch {
                  setCopied(false)
                }
              }}
            >
              {copied ? 'Copied' : 'Copy reference'}
            </button>
          </div>
          <dl className="receipt-details">
            <div>
              <dt>Guest</dt>
              <dd>{receipt.details.name}</dd>
            </div>
            <div>
              <dt>Branch</dt>
              <dd>
                {receipt.branch}, {receipt.city}
              </dd>
            </div>
            <div>
              <dt>
                {receipt.details.mode === 'pickup' ? 'Pickup' : 'Drop-off'}
              </dt>
              <dd>
                {receipt.details.date} · {receipt.slotLabel} IST
              </dd>
            </div>
            {receipt.details.mode === 'pickup' && (
              <div>
                <dt>Address</dt>
                <dd>
                  {receipt.details.address}, {receipt.details.pin}
                </dd>
              </div>
            )}
            <div>
              <dt>Services</dt>
              <dd>
                {receipt.services
                  .map((item) => `${item.name} × ${item.quantity} ${item.unit}`)
                  .join(', ')}
              </dd>
            </div>
            <div>
              <dt>Estimated total</dt>
              <dd>
                <strong>{formatCurrency(receipt.total)}</strong>
              </dd>
            </div>
          </dl>
          <div className="confirmation-actions">
            <Link
              to={`/orders/${receipt.id}/tracking`}
              className="button button-primary"
            >
              Track order
            </Link>
            <Link
              to={`/orders/${receipt.id}/invoice`}
              className="button button-outline"
            >
              Invoice & payment
            </Link>
            <Link to="/orders" className="button button-outline">
              All orders
            </Link>
            <button
              className="button button-outline"
              onClick={() => window.print()}
            >
              Print receipt
            </button>
            <Link to="/" className="button button-primary">
              Back to Zippy
            </Link>
          </div>
          <p className="fine-print">
            Your booking is available in Orders during this visit. Reloading
            resets the guest workspace. Personal details are never sent to a
            server.
          </p>
        </div>
      </div>
    </section>
  )
}
