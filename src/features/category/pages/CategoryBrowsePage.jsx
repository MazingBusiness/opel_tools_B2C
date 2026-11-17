import { Link, Navigate, useParams } from 'react-router-dom'
import Breadcrumb from '../../../shared/components/Breadcrumb'
import HeroCarousel from '../../../shared/components/HeroCarousel'
import SubcategoryStrip from '../components/SubcategoryStrip'
import ChildSpotlightRow from '../components/ChildSpotlightRow'
import CategoryProductGrid from '../components/CategoryProductGrid'
import { useCategoryPageQuery } from '../api/hooks'
import SeoPageExtras from '../../seo/components/SeoPageExtras'
import { seoHeading, useSeo } from '../../seo/hooks/useSeo'

function CategoryBrowseSkeleton() {
  return (
    <div className="space-y-6 px-4 py-4" aria-hidden>
      <div className="h-4 w-40 animate-pulse rounded bg-surface-muted" />
      <div className="h-8 w-64 animate-pulse rounded bg-surface-muted" />
      <div className="flex gap-3 overflow-hidden">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="size-28 shrink-0 animate-pulse rounded-full bg-surface-muted" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="h-64 animate-pulse rounded-lg bg-surface-muted" />
        ))}
      </div>
    </div>
  )
}

function CategoryNotFound() {
  return (
    <div>
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Category not found' }]} />
      <div className="flex flex-col items-center px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold text-ink">Category not found</h1>
        <p className="mt-2 max-w-md text-sm text-ink-muted">
          The category you are looking for may have moved or is no longer available.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/products"
            className="rounded-md bg-brand px-6 py-2.5 text-sm font-bold text-ink-inverse transition hover:bg-brand-dark"
          >
            Browse all products
          </Link>
          <Link
            to="/"
            className="rounded-md border border-border bg-surface px-6 py-2.5 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function CategoryBrowsePage() {
  const { categorySlug, subSlug } = useParams()
  const query = useCategoryPageQuery(categorySlug, subSlug)
  const seo = useSeo()

  if (query.isLoading) {
    return <CategoryBrowseSkeleton />
  }

  if (query.isError) {
    return (
      <div className="px-4 py-14 text-center text-sm text-ink-muted">
        We couldn&apos;t load this category right now. Please refresh to try again.
      </div>
    )
  }

  const node = query.data
  if (!node) {
    return <CategoryNotFound />
  }

  if (node.redirectTo) {
    return <Navigate to={node.redirectTo} replace />
  }

  return (
    <div>
      <Breadcrumb items={node.breadcrumbs} />

      {node.heroSlides?.length ? (
        <div className="px-4 pt-0 sm:pt-1.5">
          <HeroCarousel
            key={node.slug}
            slides={node.heroSlides}
            label={`${node.title} banners`}
          />
        </div>
      ) : null}

      <header className="px-4 pt-4 sm:pt-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          {seoHeading(seo, node.title)}
        </h1>
        {node.description ? (
          <p className="mt-1 w-full text-sm leading-relaxed text-ink-muted sm:text-base">
            {node.description}
          </p>
        ) : null}
      </header>

      <div className="mt-6 sm:mt-8">
        <SubcategoryStrip items={node.children} label={node.childrenLabel} />
      </div>

      <div className="mt-6 flex flex-col gap-2 sm:mt-8 sm:gap-3">
        {node.childSpotlights?.map((spotlight, index) => (
          <ChildSpotlightRow
            key={spotlight.childSlug}
            title={spotlight.title}
            viewAllHref={spotlight.viewAllHref}
            brands={spotlight.brands}
            products={spotlight.products}
            muted={index % 2 === 1}
          />
        ))}
      </div>

      <CategoryProductGrid
        products={node.products}
        loadMoreHref={node.productsHref}
        title={`Popular in ${node.title}`}
      />

      <SeoPageExtras seo={seo} />
    </div>
  )
}
