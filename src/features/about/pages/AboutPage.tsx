import { assetUrl } from '@/utils/assetUrl'
import { Link } from 'react-router-dom'
import { CustomerPageHeading } from '@/components/ui/CustomerPageHeading'
import { cities } from '@/features/branches/data/branches'
export function AboutPage() {
  return (
    <>
      <CustomerPageHeading
        title="A little less laundry. A little more life."
        description="Thoughtful fabric care, made part of your everyday."
      />
      <div className="customer-hero-card about-hero">
        <div>
          <p className="eyebrow">GOOD CARE STARTS HERE</p>
          <h2>Care that fits your day.</h2>
          <p>
            Zippy Laundry brings fabric care and doorstep convenience together.
            Find your local branch, choose the right care, and follow your order
            from pickup to fresh start.
          </p>
        </div>
        <img
          src={assetUrl('/images/laundry-folding-photo.jpg')}
          alt="Clean knitwear being carefully folded by hand"
          width="180"
          height="180"
        />
      </div>
      <div className="customer-three-grid">
        {[
          [
            'Your favourites, cared for',
            'From everyday cotton to delicate occasion wear, choose care that suits your garments.',
          ],
          [
            'Your local laundry team',
            'Select a branch and a convenient pickup or drop-off window.',
          ],
          [
            'Clear at every step',
            'Review your estimate and find your order, timeline, and invoice in one place.',
          ],
        ].map(([title, copy]) => (
          <article className="customer-panel" key={title}>
            <h2>{title}</h2>
            <p>{copy}</p>
          </article>
        ))}
      </div>
      <div className="customer-panel">
        <h2>Care, closer to home.</h2>
        <p>Sample service cities: {cities.join(', ')}.</p>
        <p>
          Trading name: Zippy Laundry. Legal entity, registered office, and
          GSTIN are not configured for this preview.
        </p>
        <div className="customer-actions">
          <Link to="/services" className="button button-primary">
            Explore services
          </Link>
          <Link to="/contact" className="button button-outline">
            Contact a branch
          </Link>
          <Link to="/legal" className="text-link">
            Legal information
          </Link>
        </div>
      </div>
    </>
  )
}
