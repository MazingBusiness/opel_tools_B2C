import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiHeart, FiShield, FiShoppingCart } from 'react-icons/fi'
// Deferred marketing copy (not from catalog API yet):
// import { FiRefreshCw, FiTruck } from 'react-icons/fi'
// import StarRating from '../../../shared/components/StarRating'
import ProductPriceBlock from '../../../shared/components/ProductPriceBlock'
import QuantityStepper from '../../../shared/components/QuantityStepper'
import { useCart } from '../../cart/hooks/useCart'
import { useWishlist } from '../../wishlist/hooks/useWishlist'
import { MAX_CART_QTY } from '../../cart/utils/cartTotals'
import { formatWarranty } from '../api/mappers'

/**
 * @param {{ product: object, heading?: string }} props
 */
export default function ProductBuyBox({ product, heading }) {
  const minQty = Math.max(1, Number(product.minQty) || 1)
  const [quantity, setQuantity] = useState(minQty)
  const navigate = useNavigate()
  const { addToCart, setQty, items, openCart } = useCart()
  const cartLine = items.find(
    (item) =>
      String(item.productId) === String(product.id) && item.available !== false,
  )
  const maxQty = Math.max(minQty, Number(cartLine?.maxQty ?? MAX_CART_QTY) || MAX_CART_QTY)

  useEffect(() => {
    setQuantity(cartLine ? cartLine.qty : minQty)
  }, [product.id, minQty, cartLine?.id, cartLine?.qty])
  const { isWishlisted, toggleWishlist } = useWishlist()
  const wishlisted = isWishlisted(product.id)

  function handleQtyChange(nextQty) {
    const qty = Math.min(maxQty, Math.max(minQty, nextQty))
    setQuantity(qty)
    if (cartLine) void setQty(cartLine.id, qty)
  }

  function handleAddToCart() {
    if (cartLine) {
      openCart()
      return
    }
    addToCart(product, quantity)
  }

  async function handleBuyNow() {
    if (cartLine) {
      navigate('/cart')
      return
    }
    const ok = await addToCart(product, quantity, { openDrawer: false })
    if (ok) navigate('/cart')
  }

  function handleWishlist() {
    toggleWishlist(product)
  }

  const brandLabel = product.brandLabel || '-'
  const title = heading || product.title || '-'
  const sku = product.sku || '-'
  const description = product.description || '-'

  return (
    <div className="rounded-lg border border-border bg-surface p-4 sm:p-5 lg:sticky lg:top-[calc(var(--header-offset,120px)+1rem)]">
      {product.brandSlug ? (
        <Link
          to={`/products?brand=${product.brandSlug}`}
          className="text-xs font-semibold uppercase tracking-wide text-brand hover:underline"
        >
          {brandLabel}
        </Link>
      ) : (
        <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
          {brandLabel}
        </span>
      )}

      <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
        {title}
      </h1>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        {/* Ratings not returned by ProductDetailResource yet
        <StarRating rating={product.rating} reviewCount={product.reviewCount} size="md" />
        */}
        <span className="text-xs text-ink-muted">SKU: {sku}</span>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-ink-muted">{description}</p>

      <div className="mt-5">
        <ProductPriceBlock
          currentPrice={product.currentPrice}
          originalPrice={product.originalPrice}
          discountPercentage={product.discountPercentage}
          size="lg"
        />
      </div>

      <p
        className={`mt-3 text-sm font-semibold ${product.inStock ? 'text-success' : 'text-ink-muted'}`}
      >
        {product.inStock ? 'In stock' : 'Out of stock'}
      </p>

      {product.warrantyMonths ? (
        <p className="mt-2 flex items-center gap-2 text-sm text-ink-muted">
          <FiShield className="size-4 shrink-0 text-brand" aria-hidden />
          {formatWarranty(product.warrantyMonths)}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <span className="text-sm font-medium text-ink-muted">Qty</span>
        <QuantityStepper
          value={quantity}
          onChange={handleQtyChange}
          min={minQty}
          max={maxQty}
        />
      </div>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!product.inStock}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border-2 border-brand py-3 text-sm font-bold text-brand transition hover:bg-brand hover:text-ink-inverse disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FiShoppingCart className="size-4" />
          {cartLine ? 'View cart' : 'Add to cart'}
        </button>
        <button
          type="button"
          onClick={handleBuyNow}
          disabled={!product.inStock}
          className="flex-1 rounded-md bg-highlight py-3 text-sm font-bold text-cta-foreground transition hover:bg-highlight-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          Buy now
        </button>
      </div>

      <button
        type="button"
        onClick={handleWishlist}
        className={`mt-3 inline-flex w-full items-center justify-center gap-2 rounded-md border border-border py-2.5 text-sm font-semibold transition hover:border-brand hover:text-brand ${
          wishlisted ? 'border-brand bg-brand/5 text-brand' : 'text-ink-muted'
        }`}
        aria-pressed={wishlisted}
      >
        <FiHeart className={`size-4 ${wishlisted ? 'fill-current' : ''}`} aria-hidden />
        {wishlisted ? 'Saved to wishlist' : 'Save to wishlist'}
      </button>

      {/* Static trust bullets — not from catalog API; restore when we have real policies
      <ul className="mt-6 space-y-3 border-t border-border pt-5">
        <li className="flex items-center gap-3 text-sm text-ink-muted">
          <FiTruck className="size-5 shrink-0 text-brand" aria-hidden />
          Free delivery on orders above ₹2,999
        </li>
        <li className="flex items-center gap-3 text-sm text-ink-muted">
          <FiShield className="size-5 shrink-0 text-brand" aria-hidden />
          12-month manufacturer warranty
        </li>
        <li className="flex items-center gap-3 text-sm text-ink-muted">
          <FiRefreshCw className="size-5 shrink-0 text-brand" aria-hidden />
          7-day easy returns on unused items
        </li>
      </ul>
      */}
    </div>
  )
}
