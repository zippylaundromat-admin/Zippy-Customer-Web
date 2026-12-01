import type { CustomerOrder, OrderStatus } from '@/features/account/types'
export const statusLabels: Record<OrderStatus, string> = {
  placed: 'Order placed',
  confirmed: 'Branch confirmed',
  scheduled: 'Pickup scheduled',
  pickedUp: 'Picked up',
  received: 'Received at branch',
  cleaning: 'Cleaning & care',
  qualityCheck: 'Quality check',
  ready: 'Ready',
  outForDelivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}
export function timelineFor(order: CustomerOrder): OrderStatus[] {
  return order.mode === 'drop'
    ? [
        'placed',
        'confirmed',
        'scheduled',
        'received',
        'cleaning',
        'qualityCheck',
        'ready',
        'delivered',
      ]
    : [
        'placed',
        'confirmed',
        'scheduled',
        'pickedUp',
        'received',
        'cleaning',
        'qualityCheck',
        'ready',
        'outForDelivery',
        'delivered',
      ]
}
export function orderStatusLabel(order: CustomerOrder) {
  if (order.mode === 'drop') {
    if (order.status === 'scheduled') return 'Drop-off scheduled'
    if (order.status === 'ready') return 'Ready for collection'
    if (order.status === 'delivered') return 'Collected'
  }
  return statusLabels[order.status]
}
export const orderDue = (order: CustomerOrder) =>
  order.status === 'cancelled' ? 0 : Math.max(0, order.total - order.paid)
