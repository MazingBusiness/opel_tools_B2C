import { Link, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { fetchOrder } from '../../order/api/api'
import { getTrackableShipments, paymentStatusLabel } from '../../order/utils/orderStatus'
import { orderItemsTotal } from '../../order/utils/orderTotals'
import { formatPrice } from '../../../shared/utils/formatPrice'
import { getErrorMessage } from '../../../shared/api/client'
import { OrderStatusBadge } from '../components/OrderCard'
import OrderTimeline from '../components/OrderTimeline'
import ShipmentTracking from '../components/ShipmentTracking'

export default function ProfileOrderDetailPage() {
  const { orderId } = useParams()
  const [order, setOrder] = useState(/** @type {Awaited<ReturnType<typeof fetchOrder>>} */ (null))
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!orderId) {
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    setError('')
    fetchOrder(orderId)
      .then((detail) => {
        if (!cancelled) setOrder(detail)
      })
      .catch((err) => {
        if (!cancelled) {
          setOrder(null)
          setError(getErrorMessage(err, 'Order not found.'))
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [orderId])

  if (loading) {
    return (
      <p className="rounded-lg border border-dashed border-border bg-surface-muted px-6 py-12 text-center text-sm text-ink-muted">
        Loading order…
      </p>
    )
  }

  if (!order) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-surface-muted px-6 py-12 text-center">
        <p className="font-semibold text-ink">Order not found</p>
        <p className="mt-1 text-sm text-ink-muted">
          {error || 'This order may have been removed or you may not have access.'}
        </p>
        <Link
          to="/profile/orders"
          className="mt-4 inline-block text-sm font-semibold text-brand hover:text-brand-dark"
        >
          Back to My orders
        </Link>
      </div>
    )
  }

  const total =
    order.grandTotal != null && Number.isFinite(order.grandTotal)
      ? order.grandTotal
      : orderItemsTotal(order.items)
  const placed = order.placedAt
    ? new Date(order.placedAt).toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : '—'
  const addr = order.shippingAddress
  const shippingFee = order.shipping ?? 0
  const trackableShipments = getTrackableShipments(order.shipments)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">{order.id}</h1>
          <p className="mt-1 text-sm text-ink-muted">Placed {placed}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <OrderStatusBadge status={order.status} />
          {trackableShipments.map((shipment, idx) => (
            <a
              key={shipment.waybill || shipment.trackingUrl || idx}
              href={shipment.trackingUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-md bg-highlight px-3 py-1.5 text-xs font-bold text-cta-foreground transition hover:bg-highlight-dark"
            >
              {trackableShipments.length === 1 ? 'Track order' : `Track shipment ${idx + 1}`}
            </a>
          ))}
        </div>
      </div>

      <section className="rounded-lg border border-border bg-surface p-4 sm:p-5">
        <h2 className="text-sm font-bold text-ink">Status</h2>
        <div className="mt-4">
          <OrderTimeline timeline={order.timeline} />
        </div>
      </section>

      <ShipmentTracking shipments={order.shipments ?? []} showEvents />

      <section className="rounded-lg border border-border bg-surface p-4 sm:p-5">
        <h2 className="text-sm font-bold text-ink">Items</h2>
        <ul className="mt-3 divide-y divide-border">
          {order.items.map((item) => (
            <li
              key={item.id || item.productId || item.title}
              className="flex gap-3 py-3 first:pt-0 last:pb-0"
            >
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt=""
                  className="size-16 shrink-0 rounded-md border border-border object-cover"
                />
              ) : (
                <span className="size-16 shrink-0 rounded-md border border-border bg-surface-muted" />
              )}
              <div className="min-w-0 flex-1">
                <Link
                  to={item.href}
                  className="line-clamp-2 text-sm font-semibold text-ink hover:text-brand"
                >
                  {item.title}
                </Link>
                <p className="mt-1 text-xs text-ink-muted">Qty {item.qty}</p>
              </div>
              <p className="shrink-0 text-sm font-bold text-ink">
                {formatPrice(item.unitPrice * item.qty)}
              </p>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-border pt-3 text-sm">
          <span className="text-ink-muted">Delivery</span>
          <span className={`font-semibold ${shippingFee > 0 ? 'text-ink' : 'text-success'}`}>
            {shippingFee > 0 ? formatPrice(shippingFee) : 'Free'}
          </span>
        </div>
        <div className="mt-2 flex justify-between text-sm">
          <span className="font-bold text-ink">Total</span>
          <span className="font-extrabold text-ink">{formatPrice(total)}</span>
        </div>
        <p className="mt-2 text-xs text-ink-muted">
          {paymentStatusLabel(order.paymentStatus, order.paymentMethod)}
        </p>
      </section>

      {addr ? (
        <section className="rounded-lg border border-border bg-surface p-4 sm:p-5">
          <h2 className="text-sm font-bold text-ink">Delivery address</h2>
          {addr.name ? (
            <p className="mt-2 text-sm font-semibold text-ink">{addr.name}</p>
          ) : null}
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">
            {addr.line1}
            {addr.line2 ? `, ${addr.line2}` : ''}
            {(addr.line1 || addr.line2) && (addr.city || addr.state || addr.pincode) ? (
              <br />
            ) : null}
            {[addr.city, addr.state].filter(Boolean).join(', ')}
            {addr.pincode ? ` ${addr.pincode}` : ''}
          </p>
          {addr.phone ? <p className="mt-1 text-sm text-ink">{addr.phone}</p> : null}
        </section>
      ) : null}
    </div>
  )
}
