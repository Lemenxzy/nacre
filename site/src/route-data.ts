import { defineRouteMiddleware } from '@astrojs/starlight/route-data'

export const onRequest = defineRouteMiddleware(({ locals }, next) => {
  const route = locals.starlightRoute
  if (route.entry.id === '404') {
    route.head = route.head.filter((item) => item.tag !== 'link' || !['alternate', 'canonical'].includes(String(item.attrs?.rel)))
  }
  return next()
})
