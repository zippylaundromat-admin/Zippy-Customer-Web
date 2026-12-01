import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CustomerPageHeading } from '@/components/ui/CustomerPageHeading'
import { Modal } from '@/components/ui/Modal'
const plans = [
  {
    name: 'Silver Monthly',
    price: '₹699',
    copy: '10 kg Wash + Fold & free standard delivery',
    detail: 'A sample monthly package for everyday essentials.',
  },
  {
    name: 'Platinum Family',
    price: '₹1,999',
    copy: '35 kg Wash + Iron + 25% off dry cleaning',
    detail: 'A sample package for a little more laundry and a lot more life.',
  },
]
export function MembershipPage() {
  const [plan, setPlan] = useState<(typeof plans)[number] | null>(null)
  return (
    <>
      <CustomerPageHeading
        title="A little more care, every month."
        description="Explore the Customer App’s sample membership packages. No subscription is active on this website."
      />
      <div className="membership-current">
        <p className="eyebrow">MEMBERSHIP PREVIEW</p>
        <h2>Zippy Prime Silver</h2>
        <p>15% off all orders + free express pickup</p>
        <div>
          <span>Auto-renewal: not enabled</span>
          <Link to="/wallet">View wallet</Link>
        </div>
      </div>
      <div className="membership-grid">
        {plans.map((item) => (
          <article className="customer-panel membership-card" key={item.name}>
            <span className="customer-pill">PLAN PREVIEW</span>
            <h2>{item.name}</h2>
            <p className="membership-price">
              {item.price}
              <small>/ month</small>
            </p>
            <p>{item.copy}</p>
            <button
              className="button button-primary"
              onClick={() => setPlan(item)}
            >
              View package
            </button>
          </article>
        ))}
      </div>
      <div className="customer-callout">
        <p>
          Availability and activation would be confirmed by your branch. No plan
          is purchased, upgraded, renewed, or billed here. Sample credits are
          informational.
        </p>
      </div>
      {plan && (
        <Modal title={plan.name} onClose={() => setPlan(null)}>
          <p>{plan.detail}</p>
          <p>
            <strong>
              {plan.price}/month · {plan.copy}
            </strong>
          </p>
          <p>
            Your branch would confirm service coverage and availability. This
            preview does not activate a plan or collect money.
          </p>
          <div className="customer-actions">
            <Link
              className="button button-primary"
              to="/contact"
              onClick={() => setPlan(null)}
            >
              View branch contacts
            </Link>
            <button
              className="button button-outline"
              onClick={() => setPlan(null)}
            >
              Keep exploring
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
