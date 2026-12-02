export const ORDER_STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'pending_payment', label: 'Awaiting payment' },
  { id: 'processing', label: 'Processing' },
  { id: 'packed', label: 'Packed' },
  { id: 'picked_up', label: 'Order Picked Up' },
  { id: 'in_transit', label: 'In Transit' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
  { id: 'failed', label: 'Failed' },
]

export const ORDER_STATUS_STYLES = {
  pending_payment: 'bg-amber-50 text-amber-800',
  processing: 'bg-brand/10 text-brand',
  packed: 'bg-brand/10 text-brand',
  picked_up: 'bg-highlight/20 text-ink',
  in_transit: 'bg-highlight/20 text-ink',
  shipped: 'bg-highlight/20 text-ink',
  completed: 'bg-success/10 text-success',
  delivered: 'bg-success/10 text-success',
  cancelled: 'bg-red-50 text-red-600',
  failed: 'bg-red-50 text-red-600',
  paid: 'bg-brand/10 text-brand',
}

export const ORDER_STATUS_LABELS = {
  pending_payment: 'Awaiting payment',
  processing: 'Processing',
  packed: 'Packed',
  picked_up: 'Order Picked Up',
  in_transit: 'In Transit',
  shipped: 'In Transit',
  completed: 'Completed',
  delivered: 'Completed',
  cancelled: 'Cancelled',
  failed: 'Failed',
  paid: 'Paid',
}

const ACTIVE_ORDER_STATUSES = new Set([
  'processing',
  'packed',
  'picked_up',
  'in_transit',
  'shipped',
])

/**
 * @param {string | undefined | null} status
 */
export function isActiveOrderStatus(status) {
  return Boolean(status && ACTIVE_ORDER_STATUSES.has(status))
}

/**
 * @param {Array<{ waybill?: string, trackingUrl?: string }> | undefined | null} shipments
 */
export function getTrackableShipments(shipments) {
  if (!Array.isArray(shipments)) return []
  return shipments.filter(
    (s) => s?.trackingStatus !== 'cancelled' && typeof s?.trackingUrl === 'string' && s.trackingUrl.length > 0,
  )
}

/**
 * @param {string | undefined | null} status
 */
export function orderStatusLabel(status) {
  if (!status) return 'Unknown'
  return ORDER_STATUS_LABELS[status] ?? status.replace(/_/g, ' ')
}

/**
 * @param {string | undefined | null} status
 */
export function orderStatusStyle(status) {
  if (!status) return 'bg-surface-muted text-ink-muted'
  return ORDER_STATUS_STYLES[status] ?? 'bg-surface-muted text-ink-muted'
}

/**
 * @param {string | undefined | null} paymentStatus
 * @param {string | undefined | null} [paymentMethod]
 */
export function paymentStatusLabel(paymentStatus, paymentMethod) {
  if (paymentMethod === 'cod') {
    return 'Cash on delivery'
  }
  switch (paymentStatus) {
    case 'paid':
      return 'Zoho Payments'
    case 'pending':
      return 'Payment pending'
    case 'failed':
      return 'Payment failed'
    case 'unpaid':
      return 'Unpaid'
    default:
      return paymentStatus ? String(paymentStatus) : '—'
  }
}
