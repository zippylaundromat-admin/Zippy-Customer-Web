// The service catalogue operates in India, independent of the visitor's timezone.
export function serviceToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const get = (type: string) => parts.find((part) => part.type === type)!.value
  return `${get('year')}-${get('month')}-${get('day')}`
}
export function dateAfter(days: number) {
  const date = new Date(`${serviceToday()}T12:00:00+05:30`)
  date.setUTCDate(date.getUTCDate() + days)
  return serviceToday(date)
}
export function availableSlots(date: string, now = new Date()) {
  if (!date || new Date(`${date}T12:00:00+05:30`).getUTCDay() === 0) return []
  return [
    { id: 'morning', label: '9 AM – 12 PM', hour: 9 },
    { id: 'midday', label: '12 PM – 3 PM', hour: 12 },
    { id: 'afternoon', label: '3 PM – 6 PM', hour: 15 },
    { id: 'evening', label: '6 PM – 9 PM', hour: 18 },
  ].filter(
    (slot) =>
      new Date(`${date}T${String(slot.hour).padStart(2, '0')}:00:00+05:30`) >
      now,
  )
}
