export function formatDate(value: string) {
  const date = new Date(value.length === 10 ? `${value}T12:00:00+05:30` : value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('en-IN', {
        dateStyle: 'medium',
        timeZone: 'Asia/Kolkata',
      }).format(date)
}
export function formatDateTime(value: string) {
  return (
    new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Kolkata',
    }).format(new Date(value)) + ' IST'
  )
}
