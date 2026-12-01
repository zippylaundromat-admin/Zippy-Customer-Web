import type {
  CustomerAction,
  CustomerState,
  NotificationCategory,
} from '../types'
import { createDemoState } from '../data/demoData'
import { orderDue, timelineFor } from '@/features/orders/data/orderStatus'
function notice(
  state: CustomerState,
  title: string,
  message: string,
  to: string,
  category: NotificationCategory = 'Orders',
): CustomerState {
  const sequence = state.sequence + 1
  return {
    ...state,
    sequence,
    notices: [
      {
        id: `event-${sequence}`,
        title,
        message,
        category,
        to,
        createdAt: new Date().toISOString(),
        read: false,
      },
      ...state.notices,
    ],
  }
}
function transaction(
  state: CustomerState,
  amountPaise: number,
  title: string,
  kind: CustomerState['transactions'][number]['kind'],
  reference: string,
): CustomerState {
  const sequence = state.sequence + 1
  return {
    ...state,
    sequence,
    balancePaise: state.balancePaise + amountPaise,
    transactions: [
      {
        id: `wallet-${sequence}`,
        amountPaise,
        title,
        kind,
        reference,
        date: new Date().toISOString(),
      },
      ...state.transactions,
    ],
  }
}
export function customerReducer(
  state: CustomerState,
  action: CustomerAction,
): CustomerState {
  switch (action.type) {
    case 'profile':
      return {
        ...state,
        profile: action.value,
        message: 'Your guest profile is updated for this visit.',
      }
    case 'address':
      return {
        ...state,
        addresses: state.addresses.some((a) => a.id === action.value.id)
          ? state.addresses.map((a) =>
              a.id === action.value.id ? action.value : a,
            )
          : [...state.addresses, action.value],
        defaultAddress: state.defaultAddress || action.value.id,
        message: 'Address saved for this visit.',
      }
    case 'deleteAddress': {
      const addresses = state.addresses.filter((a) => a.id !== action.id)
      return {
        ...state,
        addresses,
        defaultAddress:
          state.defaultAddress === action.id
            ? (addresses[0]?.id ?? '')
            : state.defaultAddress,
        message:
          'Address removed. Existing orders keep their original address.',
      }
    }
    case 'defaultAddress':
      return state.addresses.some((a) => a.id === action.id)
        ? {
            ...state,
            defaultAddress: action.id,
            message: 'Default address updated.',
          }
        : state
    case 'order':
      return state.orders.some((o) => o.id === action.value.id)
        ? state
        : notice(
            { ...state, orders: [action.value, ...state.orders] },
            'Demo booking received',
            `Order ${action.value.id} is awaiting branch confirmation.`,
            `/orders/${action.value.id}`,
          )
    case 'advanceOrder': {
      const order = state.orders.find((o) => o.id === action.id)
      if (
        !order ||
        order.status === 'cancelled' ||
        order.status === 'delivered'
      )
        return state
      const timeline = timelineFor(order),
        next = timeline[timeline.indexOf(order.status) + 1]
      if (!next) return state
      return notice(
        {
          ...state,
          orders: state.orders.map((o) =>
            o.id === order.id ? { ...o, status: next } : o,
          ),
          message: 'The sample timeline has moved forward one stage.',
        },
        'Demo order progress updated',
        `View the latest sample milestone for ${order.id}.`,
        `/orders/${order.id}/tracking`,
      )
    }
    case 'cancelOrder': {
      const order = state.orders.find((o) => o.id === action.id)
      if (
        !order ||
        !['placed', 'confirmed', 'scheduled'].includes(order.status) ||
        !action.reason.trim()
      )
        return {
          ...state,
          message:
            'Only orders before pickup or receipt can be cancelled in this demo.',
        }
      let next = {
        ...state,
        orders: state.orders.map((o) =>
          o.id === order.id
            ? {
                ...o,
                status: 'cancelled' as const,
                cancellationReason: action.reason,
                refunded: o.paid,
              }
            : o,
        ),
        message: order.paid
          ? 'Demo order cancelled. Its paid amount was credited to the demo wallet.'
          : 'Demo order cancelled. No payment was collected.',
      }
      if (order.paid)
        next = transaction(
          next,
          Math.round(order.paid * 100),
          'Cancellation refund',
          'refund',
          order.id,
        )
      return notice(
        next,
        'Demo booking cancelled',
        order.id,
        `/orders/${order.id}`,
      )
    }
    case 'topup': {
      if (
        !Number.isInteger(action.amountPaise) ||
        action.amountPaise < 1 ||
        action.amountPaise > 1000000
      )
        return { ...state, message: 'Enter ₹0.01–₹10,000.' }
      return {
        ...transaction(
          state,
          action.amountPaise,
          'Demo money added',
          'topup',
          'No real money collected',
        ),
        message: 'Demo wallet topped up. No bank account or card was charged.',
      }
    }
    case 'payDues': {
      if (!state.duesPaise || state.balancePaise < state.duesPaise)
        return {
          ...state,
          message: state.duesPaise
            ? 'Add money before paying wallet dues.'
            : 'Your wallet has no dues.',
        }
      return {
        ...transaction(
          state,
          -state.duesPaise,
          'Wallet dues paid',
          'dues',
          'Separate from order invoices',
        ),
        duesPaise: 0,
        message: 'Demo wallet dues cleared. Old order invoices are unchanged.',
      }
    }
    case 'payOrder': {
      const order = state.orders.find((o) => o.id === action.id)
      if (!order || !orderDue(order))
        return { ...state, message: 'This invoice has no payable balance.' }
      let next = state
      if (action.method === 'Mock online') {
        const sequence = state.sequence + 1
        next = {
          ...state,
          sequence,
          paymentHistory: [
            {
              id: `payment-${sequence}`,
              orderId: order.id,
              amount: orderDue(order),
              outcome: action.outcome,
              date: new Date().toISOString(),
            },
            ...state.paymentHistory,
          ],
        }
      }
      if (action.outcome !== 'success')
        return {
          ...next,
          message: `Mock payment ${action.outcome}. No wallet debit or order change was made.`,
        }
      let amount = orderDue(order)
      if (action.method === 'Wallet') {
        if (state.duesPaise)
          return {
            ...state,
            message:
              'Clear wallet dues before paying an invoice from your wallet.',
          }
        if (order.branchId === 'demo-whitefield' || order.total < 100)
          return {
            ...state,
            message:
              'Wallet is not eligible for this order (branch rules or ₹100 minimum).',
          }
        const cap = Math.floor(
          order.total * (order.branchId === 'demo-koramangala' ? 1 : 0.5),
        )
        amount = Math.min(
          amount,
          Math.max(0, cap - order.walletPaid),
          Math.floor(state.balancePaise / 100),
        )
        if (!amount)
          return {
            ...state,
            message:
              'No eligible wallet credit remains. Use mock online payment or top up your wallet.',
          }
        next = transaction(
          state,
          -amount * 100,
          'Order payment',
          'payment',
          order.id,
        )
      }
      next = {
        ...next,
        orders: next.orders.map((o) =>
          o.id === order.id
            ? {
                ...o,
                paid: o.paid + amount,
                walletPaid:
                  o.walletPaid + (action.method === 'Wallet' ? amount : 0),
                paymentMethod: action.method,
              }
            : o,
        ),
        message: `₹${amount} applied using ${action.method}. No real money was collected.`,
      }
      return notice(
        next,
        'Demo payment recorded',
        `Invoice ${order.id} has been updated.`,
        `/orders/${order.id}/invoice`,
        'Payments',
      )
    }
    case 'readNotice':
      return {
        ...state,
        notices: state.notices.map((n) =>
          n.id === action.id ? { ...n, read: true } : n,
        ),
      }
    case 'readAll':
      return {
        ...state,
        notices: state.notices.map((n) => ({ ...n, read: true })),
        message: 'All updates marked as read.',
      }
    case 'clearRead':
      return {
        ...state,
        notices: state.notices.filter((n) => !n.read),
        message: 'Read updates cleared.',
      }
    case 'review': {
      const order = state.orders.find((o) => o.id === action.value.orderId)
      const ratings = [
        action.value.service,
        action.value.overall,
        ...(order?.mode === 'pickup' ? [action.value.delivery] : []),
      ]
      if (
        !order ||
        order.status !== 'delivered' ||
        state.reviews.some((r) => r.orderId === order.id) ||
        ratings.some((n) => !Number.isInteger(n) || n < 1 || n > 5)
      )
        return {
          ...state,
          message:
            'A completed order can be reviewed once. Choose all required ratings.',
        }
      return {
        ...state,
        reviews: [...state.reviews, action.value],
        message:
          'Thank you. Your demo review is saved for this visit; nothing is posted publicly.',
      }
    }
    case 'ticket':
      return state.orders.some((o) => o.id === action.value.orderId) &&
        action.value.description.trim().length >= 10
        ? {
            ...state,
            tickets: [action.value, ...state.tickets],
            message: `Mock request ${action.value.id} saved. It was not sent to support.`,
          }
        : {
            ...state,
            message:
              'Select an order and describe the issue in at least 10 characters.',
          }
    case 'closeTicket':
      return {
        ...state,
        tickets: state.tickets.map((t) =>
          t.id === action.id ? { ...t, status: 'Closed' as const } : t,
        ),
        message: 'Demo support request closed.',
      }
    case 'preferences':
      return {
        ...state,
        preferences: action.value,
        message: 'Communication preferences updated for this visit.',
      }
    case 'privacy':
      return {
        ...state,
        privacyConsent: action.value,
        pushConsent: action.value ? state.pushConsent : false,
        message: action.value
          ? 'Optional demo consent restored.'
          : 'Optional consent withdrawn. Push preview is off; booking remains available after login.',
      }
    case 'push':
      return {
        ...state,
        pushConsent: action.value,
        message: action.value
          ? 'In-app push preview enabled. No system permission was requested.'
          : 'In-app push preview disabled.',
      }
    case 'previewPush':
      return state.privacyConsent &&
        state.pushConsent &&
        state.preferences.push &&
        state.preferences.orderUpdates
        ? notice(
            { ...state, message: 'A mock update was added to your inbox.' },
            'A little freshness, on its way',
            'This is an in-app preview only. No device notification was sent.',
            '/notifications',
            'Account',
          )
        : {
            ...state,
            message:
              'Enable optional consent, push preview, Push and Order Updates first.',
          }
    case 'deletion':
      return {
        ...state,
        deletionRequest: state.deletionRequest || action.reference,
        message:
          'A mock deletion request was recorded. No data was deleted or sent to a server.',
      }
    case 'reset':
      return {
        ...createDemoState(),
        message: 'Guest workspace reset. Original sample records are restored.',
      }
    case 'message':
      return { ...state, message: action.value }
  }
}
