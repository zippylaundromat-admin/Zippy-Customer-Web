import { useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useBooking } from '@/features/booking/context/BookingContext'
import { Icon } from '@/components/ui/Icon'
import type { Branch } from '../data/branches'
import { LocationContext } from './LocationContext'
import { LocationPrompt } from '../components/LocationPrompt'
import {
  distanceKm,
  formatDistance,
  nearestBranches,
  readLocationChoice,
  saveLocationChoice,
  type Coordinates,
} from '../utils/location'
import '../styles/location.css'

export function LocationProvider({ children }: { children: ReactNode }) {
  const booking = useBooking()
  const navigate = useNavigate()
  const [open, setOpen] = useState(() => !readLocationChoice())
  const [position, setPosition] = useState<Coordinates | null>(null)
  const [view, setView] = useState<'city' | 'nearest'>('city')
  const [requesting, setRequesting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const requestId = useRef(0)
  useEffect(
    () => () => {
      // Ignore browser callbacks after this provider unmounts.
      requestId.current += 1
    },
    [],
  )
  function cancelRequest() {
    requestId.current += 1
    setRequesting(false)
  }
  function selectBranch(branch: Branch) {
    if (booking.city !== branch.city) booking.setCity(branch.city)
    booking.setBranchId(branch.id)
    saveLocationChoice(branch.id)
  }
  function closePicker() {
    cancelRequest()
    saveLocationChoice(booking.branchId)
    setOpen(false)
  }
  function requestLocation() {
    if (requesting) return
    setError('')
    if (!window.isSecureContext) {
      setError(
        'Automatic location needs HTTPS or localhost. Please select your city manually on this connection.',
      )
      return
    }
    if (!navigator.geolocation) {
      setError(
        'This browser does not support location access. You can still choose your city and branch manually.',
      )
      return
    }
    const id = ++requestId.current
    setRequesting(true)
    const fail = (text: string) => {
      if (id !== requestId.current) return
      setRequesting(false)
      setError(text)
    }
    try {
      navigator.geolocation.getCurrentPosition(
        (result) => {
          if (id !== requestId.current) return
          const { latitude, longitude, accuracy } = result.coords
          if (
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            !Number.isFinite(accuracy) ||
            Math.abs(latitude) > 90 ||
            Math.abs(longitude) > 180 ||
            accuracy < 0
          ) {
            fail(
              'Your browser returned an unavailable location. Please retry or select manually.',
            )
            return
          }
          const next = { latitude, longitude, accuracy }
          const nearest = nearestBranches(next)[0]!
          setPosition(next)
          setView('nearest')
          selectBranch(nearest)
          setRequesting(false)
          setOpen(false)
          navigate('/services')
          setMessage(
            `Location found. Closest listed branch: ${nearest.name}, ${nearest.city} (${formatDistance(distanceKm(next, nearest))} away).`,
          )
        },
        (failure) => {
          fail(
            failure.code === 1
              ? 'Location access was blocked. Enable location for this site in your browser and system settings, then retry, or select manually.'
              : failure.code === 3
                ? 'Finding your location took too long. Try again with Location Services enabled, or select manually.'
                : 'Your device could not determine its location. Check Location Services and your connection, then retry, or select manually.',
          )
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
      )
    } catch {
      fail(
        'Location access is unavailable in this browser. Please select your city and branch manually.',
      )
    }
  }
  return (
    <LocationContext.Provider
      value={{
        position,
        view,
        open,
        requesting,
        error,
        message,
        requestLocation,
        cancelRequest,
        closePicker,
        selectBranch,
        openPicker: () => {
          setError('')
          setMessage('')
          setOpen(true)
        },
        selectCity: (city) => {
          setView('city')
          booking.setCity(city)
          const first = nearestBranches(position, city)[0]
          if (first) {
            booking.setBranchId(first.id)
            saveLocationChoice(first.id)
          }
        },
        selectManually: (branch) => {
          cancelRequest()
          setPosition(null)
          setView('city')
          selectBranch(branch)
          setError('')
          setOpen(false)
          navigate('/services')
          setMessage(
            `${branch.name}, ${branch.city} selected. You can change your location anytime.`,
          )
        },
        showNearest: () => {
          if (position) setView('nearest')
        },
        dismissMessage: () => setMessage(''),
      }}
    >
      {children}
      {open && <LocationPrompt />}
      {message && (
        <div className="location-feedback" role="status">
          <Icon name="pin" size={20} />
          <p>{message}</p>
          <button
            type="button"
            aria-label="Dismiss location update"
            onClick={() => setMessage('')}
          >
            <Icon name="close" size={18} />
          </button>
        </div>
      )}
    </LocationContext.Provider>
  )
}
