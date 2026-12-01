import { assetUrl } from '@/utils/assetUrl'
import { useState } from 'react'
import { BookButton } from '@/components/ui/BookButton'
import { Icon } from '@/components/ui/Icon'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { useBooking } from '@/features/booking/context/BookingContext'
import { formatCurrency } from '@/utils/formatCurrency'
import {
  services,
  serviceGroups,
  serviceImage,
  type ServiceGroup,
} from '../data/services'
export function PricingSection({
  standalone = false,
}: {
  standalone?: boolean
}) {
  const [group, setGroup] = useState<ServiceGroup>('Laundry')
  const { basket, setQuantity, count } = useBooking()
  const [notice, setNotice] = useState('')
  return (
    <section id="pricing" className="section-space pricing-section">
      <div className="page-container pricing-grid">
        <div>
          <SectionHeading
            as={standalone ? 'h1' : 'h2'}
            label="CLEAR PRICES. FRESH POSSIBILITIES."
            title="Great care, without the guesswork."
            description="Choose what your clothes need. See the estimate before you book."
          />
          <div className="pricing-photo">
            <img
              src={assetUrl('/images/services/wash-iron.jpg')}
              width="384"
              height="384"
              alt="Impeccably pressed pale blue and white shirts"
              loading="lazy"
            />
            <span>
              <Icon name="shirt" size={24} />
              <strong>Freshness starts at ₹79/kg</strong>
            </span>
          </div>
          <p className="section-footnote">
            Transparent starting rates. Final quantities and charges follow
            garment assessment.
          </p>
        </div>
        <div className="price-panel">
          <div
            className="price-tabs"
            role="group"
            aria-label="Service categories"
          >
            {serviceGroups.map((item) => (
              <button
                key={item}
                aria-pressed={item === group}
                className={item === group ? 'active' : ''}
                onClick={() => setGroup(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="price-table">
            <div className="price-table-head">
              <span>YOUR CLOTHES, YOUR CARE</span>
              <span>STARTING AT</span>
            </div>
            {services
              .filter((s) => s.group === group)
              .map((service) => (
                <div className="price-row" key={service.id}>
                  <img
                    src={serviceImage(service.image)}
                    width="48"
                    height="48"
                    alt=""
                    loading="lazy"
                  />
                  <div className="price-row-name">
                    <strong>{service.name}</strong>
                    <span>{service.turnaround}</span>
                  </div>
                  <div className="price-row-amount">
                    <strong>{formatCurrency(service.price)}</strong>
                    <small>/{service.unit}</small>
                  </div>
                  <button
                    className="add-service"
                    aria-label={`Add ${service.name}`}
                    disabled={(basket[service.id] ?? 0) >= 20}
                    onClick={() => {
                      setQuantity(service.id, (basket[service.id] ?? 0) + 1)
                      setNotice(`${service.name} added to your booking.`)
                    }}
                  >
                    <Icon name="plus" size={16} />
                    <span>
                      {basket[service.id] ? basket[service.id] : 'Add'}
                    </span>
                  </button>
                </div>
              ))}
          </div>
          <div className="price-panel-footer">
            <span>
              <Icon name="truck" size={19} /> Pickup & delivery included
            </span>
            <BookButton className="button-small">
              {count ? `Review booking (${count})` : 'Book Now'}
            </BookButton>
          </div>
          <p className="sr-only" role="status">
            {notice}
          </p>
        </div>
      </div>
    </section>
  )
}
