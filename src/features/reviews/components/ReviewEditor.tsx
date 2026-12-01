import { useId, useState, type FormEvent } from 'react'
import { Modal } from '@/components/ui/Modal'
import { useCustomer } from '@/features/account/context/CustomerContext'
import type { CustomerOrder } from '@/features/account/types'
function Stars({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (value: number) => void
}) {
  const id = useId()
  return (
    <fieldset className="rating-field">
      <legend>{label}</legend>
      <div>
        {[1, 2, 3, 4, 5].map((star) => (
          <label key={star} className={value >= star ? 'filled' : ''}>
            <input
              type="radio"
              required
              name={id}
              value={star}
              checked={value === star}
              onChange={() => onChange(star)}
            />
            <span aria-hidden="true">★</span>
            <span className="sr-only">
              {star} out of 5 for {label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
export function ReviewEditor({
  order,
  onClose,
}: {
  order: CustomerOrder
  onClose: () => void
}) {
  const { state, dispatch } = useCustomer(),
    existing = state.reviews.find((r) => r.orderId === order.id)
  const [service, setService] = useState(0),
    [delivery, setDelivery] = useState(0),
    [overall, setOverall] = useState(0),
    [feedback, setFeedback] = useState('')
  function save(event: FormEvent) {
    event.preventDefault()
    dispatch({
      type: 'review',
      value: {
        orderId: order.id,
        service,
        delivery: order.mode === 'drop' ? 0 : delivery,
        overall,
        feedback: feedback.trim(),
        date: new Date().toISOString(),
      },
    })
    onClose()
  }
  return (
    <Modal
      title={
        existing ? 'Your little words of care' : 'How was your fresh start?'
      }
      onClose={onClose}
    >
      <p>
        Order #{order.id} · One review per completed order. Saved only for this
        visit.
      </p>
      {existing ? (
        <div className="saved-review">
          <p>
            <strong>Service</strong> {existing.service}/5
          </p>
          {order.mode === 'pickup' && (
            <p>
              <strong>Delivery</strong> {existing.delivery}/5
            </p>
          )}
          <p>
            <strong>Overall</strong> {existing.overall}/5
          </p>
          <blockquote>{existing.feedback || 'No written feedback.'}</blockquote>
        </div>
      ) : (
        <form className="customer-form" onSubmit={save}>
          <Stars label="Service" value={service} onChange={setService} />
          {order.mode === 'pickup' ? (
            <Stars label="Delivery" value={delivery} onChange={setDelivery} />
          ) : (
            <p>Delivery rating does not apply to branch drop-off.</p>
          )}
          <Stars
            label="Overall experience"
            value={overall}
            onChange={setOverall}
          />
          <label>
            A few words <small>(optional)</small>
            <textarea
              rows={3}
              maxLength={1000}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Tell us what made your day a little fresher."
            />
          </label>
          <button className="button button-primary" type="submit">
            Save demo review
          </button>
        </form>
      )}
    </Modal>
  )
}
