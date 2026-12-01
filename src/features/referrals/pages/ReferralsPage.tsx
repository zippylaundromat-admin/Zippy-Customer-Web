import { useState } from 'react'
import { useCustomer } from '@/features/account/context/CustomerContext'
import { CustomerPageHeading } from '@/components/ui/CustomerPageHeading'
import { formatCurrency } from '@/utils/formatCurrency'
const code = 'ZP-FRESH123'
const rewards = [
  { title: 'Referral under review', kind: 'Pending', amount: 100 },
  { title: 'Reward used', kind: 'Used', amount: 25 },
  { title: 'Referral reward earned', kind: 'Earned', amount: 100 },
  { title: 'Reward credit expired', kind: 'Expired', amount: 20 },
  { title: 'Welcome reward', kind: 'Earned', amount: 50 },
]
export function ReferralsPage() {
  const { dispatch } = useCustomer(),
    [sharing, setSharing] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      dispatch({
        type: 'message',
        value:
          'Referral code copied. Sharing never automatically grants rewards.',
      })
    } catch {
      dispatch({
        type: 'message',
        value: 'Clipboard is unavailable. Select and copy the visible code.',
      })
    }
  }
  async function share() {
    setSharing(true)
    try {
      if (navigator.share)
        await navigator.share({
          title: 'Zippy Laundry',
          text: `A little less laundry. My demo referral code is ${code}. No real reward is granted by sharing.`,
        })
      else await copy()
    } catch {
      dispatch({
        type: 'message',
        value: 'Sharing closed. Your rewards are unchanged.',
      })
    } finally {
      setSharing(false)
    }
  }
  return (
    <>
      <CustomerPageHeading
        title="Fresh care is better together."
        description="Share your sample referral code and explore the app’s separate mock reward ledger."
      />
      <div className="referral-hero">
        <span className="customer-pill">REFER & EARN · PREVIEW</span>
        <h2>A little care, passed along.</h2>
        <p>Your personal demo referral code</p>
        <code>{code}</code>
        <div className="customer-actions">
          <button
            className="button button-primary"
            disabled={sharing}
            onClick={share}
          >
            {sharing ? 'Opening share…' : 'Share code'}
          </button>
          <button className="button button-outline" onClick={copy}>
            Copy code
          </button>
        </div>
      </div>
      <div className="customer-stats four-stats">
        {[
          ['Available', 105],
          ['Pending', 100],
          ['Used', 25],
          ['Expired', 20],
        ].map(([label, value]) => (
          <div key={label}>
            <span>{label}</span>
            <strong>{formatCurrency(Number(value))}</strong>
          </div>
        ))}
      </div>
      <div className="customer-callout">
        <strong>How the sample reward works</strong>
        <p>
          A friend’s first eligible paid and completed order would be verified
          before a ₹100 reward is granted. Self-referrals and duplicate orders
          do not qualify. Rewards are separate from wallet funds, and cannot be
          redeemed or transferred in this preview.
        </p>
      </div>
      <div className="customer-panel">
        <h2>Your reward story</h2>
        <div className="transaction-list">
          {rewards.map((reward) => (
            <div className="transaction-row" key={reward.title}>
              <div>
                <strong>{reward.title}</strong>
                <small>Static sample entry · {reward.kind}</small>
              </div>
              <b>
                {reward.kind === 'Used' || reward.kind === 'Expired'
                  ? '−'
                  : '+'}
                {formatCurrency(reward.amount)}
              </b>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
