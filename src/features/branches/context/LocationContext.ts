import { createContext, useContext } from 'react'
import type { Branch } from '../data/branches'
import type { Coordinates } from '../utils/location'
export interface BranchLocationState {
  position: Coordinates | null
  view: 'city' | 'nearest'
  open: boolean
  requesting: boolean
  error: string
  message: string
  openPicker: () => void
  closePicker: () => void
  requestLocation: () => void
  cancelRequest: () => void
  selectCity: (city: string) => void
  selectBranch: (branch: Branch) => void
  selectManually: (branch: Branch) => void
  showNearest: () => void
  dismissMessage: () => void
}
export const LocationContext = createContext<BranchLocationState | null>(null)
export function useBranchLocation() {
  const value = useContext(LocationContext)
  if (!value) throw new Error('LocationProvider is required')
  return value
}
