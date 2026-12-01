import { assetUrl } from '@/utils/assetUrl'
export type ServiceGroup = 'Laundry' | 'Dry cleaning' | 'Ironing' | 'Premium'
export interface Service {
  id: string
  name: string
  price: number
  unit: string
  group: ServiceGroup
  description: string
  image: string
  turnaround: string
}
// Static rates from the Flutter Customer App catalogue. No Flutter runtime dependency.
export const services: Service[] = [
  {
    id: 'wash',
    name: 'Wash & Fold',
    price: 79,
    unit: 'kg',
    group: 'Laundry',
    description: 'Everyday laundry, freshly washed and neatly folded.',
    image: 'wash-fold',
    turnaround: '24–48 hours',
  },
  {
    id: 'dry-clean',
    name: 'Dry Cleaning',
    price: 149,
    unit: 'item',
    group: 'Dry cleaning',
    description: 'Thoughtful care for suits, silks, and special occasions.',
    image: 'dry-cleaning',
    turnaround: '48–72 hours',
  },
  {
    id: 'steam',
    name: 'Steam Iron',
    price: 25,
    unit: 'item',
    group: 'Ironing',
    description: 'A crisp finish. A confident start to your day.',
    image: 'steam-iron',
    turnaround: '24 hours',
  },
  {
    id: 'premium',
    name: 'Premium Care',
    price: 199,
    unit: 'item',
    group: 'Premium',
    description: 'Individual attention for the pieces you treasure.',
    image: 'premium-care',
    turnaround: '48–72 hours',
  },
  {
    id: 'wash-dry',
    name: 'Wash & Dry',
    price: 89,
    unit: 'kg',
    group: 'Laundry',
    description: 'Gently washed and tumble-dried.',
    image: 'wash-dry',
    turnaround: '24–48 hours',
  },
  {
    id: 'wash-iron',
    name: 'Wash & Iron',
    price: 109,
    unit: 'kg',
    group: 'Laundry',
    description: 'Freshly cleaned, pressed, and ready to wear.',
    image: 'wash-iron',
    turnaround: '24–48 hours',
  },
  {
    id: 'iron-shirt',
    name: 'Shirt / T-Shirt',
    price: 12,
    unit: 'pc',
    group: 'Ironing',
    description: 'Regular press',
    image: 'garment-shirts',
    turnaround: '24 hours',
  },
  {
    id: 'iron-trousers',
    name: 'Trousers / Jeans',
    price: 15,
    unit: 'pc',
    group: 'Ironing',
    description: 'Regular press',
    image: 'garment-trousers',
    turnaround: '24 hours',
  },
  {
    id: 'iron-kurta',
    name: 'Kurta / Kurti',
    price: 18,
    unit: 'pc',
    group: 'Ironing',
    description: 'Regular press',
    image: 'ironing',
    turnaround: '24 hours',
  },
  {
    id: 'iron-saree',
    name: 'Cotton Saree',
    price: 35,
    unit: 'pc',
    group: 'Ironing',
    description: 'Regular press',
    image: 'dry-cleaning-women',
    turnaround: '24 hours',
  },
  {
    id: 'iron-kids',
    name: 'Kids Wear',
    price: 10,
    unit: 'pc',
    group: 'Ironing',
    description: 'Regular press',
    image: 'dry-cleaning-kids',
    turnaround: '24 hours',
  },
]
export const serviceGroups: ServiceGroup[] = [
  'Laundry',
  'Dry cleaning',
  'Ironing',
  'Premium',
]
export const serviceImage = (image: string) =>
  assetUrl(`images/services/${image}.jpg`)
