import { useState, type FormEvent } from 'react'
import { Modal } from '@/components/ui/Modal'
import { useCustomer } from '@/features/account/context/CustomerContext'
import type { SavedAddress } from '@/features/account/types'
import { cities } from '@/features/branches/data/branches'
export function AddressEditor({
  address,
  onClose,
}: {
  address?: SavedAddress
  onClose: () => void
}) {
  const { state, dispatch } = useCustomer()
  const [draft, setDraft] = useState<SavedAddress>(
    address ?? {
      id: crypto.randomUUID(),
      label: 'Home',
      recipient: state.profile.name,
      phone: state.profile.phone,
      line: '',
      locality: '',
      city: 'Bengaluru',
      state: 'Karnataka',
      pin: '',
      landmark: '',
    },
  )
  const [error, setError] = useState('')
  const regions: Record<string, string> = {
    Bengaluru: 'Karnataka',
    Mumbai: 'Maharashtra',
    Pune: 'Maharashtra',
    Nashik: 'Maharashtra',
    'New Delhi': 'Delhi NCR',
    Hyderabad: 'Telangana',
  }
  const update = (key: keyof SavedAddress, value: string) =>
    setDraft((old) => ({
      ...old,
      [key]: value,
      ...(key === 'city' ? { state: regions[value] ?? '' } : {}),
    }))
  function save(event: FormEvent) {
    event.preventDefault()
    if (
      !draft.recipient.trim() ||
      draft.line.trim().length < 3 ||
      !draft.locality.trim() ||
      !draft.state.trim() ||
      !/^[6-9][0-9]{9}$/.test(draft.phone) ||
      !/^[1-9][0-9]{5}$/.test(draft.pin)
    ) {
      setError(
        'Complete the address, recipient, ten-digit mobile, and six-digit PIN code.',
      )
      return
    }
    dispatch({
      type: 'address',
      value: {
        ...draft,
        recipient: draft.recipient.trim(),
        line: draft.line.trim(),
        locality: draft.locality.trim(),
        state: draft.state.trim(),
      },
    })
    onClose()
  }
  return (
    <Modal
      title={address ? 'Edit your address' : 'A new place for fresh starts'}
      onClose={onClose}
    >
      <form className="customer-form" onSubmit={save}>
        <p>
          Enter the address manually. This static website does not use a map or
          GPS service.
        </p>
        <div className="customer-form-grid">
          <label>
            Address type
            <select
              value={draft.label}
              onChange={(e) => update('label', e.target.value)}
            >
              <option>Home</option>
              <option>Work</option>
              <option>Other</option>
            </select>
          </label>
          <label>
            Recipient name
            <input
              required
              maxLength={60}
              value={draft.recipient}
              onChange={(e) => update('recipient', e.target.value)}
              autoComplete="name"
            />
          </label>
          <label className="full-field">
            House / flat, building & street
            <input
              required
              minLength={3}
              maxLength={180}
              value={draft.line}
              onChange={(e) => update('line', e.target.value)}
              autoComplete="street-address"
            />
          </label>
          <label>
            Area / locality
            <input
              required
              maxLength={100}
              value={draft.locality}
              onChange={(e) => update('locality', e.target.value)}
            />
          </label>
          <label>
            Service city
            <select
              value={draft.city}
              onChange={(e) => update('city', e.target.value)}
            >
              {cities.map((city) => (
                <option key={city}>{city}</option>
              ))}
            </select>
          </label>
          <label>
            State / region
            <input
              required
              maxLength={80}
              value={draft.state}
              onChange={(e) => update('state', e.target.value)}
            />
          </label>
          <label>
            PIN code
            <input
              required
              inputMode="numeric"
              pattern="[1-9][0-9]{5}"
              maxLength={6}
              value={draft.pin}
              onChange={(e) => update('pin', e.target.value.replace(/\D/g, ''))}
              autoComplete="postal-code"
            />
          </label>
          <label>
            Mobile number
            <input
              required
              type="tel"
              inputMode="numeric"
              pattern="[6-9][0-9]{9}"
              maxLength={10}
              value={draft.phone}
              onChange={(e) =>
                update('phone', e.target.value.replace(/\D/g, ''))
              }
              autoComplete="tel-national"
            />
          </label>
          <label>
            Landmark <small>(optional)</small>
            <input
              maxLength={120}
              value={draft.landmark}
              onChange={(e) => update('landmark', e.target.value)}
            />
          </label>
        </div>
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <button className="button button-primary" type="submit">
          Save address
        </button>
      </form>
    </Modal>
  )
}
