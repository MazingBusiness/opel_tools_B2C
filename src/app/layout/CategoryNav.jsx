import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  FiBatteryCharging,
  FiCpu,
  FiCrosshair,
  FiDisc,
  FiLayers,
  FiSettings,
  FiShield,
  FiTool,
} from 'react-icons/fi'
import { useCategoryGroupsQuery } from '../../features/products/api/hooks'
import CategoryMegaMenu from './CategoryMegaMenu'

const CLOSE_DELAY_MS = 140

const SLUG_ICONS = {
  'power-tools': FiTool,
  'cordless-tools': FiBatteryCharging,
  'power-tools-abrassives': FiDisc,
  'power-tools-abrasives': FiDisc,
  'hand-tools': FiSettings,
  accessories: FiLayers,
  measuring: FiCrosshair,
  safety: FiShield,
  machinery: FiCpu,
}

function iconForGroup(slug) {
  if (SLUG_ICONS[slug]) return SLUG_ICONS[slug]
  if (slug.includes('cordless') || slug.includes('battery')) return FiBatteryCharging
  if (slug.includes('abrasive') || slug.includes('abrassive') || slug.includes('disc')) return FiDisc
  if (slug.includes('safety')) return FiShield
  if (slug.includes('measur')) return FiCrosshair
  if (slug.includes('hand')) return FiSettings
  return FiTool
}

function groupHref(item) {
  return `/category/${encodeURIComponent(item.slug)}`
}

function isRouteActive(pathname, search, item) {
  const prefix = `/category/${item.slug}`
  if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return true
  if (pathname === '/products') {
    const params = new URLSearchParams(search)
    return params.get('group') === item.slug
  }
  return false
}

export default function CategoryNav() {
  const { pathname, search } = useLocation()
  const { data: groups = [], isLoading } = useCategoryGroupsQuery()
  const [activeId, setActiveId] = useState(null)
  const closeTimerRef = useRef(null)
  const rootRef = useRef(null)
  const menuId = useId()

  const activeCategory = groups.find((item) => item.id === activeId) ?? null

  function clearCloseTimer() {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }

  function openCategory(id) {
    clearCloseTimer()
    setActiveId(id)
  }

  function scheduleClose() {
    clearCloseTimer()
    closeTimerRef.current = setTimeout(() => {
      setActiveId(null)
    }, CLOSE_DELAY_MS)
  }

  function toggleCategory(id) {
    clearCloseTimer()
    setActiveId((current) => (current === id ? null : id))
  }

  useEffect(() => {
    setActiveId(null)
  }, [pathname, search])

  useEffect(() => {
    function handlePointerDown(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setActiveId(null)
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setActiveId(null)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
      clearCloseTimer()
    }
  }, [])

  if (!isLoading && groups.length === 0) {
    return null
  }

  return (
    <nav
      ref={rootRef}
      className="relative border-b border-border bg-surface-muted"
      aria-label="Product categories"
      onMouseLeave={scheduleClose}
    >
      <div className="mx-auto max-w-7xl overflow-x-auto">
        {isLoading ? (
          <div className="flex justify-center gap-6 px-4 py-3" aria-hidden>
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-9 w-24 animate-pulse rounded bg-surface" />
            ))}
          </div>
        ) : (
          <ul className="mx-auto flex w-max min-w-full justify-center gap-2 px-2 sm:gap-8 sm:px-4">
            {groups.map((item) => {
              const Icon = iconForGroup(item.slug)
              const isHovered = activeId === item.id
              const isCurrent = isRouteActive(pathname, search, item)

              return (
                <li key={item.id} className="shrink-0">
                  <div
                    className="h-full"
                    onMouseEnter={() => openCategory(item.id)}
                  >
                    <Link
                      to={groupHref(item)}
                      onClick={(event) => {
                        if (window.matchMedia('(hover: none)').matches && item.categories?.length) {
                          event.preventDefault()
                          toggleCategory(item.id)
                        } else {
                          setActiveId(null)
                        }
                      }}
                      className={[
                        'flex min-w-[5.5rem] flex-col items-center gap-1 border-b-[3px] px-3 py-2.5 text-center transition sm:min-w-[6.5rem]',
                        isHovered || isCurrent
                          ? 'border-brand font-semibold text-brand'
                          : 'border-transparent text-ink hover:border-brand/40 hover:text-brand',
                      ].join(' ')}
                      aria-expanded={isHovered}
                      aria-controls={isHovered ? menuId : undefined}
                      aria-current={isCurrent ? 'page' : undefined}
                    >
                      <Icon className="size-5 shrink-0" aria-hidden />
                      <span className="text-[11px] leading-tight sm:text-xs">
                        {item.label}
                      </span>
                    </Link>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {activeCategory ? (
        <div id={menuId} onMouseEnter={() => openCategory(activeCategory.id)}>
          <CategoryMegaMenu
            category={activeCategory}
            onNavigate={() => setActiveId(null)}
          />
        </div>
      ) : null}
    </nav>
  )
}
