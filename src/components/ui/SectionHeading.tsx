export function SectionHeading({
  label,
  title,
  description,
  center = false,
  as: Heading = 'h2',
}: {
  label: string
  title: string
  description?: string
  center?: boolean
  as?: 'h1' | 'h2'
}) {
  return (
    <div className={`section-heading ${center ? 'text-center mx-auto' : ''}`}>
      <p className="eyebrow">{label}</p>
      <Heading>{title}</Heading>
      {description && <p className="section-description">{description}</p>}
    </div>
  )
}
