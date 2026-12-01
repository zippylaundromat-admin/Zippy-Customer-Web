import { BookingLogin } from '@/features/auth/BookingLogin'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { AccountLayout } from '@/components/layout/AccountLayout'
import { NotFoundPage } from '@/components/feedback/NotFoundPage'
import { HomePage } from '@/features/home/pages/HomePage'
import { BookingPage } from '@/features/booking/pages/BookingPage'
import {
  ServicesPage,
  PricingPage,
} from '@/features/services/pages/ServicesPage'
import { LocationsPage } from '@/features/branches/pages/LocationsPage'
import { AccountPage } from '@/features/account/pages/AccountPage'
import { OrdersPage } from '@/features/orders/pages/OrdersPage'
import {
  OrderDetailsPage,
  OrderTrackingPage,
  OrderInvoicePage,
} from '@/features/orders/pages/OrderDetailsPage'
import { ProfilePage } from '@/features/profile/pages/ProfilePage'
import { AddressesPage } from '@/features/addresses/pages/AddressesPage'
import { WalletPage } from '@/features/wallet/pages/WalletPage'
import { NotificationsPage } from '@/features/notifications/pages/NotificationsPage'
import { ReviewsPage } from '@/features/reviews/pages/ReviewsPage'
import { SupportPage } from '@/features/support/pages/SupportPage'
import { SettingsPage } from '@/features/settings/pages/SettingsPage'
import { SecurityPage } from '@/features/security/pages/SecurityPage'
import { OffersPage } from '@/features/offers/pages/OffersPage'
import { MembershipPage } from '@/features/membership/pages/MembershipPage'
import { ReferralsPage } from '@/features/referrals/pages/ReferralsPage'
import { ContactPage } from '@/features/contact/pages/ContactPage'
import { AboutPage } from '@/features/about/pages/AboutPage'
import {
  LegalPage,
  PrivacyPage,
  TermsPage,
} from '@/features/legal/pages/LegalPage'
import { CartPage } from '@/features/cart/pages/CartPage'
export const router = createBrowserRouter(
  [
    {
      path: '/',
      Component: AppLayout,
      children: [
        { index: true, Component: HomePage },
        {
          path: 'book',
          element: (
            <BookingLogin>
              <BookingPage />
            </BookingLogin>
          ),
        },
        { path: 'services', Component: ServicesPage },
        { path: 'pricing', Component: PricingPage },
        { path: 'categories', Component: ServicesPage },
        { path: 'locations', Component: LocationsPage },
        {
          Component: AccountLayout,
          children: [
            { path: 'account', Component: AccountPage },
            { path: 'orders', Component: OrdersPage },
            { path: 'orders/:orderId', Component: OrderDetailsPage },
            { path: 'orders/:orderId/tracking', Component: OrderTrackingPage },
            { path: 'orders/:orderId/invoice', Component: OrderInvoicePage },
            { path: 'profile', Component: ProfilePage },
            { path: 'addresses', Component: AddressesPage },
            { path: 'wallet', Component: WalletPage },
            { path: 'notifications', Component: NotificationsPage },
            { path: 'reviews', Component: ReviewsPage },
            { path: 'support', Component: SupportPage },
            { path: 'settings', Component: SettingsPage },
            { path: 'security-privacy', Component: SecurityPage },
            { path: 'offers', Component: OffersPage },
            { path: 'membership', Component: MembershipPage },
            { path: 'referrals', Component: ReferralsPage },
            { path: 'contact', Component: ContactPage },
            { path: 'about', Component: AboutPage },
            { path: 'legal', Component: LegalPage },
            { path: 'information', Component: LegalPage },
            { path: 'privacy', Component: PrivacyPage },
            { path: 'terms', Component: TermsPage },
            { path: 'cart', Component: CartPage },
          ],
        },
        {
          path: 'saved-addresses',
          element: <Navigate to="/addresses" replace />,
        },
        { path: 'offers-coupons', element: <Navigate to="/offers" replace /> },
        { path: 'help-support', element: <Navigate to="/support" replace /> },
        { path: 'contact-us', element: <Navigate to="/contact" replace /> },
        {
          path: 'legal-information',
          element: <Navigate to="/legal" replace />,
        },
        { path: '*', Component: NotFoundPage },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
)
