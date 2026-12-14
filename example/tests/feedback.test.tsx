// covers: Skeleton, EmptyState, PanelLoading, RetryRow, LoadMore
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

test('Skeleton：按给的类撑开占位块', async () => {
  const app = await openPage('skeleton')
  await app.waitFor('id:example-SkeletonUsage')
  const line = app.layout('id:demo-skeleton-line')!
  expect(line.width).toBeGreaterThan(200)
  expect(line.height).toBe(10)
})

test('EmptyState：标题、说明、操作；sm 档没有操作', async () => {
  const app = await openPage('empty-state')
  await app.waitFor('id:example-EmptyStateUsage')
  for (const text of ['暂无会话', '新的会话接入后会出现在这里', '暂无客诉记录', '客户提交的客诉会出现在这里']) expect(app.texts()).toContain(text)
  expect(app.enabled('text:刷新')).toBe(true)
  await app.press('id:example-EmptyStateUsage >> text:刷新')
  await app.waitFor('text:已刷新，暂无新会话')
  await app.press('id:example-EmptyStateError >> text:重试')
  await app.waitFor('text:客户资料已载入')
})

test('EmptyState illustration：插画代替图标徽记放在标题上方', async () => {
  const app = await openPage('empty-state')
  await app.waitFor('id:example-EmptyStateIllustration')
  expect(app.shows('id:empty-illustration-illustration')).toBe(true)
  expect(app.shows('id:empty-illustration-icon')).toBe(false)
  const art = app.layout('id:empty-illustration-illustration')!
  const title = app.layout('text:选择一个会话开始')!
  expect(title.y).toBeGreaterThanOrEqual(art.y + art.height + 24)
  await app.scroll('id:gallery-scroll', Math.max(0, app.layout('id:example-EmptyStateIllustration')!.y - 360)).catch(() => {})
  await shotOf(app, '/tmp/loc-sync/gaps/empty-light.png')
  await app.setColorScheme('dark')
  await app.wait(250)
  await shotOf(app, '/tmp/loc-sync/gaps/empty-dark.png')
})

test('PanelLoading：300ms 内不渲染，之后出现，数据回来后换成空态且标题行位置不跳', async () => {
  const app = await openPage('empty-state')
  await app.waitFor('id:demo-panel-loaded')
  const title = app.layout('text:暂无提单')!
  await app.press('id:demo-panel-reload')
  await app.waitFor('id:demo-panel-loading')
  expect(app.shows('text:加载中…')).toBe(false)
  await app.waitFor('text:加载中…')
  const row = app.layout('text:加载中…')!
  const frame = app.layout('id:demo-panel-loading')!
  expect(Math.abs(row.y + row.height / 2 - (title.y + title.height / 2))).toBeLessThanOrEqual(2)
  expect(Math.abs(frame.x + frame.width / 2 - (row.x + row.width / 2 - 11))).toBeLessThanOrEqual(2)
  await app.waitFor('id:demo-panel-loaded')
  expect(app.shows('text:加载中…')).toBe(false)
})

test('RetryRow：重试时按钮禁用，失败行保留原位直到请求完成', async () => {
  const app = await openPage('empty-state')
  const row = 'id:demo-retry-row'
  const button = row + '-retry'
  await app.waitFor(row)
  expect(app.shows(row + ' >> text:加载失败')).toBe(true)
  const before = app.layout(row)!
  await app.press(button)
  expect(app.enabled(button)).toBe(false)
  expect(app.layout(row)!.height).toBe(before.height)
  await app.waitFor('text:列表已更新')
  expect(app.shows(row)).toBe(false)
})

test('LoadMore：加载中禁用，失败原位换成重试行，重试成功后追加并恢复按钮', async () => {
  const app = await openPage('empty-state')
  const button = 'id:demo-load-more'
  const failed = 'id:demo-load-more-failed'
  await app.waitFor(button)
  expect(app.shows('text:记录 3')).toBe(true)
  expect(app.shows('text:记录 4')).toBe(false)
  await app.press(button)
  expect(app.enabled(button)).toBe(false)
  await app.waitFor(failed)
  expect(app.shows(button)).toBe(false)
  expect(app.shows('text:记录 4')).toBe(false)
  await app.press(failed + '-retry')
  await app.waitFor('text:记录 4')
  expect(app.shows(failed)).toBe(false)
  expect(app.shows(button)).toBe(true)
})
