import { useState, type FormEvent } from 'react'
import { Modal } from '@/components/ui/Modal'
import { useCustomer } from '@/features/account/context/CustomerContext'
export function SupportIssueForm({
  initialOrder,
  onClose,
}: {
  initialOrder?: string
  onClose: () => void
}) {
  const { state, dispatch } = useCustomer(),
    [orderId, setOrderId] = useState(
      state.orders.some((o) => o.id === initialOrder)
        ? initialOrder!
        : (state.orders[0]?.id ?? ''),
    ),
    [category, setCategory] = useState('Pickup'),
    [description, setDescription] = useState('')
  const [error, setError] = useState('')
  function save(event: FormEvent) {
    event.preventDefault()
    if (description.trim().length < 10) {
      setError('Describe the issue in at least 10 non-space characters.')
      return
    }
    dispatch({
      type: 'ticket',
      value: {
        id: 'MOCK-SUP-' + crypto.randomUUID().slice(0, 8).toUpperCase(),
        orderId,
        category,
        description: description.trim(),
        status: 'Open',
        date: new Date().toISOString(),
      },
    })
    onClose()
  }
  return (
    <Modal title="A helping hand for your order" onClose={onClose}>
      <form className="customer-form" onSubmit={save}>
        <p>
          Mock support request only. Do not include passwords, OTPs, or payment
          details.
        </p>
        <label>
          Order
          <select
            required
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
          >
            {state.orders.map((o) => (
              <option value={o.id} key={o.id}>
                {o.id} · {o.branch}
              </option>
            ))}
          </select>
        </label>
        <label>
          Issue type
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {['Pickup', 'Garment care', 'Delivery', 'Billing', 'Other'].map(
              (item) => (
                <option key={item}>{item}</option>
              ),
            )}
          </select>
        </label>
        <label>
          What happened?
          <textarea
            required
            minLength={10}
            maxLength={2000}
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <button
          type="submit"
          className="button button-primary"
          disabled={!orderId}
        >
          Save mock request
        </button>
      </form>
    </Modal>
  )
}
