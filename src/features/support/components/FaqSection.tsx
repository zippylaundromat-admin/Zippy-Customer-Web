import { SectionHeading } from '@/components/ui/SectionHeading'
const faqs = [
  [
    'Do I need an account to book?',
    'Yes. Log in with your full name, mobile number, and static OTP 123456 before booking. Then choose your services, add your pickup details, and review your estimate. This website is a static preview: confirming creates a demo receipt, without scheduling a real pickup.',
  ],
  [
    'How much does pickup and delivery cost?',
    'Pickup and delivery are shown as free in the Zippy sample catalogue. A ₹19 care and packaging charge is included in your estimate.',
  ],
  [
    'When will my clothes be ready?',
    'The sample turnaround is 24–48 hours for Wash & Fold, 24 hours for ironing, and 48–72 hours for Dry Cleaning and Premium Care. These are estimates, not confirmed delivery promises.',
  ],
  [
    'Can I drop my clothes at a branch?',
    'Yes. After logging in, choose Branch drop-off. You can select your city, branch, and preferred date and time without entering a pickup address.',
  ],
  [
    'Is the price final?',
    'The displayed rates are starting prices. Your estimate uses the quantities you select; final garment counts, weight, and charges would be confirmed after assessment. No payment is collected in this preview.',
  ],
]
export function FaqSection() {
  return (
    <section id="faq" className="section-space">
      <div className="page-container faq-grid">
        <SectionHeading
          label="LET’S CLEAR A FEW THINGS UP"
          title="Good questions. Fresh answers."
          description="A few things to know before your next fresh start."
        />
        <div className="faq-list">
          {faqs.map(([question, answer]) => (
            <details key={question}>
              <summary>
                {question}
                <span aria-hidden="true">+</span>
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
