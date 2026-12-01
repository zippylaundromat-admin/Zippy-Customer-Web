import { Link } from 'react-router-dom'
export function NotFoundPage() {
  return (
    <section className="section-space">
      <div className="page-container text-center">
        <p className="eyebrow">404 · A LITTLE LOST?</p>
        <h1 className="text-4xl font-extrabold">
          Let’s get you back to fresh.
        </h1>
        <p className="my-6 text-muted">We couldn’t find that page.</p>
        <Link to="/" className="button button-primary">
          Back to Zippy
        </Link>
      </div>
    </section>
  )
}
