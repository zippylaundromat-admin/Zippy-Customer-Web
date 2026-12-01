import { Hero } from '../components/Hero'
import { HowItWorks } from '../components/HowItWorks'
import { ServicesSection } from '@/features/services/components/ServicesSection'
import { PricingSection } from '@/features/services/components/PricingSection'
import { OffersSection } from '@/features/offers/components/OffersSection'
import { LocationsSection } from '@/features/branches/components/LocationsSection'
import { TestimonialsSection } from '@/features/reviews/components/TestimonialsSection'
import { FaqSection } from '@/features/support/components/FaqSection'
import { BookButton } from '@/components/ui/BookButton'
export function HomePage() {
  return (
    <div className="home-page">
      <Hero />
      <ServicesSection />
      <HowItWorks />
      <PricingSection />
      <OffersSection />
      <LocationsSection />
      <TestimonialsSection />
      <FaqSection />
      <section className="closing-section">
        <div className="page-container closing-inner">
          <div>
            <p className="eyebrow">MAKE ROOM FOR A LITTLE MORE LIFE</p>
            <h2>Leave the laundry to Zippy.</h2>
            <p>Your fresh start is a few clicks away.</p>
          </div>
          <BookButton className="button-white">Book your pickup</BookButton>
        </div>
      </section>
      <div className="mobile-book-bar">
        <div>
          <strong>A fresh start awaits.</strong>
          <span>Free pickup & delivery</span>
        </div>
        <BookButton className="button-small">Book Now</BookButton>
      </div>
    </div>
  )
}
