export interface Details {
  name: string
  phone: string
  address: string
  pin: string
  mode: 'pickup' | 'drop'
  date: string
  slot: string
  notes: string
}
export interface Receipt {
  id: string
  details: Details
  branchId: string
  branch: string
  city: string
  slotLabel: string
  services: {
    serviceId: string
    name: string
    quantity: number
    unit: string
    unitPrice: number
    amount: number
  }[]
  total: number
  billing: {
    subtotal: number
    packaging: number
    discount: number
    coupon: string
  }
}
