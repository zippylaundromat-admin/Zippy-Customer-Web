import { branches } from '@/features/branches/data/branches'
import type { Receipt } from '@/features/booking/types'
import type { CustomerOrder } from '@/features/account/types'
export function orderFromReceipt(receipt: Receipt): CustomerOrder {
  return {
    id: receipt.id,
    createdAt: new Date().toISOString(),
    date: receipt.details.date,
    slot: receipt.slotLabel,
    status: 'placed',
    branchId: receipt.branchId,
    branch: receipt.branch,
    city: receipt.city,
    mode: receipt.details.mode,
    name: receipt.details.name,
    phone: receipt.details.phone,
    address:
      receipt.details.mode === 'pickup'
        ? `${receipt.details.address}, ${receipt.details.pin}`
        : (branches.find((branch) => branch.id === receipt.branchId)?.address ??
          `${receipt.branch}, ${receipt.city}`),
    notes: receipt.details.notes,
    lines: receipt.services.map((line) => ({ ...line })),
    subtotal: receipt.billing.subtotal,
    packaging: receipt.billing.packaging,
    discount: receipt.billing.discount,
    coupon: receipt.billing.coupon,
    total: receipt.total,
    paid: 0,
    walletPaid: 0,
    refunded: 0,
    paymentMethod:
      receipt.details.mode === 'pickup' ? 'Pay on delivery' : 'Pay at store',
    cancellationReason: '',
    sample: false,
  }
}
