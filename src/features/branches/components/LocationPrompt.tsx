import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Icon } from '@/components/ui/Icon'
import { useBooking } from '@/features/booking/context/BookingContext'
import { branches, cities } from '../data/branches'
import { useBranchLocation } from '../context/LocationContext'
export function LocationPrompt() {
  const booking = useBooking()
  const location = useBranchLocation()
  const [manual, setManual] = useState(false)
  const [city, setCity] = useState(booking.city)
  const [branchId, setBranchId] = useState(booking.branchId)
  return (
    <Modal
      title={manual ? 'Choose your neighbourhood' : 'Fresh care, near you.'}
      onClose={location.closePicker}
    >
      <div className="location-prompt">
        <span className="location-prompt-icon">
          <Icon name="pin" size={32} />
        </span>
        <p>
          Find your nearest Zippy branch for a convenient pickup or drop-off.
        </p>
        {!manual ? (
          <>
            <div className="location-prompt-actions">
              <button
                type="button"
                className="button button-primary"
                disabled={location.requesting}
                onClick={location.requestLocation}
              >
                <Icon name="pin" size={18} />
                {location.requesting
                  ? 'Finding your location…'
                  : 'Allow Location'}
              </button>
              <button
                type="button"
                className="button button-outline"
                onClick={() => {
                  location.cancelRequest()
                  setManual(true)
                }}
              >
                Select Manually
              </button>
            </div>
            <p className="location-permission-note">
              Your browser may ask for permission when you allow location. Your
              precise location stays in this page’s memory.
            </p>
            {location.requesting && (
              <p role="status">
                Check your browser’s permission prompt. You can select manually
                at any time.
              </p>
            )}
            {location.error && (
              <div className="location-error" role="alert">
                <p>{location.error}</p>
                <small>
                  On Mac, check Privacy &amp; Security → Location Services for
                  your browser. On mobile, check the browser’s site permissions
                  and system location settings.
                </small>
              </div>
            )}
          </>
        ) : (
          <form
            className="location-manual-form"
            onSubmit={(event) => {
              event.preventDefault()
              const branch = branches.find(
                (item) => item.id === branchId && item.city === city,
              )
              if (branch) location.selectManually(branch)
            }}
          >
            <label htmlFor="location-city">Service city</label>
            <select
              id="location-city"
              value={city}
              onChange={(event) => {
                setCity(event.target.value)
                setBranchId(
                  branches.find((branch) => branch.city === event.target.value)!
                    .id,
                )
              }}
            >
              {cities.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <label htmlFor="location-branch">Your branch</label>
            <select
              id="location-branch"
              value={branchId}
              onChange={(event) => setBranchId(event.target.value)}
            >
              {branches
                .filter((branch) => branch.city === city)
                .map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
            </select>
            <button type="submit" className="button button-primary">
              Use this location
            </button>
            <button
              type="button"
              className="location-try-again"
              onClick={() => setManual(false)}
            >
              Use my current location instead
            </button>
          </form>
        )}
        <p className="location-permission-note">
          Only your chosen branch is remembered on this device. Location is
          optional; booking requires mobile login.
        </p>
      </div>
    </Modal>
  )
}
