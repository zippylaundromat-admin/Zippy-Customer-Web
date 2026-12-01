import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useCustomer } from '@/features/account/context/CustomerContext'
import {
  CustomerPageHeading,
  EmptyState,
} from '@/components/ui/CustomerPageHeading'
import { Modal } from '@/components/ui/Modal'
import { formatCurrency } from '@/utils/formatCurrency'
import { formatDateTime } from '@/utils/dateTime'
import { orderDue } from '@/features/orders/data/orderStatus'
export function WalletPage() {
  const { state, dispatch } = useCustomer(),
    [filter, setFilter] = useState('All'),
    [topup, setTopup] = useState(false),
    [amount, setAmount] = useState('500'),
    [dues, setDues] = useState(false)
  const rows = state.transactions.filter(
    (t) =>
      filter === 'All' ||
      (filter === 'Credits' ? t.amountPaise > 0 : t.amountPaise < 0),
  )
  const total = (kind: string) =>
    state.transactions
      .filter((t) => t.kind === kind)
      .reduce((sum, t) => sum + Math.abs(t.amountPaise), 0) / 100
  function addMoney(event: FormEvent) {
    event.preventDefault()
    const paise = Math.round(Number(amount) * 100)
    if (!Number.isFinite(paise) || paise < 1 || paise > 1000000) return
    dispatch({ type: 'topup', amountPaise: paise })
    setTopup(false)
  }
  return (
    <>
      <CustomerPageHeading
        title="A little credit. A lot of care."
        description="Your demo balance, wallet dues, and payment history in one place."
      />
      <div className="wallet-hero">
        <div>
          <p>Available demo balance</p>
          <strong>{formatCurrency(state.balancePaise / 100)}</strong>
          <span>No real money. Just a little preview.</span>
        </div>
        <div className="customer-actions">
          <button
            className="button button-primary"
            onClick={() => setTopup(true)}
          >
            Add demo money
          </button>
          <button
            className="button button-white"
            disabled={!state.duesPaise}
            onClick={() => setDues(true)}
          >
            {state.duesPaise ? 'Pay wallet dues' : 'No wallet dues'}
          </button>
        </div>
      </div>
      <div className="customer-stats four-stats">
        <div>
          <span>Cashback earned</span>
          <strong>{formatCurrency(total('cashback'))}</strong>
        </div>
        <div>
          <span>Total refunds</span>
          <strong>{formatCurrency(total('refund'))}</strong>
        </div>
        <div>
          <span>Wallet dues</span>
          <strong>{formatCurrency(state.duesPaise / 100)}</strong>
        </div>
        <div>
          <span>Wallet payments</span>
          <strong>{formatCurrency(total('payment'))}</strong>
        </div>
      </div>
      <div className="customer-callout">
        <strong>
          Available credit (demo):{' '}
          {formatCurrency(Math.max(0, 1000 - state.duesPaise / 100))}
        </strong>
        <p>
          Sample ₹1,000 credit limit is informational and cannot fund an order.
          Wallet dues and order balances are separate.
        </p>
      </div>
      <div className="customer-panel">
        <div className="customer-section-title">
          <h2>Every little entry.</h2>
          <div
            className="customer-tabs"
            role="group"
            aria-label="Wallet history filters"
          >
            {['All', 'Credits', 'Debits'].map((item) => (
              <button
                className={filter === item ? 'active' : ''}
                aria-pressed={filter === item}
                key={item}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        {rows.length ? (
          <div className="transaction-list">
            {rows.map((row) => (
              <div className="transaction-row" key={row.id}>
                <span
                  className={`transaction-symbol ${row.amountPaise > 0 ? 'credit' : ''}`}
                >
                  {row.amountPaise > 0 ? '+' : '−'}
                </span>
                <div>
                  <strong>{row.title}</strong>
                  <small>
                    {row.reference} · {formatDateTime(row.date)}
                  </small>
                </div>
                <b className={row.amountPaise > 0 ? 'success-text' : ''}>
                  {row.amountPaise > 0 ? '+' : '−'}
                  {formatCurrency(Math.abs(row.amountPaise) / 100)}
                </b>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="No entries in this category." />
        )}
      </div>
      <div className="customer-panel">
        <h2>Your invoices & order payments</h2>
        <p>
          Wallet can cover up to the branch’s limit after dues are cleared. Mock
          online payment can settle the rest.
        </p>
        <div className="customer-link-list">
          {state.orders.map((order) => (
            <Link key={order.id} to={`/orders/${order.id}/invoice`}>
              <span>
                #{order.id}
                <small>
                  {order.status === 'cancelled'
                    ? 'Cancelled'
                    : order.paymentMethod}
                </small>
              </span>
              <strong>{formatCurrency(orderDue(order))} due</strong>
            </Link>
          ))}
        </div>
      </div>
      <div className="customer-panel">
        <h2>Mock online payment history</h2>
        <p>
          Gateway attempts are separate from wallet transactions. Failed or
          cancelled attempts never change an invoice.
        </p>
        {state.paymentHistory.length ? (
          <div className="customer-link-list">
            {state.paymentHistory.map((attempt) => (
              <Link key={attempt.id} to={`/orders/${attempt.orderId}/invoice`}>
                <span>
                  {attempt.orderId}
                  <small>
                    {attempt.id} · {formatDateTime(attempt.date)}
                  </small>
                </span>
                <span>
                  <strong>{formatCurrency(attempt.amount)}</strong>
                  <small>
                    {attempt.outcome === 'success'
                      ? 'Successful'
                      : attempt.outcome === 'failed'
                        ? 'Failed · no debit'
                        : 'Cancelled · no debit'}
                  </small>
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p>
            No mock online payments yet. Open an unpaid order invoice to explore
            payment outcomes.
          </p>
        )}
      </div>
      {topup && (
        <Modal
          title="A little extra in your wallet"
          onClose={() => setTopup(false)}
        >
          <form className="customer-form" onSubmit={addMoney}>
            <p>
              Demo money only. No card, bank account, or gateway is connected.
            </p>
            <label>
              Amount in rupees
              <input
                type="number"
                required
                min="0.01"
                max="10000"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </label>
            <div className="amount-presets">
              {[100, 500, 1000, 2000].map((value) => (
                <button
                  type="button"
                  key={value}
                  onClick={() => setAmount(String(value))}
                >
                  {formatCurrency(value)}
                </button>
              ))}
            </div>
            <button type="submit" className="button button-primary">
              Add demo money
            </button>
          </form>
        </Modal>
      )}
      {dues && (
        <Modal title="Settle wallet dues?" onClose={() => setDues(false)}>
          <p>
            {formatCurrency(state.duesPaise / 100)} will be deducted from the
            demo wallet. Old sample invoices remain unchanged.
          </p>
          <div className="customer-actions">
            {state.balancePaise < state.duesPaise ? (
              <button
                className="button button-primary"
                onClick={() => {
                  setDues(false)
                  setTopup(true)
                }}
              >
                Add money first
              </button>
            ) : (
              <button
                className="button button-primary"
                onClick={() => {
                  dispatch({ type: 'payDues' })
                  setDues(false)
                }}
              >
                Pay {formatCurrency(state.duesPaise / 100)} in demo dues
              </button>
            )}
            <button
              className="button button-outline"
              onClick={() => setDues(false)}
            >
              Cancel
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
