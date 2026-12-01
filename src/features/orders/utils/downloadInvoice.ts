import type { CustomerOrder } from '@/features/account/types'
import { orderDue } from '../data/orderStatus'

// A local PDF with standard fonts. INR is used because Helvetica has no rupee glyph.
export function downloadInvoice(order: CustomerOrder) {
  const clean = (value: string) =>
    value.replace(/[^\x20-\x7e]/g, ' ').replace(/([\\()])/g, '\\$1')
  const money = (value: number) => `INR ${value.toFixed(2)}`
  const lines = [
    'ZIPPY LAUNDRY - DEMO INVOICE',
    `Invoice DEMO-INV-${order.id}`,
    `Branch: ${order.branch}, ${order.city}`,
    `Order date: ${order.createdAt.slice(0, 10)}`,
    `Guest: ${order.name || 'Guest'}`,
    '',
    'SERVICE / QUANTITY / AMOUNT',
    ...order.lines.map(
      (line) =>
        `${line.name} / ${line.quantity} ${line.unit} / ${money(line.amount)}`,
    ),
    '',
    `Service subtotal: ${money(order.subtotal)}`,
    `Care & packaging: ${money(order.packaging)}`,
    `Discount${order.coupon ? ` (${order.coupon})` : ''}: -${money(order.discount)}`,
    'Pickup & delivery: FREE',
    'Tax: INR 0.00 (not configured)',
    `ESTIMATED TOTAL: ${money(order.total)}`,
    `Paid: ${money(order.paid)}`,
    `Refunded: ${money(order.refunded)}`,
    `Balance due: ${money(orderDue(order))}`,
    '',
    'Sample / estimated invoice. Not a legal tax invoice.',
    'No real payment or laundry service is initiated.',
  ]
  const stream =
    'BT /F1 11 Tf 50 790 Td 19 TL\n' +
    lines
      .map((line, index) => `${index ? 'T* ' : ''}(${clean(line)}) Tj`)
      .join('\n') +
    '\nET'
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
  ]
  let pdf = '%PDF-1.4\n'
  const offsets = [0]
  objects.forEach((object, index) => {
    offsets.push(pdf.length)
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`
  })
  const xref = pdf.length
  pdf += `xref\n0 6\n0000000000 65535 f \n${offsets
    .slice(1)
    .map((n) => `${String(n).padStart(10, '0')} 00000 n `)
    .join('\n')}\ntrailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  const url = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `Zippy-Invoice-${order.id}.pdf`
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
