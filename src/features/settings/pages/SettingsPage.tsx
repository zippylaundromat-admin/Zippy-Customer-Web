import { Link } from 'react-router-dom'
import { useCustomer } from '@/features/account/context/CustomerContext'
import type { Preferences } from '@/features/account/types'
import { CustomerPageHeading } from '@/components/ui/CustomerPageHeading'
const channels: { key: keyof Preferences; title: string; copy: string }[] = [
  {
    key: 'orderUpdates',
    title: 'Order updates',
    copy: 'Booking, ready-order, task, and payment updates.',
  },
  {
    key: 'offers',
    title: 'Offers & rewards',
    copy: 'A little extra savings and membership news.',
  },
  {
    key: 'sms',
    title: 'SMS',
    copy: 'Booking confirmations and service updates by text.',
  },
  {
    key: 'whatsapp',
    title: 'WhatsApp',
    copy: 'Helpful updates in your preferred chat app.',
  },
  {
    key: 'email',
    title: 'Email',
    copy: 'Order details, receipts, and updates by email.',
  },
  {
    key: 'push',
    title: 'Push notifications',
    copy: 'Sample in-app updates and reminders.',
  },
]
export function SettingsPage() {
  const { state, dispatch } = useCustomer()
  return (
    <>
      <CustomerPageHeading
        title="Stay connected, your way."
        description="Choose the updates you want and the channels you prefer."
      />
      <div className="customer-panel preference-list">
        {channels.map((channel) => (
          <label className="preference-row" key={channel.key}>
            <span>
              <strong>{channel.title}</strong>
              <small>{channel.copy}</small>
            </span>
            <input
              className="customer-switch"
              type="checkbox"
              checked={state.preferences[channel.key]}
              onChange={(e) =>
                dispatch({
                  type: 'preferences',
                  value: {
                    ...state.preferences,
                    [channel.key]: e.target.checked,
                  },
                })
              }
            />
          </label>
        ))}
      </div>
      <div className="customer-callout">
        <p>
          Changes apply to this visit only. These preferences do not send real
          SMS, email, WhatsApp, or system push messages.
        </p>
        <Link className="text-link" to="/notifications">
          Manage push preview consent
        </Link>
      </div>
    </>
  )
}
