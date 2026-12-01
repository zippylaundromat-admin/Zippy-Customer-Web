import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CustomerPageHeading } from '@/components/ui/CustomerPageHeading'
import { branches, cities } from '@/features/branches/data/branches'
import { branchPhones } from '../data/branchPhones'
import { useBooking } from '@/features/booking/context/BookingContext'
export function ContactPage() {
  const booking = useBooking(),
    [params] = useSearchParams()
  const initial =
    branches.find((b) => b.id === params.get('branch')) ??
    branches.find((b) => b.id === booking.branchId)!
  const [city, setCity] = useState(initial.city),
    [id, setId] = useState(initial.id)
  const branch = branches.find((b) => b.id === id)!,
    phone = branchPhones[branch.id] ?? ''
  return (
    <>
      <CustomerPageHeading
        title="Your local team, a tap away."
        description="Explore sample branch contacts. These selectors don’t change your booking branch."
      />
      <div className="customer-panel customer-form">
        <div className="customer-form-grid">
          <label>
            Contact city
            <select
              value={city}
              onChange={(e) => {
                setCity(e.target.value)
                setId(branches.find((b) => b.city === e.target.value)!.id)
              }}
            >
              {cities.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Contact branch
            <select value={id} onChange={(e) => setId(e.target.value)}>
              {branches
                .filter((b) => b.city === city)
                .map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
            </select>
          </label>
        </div>
        <div className="contact-branch">
          <span className="customer-pill">SAMPLE BRANCH DIRECTORY</span>
          <h2>{branch.name}</h2>
          <p>{branch.address}</p>
          <p>{branch.hours} · IST</p>
          <strong>{phone}</strong>
          <p className="fine-print">
            Numbers and addresses are sample catalogue information. Call opens
            your dialer; WhatsApp opens a draft for you to choose whether to
            send.
          </p>
          <div className="customer-actions">
            <a
              href={`tel:${phone.replace(/[^+0-9]/g, '')}`}
              className="button button-primary"
            >
              Open dialer
            </a>
            <a
              className="button button-outline"
              href={`https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent('Hello Zippy ' + branch.name + ' team, I have a question about laundry care.')}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open WhatsApp draft
            </a>
          </div>
        </div>
      </div>
      <div className="customer-callout">
        <p>
          Central support email, registered office, and legal entity details are
          not configured in the preview.
        </p>
        <Link to="/support" className="text-link">
          FAQs & order-linked support
        </Link>
      </div>
    </>
  )
}
