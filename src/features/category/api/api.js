import { apiClient } from '../../../shared/api/client'
import { mapProductListItem } from '../../products/api/mappers'

export const categoryPageEndpoint = (groupSlug, subSlug) =>
  subSlug
    ? `/api/v1/category-pages/${encodeURIComponent(groupSlug)}/${encodeURIComponent(subSlug)}`
    : `/api/v1/category-pages/${encodeURIComponent(groupSlug)}`

function mapHeroSlide(slide, index, prefix) {
  return {
    id: slide.id || `${prefix}-${index}`,
    imageUrl: slide.image_url,
    linkUrl: slide.link_url ?? undefined,
  }
}

function mapChildItem(item) {
  return {
    id: String(item.id),
    slug: item.slug,
    title: item.title,
    imageUrl: item.image_url ?? null,
    href: item.href,
  }
}

function mapSpotlight(row) {
  return {
    id: String(row.id),
    childSlug: row.slug,
    title: row.title,
    viewAllHref: row.view_all_href,
    brands: (row.brands ?? []).map((b) => ({
      id: String(b.id),
      name: b.name,
      logoUrl: b.logo ?? null,
      href: b.href,
    })),
    products: (row.products ?? []).map(mapProductListItem),
  }
}

/**
 * Fetch group or category browse page. Returns null on 404.
 * @param {string} groupSlug
 * @param {string} [subSlug]
 */
export async function fetchCategoryPage(groupSlug, subSlug) {
  try {
    const { data } = await apiClient.get(categoryPageEndpoint(groupSlug, subSlug))
    const raw = data?.data
    if (!raw) return null
    if (raw.redirect_to) return { redirectTo: raw.redirect_to }

    return {
      kind: raw.kind,
      slug: raw.slug,
      title: raw.title,
      description: raw.description ?? null,
      breadcrumbs: raw.breadcrumbs ?? [],
      heroSlides: (raw.hero_slides ?? []).map((s, i) => mapHeroSlide(s, i, raw.slug)),
      childrenLabel: raw.children_label ?? 'Shop by sub-category',
      children: (raw.children ?? []).map(mapChildItem),
      childSpotlights: (raw.child_spotlights ?? []).map(mapSpotlight),
      products: (raw.products ?? []).map(mapProductListItem),
      productsHref: raw.products_href,
    }
  } catch (error) {
    const status = /** @type {{ response?: { status?: number } }} */ (error)?.response?.status
    if (status === 404) return null
    throw error
  }
}
