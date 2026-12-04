import { test, expect } from '@playwright/test'
import { pageAliases, pages } from '../src/catalog.mjs'

test('old component links open their family document in the same language', async ({ page }) => {
  for (const [previous, current] of pageAliases) {
    expect(pages.some((entry) => entry.key === previous)).toBe(false)
    expect(pages.filter((entry) => entry.key === current)).toHaveLength(1)
    for (const prefix of ['', '/en']) {
      await page.goto(prefix + '/components/' + previous + '/')
      await expect(page).toHaveURL(new RegExp(prefix + '/components/' + current + '/$'))
      await expect(page.locator('h1')).toBeVisible()
    }
  }
})

test('old rail playground link opens the Tabs gallery and can switch panels', async ({ page }) => {
  await page.goto('/playground/?mode=desktop&component=rail-tabs')
  const gallery = page.frameLocator('nacre-preview iframe')
  await expect(gallery.getByTestId('example-TabsRail')).toBeVisible()
  await expect(gallery.getByTestId('gallery-go-rail-tabs')).toHaveCount(0)
  await gallery.getByTestId('rail-tabs-usage-copilot').click()
  await expect(gallery.getByTestId('rail-tabs-usage-current')).toHaveText('智能回答')
})
