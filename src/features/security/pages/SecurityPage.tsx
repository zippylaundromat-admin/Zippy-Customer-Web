import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCustomer } from '@/features/account/context/CustomerContext'
import { useBooking } from '@/features/booking/context/BookingContext'
import { CustomerPageHeading } from '@/components/ui/CustomerPageHeading'
import { Modal } from '@/components/ui/Modal'
export function SecurityPage() {
  const { state, dispatch } = useCustomer(),
    booking = useBooking(),
    navigate = useNavigate()
  const [modal, setModal] = useState<'withdraw' | 'delete' | 'reset' | null>(
      null,
    ),
    [challenge, setChallenge] = useState(0),
    [requests, setRequests] = useState<number[]>([]),
    [attempts, setAttempts] = useState(0),
    [lockedUntil, setLockedUntil] = useState(0),
    [code, setCode] = useState(''),
    [ack, setAck] = useState(false),
    [error, setError] = useState(''),
    [now, setNow] = useState(Date.now())
  useEffect(() => {
    if (modal !== 'delete') return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [modal])
  const cooldown = Math.max(0, Math.ceil((challenge + 30000 - now) / 1000)),
    locked = lockedUntil > now
  function requestCode() {
    const time = Date.now(),
      recent = requests.filter((value) => time - value < 900000)
    setNow(time)
    if (lockedUntil > time || (challenge && time - challenge < 30000)) return
    if (recent.length >= 3) {
      setError('Three demo code requests per 15 minutes. Please try later.')
      return
    }
    setRequests([...recent, time])
    setChallenge(time)
    setAttempts(0)
    setCode('')
    setError('')
  }
  function record(event: FormEvent) {
    event.preventDefault()
    const time = Date.now()
    if (lockedUntil > time) {
      setError('Verification is temporarily locked. Please wait five minutes.')
      return
    }
    if (!challenge || time - challenge >= 300000) {
      setError('Request a fresh demo code; codes expire after five minutes.')
      return
    }
    if (code !== '1234') {
      const next = attempts + 1
      setAttempts(next)
      if (next >= 5) setLockedUntil(time + 300000)
      setError(
        next >= 5
          ? 'Five incorrect codes. Verification is locked for five minutes.'
          : 'Use the displayed demo code 1234.',
      )
      return
    }
    if (!ack) return
    dispatch({
      type: 'deletion',
      reference: 'MOCK-DEL-' + crypto.randomUUID().slice(0, 8).toUpperCase(),
    })
    setModal(null)
  }
  return (
    <>
      <CustomerPageHeading
        title="Your details. Your choices."
        description="Clear privacy controls for a guest experience. No account, password, or backend session is required."
      />
      <div className="customer-panel">
        <h2>Guest session</h2>
        <p>
          Your guest details and demo activity live in React memory. Navigating
          between pages keeps the workspace; a full reload resets it.
        </p>
        <p>
          This website does not store account tokens or verify phone ownership.
          The demo code below is not authentication.
        </p>
      </div>
      <div className="customer-panel">
        <div className="customer-section-title">
          <h2>Optional privacy consent</h2>
          <span className="customer-pill">
            {state.privacyConsent ? 'ENABLED' : 'WITHDRAWN'}
          </span>
        </div>
        <p>
          Optional consent controls the in-app push preview. Guest booking stays
          available when consent is withdrawn.
        </p>
        <div className="customer-actions">
          <Link className="button button-outline button-small" to="/privacy">
            Read privacy notice
          </Link>
          <button
            className="text-link"
            onClick={() =>
              state.privacyConsent
                ? setModal('withdraw')
                : dispatch({ type: 'privacy', value: true })
            }
          >
            {state.privacyConsent
              ? 'Withdraw optional consent'
              : 'Restore optional consent'}
          </button>
        </div>
      </div>
      <div className="customer-panel">
        <h2>Account deletion request</h2>
        <p>
          Explore the app’s deletion-request flow with a fresh demo code. This
          records a request only; no account is deleted and nothing is sent.
        </p>
        {state.deletionRequest ? (
          <div className="customer-callout">
            <strong>{state.deletionRequest}</strong>
            <p>Requested · mock only · not submitted to a server.</p>
          </div>
        ) : (
          <button
            className="button button-primary button-small"
            onClick={() => setModal('delete')}
          >
            Request demo deletion
          </button>
        )}
      </div>
      <div className="customer-panel reset-panel">
        <h2>A fresh start for this workspace.</h2>
        <p>
          Reset profile edits, addresses, guest orders, reviews, support
          requests, wallet changes, and preferences. The original sample records
          are restored.
        </p>
        <button className="danger-link" onClick={() => setModal('reset')}>
          Reset guest workspace
        </button>
      </div>
      {modal === 'withdraw' && (
        <Modal
          title="Withdraw optional consent?"
          onClose={() => setModal(null)}
        >
          <p>
            This disables push preview. It does not erase your guest records or
            stop you booking.
          </p>
          <div className="customer-actions">
            <button
              className="button button-outline"
              onClick={() => setModal(null)}
            >
              Keep consent
            </button>
            <button
              className="button button-primary"
              onClick={() => {
                dispatch({ type: 'privacy', value: false })
                setModal(null)
              }}
            >
              Withdraw consent
            </button>
          </div>
        </Modal>
      )}
      {modal === 'reset' && (
        <Modal title="Reset this guest visit?" onClose={() => setModal(null)}>
          <p>
            Your local changes will be discarded. The sample catalogue and
            history remain.
          </p>
          <div className="customer-actions">
            <button
              className="button button-outline"
              onClick={() => setModal(null)}
            >
              Keep exploring
            </button>
            <button
              className="button button-primary"
              onClick={() => {
                dispatch({ type: 'reset' })
                booking.resetBooking()
                navigate('/account')
              }}
            >
              Reset demo workspace
            </button>
          </div>
        </Modal>
      )}
      {modal === 'delete' && (
        <Modal
          title="Record a mock deletion request"
          onClose={() => setModal(null)}
        >
          <form className="customer-form" onSubmit={record}>
            <p>
              Demo code: <strong>1234</strong>. No SMS is sent. It expires in
              five minutes, with a 30-second resend cooldown and five-attempt
              limit.
            </p>
            <button
              type="button"
              className="button button-outline"
              disabled={!!cooldown || locked}
              onClick={requestCode}
            >
              {locked
                ? 'Temporarily locked'
                : cooldown
                  ? `Resend in ${cooldown}s`
                  : challenge
                    ? 'Request fresh code'
                    : 'Get demo code'}
            </button>
            <label>
              Four-digit demo code
              <input
                required
                inputMode="numeric"
                pattern="[0-9]{4}"
                maxLength={4}
                disabled={!challenge || locked}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              />
            </label>
            <label className="terms-checkbox">
              <input
                required
                type="checkbox"
                checked={ack}
                onChange={(e) => setAck(e.target.checked)}
              />
              <span>
                I understand this records a request without deleting data or
                contacting a server.
              </span>
            </label>
            {error && (
              <p className="field-error" role="alert">
                {error}
              </p>
            )}
            <button
              type="submit"
              className="button button-primary"
              disabled={!challenge || !ack || locked}
            >
              Save mock request
            </button>
          </form>
        </Modal>
      )}
    </>
  )
}
