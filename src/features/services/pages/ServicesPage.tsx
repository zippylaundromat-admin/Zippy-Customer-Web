import { ServicesSection } from '../components/ServicesSection'
import { PricingSection } from '../components/PricingSection'
import { HowItWorks } from '@/features/home/components/HowItWorks'
export function ServicesPage() {
  return (
    <>
      <ServicesSection standalone />
      <PricingSection />
      <HowItWorks />
    </>
  )
}

export function PricingPage() {
  return (
    <>
      <PricingSection standalone />
      <ServicesSection />
      <HowItWorks />
    </>
  )
}
