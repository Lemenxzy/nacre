// The standalone site typecheck excludes astro.config.mjs, which normally registers this type.
declare namespace App {
  interface Locals {
    starlightRoute: import('@astrojs/starlight/route-data').StarlightRouteData
  }
}
