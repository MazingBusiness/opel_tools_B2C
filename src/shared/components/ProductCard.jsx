import { Link } from 'react-router-dom'
import { FiHeart, FiShoppingCart } from 'react-icons/fi'
import { getProductDetailHref } from '../../features/products/data/productCatalog'
import { useCart } from '../../features/cart/hooks/useCart'
import { useWishlist } from '../../features/wishlist/hooks/useWishlist'
import ProductPriceBlock from './ProductPriceBlock'
import StarRating from './StarRating'

const PLACEHOLDER =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" fill="#f3f4f6"><rect width="100%" height="100%"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#9ca3af" font-family="sans-serif" font-size="14">Image unavailable</text></svg>',
  )

/**
 * Shared marketplace product card — fixed height via flex + line-clamp.
 * @param {{
 *   id: string,
 *   title: string,
 *   imageUrl: string,
 *   rating: number,
 *   reviewCount: number,
 *   currentPrice: number,
 *   originalPrice: number,
 *   discountPercentage: number,
 *   inStock?: boolean,
 * }} props
 */
export default function ProductCard({
  id,
  title,
  imageUrl,
  rating,
  reviewCount,
  currentPrice,
  originalPrice,
  discountPercentage,
  inStock = true,
}) {
  const productHref = getProductDetailHref(id)
  const { addToCart } = useCart()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const wishlisted = isWishlisted(id)

  const product = {
    id,
    title,
    imageUrl,
    href: productHref,
    currentPrice,
    originalPrice,
    discountPercentage,
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface transition duration-300 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md">
      <div className="relative">
        <Link to={productHref} className="relative block aspect-square overflow-hidden bg-surface-muted">
          <img
            src={imageUrl}
            alt=""
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
            onError={(event) => {
              event.currentTarget.onerror = null
              event.currentTarget.src = PLACEHOLDER
            }}
          />
          {!inStock ? (
            <span className="absolute bottom-2 left-2 rounded-md bg-ink/80 px-2 py-0.5 text-xs font-semibold text-ink-inverse">
              Out of stock
            </span>
          ) : null}
          {reviewCount > 0 ? (
            <span className="absolute left-2 top-2 rounded-md bg-surface/95 px-1.5 py-0.5 shadow-sm ring-1 ring-black/5">
              <StarRating rating={rating} reviewCount={reviewCount} />
            </span>
          ) : null}
        </Link>
        <button
          type="button"
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            toggleWishlist(product)
          }}
          className={`absolute right-2 top-2 z-10 flex size-9 items-center justify-center rounded-md border border-border bg-surface/95 shadow-sm transition hover:border-brand hover:text-brand ${
            wishlisted ? 'text-brand' : 'text-ink-muted'
          }`}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={wishlisted}
        >
          <FiHeart className={`size-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <Link to={productHref} className="block">
          <h3
            title={title}
            className="h-10 overflow-hidden text-sm font-semibold leading-5 text-ink line-clamp-2 transition group-hover:text-brand"
          >
            {title}
          </h3>
        </Link>

        <div className="mt-auto">
          <ProductPriceBlock
            currentPrice={currentPrice}
            originalPrice={originalPrice}
            discountPercentage={discountPercentage}
          />
        </div>

        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={(event) => {
              event.preventDefault()
              event.stopPropagation()
              if (inStock) addToCart(product, 1)
            }}
            disabled={!inStock}
            className="flex size-9 shrink-0 items-center justify-center rounded-md border-2 border-brand text-brand transition hover:bg-brand hover:text-ink-inverse disabled:cursor-not-allowed disabled:border-border disabled:text-ink-muted disabled:hover:bg-transparent"
            aria-label={inStock ? 'Add to cart' : 'Out of stock'}
          >
            <FiShoppingCart className="size-4" />
          </button>
          {inStock ? (
            <Link
              to={productHref}
              className="flex flex-1 items-center justify-center rounded-md bg-highlight px-3 text-sm font-bold text-cta-foreground transition hover:bg-highlight-dark"
            >
              Buy now
            </Link>
          ) : (
            <Link
              to={productHref}
              className="flex flex-1 items-center justify-center rounded-md border border-border px-3 text-sm font-semibold text-ink-muted transition hover:border-brand hover:text-brand"
            >
              View details
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}
