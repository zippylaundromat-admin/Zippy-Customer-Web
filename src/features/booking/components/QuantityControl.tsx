import { Icon } from '@/components/ui/Icon'
export function QuantityControl({
  name,
  quantity,
  onChange,
}: {
  name: string
  quantity: number
  onChange: (value: number) => void
}) {
  return (
    <div className="quantity-control">
      <button
        type="button"
        aria-label={`Remove one ${name}`}
        disabled={!quantity}
        onClick={() => onChange(quantity - 1)}
      >
        <Icon name="minus" size={15} />
      </button>
      <span aria-live="polite" aria-label={`${name} quantity`}>
        {quantity}
      </span>
      <button
        type="button"
        aria-label={`Add one ${name}`}
        disabled={quantity >= 20}
        onClick={() => onChange(quantity + 1)}
      >
        <Icon name="plus" size={15} />
      </button>
    </div>
  )
}
