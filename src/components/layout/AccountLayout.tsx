import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { accountNavigation } from '@/features/account/data/accountNavigation'
import { useCustomer } from '@/features/account/context/CustomerContext'
import { Icon } from '@/components/ui/Icon'
export function AccountLayout() {
  const { state, dispatch } = useCustomer(),
    location = useLocation(),
    navigate = useNavigate()
  const allLinks = accountNavigation.flatMap((group) => group.links)
  const current =
    allLinks.find(
      ([, path]) =>
        location.pathname === path || location.pathname.startsWith(path + '/'),
    )?.[1] ??
    (['/privacy', '/terms', '/information'].includes(location.pathname)
      ? '/legal'
      : '/account')
  const unread = state.notices.filter((n) => !n.read).length
  return (
    <section className="customer-workspace">
      <div className="page-container">
        <div className="workspace-breadcrumb">
          <NavLink to="/">Zippy Laundry</NavLink>
          <span>/</span>
          <span>Your Zippy workspace</span>
          <span className="customer-pill">MY ZIPPY</span>
        </div>
        <div className="workspace-grid">
          <aside className="account-sidebar">
            <div className="sidebar-identity">
              <span className="customer-avatar">
                {(state.profile.name || 'Guest').slice(0, 1).toUpperCase()}
              </span>
              <strong>{state.profile.name || 'Hello, fresh start.'}</strong>
              <p>Your Zippy workspace</p>
              <span>Your customer workspace</span>
            </div>
            <nav aria-label="Customer pages">
              {accountNavigation.map((group) => (
                <div className="sidebar-group" key={group.group}>
                  <p>{group.group}</p>
                  {group.links.map(([label, to]) => (
                    <NavLink
                      key={to}
                      to={to!}
                      className={({ isActive }) => (isActive ? 'active' : '')}
                    >
                      {label}
                      {to === '/notifications' && unread > 0 && (
                        <span className="unread-badge">{unread}</span>
                      )}
                    </NavLink>
                  ))}
                </div>
              ))}
            </nav>
          </aside>
          <div className="workspace-content">
            <label className="account-mobile-select">
              <span>Your workspace</span>
              <select
                value={current}
                onChange={(e) => navigate(e.target.value)}
              >
                {accountNavigation.map((group) => (
                  <optgroup key={group.group} label={group.group}>
                    {group.links.map(([label, to]) => (
                      <option key={to} value={to}>
                        {label}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
            {state.message && (
              <div className="customer-notice" role="status">
                <span>{state.message}</span>
                <button
                  className="icon-button"
                  aria-label="Dismiss message"
                  onClick={() => dispatch({ type: 'message', value: '' })}
                >
                  <Icon name="close" size={18} />
                </button>
              </div>
            )}
            <Outlet />
            <p className="workspace-disclaimer">
              A little preview of Zippy. All activity is a demo, stays in this
              tab’s memory, and resets when you reload. No service, payment, or
              message is sent.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
