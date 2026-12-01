import { createContext, useContext, useState, type ReactNode } from 'react'
import { branches } from '@/features/branches/data/branches'
import { readLocationChoice } from '@/features/branches/utils/location'
import type { Basket } from '../utils/estimate'
interface BookingState {
  basket: Basket
  count: number
  city: string
  branchId: string
  coupon: string
  setQuantity: (id: string, quantity: number) => void
  ensureService: (id: string) => void
  setCity: (city: string) => void
  setBranchId: (id: string) => void
  setCoupon: (code: string) => void
  clearBasket: () => void
  resetBooking: () => void
}
const BookingContext = createContext<BookingState | null>(null)
export function BookingProvider({ children }: { children: ReactNode }) {
  const [basket, setBasket] = useState<Basket>({})
  const [initialBranch] = useState(() => {
    const choice = readLocationChoice()
    return (
      branches.find((branch) => branch.id === choice?.branchId) ?? branches[0]!
    )
  })
  const [city, updateCity] = useState(initialBranch.city)
  const [branchId, setBranchId] = useState(initialBranch.id)
  const [coupon, setCoupon] = useState('')
  const setQuantity = (id: string, quantity: number) =>
    setBasket((old) => ({ ...old, [id]: Math.min(20, Math.max(0, quantity)) }))
  const ensureService = (id: string) =>
    setBasket((old) => (old[id] ? old : { ...old, [id]: 1 }))
  const setCity = (value: string) => {
    updateCity(value)
    setBranchId(branches.find((b) => b.city === value)!.id)
  }
  return (
    <BookingContext.Provider
      value={{
        basket,
        count: Object.values(basket).reduce((a, b) => a + b, 0),
        city,
        branchId,
        coupon,
        setQuantity,
        ensureService,
        setCity,
        setBranchId,
        setCoupon,
        resetBooking: () => {
          setBasket({})
          setCoupon('')
          updateCity('Bengaluru')
          setBranchId(branches[0]!.id)
        },
        clearBasket: () => {
          setBasket({})
          setCoupon('')
        },
      }}
    >
      {children}
    </BookingContext.Provider>
  )
}
export function useBooking() {
  const state = useContext(BookingContext)
  if (!state) throw new Error('BookingProvider is required')
  return state
}
