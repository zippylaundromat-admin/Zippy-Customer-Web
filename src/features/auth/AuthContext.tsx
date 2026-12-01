import { createContext, useContext, useState, type ReactNode } from 'react'

interface LoginUser {
  name: string
  phone: string
}
const storageKey = 'zippy.login.v1'
const staticOtp = '123456'
const validUser = (user: LoginUser) =>
  user.name.trim().length >= 2 && /^[6-9][0-9]{9}$/.test(user.phone)

function readUser(): LoginUser | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(storageKey) || 'null')
    if (
      value &&
      typeof value.name === 'string' &&
      typeof value.phone === 'string' &&
      validUser(value)
    )
      return { name: value.name, phone: value.phone }
  } catch {
    /* Login still works in memory when storage is unavailable. */
  }
  return null
}
const AuthContext = createContext<{
  user: LoginUser | null
  verify: (user: LoginUser, otp: string) => boolean
} | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState(readUser)
  function verify(details: LoginUser, otp: string) {
    if (!validUser(details) || otp !== staticOtp) return false
    const next = { name: details.name.trim(), phone: details.phone }
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      /* Use memory. */
    }
    setUser(next)
    return true
  }
  return (
    <AuthContext.Provider value={{ user, verify }}>
      {children}
    </AuthContext.Provider>
  )
}
export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('AuthProvider is required')
  return auth
}
