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

test('the query and chat indexes lead to the current workbench examples', async ({ page }) => {
  await page.goto('/components/filter/')
  const sidebar = page.locator('nav.sidebar')
  const links = (group) => sidebar.locator('details').filter({ has: page.getByText(group, { exact: true }) }).locator('a')
  const paths = (group) => links(group).evaluateAll((items) => items.map((item) => new URL(item.href).pathname).sort())
  expect(await paths('列表与查询')).toEqual(['/components/filter/', '/components/list/', '/components/table/'])
  expect(await paths('聊天')).toEqual(['/components/chat-message/', '/components/chat-reply/', '/components/chat-timeline/', '/components/composer/'])

  const sample = page.frameLocator('nacre-preview iframe')
  await expect(sample.getByTestId('filter-collapsed')).toBeVisible()
  await page.goto('/components/composer/')
  await expect(sample.getByTestId('demo-composer')).toBeVisible()
  await expect(page.getByRole('heading', { level: 3, name: 'ChatComposerFrame', exact: true })).toBeAttached()
  await expect(page.getByRole('heading', { level: 3, name: 'ComposerFrame', exact: true })).toBeAttached()

  for (const prefix of ['', '/en']) {
    await page.goto(prefix + '/components/chat-timeline/')
    const title = await page.locator('h1').innerText()
    expect(title).not.toContain('ChatDatePill')
    await expect(page.locator('[data-preview-name]')).toHaveText(title)
    await expect(page.getByRole('heading', { level: 3, name: 'ChatDatePill', exact: true })).toBeAttached()
    await expect(sample.getByTestId('demo-timeline')).toBeVisible()
  }
})
