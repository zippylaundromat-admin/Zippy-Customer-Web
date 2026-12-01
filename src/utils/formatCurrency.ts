const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

/** Accept an amount in rupees, rather than paise. */
export function formatCurrency(amountInRupees: number): string {
  return rupees.format(amountInRupees)
}
