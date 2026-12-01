import { useState } from 'react'
import type { OrderStatus } from '@/features/account/types'
import { useCustomer } from '@/features/account/context/CustomerContext'
import { BookButton } from '@/components/ui/BookButton'
import { Icon } from '@/components/ui/Icon'
import { MyOrdersCard } from '../components/MyOrdersCard'
import { orderStatusLabel } from '../data/orderStatus'
import '../styles/my-orders.css'

const filters = ['Active', 'Completed', 'Cancelled'] as const
type Filter = (typeof filters)[number]
function inFilter(status: OrderStatus, filter: Filter) {
  return filter === 'Active'
    ? status !== 'delivered' && status !== 'cancelled'
    : filter === 'Completed'
      ? status === 'delivered'
      : status === 'cancelled'
}

export function OrdersPage() {
  const { state } = useCustomer()
  const [filter, setFilter] = useState<Filter>('Active')
  const [query, setQuery] = useState('')
  const search = query.trim().toLowerCase()
  const orders = state.orders.filter(
    (order) =>
      inFilter(order.status, filter) &&
      `${order.id} ${order.branch} ${orderStatusLabel(order)} ${order.lines.map((line) => line.name).join(' ')}`
        .toLowerCase()
        .includes(search),
  )
  function resetFilters() {
    setQuery('')
    setFilter('Active')
  }
  return (
    <section className="my-orders" aria-labelledby="my-orders-title">
      <header className="my-orders-heading">
        <h1 id="my-orders-title">My Orders</h1>
        <BookButton className="my-orders-new-booking">+ New Booking</BookButton>
        <p>Live tracking, invoices &amp; cancellation history</p>
      </header>
      <label className="my-orders-search">
        <span className="sr-only">Search orders</span>
        <input
          type="search"
          placeholder="Search order, service, branch or status"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <div className="my-orders-tabs" role="tablist" aria-label="Order filters">
        {filters.map((item, index) => (
          <button
            key={item}
            id={`orders-tab-${item.toLowerCase()}`}
            type="button"
            role="tab"
            aria-selected={filter === item}
            aria-controls="my-orders-panel"
            tabIndex={filter === item ? 0 : -1}
            onClick={() => setFilter(item)}
            onKeyDown={(event) => {
              let next: number
              if (event.key === 'ArrowRight')
                next = (index + 1) % filters.length
              else if (event.key === 'ArrowLeft')
                next = (index + filters.length - 1) % filters.length
              else if (event.key === 'Home') next = 0
              else if (event.key === 'End') next = filters.length - 1
              else return
              event.preventDefault()
              setFilter(filters[next]!)
              document
                .getElementById(`orders-tab-${filters[next]!.toLowerCase()}`)
                ?.focus()
            }}
          >
            {item} (
            {
              state.orders.filter((order) => inFilter(order.status, item))
                .length
            }
            )
          </button>
        ))}
      </div>
      <div
        id="my-orders-panel"
        role="tabpanel"
        aria-labelledby={`orders-tab-${filter.toLowerCase()}`}
        tabIndex={0}
      >
        {orders.length ? (
          <div className="my-orders-list">
            {orders.map((order) => (
              <MyOrdersCard key={order.id} order={order} />
            ))}
          </div>
        ) : (
          <div className="my-orders-empty">
            <Icon name="bag" size={38} />
            <h2>{state.orders.length ? 'No orders found' : 'No orders yet'}</h2>
            <p>
              {state.orders.length
                ? 'Try another search or filter.'
                : 'Your demo bookings will appear here.'}
            </p>
            {state.orders.length ? (
              <button type="button" onClick={resetFilters}>
                Reset filters
              </button>
            ) : (
              <BookButton>Book a pickup</BookButton>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
