import { useNavigate } from 'react-router-dom'
import { useBooking } from '@/features/booking/context/BookingContext'
import { BookButton } from '@/components/ui/BookButton'
import { Icon } from '@/components/ui/Icon'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { useBranchLocation } from '../context/LocationContext'
import { distanceKm, formatDistance, nearestBranches } from '../utils/location'
import { cities } from '../data/branches'
export function LocationsSection({
  standalone = false,
}: {
  standalone?: boolean
}) {
  const booking = useBooking()
  const navigate = useNavigate()
  const location = useBranchLocation()
  const local = nearestBranches(
    location.position,
    location.view === 'nearest' ? undefined : booking.city,
  )
  return (
    <section id="locations" className="section-space locations-section">
      <div className="page-container">
        <div className="section-top">
          <SectionHeading
            as={standalone ? 'h1' : 'h2'}
            label="YOUR NEIGHBOURHOOD. YOUR ZIPPY."
            title="Good care, closer to home."
            description="Find a branch near you. Choose doorstep pickup or a convenient branch drop-off."
          />
          <label className="city-select">
            <Icon name="pin" size={19} />
            <span className="sr-only">Select service city</span>
            <select
              value={location.view === 'nearest' ? '__nearest' : booking.city}
              onChange={(event) =>
                event.target.value === '__nearest'
                  ? location.showNearest()
                  : location.selectCity(event.target.value)
              }
            >
              {location.position && (
                <option value="__nearest">Nearest to me · All cities</option>
              )}
              {cities.map((city) => (
                <option key={city}>{city}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="location-tools">
          <div>
            <p>
              {location.position
                ? location.view === 'nearest'
                  ? 'All existing branches, nearest first.'
                  : `Branches in ${booking.city}, nearest first.`
                : 'Find a branch near your current location, or choose a city above.'}
            </p>
            {location.position && (
              <small>
                Browser accuracy: about{' '}
                {Math.round(location.position.accuracy).toLocaleString('en-IN')}{' '}
                m. Distances are approximate straight-line estimates using demo
                branch area coordinates, not driving distances. Pickup
                availability is confirmed by the branch.
              </small>
            )}
          </div>
          <button type="button" onClick={location.openPicker}>
            {location.position ? 'Update location' : 'Use my current location'}
          </button>
        </div>
        <div className="locations-grid">
          {local.map((branch) => (
            <article
              className={`location-card ${booking.branchId === branch.id ? 'selected' : ''}`}
              key={branch.id}
            >
              <div className="location-card-top">
                <span className="location-icon">
                  <Icon name="pin" size={23} />
                </span>
                <span className="branch-label">
                  {booking.branchId === branch.id
                    ? 'YOUR SELECTED BRANCH'
                    : 'ZIPPY BRANCH'}
                </span>
              </div>
              <h3>{branch.name}</h3>
              {location.view === 'nearest' && (
                <span className="branch-location-city">{branch.city}</span>
              )}
              {location.position && (
                <span className="branch-distance">
                  {formatDistance(distanceKm(location.position, branch))} away
                </span>
              )}
              <p>{branch.address}</p>
              <span className="branch-hours">
                <Icon name="clock" size={16} />
                {branch.hours} · IST
              </span>
              <button
                className="text-link"
                onClick={() => {
                  location.selectBranch(branch)
                  navigate('/services')
                }}
                disabled={booking.branchId === branch.id}
              >
                {booking.branchId === branch.id
                  ? 'Selected for your booking'
                  : 'Select this branch'}
                {booking.branchId === branch.id && (
                  <Icon name="check" size={17} />
                )}
              </button>
            </article>
          ))}
        </div>
        <div className="location-footer">
          <p>
            Sample branch directory · Service availability is illustrative in
            this preview.
          </p>
          <BookButton className="button-small">
            Book in {booking.city}
          </BookButton>
        </div>
      </div>
    </section>
  )
}
