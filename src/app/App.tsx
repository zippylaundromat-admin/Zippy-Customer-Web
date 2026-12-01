import { AuthProvider } from '@/features/auth/AuthContext'
import { RouterProvider } from 'react-router-dom'
import { router } from '@/routes/router'
import { BookingProvider } from '@/features/booking/context/BookingContext'
import { CustomerProvider } from '@/features/account/context/CustomerContext'
export function App() {
  return (
    <AuthProvider>
      <CustomerProvider>
        <BookingProvider>
          <RouterProvider router={router} />
        </BookingProvider>
      </CustomerProvider>
    </AuthProvider>
  )
}
