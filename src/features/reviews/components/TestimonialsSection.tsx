import { assetUrl } from '@/utils/assetUrl'
import { SectionHeading } from '@/components/ui/SectionHeading'
const stories = [
  {
    image: '/images/folded-textiles-photo.jpg',
    alt: 'Neatly folded cotton textiles with a natural woven texture',
    title: 'Everyday, freshly folded.',
    detail:
      'Your daily essentials, washed and neatly folded. Ready for the week ahead.',
    label: 'WASH & FOLD',
  },
  {
    image: '/images/laundry-care-photo.jpg',
    alt: 'Laundry being carefully loaded into a professional washing machine',
    title: 'The details make the difference.',
    detail: 'Thoughtful attention to the wash, the fabric, and the finish.',
    label: 'FABRIC CARE',
  },
  {
    image: '/images/laundry-folding-photo.jpg',
    alt: 'Clean knitwear being folded by hand',
    title: 'A little more room for life.',
    detail:
      'Less time on laundry. More time for the people and plans that matter.',
    label: 'EVERYDAY EASE',
  },
]
export function TestimonialsSection() {
  return (
    <section className="section-space stories-section" id="testimonials">
      <div className="page-container">
        <SectionHeading
          label="THE ZIPPY WAY"
          title="Care you can see. Freshness you can feel."
          description="From the first wash to the final fold, it’s the little things that make your laundry feel like new."
        />
        <div className="stories-grid">
          {stories.map((story) => (
            <article className="care-story" key={story.title}>
              <img
                src={assetUrl(story.image)}
                alt={story.alt}
                width="600"
                height="600"
                loading="lazy"
              />
              <div>
                <p className="eyebrow">{story.label}</p>
                <h3>{story.title}</h3>
                <p>{story.detail}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
