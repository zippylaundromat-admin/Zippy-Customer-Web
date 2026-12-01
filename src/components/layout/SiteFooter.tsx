import { Link } from 'react-router-dom'
import { BrandMark } from '@/components/ui/BrandMark'
import { cities } from '@/features/branches/data/branches'
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="page-container footer-grid">
        <div>
          <Link to="/" className="brand footer-brand">
            <BrandMark />
            <span>
              Zippy{' '}
              <span className="brand-subtitle">LAUNDRY & DRY CLEANING</span>
            </span>
          </Link>
          <p>
            A little less laundry.
            <br />A little more life.
          </p>
          <span className="footer-note">Thoughtful care. Everyday ease.</span>
        </div>
        <div>
          <h3>Explore</h3>
          <Link to="/#services">Our services</Link>
          <Link to="/#pricing">Pricing</Link>
          <Link to="/#offers">Offers & savings</Link>
          <Link to="/book">Book a pickup</Link>
          <Link to="/account">My Zippy workspace</Link>
          <Link to="/orders">Orders & tracking</Link>
        </div>
        <div>
          <h3>Here to help</h3>
          <Link to="/#how-it-works">How it works</Link>
          <Link to="/#faq">Common questions</Link>
          <Link to="/support">Help & support</Link>
          <Link to="/contact">Contact a branch</Link>
          <Link to="/#locations">Find your branch</Link>
          <Link to="/legal">Privacy & information</Link>
        </div>
        <div>
          <h3>Care, closer to home</h3>
          <Link to="/about">About Zippy</Link>
          <p className="footer-cities">{cities.join(' · ')}</p>
          <span className="footer-note">
            Sample locations from the Zippy app catalogue.
          </span>
        </div>
      </div>
      <div className="page-container footer-bottom">
        <span>© {new Date().getFullYear()} Zippy Laundry</span>
        <span>Website preview · Demo bookings only</span>
        <Link to="/information">Terms & privacy</Link>
      </div>
    </footer>
  )
}
