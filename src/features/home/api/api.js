import { apiClient } from '../../../shared/api/client'
import { mapProductListItem } from '../../products/api/mappers'

export const HOME_ENDPOINT = '/api/v1/home'

/** Admin-controlled homepage, already resolved to live groups, brands, categories and products. */
export async function fetchHome() {
  const { data } = await apiClient.get(HOME_ENDPOINT)
  return (data?.data?.sections ?? []).map(mapSection).filter(Boolean)
}

function mapSection(section) {
  if (section.type === 'hero') {
    return {
      id: section.id,
      type: 'hero',
      slides: section.slides.map((s, i) => ({
        id: `${section.id}-${i}`,
        imageUrl: s.image_url,
        linkUrl: s.link_url ?? undefined,
      })),
    }
  }
  if (section.type === 'banner_row') {
    return {
      id: section.id,
      type: 'banner_row',
      banners: section.banners.map((b, i) => ({
        id: `${section.id}-${i}`,
        eyebrow: b.eyebrow ?? undefined,
        title: b.title,
        subtitle: b.subtitle ?? undefined,
        badge: b.badge ?? undefined,
        ctaLabel: b.cta_label ?? undefined,
        href: b.href,
        imageUrl: b.image_url,
        tone: b.tone ?? undefined,
      })),
    }
  }
  if (section.type === 'category_band') {
    return {
      id: section.id,
      type: 'category_band',
      title: section.title,
      viewAllHref: section.view_all_href,
      brands: section.brands.map((b) => ({ id: String(b.id), name: b.name, logoUrl: b.logo ?? null, href: b.href })),
      featuredSubCategories: section.featured_categories.map((c) => ({
        id: String(c.id),
        title: c.name,
        imageUrl: c.image_url,
        href: c.href,
      })),
      products: section.products.map(mapProductListItem),
    }
  }
  return null
}
