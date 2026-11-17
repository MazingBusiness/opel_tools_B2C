import { Link } from 'react-router-dom'
import { FiArrowRight } from 'react-icons/fi'

function categoryPath(groupSlug, categorySlug) {
  return `/category/${encodeURIComponent(groupSlug)}/${encodeURIComponent(categorySlug)}`
}

export default function CategoryMegaMenu({ category, onNavigate }) {
  if (!category) return null

  const categories = category.categories ?? []
  const byParent = new Map()
  for (const cat of categories) {
    const key = cat.parentId ?? null
    const list = byParent.get(key) ?? []
    list.push(cat)
    byParent.set(key, list)
  }

  const topLevel = byParent.get(null) ?? []
  const hasHierarchy = topLevel.some((cat) => (byParent.get(cat.id) ?? []).length > 0)

  return (
    <div
      className="absolute inset-x-0 top-full z-40 max-h-[70vh] overflow-y-auto border-b border-border bg-surface shadow-lg"
      role="region"
      aria-label={`${category.label} categories`}
    >
      <div className="mx-auto max-w-7xl px-4 py-5">
        <div className="mb-4 flex items-center justify-between border-b border-border pb-2.5">
          <p className="text-sm font-bold text-ink">{category.label}</p>
          <Link
            to={`/category/${encodeURIComponent(category.slug)}`}
            onClick={onNavigate}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand transition hover:text-brand-dark sm:text-sm"
          >
            View all {category.label}
            <FiArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>

        {categories.length === 0 ? (
          <p className="text-sm text-ink-muted">No categories in this group yet.</p>
        ) : hasHierarchy ? (
          <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {topLevel.map((parent) => {
              const children = byParent.get(parent.id) ?? []
              return (
                <div key={parent.id}>
                  <Link
                    to={categoryPath(category.slug, parent.slug)}
                    onClick={onNavigate}
                    className="text-sm font-bold text-ink transition hover:text-brand"
                  >
                    {parent.label}
                  </Link>
                  {children.length > 0 ? (
                    <ul className="mt-2 space-y-1.5">
                      {children.map((child) => (
                        <li key={child.id}>
                          <Link
                            to={categoryPath(category.slug, child.slug)}
                            onClick={onNavigate}
                            className="text-sm text-ink-muted transition hover:text-brand"
                          >
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              )
            })}
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {categories.map((cat) => (
              <li key={cat.id}>
                <Link
                  to={categoryPath(category.slug, cat.slug)}
                  onClick={onNavigate}
                  className="block truncate text-sm text-ink-muted transition hover:text-brand"
                  title={cat.label}
                >
                  {cat.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
