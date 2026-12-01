import { branches, type Branch } from '../data/branches'
export interface Coordinates {
  latitude: number
  longitude: number
  accuracy: number
}
export interface LocationChoice {
  branchId: string
}
const preferenceKey = 'zippy.location-choice.v1'

// Keep only a branch preference on disk, never the visitor's coordinates.
export function readLocationChoice(): LocationChoice | null {
  try {
    const value: unknown = JSON.parse(
      localStorage.getItem(preferenceKey) || 'null',
    )
    if (
      value &&
      typeof value === 'object' &&
      'branchId' in value &&
      typeof value.branchId === 'string' &&
      branches.some((branch) => branch.id === value.branchId)
    )
      return { branchId: value.branchId }
  } catch {
    /* Storage may be blocked or contain an older preference. */
  }
  return null
}
export function saveLocationChoice(branchId: string) {
  try {
    localStorage.setItem(preferenceKey, JSON.stringify({ branchId }))
  } catch {
    /* Selection still works for this visit when storage is unavailable. */
  }
}
export function distanceKm(
  from: Pick<Coordinates, 'latitude' | 'longitude'>,
  to: Pick<Branch, 'latitude' | 'longitude'>,
) {
  const radians = (degrees: number) => (degrees * Math.PI) / 180
  const dLat = radians(to.latitude - from.latitude)
  const dLon = radians(to.longitude - from.longitude)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(from.latitude)) *
      Math.cos(radians(to.latitude)) *
      Math.sin(dLon / 2) ** 2
  return 6371.0088 * 2 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, a))))
}
export function nearestBranches(position: Coordinates | null, city?: string) {
  const list = branches.filter((branch) => !city || branch.city === city)
  return position
    ? list.sort((a, b) => distanceKm(position, a) - distanceKm(position, b))
    : list
}
export function formatDistance(km: number) {
  return `~${km.toLocaleString('en-IN', { maximumFractionDigits: km < 10 ? 1 : 0 })} km`
}
