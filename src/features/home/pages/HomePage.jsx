import HeroSlider from '../components/HeroSlider'
import CategorySection from '../components/CategorySection'
import BannerSection from '../components/BannerSection'
import { useHomeQuery } from '../api/hooks'
import SeoPageExtras from '../../seo/components/SeoPageExtras'
import { seoHeading, useSeo } from '../../seo/hooks/useSeo'

function HomeSkeleton() {
  return (
    <div className="flex flex-col gap-3 px-4" aria-hidden>
      <div className="aspect-[8/3] w-full animate-pulse rounded-lg bg-surface-muted" />
      {[0, 1].map((i) => (
        <div key={i} className="h-72 animate-pulse rounded-lg bg-surface-muted" />
      ))}
    </div>
  )
}

function renderSection(section) {
  if (section.type === 'hero') {
    return (
      <div key={section.id} className="px-4">
        <HeroSlider slides={section.slides} />
      </div>
    )
  }
  if (section.type === 'banner_row') return <BannerSection key={section.id} banners={section.banners} />
  return <CategorySection key={section.id} {...section} />
}

export default function HomePage() {
  const seo = useSeo()
  const home = useHomeQuery()

  return (
    <div>
      <h1 className="sr-only">{seoHeading(seo, 'OPEL Tools — Power Tools & Hand Tools Online')}</h1>

      <div className="flex flex-col gap-2 pt-4 sm:gap-3">
        {home.isLoading ? (
          <HomeSkeleton />
        ) : home.isError ? (
          <p className="px-4 py-10 text-center text-sm text-ink-muted">
            We couldn&apos;t load the homepage right now. Please refresh to try again.
          </p>
        ) : (
          home.data.map(renderSection)
        )}
      </div>

      <SeoPageExtras seo={seo} />
    </div>
  )
}
