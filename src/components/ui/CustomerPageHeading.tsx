import type { ReactNode } from 'react'
export function CustomerPageHeading({
  eyebrow = 'YOUR ZIPPY WORKSPACE',
  title,
  description,
  action,
}: {
  eyebrow?: string
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="customer-page-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  )
}
export function EmptyState({
  title,
  children,
  as: Heading = 'h2',
}: {
  title: string
  children?: ReactNode
  as?: 'h1' | 'h2'
}) {
  return (
    <div className="customer-empty">
      <span aria-hidden="true">✧</span>
      <Heading>{title}</Heading>
      {children}
    </div>
  )
}
