import { LocationProvider } from '@/features/branches/context/LocationProvider'
import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { accountNavigation } from '@/features/account/data/accountNavigation'
import { SiteHeader } from './SiteHeader'
import { SiteFooter } from './SiteFooter'
export function AppLayout() {
  return (
    <LocationProvider>
      <LayoutContent />
    </LocationProvider>
  )
}
function LayoutContent() {
  const { pathname, hash, key } = useLocation()
  useEffect(() => {
    const customerTitle = accountNavigation
      .flatMap((group) => group.links)
      .find(
        ([, path]) => pathname === path || pathname.startsWith(path + '/'),
      )?.[0]
    const title = pathname.endsWith('/invoice')
      ? 'Invoice & payment'
      : pathname.endsWith('/tracking')
        ? 'Order tracking'
        : customerTitle ||
          (pathname === '/book'
            ? 'Book a pickup'
            : pathname === '/privacy'
              ? 'Privacy notice'
              : pathname === '/terms'
                ? 'Terms'
                : pathname === '/cart'
                  ? 'Your basket'
                  : pathname === '/services' || pathname === '/pricing'
                    ? 'Services & pricing'
                    : 'Fresh clothes. A little more life.')
    document.title = `Zippy Laundry | ${title}`
  }, [pathname])
  useEffect(() => {
    if (hash) {
      const frame = requestAnimationFrame(() =>
        document.getElementById(hash.slice(1))?.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)')
            .matches
            ? 'instant'
            : 'smooth',
        }),
      )
      return () => cancelAnimationFrame(frame)
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash, key])
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <SiteFooter />
    </>
  )
}
