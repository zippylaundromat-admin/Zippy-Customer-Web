import { assetUrl } from '@/utils/assetUrl'
import { BookButton } from '@/components/ui/BookButton'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Icon } from '@/components/ui/Icon'
export function OffersSection() {
  return (
    <section id="offers" className="section-space offers-section">
      <div className="page-container">
        <SectionHeading
          label="A LITTLE EXTRA TO SMILE ABOUT"
          title="Fresh clothes. Sweeter savings."
        />
        <div className="offers-grid">
          <article className="offer-card welcome-offer">
            <div>
              <span className="offer-label">YOUR FIRST FRESH START</span>
              <h3>
                30% off your
                <br />
                first laundry order.
              </h3>
              <p>
                A warm welcome, and a lighter laundry bill.
                <br />
                Save up to ₹200 with ZIPPY30.
              </p>
              <BookButton coupon="ZIPPY30" className="button-white">
                Use ZIPPY30
              </BookButton>
              <small>One code per booking.</small>
            </div>
            <Icon name="sparkle" size={150} className="offer-art" />
          </article>
          <article className="offer-card dryclean-offer">
            <div>
              <span className="offer-label">FOR YOUR SPECIAL PIECES</span>
              <h3>
                A fresh look.
                <br />
                ₹150 less.
              </h3>
              <p>
                Give your occasion wear a little attention.
                <br />
                Dry cleaning orders from ₹499.
              </p>
              <BookButton
                service="dry-clean"
                coupon="DRYCLEAN150"
                className="button-dark"
              >
                Use DRYCLEAN150
              </BookButton>
              <small>Dry cleaning only · Minimum order ₹499.</small>
            </div>
            <img
              src={assetUrl('/images/services/dry-cleaning.jpg')}
              alt="Navy occasion blazer"
              width="384"
              height="384"
              loading="lazy"
            />
          </article>
        </div>
      </div>
    </section>
  )
}
