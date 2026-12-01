import { assetUrl } from '@/utils/assetUrl'
import { Link } from 'react-router-dom'
import { BookButton } from '@/components/ui/BookButton'
import { Icon } from '@/components/ui/Icon'
export function Hero() {
  return (
    <section className="hero">
      <div className="page-container hero-grid">
        <div className="hero-copy">
          <span className="hero-label">LAUNDRY & DRY CLEANING, SIMPLIFIED</span>
          <h1>
            Fresh clothes.
            <br />A little <span>more life.</span>
          </h1>
          <p>
            From your everyday favourites to your best-dressed moments.
            Thoughtful laundry care, picked up and delivered to your door.
          </p>
          <div className="hero-actions">
            <BookButton>Book a pickup</BookButton>
            <Link to="/#pricing" className="button button-outline">
              Explore our prices
            </Link>
          </div>
          <div className="hero-assurance">
            <span>
              <Icon name="check" size={16} /> Free pickup & delivery
            </span>
            <span>
              <Icon name="check" size={16} /> Quick mobile login
            </span>
          </div>
        </div>
        <figure className="hero-visual">
          <img
            className="hero-photo"
            src={assetUrl('/images/laundry-folding-photo.jpg')}
            alt="Freshly folded natural fabrics, carefully arranged by hand"
            width="1200"
            height="1800"
            fetchPriority="high"
          />
          <figcaption className="hero-photo-caption">
            <span className="hero-photo-icon">
              <Icon name="shirt" size={24} />
            </span>
            <div>
              <strong>Good clothes deserve good care.</strong>
              <span>Freshly cleaned. Beautifully finished.</span>
            </div>
          </figcaption>
        </figure>
      </div>
      <div className="page-container">
        <div className="benefit-strip">
          {[
            ['truck', 'Pickup on your schedule', 'At your door, on your terms'],
            [
              'shirt',
              'Care for every fabric',
              'Everyday wear to special pieces',
            ],
            ['leaf', 'A thoughtful finish', 'Clean, fresh and ready to wear'],
            ['clock', 'Time for yourself', 'One less thing on your list'],
          ].map(([icon, title, copy]) => (
            <div className="benefit" key={title}>
              <Icon name={icon as 'truck'} />
              <div>
                <strong>{title}</strong>
                <span>{copy}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
