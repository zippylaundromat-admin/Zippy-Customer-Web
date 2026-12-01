import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCustomer } from '@/features/account/context/CustomerContext'
import {
  CustomerPageHeading,
  EmptyState,
} from '@/components/ui/CustomerPageHeading'
import { Modal } from '@/components/ui/Modal'
import { formatDateTime } from '@/utils/dateTime'
export function NotificationsPage() {
  const { state, dispatch } = useCustomer(),
    [filter, setFilter] = useState('All'),
    [category, setCategory] = useState('All categories'),
    [consent, setConsent] = useState(false)
  const unread = state.notices.filter((n) => !n.read).length
  const notices = state.notices.filter(
    (n) =>
      (filter !== 'Unread' || !n.read) &&
      (category === 'All categories' || n.category === category),
  )
  return (
    <>
      <CustomerPageHeading
        title="A little update, just for you."
        description="Order milestones, payment reminders, and your Zippy extras."
        action={
          <button
            className="button button-outline button-small"
            disabled={!unread}
            onClick={() => dispatch({ type: 'readAll' })}
          >
            Mark all as read
          </button>
        }
      />
      <div className="customer-callout notification-consent">
        <div>
          <strong>
            {state.pushConsent
              ? 'Push preview is enabled'
              : 'Choose how you stay updated.'}
          </strong>
          <p>
            In-app sample updates only. No OS permission or real push
            notification is sent.
          </p>
          <Link className="text-link" to="/settings">
            Communication preferences
          </Link>
        </div>
        <div className="customer-actions">
          <button
            className="button button-primary button-small"
            onClick={() =>
              state.pushConsent
                ? dispatch({ type: 'push', value: false })
                : setConsent(true)
            }
          >
            {state.pushConsent ? 'Turn off preview' : 'Enable push preview'}
          </button>
          {state.pushConsent && (
            <button
              className="button button-outline button-small"
              onClick={() => dispatch({ type: 'previewPush' })}
            >
              Send mock preview
            </button>
          )}
        </div>
      </div>
      <div className="customer-toolbar">
        <div className="customer-tabs" role="group" aria-label="Inbox filters">
          {['All', 'Unread'].map((item) => (
            <button
              key={item}
              className={filter === item ? 'active' : ''}
              aria-pressed={filter === item}
              onClick={() => setFilter(item)}
            >
              {item} ({item === 'All' ? state.notices.length : unread})
            </button>
          ))}
        </div>
        <label className="customer-select-label">
          <span className="sr-only">Notification category</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {[
              'All categories',
              'Orders',
              'Payments',
              'Membership',
              'Account',
            ].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
      </div>
      {notices.length ? (
        <div className="notifications-list">
          {notices.map((item) => (
            <article
              key={item.id}
              className={`customer-panel notification-card ${item.read ? '' : 'unread'}`}
            >
              <div>
                <span className="customer-pill">{item.category}</span>
                <small>{formatDateTime(item.createdAt)}</small>
              </div>
              <h2>{item.title}</h2>
              <p>{item.message}</p>
              <div className="customer-actions">
                <Link
                  className="text-link"
                  to={item.to}
                  onClick={() => dispatch({ type: 'readNotice', id: item.id })}
                >
                  View update
                </Link>
                {!item.read && (
                  <button
                    className="text-link"
                    onClick={() =>
                      dispatch({ type: 'readNotice', id: item.id })
                    }
                  >
                    Mark as read
                  </button>
                )}
                <span className="notification-read-label">
                  {item.read ? 'Read' : 'Unread'}
                </span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          title={
            filter === 'Unread'
              ? 'You’re all caught up.'
              : 'No updates in this category.'
          }
        >
          <p>Try another filter or send a mock preview.</p>
          <button
            className="text-link"
            onClick={() => {
              setFilter('All')
              setCategory('All categories')
            }}
          >
            Show all updates
          </button>
        </EmptyState>
      )}
      <button
        className="text-link"
        disabled={!state.notices.some((n) => n.read)}
        onClick={() => dispatch({ type: 'clearRead' })}
      >
        Clear read updates
      </button>
      {consent && (
        <Modal
          title="Allow in-app push previews?"
          onClose={() => setConsent(false)}
        >
          <p>
            This records optional consent for a local inbox preview. No system
            permission is requested and no message leaves the browser.
          </p>
          <div className="customer-actions">
            <button
              className="button button-primary"
              disabled={!state.privacyConsent}
              onClick={() => {
                dispatch({ type: 'push', value: true })
                setConsent(false)
              }}
            >
              Allow preview
            </button>
            <button
              className="button button-outline"
              onClick={() => setConsent(false)}
            >
              Not now
            </button>
          </div>
          {!state.privacyConsent && (
            <Link
              to="/security-privacy"
              className="text-link"
              onClick={() => setConsent(false)}
            >
              Restore optional consent first
            </Link>
          )}
        </Modal>
      )}
    </>
  )
}
