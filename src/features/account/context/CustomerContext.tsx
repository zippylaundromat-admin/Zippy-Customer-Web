import {
  createContext,
  useContext,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react'
import { createDemoState } from '../data/demoData'
import { customerReducer } from './customerReducer'
import type { CustomerAction, CustomerState } from '../types'
const Context = createContext<{
  state: CustomerState
  dispatch: Dispatch<CustomerAction>
} | null>(null)
export function CustomerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(
    customerReducer,
    undefined,
    createDemoState,
  )
  return (
    <Context.Provider value={{ state, dispatch }}>{children}</Context.Provider>
  )
}
export function useCustomer() {
  const context = useContext(Context)
  if (!context) throw new Error('CustomerProvider is required')
  return context
}
