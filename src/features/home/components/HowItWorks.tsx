import { SectionHeading } from '@/components/ui/SectionHeading'
import { Icon, type IconName } from '@/components/ui/Icon'
const steps: { icon: IconName; title: string; copy: string }[] = [
  {
    icon: 'bag',
    title: 'You book. We pick up.',
    copy: 'Choose your care, your branch, and a pickup window that works for you.',
  },
  {
    icon: 'sparkle',
    title: 'A little expert attention.',
    copy: 'The right wash, the right finish, and thoughtful care for your clothes.',
  },
  {
    icon: 'shirt',
    title: 'Freshness at your door.',
    copy: 'Back to you, clean and ready for whatever your day has in store.',
  },
]
export function HowItWorks() {
  return (
    <section id="how-it-works" className="process-section section-space">
      <div className="page-container">
        <SectionHeading
          label="LAUNDRY, WITHOUT THE LAUNDRY DAY"
          title="Your fresh start, in three simple steps."
          center
        />
        <div className="process-grid">
          {steps.map((step, index) => (
            <article className="process-step" key={step.title}>
              <div className="process-icon">
                <Icon name={step.icon} size={30} />
                <span>{index + 1}</span>
              </div>
              <h3>{step.title}</h3>
              <p>{step.copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
