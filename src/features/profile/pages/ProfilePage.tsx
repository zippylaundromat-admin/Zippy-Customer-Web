import { assetUrl } from '@/utils/assetUrl'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useCustomer } from '@/features/account/context/CustomerContext'
import { CustomerPageHeading } from '@/components/ui/CustomerPageHeading'
export function ProfilePage() {
  const { state, dispatch } = useCustomer(),
    [profile, setProfile] = useState(state.profile)
  function save(event: FormEvent) {
    event.preventDefault()
    dispatch({
      type: 'profile',
      value: {
        name: profile.name.trim(),
        phone: profile.phone,
        email: profile.email.trim(),
      },
    })
  }
  return (
    <>
      <CustomerPageHeading
        title="Make yourself at home."
        description="Your contact details, ready for your next fresh start."
      />
      <div className="profile-page-grid">
        <form className="customer-panel customer-form" onSubmit={save}>
          <div className="profile-identity">
            <span className="customer-avatar">
              {(state.profile.name || 'G')[0]!.toUpperCase()}
            </span>
            <div>
              <h2>{state.profile.name || 'Your profile'}</h2>
              <p>Details for this visit only</p>
            </div>
          </div>
          <label>
            Full name <small>(optional)</small>
            <input
              autoComplete="name"
              maxLength={60}
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              placeholder="What should we call you?"
            />
          </label>
          <label>
            Mobile number <small>(optional)</small>
            <div className="phone-field">
              <span>+91</span>
              <input
                type="tel"
                autoComplete="tel-national"
                inputMode="numeric"
                pattern="[6-9][0-9]{9}"
                maxLength={10}
                value={profile.phone}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    phone: e.target.value.replace(/\D/g, ''),
                  })
                }
                placeholder="10-digit Indian mobile"
              />
            </div>
          </label>
          <label>
            Email address <small>(optional)</small>
            <input
              type="email"
              autoComplete="email"
              maxLength={150}
              value={profile.email}
              onChange={(e) =>
                setProfile({ ...profile, email: e.target.value })
              }
              placeholder="you@example.com"
            />
          </label>
          <button className="button button-primary" type="submit">
            Save guest details
          </button>
        </form>
        <aside className="customer-panel profile-aside">
          <img
            src={assetUrl('/images/folded-textiles-photo.jpg')}
            alt="Freshly cared-for laundry"
            width="160"
            height="160"
          />
          <h2>A little care, made personal.</h2>
          <p>
            Your information stays in memory. Reloading resets it, and nothing
            is sent to a server.
          </p>
          <Link to="/addresses" className="text-link">
            Manage your addresses
          </Link>
          <Link to="/settings" className="text-link">
            Choose how you hear from us
          </Link>
          <Link to="/security-privacy" className="text-link">
            Your privacy choices
          </Link>
        </aside>
      </div>
    </>
  )
}
