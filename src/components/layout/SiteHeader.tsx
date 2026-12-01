import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useBranchLocation } from '@/features/branches/context/LocationContext'
import { BrandMark } from '@/components/ui/BrandMark'
import { BookButton } from '@/components/ui/BookButton'
import { Icon } from '@/components/ui/Icon'
import { useCustomer } from '@/features/account/context/CustomerContext'
import { useBooking } from '@/features/booking/context/BookingContext'
const links = [
  ['Services', 'services'],
  ['How it works', 'how-it-works'],
  ['Pricing', 'pricing'],
  ['Offers', 'offers'],
  ['Locations', 'locations'],
]
export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { count, city } = useBooking()
  const branchLocation = useBranchLocation()
  const { state: customer } = useCustomer()
  const unread = customer.notices.filter((notice) => !notice.read).length
  const menuButton = useRef<HTMLButtonElement>(null)
  const headerRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const header = headerRef.current!
    const update = () =>
      document.documentElement.style.setProperty(
        '--site-header-height',
        `${header.getBoundingClientRect().height}px`,
      )
    update()
    const observer = new ResizeObserver(update)
    observer.observe(header)
    return () => {
      observer.disconnect()
      document.documentElement.style.removeProperty('--site-header-height')
    }
  }, [])
  useEffect(() => {
    if (!open) return
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        menuButton.current?.focus()
      }
    }
    document.addEventListener('keydown', dismiss)
    return () => document.removeEventListener('keydown', dismiss)
  }, [open])
  return (
    <>
      <div className="announcement">
        <span>Fresh clothes. Zero effort.</span>
        <span className="announcement-detail">
          Free pickup & delivery · Quick mobile login
        </span>
        <Link to="/book">Schedule a pickup</Link>
      </div>
      <header className="site-header" ref={headerRef}>
        <div className="page-container header-inner">
          <Link
            to="/"
            className="brand"
            title="Zippy Laundry home"
            onClick={() => setOpen(false)}
          >
            <BrandMark />
            <span>
              Zippy{' '}
              <span className="brand-subtitle">LAUNDRY & DRY CLEANING</span>
            </span>
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {links.map(([label, id]) => (
              <Link key={id} to={`/#${id}`}>
                {label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <button
              type="button"
              className="header-city location-switcher"
              onClick={branchLocation.openPicker}
              aria-label={`Change location, currently ${city}`}
            >
              <Icon name="pin" size={17} />
              {city}
            </button>
            <Link
              to="/orders"
              className="header-orders"
              onClick={() => setOpen(false)}
            >
              Orders
            </Link>
            <Link
              to="/notifications"
              className="header-inbox icon-button"
              onClick={() => setOpen(false)}
              aria-label={`Notifications, ${unread} unread`}
            >
              <Icon name="bell" size={21} />
              {unread > 0 && <span>{unread}</span>}
            </Link>
            <Link
              to="/account"
              className="header-account"
              onClick={() => setOpen(false)}
              aria-label="Open My Zippy guest workspace"
            >
              <Icon name="user" size={20} />
              <span>My Zippy</span>
            </Link>
            <BookButton className="header-book" onClick={() => setOpen(false)}>
              {count ? `Book Now (${count})` : 'Book Now'}
            </BookButton>
            <button
              ref={menuButton}
              className="menu-toggle"
              aria-label={open ? 'Close navigation' : 'Open navigation'}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              onClick={() => setOpen(!open)}
            >
              <Icon name={open ? 'close' : 'menu'} />
            </button>
          </div>
        </div>
        {open && (
          <nav
            id="mobile-navigation"
            className="mobile-nav"
            aria-label="Mobile navigation"
          >
            {links.map(([label, id]) => (
              <Link key={id} to={`/#${id}`} onClick={() => setOpen(false)}>
                {label}
              </Link>
            ))}
            <Link to="/account" onClick={() => setOpen(false)}>
              My Zippy workspace
            </Link>
            <Link to="/orders" onClick={() => setOpen(false)}>
              Orders & tracking
            </Link>
            <Link to="/notifications" onClick={() => setOpen(false)}>
              Notifications ({unread})
            </Link>
            <Link to="/support" onClick={() => setOpen(false)}>
              Help & support
            </Link>
            <Link
              to={pathname === '/book' ? '/' : '/book'}
              onClick={() => setOpen(false)}
            >
              {pathname === '/book' ? 'Back to home' : 'Book a pickup'}
            </Link>
          </nav>
        )}
      </header>
    </>
  )
}
