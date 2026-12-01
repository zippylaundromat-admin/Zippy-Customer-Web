import { assetUrl } from '@/utils/assetUrl'
import { Link } from 'react-router-dom'
import { useCustomer } from '../context/CustomerContext'
import { BookButton } from '@/components/ui/BookButton'
import { CustomerPageHeading } from '@/components/ui/CustomerPageHeading'
import { formatCurrency } from '@/utils/formatCurrency'
import { OrderCard } from '@/features/orders/components/OrderCard'
export function AccountPage() {
  const { state } = useCustomer()
  const active = state.orders.filter(
    (o) => !['delivered', 'cancelled'].includes(o.status),
  )
  return (
    <>
      <CustomerPageHeading
        title={
          state.profile.name
            ? `Hello, ${state.profile.name.split(' ')[0]}.`
            : 'Make room for more you.'
        }
        description="Your care, your orders, and your little extras. All in one place."
        action={<BookButton>Book a pickup</BookButton>}
      />
      <div className="customer-hero-card">
        <div>
          <p className="eyebrow">A LITTLE LESS LAUNDRY</p>
          <h2>Your next fresh start is waiting.</h2>
          <p>Choose your favourite care. Leave the rest to Zippy.</p>
          <Link className="text-link" to="/book">
            Plan your next pickup
          </Link>
        </div>
        <img
          src={assetUrl('/images/folded-textiles-photo.jpg')}
          alt="Clean cotton textiles, neatly folded"
          width="150"
          height="150"
        />
      </div>
      <div className="customer-stats">
        <Link to="/orders">
          <span>Active orders</span>
          <strong>{active.length}</strong>
          <small>Follow your fresh start</small>
        </Link>
        <Link to="/wallet">
          <span>Demo wallet</span>
          <strong>{formatCurrency(state.balancePaise / 100)}</strong>
          <small>Balance for this visit</small>
        </Link>
        <Link to="/addresses">
          <span>Saved addresses</span>
          <strong>{state.addresses.length}</strong>
          <small>Care, wherever you are</small>
        </Link>
      </div>
      <div className="customer-section-title">
        <h2>Your latest care</h2>
        <Link className="text-link" to="/orders">
          View all orders
        </Link>
      </div>
      <div className="customer-order-grid">
        {state.orders.slice(0, 2).map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </div>
      <div className="customer-quick-links">
        <Link to="/profile">Make your profile yours</Link>
        <Link to="/offers">Find a little extra savings</Link>
        <Link to="/support">Get a helping hand</Link>
      </div>
    </>
  )
}
