export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'scheduled'
  | 'pickedUp'
  | 'received'
  | 'cleaning'
  | 'qualityCheck'
  | 'ready'
  | 'outForDelivery'
  | 'delivered'
  | 'cancelled'
export interface OrderLine {
  serviceId: string
  name: string
  quantity: number
  unit: string
  unitPrice: number
  amount: number
}
export interface CustomerOrder {
  id: string
  createdAt: string
  date: string
  slot: string
  status: OrderStatus
  branchId: string
  branch: string
  city: string
  mode: 'pickup' | 'drop'
  name: string
  phone: string
  address: string
  notes: string
  lines: OrderLine[]
  subtotal: number
  packaging: number
  discount: number
  coupon: string
  total: number
  paid: number
  walletPaid: number
  refunded: number
  paymentMethod: string
  cancellationReason: string
  sample: boolean
}
export interface SavedAddress {
  id: string
  label: string
  recipient: string
  phone: string
  line: string
  locality: string
  city: string
  state: string
  pin: string
  landmark: string
}
export interface Profile {
  name: string
  phone: string
  email: string
}
export interface Preferences {
  orderUpdates: boolean
  offers: boolean
  sms: boolean
  whatsapp: boolean
  email: boolean
  push: boolean
}
export type NotificationCategory =
  'Orders' | 'Payments' | 'Membership' | 'Account'
export interface CustomerNotice {
  id: string
  title: string
  message: string
  category: NotificationCategory
  createdAt: string
  read: boolean
  to: string
}
export interface WalletTransaction {
  id: string
  title: string
  amountPaise: number
  kind: 'topup' | 'payment' | 'cashback' | 'refund' | 'dues'
  date: string
  reference: string
}
export interface Review {
  orderId: string
  service: number
  delivery: number
  overall: number
  feedback: string
  date: string
}
export interface Ticket {
  id: string
  orderId: string
  category: string
  description: string
  status: 'Open' | 'Closed'
  date: string
}
export interface PaymentAttempt {
  id: string
  orderId: string
  amount: number
  outcome: 'success' | 'failed' | 'cancelled'
  date: string
}
export interface CustomerState {
  profile: Profile
  addresses: SavedAddress[]
  defaultAddress: string
  orders: CustomerOrder[]
  balancePaise: number
  duesPaise: number
  transactions: WalletTransaction[]
  paymentHistory: PaymentAttempt[]
  notices: CustomerNotice[]
  reviews: Review[]
  tickets: Ticket[]
  preferences: Preferences
  privacyConsent: boolean
  pushConsent: boolean
  deletionRequest: string
  message: string
  sequence: number
}
export type CustomerAction =
  | { type: 'profile'; value: Profile }
  | { type: 'address'; value: SavedAddress }
  | { type: 'deleteAddress'; id: string }
  | { type: 'defaultAddress'; id: string }
  | { type: 'order'; value: CustomerOrder }
  | { type: 'advanceOrder'; id: string }
  | { type: 'cancelOrder'; id: string; reason: string }
  | { type: 'topup'; amountPaise: number }
  | { type: 'payDues' }
  | {
      type: 'payOrder'
      id: string
      method: 'Wallet' | 'Mock online'
      outcome: 'success' | 'failed' | 'cancelled'
    }
  | { type: 'readNotice'; id: string }
  | { type: 'readAll' }
  | { type: 'clearRead' }
  | { type: 'review'; value: Review }
  | { type: 'ticket'; value: Ticket }
  | { type: 'closeTicket'; id: string }
  | { type: 'preferences'; value: Preferences }
  | { type: 'privacy'; value: boolean }
  | { type: 'push'; value: boolean }
  | { type: 'previewPush' }
  | { type: 'deletion'; reference: string }
  | { type: 'reset' }
  | { type: 'message'; value: string }
