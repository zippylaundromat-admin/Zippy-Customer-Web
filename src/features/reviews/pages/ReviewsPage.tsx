import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useCustomer } from '@/features/account/context/CustomerContext'
import {
  CustomerPageHeading,
  EmptyState,
} from '@/components/ui/CustomerPageHeading'
import { ReviewEditor } from '../components/ReviewEditor'
import { formatDate } from '@/utils/dateTime'
export function ReviewsPage() {
  const { state } = useCustomer(),
    [params] = useSearchParams(),
    [selected, setSelected] = useState(params.get('order') ?? '')
  const orders = state.orders.filter((o) => o.status === 'delivered'),
    order = orders.find((o) => o.id === selected)
  return (
    <>
      <CustomerPageHeading
        title="A little feedback, better care."
        description="Rate your completed orders. Your words stay in this browser visit, never posted publicly."
      />
      {orders.length ? (
        <div className="customer-stack">
          {orders.map((item) => {
            const review = state.reviews.find((r) => r.orderId === item.id)
            return (
              <article
                className="customer-panel review-order-card"
                key={item.id}
              >
                <div>
                  <span className="customer-pill">COMPLETED</span>
                  <h2>{item.lines.map((line) => line.name).join(', ')}</h2>
                  <p>
                    #{item.id} · {formatDate(item.date)}
                  </p>
                  {review && (
                    <p
                      className="review-stars"
                      aria-label={`Overall rating ${review.overall} out of 5`}
                    >
                      {'★'.repeat(review.overall)}
                      {'☆'.repeat(5 - review.overall)}
                    </p>
                  )}
                </div>
                <button
                  className="button button-primary button-small"
                  onClick={() => setSelected(item.id)}
                >
                  {review ? 'View your review' : 'Rate this order'}
                </button>
              </article>
            )
          })}
        </div>
      ) : (
        <EmptyState title="Good care is worth talking about.">
          <p>Your delivered or collected orders will appear here.</p>
        </EmptyState>
      )}
      {order && <ReviewEditor order={order} onClose={() => setSelected('')} />}
    </>
  )
}
