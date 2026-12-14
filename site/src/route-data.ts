import { componentLabel } from './catalog.mjs'
import { defineRouteMiddleware } from '@astrojs/starlight/route-data'

export const onRequest = defineRouteMiddleware(({ locals }, next) => {
  const route = locals.starlightRoute
  if (route.entry.id === '404') {
    route.head = route.head.filter((item) => item.tag !== 'link' || !['alternate', 'canonical'].includes(String(item.attrs?.rel)))
  }
  // Keep the local name and TSX identifier together in the accessible link,
  // without changing document titles, breadcrumbs or pagination labels.
  for (const group of route.sidebar) {
    if (group.type !== 'group') continue
    group.entries = group.entries.map(item => {
      if (item.type !== 'link' || item.badge || !item.href.includes('/components/')) return item
      const { label, identifier } = componentLabel(item.label)
      return identifier ? {
        ...item, label,
        badge: { class: 'component-name', variant: 'default', text: identifier },
      } : item
    })
  }
  return next()
})
