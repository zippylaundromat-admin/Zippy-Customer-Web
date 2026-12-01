import type { CustomerOrder } from '@/features/account/types'
import {
  timelineFor,
  statusLabels,
  orderStatusLabel,
} from '../data/orderStatus'
import { Icon } from '@/components/ui/Icon'
export function OrderTimeline({ order }: { order: CustomerOrder }) {
  if (order.status === 'cancelled')
    return (
      <div className="customer-panel">
        <h2>Booking cancelled</h2>
        <p>{order.cancellationReason}</p>
        <p>No further pickup or delivery milestones apply.</p>
      </div>
    )
  const timeline = timelineFor(order),
    current = timeline.indexOf(order.status)
  const label = (stage: CustomerOrder['status']) =>
    stage === order.status
      ? orderStatusLabel(order)
      : order.mode === 'drop' && stage === 'scheduled'
        ? 'Drop-off scheduled'
        : order.mode === 'drop' && stage === 'delivered'
          ? 'Collected'
          : order.mode === 'drop' && stage === 'ready'
            ? 'Ready for collection'
            : statusLabels[stage]
  return (
    <div className="customer-panel">
      <h2>A little closer to fresh.</h2>
      <p>Sample milestones, updated only when you advance the demo.</p>
      <ol className="order-timeline">
        {timeline.map((stage, index) => (
          <li
            key={stage}
            className={
              index < current ? 'complete' : index === current ? 'current' : ''
            }
          >
            <span className="timeline-marker">
              {index < current ? <Icon name="check" size={15} /> : index + 1}
            </span>
            <div>
              <strong>{label(stage)}</strong>
              <p>
                {index < current
                  ? 'Completed · sample milestone'
                  : index === current
                    ? 'Current stage'
                    : 'Upcoming'}
              </p>
            </div>
            {index === current && <span className="customer-pill">NOW</span>}
          </li>
        ))}
      </ol>
    </div>
  )
}
