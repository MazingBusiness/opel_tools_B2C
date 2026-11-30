import { formatPrice, roundedRupees } from '../utils/formatPrice'

/**
 * @param {{
 *   currentPrice: number,
 *   originalPrice: number,
 *   size?: 'sm' | 'lg',
 *   className?: string,
 * }} props
 */
export default function ProductPriceBlock({
  currentPrice,
  originalPrice,
  size = 'sm',
  className = '',
}) {
  const priceClass = size === 'lg' ? 'text-3xl font-extrabold' : 'text-base font-bold'
  const hasDiscount = roundedRupees(originalPrice) > roundedRupees(currentPrice)

  return (
    <div className={`flex flex-wrap items-baseline gap-x-2 gap-y-0.5 ${className}`}>
      <span className={`${priceClass} text-ink`}>{formatPrice(currentPrice)}</span>
      {hasDiscount ? (
        <span className="text-sm text-ink-muted line-through">
          {formatPrice(originalPrice)}
        </span>
      ) : null}
    </div>
  )
}
