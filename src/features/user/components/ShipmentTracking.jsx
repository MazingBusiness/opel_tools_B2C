const TRACKING_LABELS = {
  booked: 'Booked',
  picked_up: 'Order Picked Up',
  in_transit: 'In Transit',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  rto: 'Returned to origin',
  undelivered: 'Delivery attempted',
}

/**
 * @param {string | null | undefined} value
 */
function formatWhen(value) {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

/**
 * @param {{
 *   shipments: Array<{
 *     waybill: string,
 *     trackingStatus: string | null,
 *     expectedDeliveryDate: string | null,
 *     location: string,
 *     lastCheckedAt: string | null,
 *     trackingUrl: string,
 *     events: Array<{
 *       scan: string,
 *       scanType: string,
 *       scannedAt: string,
 *       location: string,
 *       instructions: string,
 *     }>
 *   }>,
 *   showEvents?: boolean,
 * }} props
 */
export default function ShipmentTracking({ shipments, showEvents = false }) {
  if (!Array.isArray(shipments) || shipments.length === 0) return null

  return (
    <section className="rounded-lg border border-border bg-surface p-4 sm:p-5">
      <h2 className="text-sm font-bold text-ink">Shipment</h2>
      <ul className="mt-3 space-y-4">
        {shipments.map((shipment) => (
          <li key={shipment.waybill}>
            <p className="text-sm font-semibold text-ink">
              AWB {shipment.waybill}
              {shipment.trackingStatus ? (
                <span className="ml-2 font-medium text-ink-muted">
                  {TRACKING_LABELS[shipment.trackingStatus] ?? shipment.trackingStatus.replaceAll('_', ' ')}
                </span>
              ) : null}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              {shipment.location ? `${shipment.location}` : ''}
              {shipment.expectedDeliveryDate
                ? `${shipment.location ? ' · ' : ''}Expected ${shipment.expectedDeliveryDate}`
                : ''}
              {shipment.lastCheckedAt
                ? `${shipment.location || shipment.expectedDeliveryDate ? ' · ' : ''}Last checked ${formatWhen(shipment.lastCheckedAt)}`
                : ''}
            </p>
            {shipment.trackingUrl ? (
              <a
                href={shipment.trackingUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-block text-xs font-semibold text-brand hover:text-brand-dark"
              >
                Track on Delhivery
              </a>
            ) : null}
            {showEvents && shipment.events.length > 0 ? (
              <ol className="mt-3 space-y-1 border-l border-border pl-3">
                {shipment.events.map((event, i) => (
                  <li key={`${event.scannedAt}-${event.scan}-${i}`} className="text-xs text-ink-muted">
                    <span className="font-medium text-ink">{event.scan || event.scanType}</span>
                    {event.location ? ` · ${event.location}` : ''}
                    {event.scannedAt ? ` · ${formatWhen(event.scannedAt)}` : ''}
                    {event.instructions ? ` · ${event.instructions}` : ''}
                  </li>
                ))}
              </ol>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  )
}
