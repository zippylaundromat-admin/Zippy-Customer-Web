import { AuthProvider } from '@/features/auth/AuthContext'
import { LocationProvider } from '@/features/branches/context/LocationProvider'
import { RouterProvider } from 'react-router-dom'
import { router } from '@/routes/router'
import { BookingProvider } from '@/features/booking/context/BookingContext'
import { CustomerProvider } from '@/features/account/context/CustomerContext'
export function App() {
  return (
    <AuthProvider>
      <CustomerProvider>
        <BookingProvider>
          <LocationProvider>
            <RouterProvider router={router} />
          </LocationProvider>
        </BookingProvider>
      </CustomerProvider>
    </AuthProvider>
  )
}
