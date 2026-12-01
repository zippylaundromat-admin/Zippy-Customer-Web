import { Link } from 'react-router-dom'
import { BookButton } from '@/components/ui/BookButton'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { services, serviceImage } from '../data/services'
export function ServicesSection({
  standalone = false,
}: {
  standalone?: boolean
}) {
  return (
    <section id="services" className="section-space">
      <div className="page-container">
        <div className="section-top">
          <SectionHeading
            as={standalone ? 'h1' : 'h2'}
            label="A LITTLE CARE GOES A LONG WAY"
            title="Good care. For everything you wear."
            description="From everyday essentials to your occasion favourites, find their perfect fresh start."
          />
          <Link className="text-link" to="/#pricing">
            View all prices
          </Link>
        </div>
        <div className="services-grid">
          {services.slice(0, 4).map((service, index) => (
            <article className="service-card" key={service.id}>
              <div className="service-image">
                <img
                  src={serviceImage(service.image)}
                  alt={
                    service.name === 'Dry Cleaning'
                      ? 'Navy blazer and ivory blouse on a wooden hanger'
                      : service.name
                  }
                  width="384"
                  height="384"
                  loading="lazy"
                />
                <span className="service-tag">
                  {
                    [
                      'EVERYDAY FAVOURITE',
                      'OCCASION READY',
                      'CREASE-FREE DAYS',
                      'A LITTLE EXTRA LOVE',
                    ][index]
                  }
                </span>
              </div>
              <div className="service-copy">
                <h3>{service.name}</h3>
                <p>{service.description}</p>
                <div className="service-bottom">
                  <span>
                    <small>From </small>
                    <strong>₹{service.price}</strong>
                    <small> / {service.unit}</small>
                  </span>
                  <BookButton service={service.id} className="button-small">
                    Book Now
                  </BookButton>
                </div>
              </div>
            </article>
          ))}
        </div>
        <p className="section-footnote">
          Also in our catalogue: Wash & Dry · Wash & Iron · Garment-by-garment
          ironing
        </p>
      </div>
    </section>
  )
}
