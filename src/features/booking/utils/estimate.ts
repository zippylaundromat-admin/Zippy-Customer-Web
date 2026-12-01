import { services } from '@/features/services/data/services'
export type Basket = Record<string, number>
export function estimate(
  basket: Basket,
  coupon: string,
  firstGuestOrder = true,
) {
  const subtotal = services.reduce(
    (sum, service) => sum + service.price * (basket[service.id] ?? 0),
    0,
  )
  const lines = services.filter((service) => (basket[service.id] ?? 0) > 0)
  const packaging = subtotal > 0 ? 19 : 0
  let discount = subtotal >= 100 ? 20 : 0
  let problem = ''
  if (coupon === 'ZIPPY30') {
    if (!firstGuestOrder)
      problem = 'ZIPPY30 is for your first booking in this workspace.'
    else discount = Math.min(Math.floor(subtotal * 0.3), 200)
  } else if (coupon === 'DRYCLEAN150') {
    if (subtotal < 499 || lines.some((s) => s.group !== 'Dry cleaning'))
      problem = 'Add at least ₹499 in dry cleaning only to use this offer.'
    else discount = 150
  } else if (coupon === 'FRESH50') {
    if (subtotal < 199) problem = 'Add ₹199 in services to use FRESH50.'
    else discount = 50
  } else if (coupon)
    problem = 'This code is not available. Try ZIPPY30 or FRESH50.'
  if (problem) discount = subtotal >= 100 ? 20 : 0
  return {
    subtotal,
    packaging,
    discount,
    total: subtotal + packaging - discount,
    problem,
  }
}
