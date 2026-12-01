import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { Modal } from '@/components/ui/Modal'
import { Icon } from '@/components/ui/Icon'
import { HomePage } from '@/features/home/pages/HomePage'
import { useBranchLocation } from '@/features/branches/context/LocationContext'
import { useAuth } from './AuthContext'
import './login.css'

export function BookingLogin({ children }: { children: ReactNode }) {
  const { user, verify } = useAuth()
  const location = useBranchLocation()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [verifying, setVerifying] = useState(false)
  const [error, setError] = useState('')
  const nameInput = useRef<HTMLInputElement>(null)
  const otpInput = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (!user && !location.open) {
      ;(verifying ? otpInput.current : nameInput.current)?.focus()
    }
  }, [user, location.open, verifying])
  function submit(event: FormEvent) {
    event.preventDefault()
    setError('')
    if (name.trim().length < 2) {
      setError('Enter your full name (at least 2 characters).')
      return
    }
    if (!/^[6-9][0-9]{9}$/.test(phone)) {
      setError('Enter a valid 10-digit Indian mobile number.')
      return
    }
    if (!verifying) {
      setVerifying(true)
      return
    }
    if (!verify({ name, phone }, otp)) {
      setError('Incorrect OTP. Use the static code 123456 to continue.')
    }
  }
  if (user) return children
  return (
    <>
      <HomePage />
      {!location.open && (
        <Modal
          title={verifying ? 'Verify your mobile' : 'Welcome to Zippy'}
          onClose={() => navigate('/', { replace: true })}
        >
          <div className="booking-login">
            <span className="login-emblem">
              <Icon name={verifying ? 'check' : 'user'} size={28} />
            </span>
            <p className="eyebrow">A LITTLE CLOSER TO FRESH</p>
            <p className="login-description">
              {verifying
                ? `One quick step, ${name.trim()}. Verify +91 ${phone} to continue your booking.`
                : 'Log in to book your next fresh start. It only takes a moment.'}
            </p>
            <form
              className="customer-form login-form"
              onSubmit={submit}
              noValidate
            >
              {!verifying ? (
                <>
                  <label htmlFor="login-name">
                    Full name
                    <input
                      ref={nameInput}
                      id="login-name"
                      autoFocus
                      autoComplete="name"
                      maxLength={100}
                      placeholder="Your full name"
                      value={name}
                      onChange={(event) => {
                        setName(event.target.value)
                        setError('')
                      }}
                      aria-invalid={!!error && name.trim().length < 2}
                      aria-describedby={error ? 'login-error' : undefined}
                      required
                    />
                  </label>
                  <label htmlFor="login-phone">
                    Mobile number
                    <span className="login-phone">
                      <span>+91</span>
                      <input
                        id="login-phone"
                        aria-label="Mobile number"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        maxLength={10}
                        placeholder="10-digit mobile number"
                        value={phone}
                        onChange={(event) => {
                          setPhone(event.target.value.replace(/\D/g, ''))
                          setError('')
                        }}
                        aria-invalid={!!error && !/^[6-9][0-9]{9}$/.test(phone)}
                        aria-describedby={error ? 'login-error' : undefined}
                        required
                      />
                    </span>
                  </label>
                </>
              ) : (
                <>
                  <label htmlFor="login-otp">
                    Verification code
                    <input
                      key="otp"
                      ref={otpInput}
                      id="login-otp"
                      className="login-otp"
                      autoFocus
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      placeholder="000000"
                      value={otp}
                      onChange={(event) => {
                        setOtp(event.target.value.replace(/\D/g, ''))
                        setError('')
                      }}
                      aria-invalid={!!error}
                      aria-describedby={
                        error
                          ? 'login-code-hint login-error'
                          : 'login-code-hint'
                      }
                      required
                    />
                  </label>
                  <p id="login-code-hint" className="login-code-hint">
                    Use static OTP <strong>123456</strong>. No SMS is sent.
                  </p>
                </>
              )}
              {error && (
                <p id="login-error" className="field-error" role="alert">
                  {error}
                </p>
              )}
              <button className="button button-primary" type="submit">
                {verifying
                  ? 'Verify & continue booking'
                  : 'Continue to verification'}
              </button>
              {verifying && (
                <button
                  type="button"
                  className="text-link login-edit"
                  onClick={() => {
                    setVerifying(false)
                    setOtp('')
                    setError('')
                  }}
                >
                  Edit name or mobile number
                </button>
              )}
            </form>
            <p className="login-note">
              <Icon name="check" size={16} />
              {verifying
                ? 'Your booking selections are saved.'
                : 'Quick verification. No password to remember.'}
            </p>
          </div>
        </Modal>
      )}
    </>
  )
}
