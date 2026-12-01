import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCustomer } from '@/features/account/context/CustomerContext'
import { useBooking } from '@/features/booking/context/BookingContext'
import {
  CustomerPageHeading,
  EmptyState,
} from '@/components/ui/CustomerPageHeading'
import { Modal } from '@/components/ui/Modal'
import { Icon } from '@/components/ui/Icon'
import type { SavedAddress } from '@/features/account/types'
import { AddressEditor } from '../components/AddressEditor'
export function AddressesPage() {
  const { state, dispatch } = useCustomer(),
    booking = useBooking(),
    navigate = useNavigate()
  const [editing, setEditing] = useState<SavedAddress | 'new' | null>(null),
    [removing, setRemoving] = useState<SavedAddress | null>(null)
  return (
    <>
      <CustomerPageHeading
        title="Care, wherever you are."
        description="Home, work, and everywhere in between. Your addresses for this visit."
        action={
          <button
            className="button button-primary"
            onClick={() => setEditing('new')}
          >
            Add an address
          </button>
        }
      />
      {state.addresses.length ? (
        <div className="address-grid">
          {state.addresses.map((address) => (
            <article
              className={`customer-panel address-card ${state.defaultAddress === address.id ? 'is-default' : ''}`}
              key={address.id}
            >
              <div className="customer-section-title">
                <span className="address-label">
                  <Icon name="pin" />
                  {address.label}
                </span>
                {state.defaultAddress === address.id && (
                  <span className="customer-pill">DEFAULT</span>
                )}
              </div>
              <h2>{address.recipient}</h2>
              <p>
                {address.line}
                <br />
                {address.locality}, {address.city}
                <br />
                {address.state} {address.pin}
              </p>
              {address.landmark && <p>Near {address.landmark}</p>}
              <small>+91 {address.phone}</small>
              <div className="customer-actions">
                <button
                  className="text-link"
                  onClick={() => setEditing(address)}
                >
                  Edit
                </button>
                {state.defaultAddress !== address.id && (
                  <button
                    className="text-link"
                    onClick={() =>
                      dispatch({ type: 'defaultAddress', id: address.id })
                    }
                  >
                    Set default
                  </button>
                )}
                <button
                  className="danger-link"
                  onClick={() => setRemoving(address)}
                >
                  Delete
                </button>
              </div>
              <button
                className="button button-outline button-small"
                onClick={() => {
                  dispatch({ type: 'defaultAddress', id: address.id })
                  booking.setCity(address.city)
                  navigate('/book?address=' + encodeURIComponent(address.id))
                }}
              >
                Book a pickup here
              </button>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState title="A fresh start needs an address.">
          <p>Add a home or work address for your next doorstep pickup.</p>
          <button
            className="button button-primary"
            onClick={() => setEditing('new')}
          >
            Add address
          </button>
        </EmptyState>
      )}
      {editing && (
        <AddressEditor
          address={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
      {removing && (
        <Modal title="Remove this address?" onClose={() => setRemoving(null)}>
          <p>
            {removing.label} · {removing.line}. Existing orders keep their
            recorded address.
          </p>
          <div className="customer-actions">
            <button
              className="button button-outline"
              onClick={() => setRemoving(null)}
            >
              Keep address
            </button>
            <button
              className="button button-primary"
              onClick={() => {
                dispatch({ type: 'deleteAddress', id: removing.id })
                setRemoving(null)
              }}
            >
              Remove address
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
