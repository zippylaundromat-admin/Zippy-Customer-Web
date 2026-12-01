import { assetUrl } from '@/utils/assetUrl'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useCustomer } from '@/features/account/context/CustomerContext'
import {
  CustomerPageHeading,
  EmptyState,
} from '@/components/ui/CustomerPageHeading'
import { SupportIssueForm } from '../components/SupportIssueForm'
import { supportFaqs } from '../data/faqs'
import { formatDate } from '@/utils/dateTime'
export function SupportPage() {
  const { state, dispatch } = useCustomer(),
    [params] = useSearchParams(),
    [issue, setIssue] = useState(!!params.get('order')),
    [query, setQuery] = useState('')
  const faqs = supportFaqs.filter((entry) =>
    entry.join(' ').toLowerCase().includes(query.toLowerCase()),
  )
  return (
    <>
      <CustomerPageHeading
        title="A little help, when you need it."
        description="Find a fresh answer, review a request, or get the details for your local team."
      />
      <div className="customer-hero-card support-hero">
        <div>
          <p className="eyebrow">WE’RE HERE FOR YOU</p>
          <h2>Let’s make it a little easier.</h2>
          <p>
            Keep your order ID handy. Your details and invoice are just a click
            away.
          </p>
          <div className="customer-actions">
            <button
              className="button button-primary"
              onClick={() => setIssue(true)}
            >
              Report an order issue
            </button>
            <Link className="button button-outline" to="/orders">
              View orders
            </Link>
          </div>
        </div>
        <img
          src={assetUrl('/images/profile/support.jpg')}
          alt="Customer support headset beside a folded towel"
          width="160"
          height="160"
        />
      </div>
      <div className="customer-section-title">
        <h2>Your support requests</h2>
        <Link to="/contact" className="text-link">
          Contact a branch
        </Link>
      </div>
      {state.tickets.length ? (
        <div className="customer-stack">
          {state.tickets.map((ticket) => (
            <article className="customer-panel ticket-card" key={ticket.id}>
              <div className="customer-section-title">
                <h2>{ticket.id}</h2>
                <span className="customer-pill">{ticket.status}</span>
              </div>
              <p>
                {ticket.orderId} · {ticket.category} · {formatDate(ticket.date)}
              </p>
              <p className="preserve-lines">{ticket.description}</p>
              {ticket.status === 'Open' && (
                <button
                  className="text-link"
                  onClick={() =>
                    dispatch({ type: 'closeTicket', id: ticket.id })
                  }
                >
                  Close demo request
                </button>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="customer-callout">
          <p>
            No requests yet. If something needs attention, start with your order
            above.
          </p>
        </div>
      )}
      <div className="customer-section-title">
        <h2>A few fresh answers.</h2>
      </div>
      <label className="customer-search support-search">
        <span className="sr-only">Search help answers</span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search pickup, invoice, wallet…"
        />
      </label>
      <div className="faq-list customer-faq">
        {faqs.map(([question, answer]) => (
          <details key={question}>
            <summary>
              {question}
              <span aria-hidden="true">+</span>
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
      {!faqs.length && (
        <EmptyState title="No answers found.">
          <button className="text-link" onClick={() => setQuery('')}>
            Clear search
          </button>
        </EmptyState>
      )}
      {issue && (
        <SupportIssueForm
          initialOrder={params.get('order') ?? undefined}
          onClose={() => setIssue(false)}
        />
      )}
    </>
  )
}
