// 插槽只建一次：`<If when={props.x}>{props.x}</If>` 对 JSX 插槽读两次，每读一次建一份，白建的那份连同里面的 effect 都是浪费（看板进入那一帧多建了一个时段切换）
import { expect, open, test } from 'nsh/test'

test('插槽内容只建一次：SectionHeader、ListRow、StatStrip、EmptyState、Disclosure、Tabs、StatCard、Alert、Avatar、MediaButton、Button、ToolbarButton、SelectTrigger、CallPanelHeader、ComposerFrame、TextField、Pager、Sidebar', async () => {
  const app = await open('./fixtures/slot-once.tsx', { platform: 'macos', width: 600, height: 1800 })
  await app.waitFor('id:counts')
  const counts = JSON.parse(app.texts().find((t) => t.startsWith('{'))!) as Record<string, number>
  const names = ['section-icon', 'section-extra', 'section-action', 'row-leading', 'row-trailing', 'row-actions', 'strip-trailing', 'empty-illustration', 'empty-action',
    'disc-leading', 'disc-suffix', 'disc-trailing', 'disc-actions', 'tabs-trailing', 'stat-viz', 'alert-children', 'alert-actions', 'avatar-badge', 'media-overlay',
    'button-children', 'toolbar-children', 'select-trailing', 'call-actions', 'composer-footer', 'text-trailing', 'text-m-trailing', 'text-m-footer', 'pager-leading',
    'sidebar-header', 'sidebar-item-trailing', 'status-action', 'status-leading']
  expect(Object.fromEntries(names.map((n) => [n, counts[n]]))).toEqual(Object.fromEntries(names.map((n) => [n, 1])))
  // 没渲染的分支里的插槽一份都不建（slot 的 computed 读到才算）
  expect(counts['inline-illustration']).toBeUndefined()
  // 输入区横排没有底栏、单行输入框没有 footer、展开的状态入口不用 leading 代替图标：这些插槽也不建
  expect(counts['composer-inline-footer']).toBeUndefined()
  expect(counts['text-single-footer']).toBeUndefined()
  expect(counts['status-leading-expanded']).toBeUndefined()
})

test('标题插槽内的条件切换时保留原来的组件实例', async () => {
  const app = await open('./fixtures/slot-once.tsx', { platform: 'macos', width: 600, height: 1800 })
  expect(app.shows('id:conditional-action')).toBe(false)
  await app.press('id:toggle-action')
  expect(app.texts()).toContain('instance 1')
  await app.press('id:toggle-action')
  expect(app.shows('id:conditional-action')).toBe(false)
  await app.press('id:toggle-action')
  expect(app.texts()).toContain('instance 1')
})

test('侧栏收起 / 展开：角标在行尾与图标角之间挪动，只建一次，叠角时缩成点、展开回到数字', async () => {
  const app = await open('./fixtures/slot-once-sidebar.tsx', { platform: 'macos', width: 400, height: 300 })
  await app.waitFor('id:item-badge')
  expect(app.texts()).toContain('3')
  const expanded = app.layout('id:item-badge')!
  await app.press('id:toggle-collapse')
  await app.wait(400)
  // 收起：角标挪到图标右上角，只亮一个点，数字进读屏名
  const corner = app.layout('id:item-badge')!
  expect(corner.x).toBeLessThan(expanded.x)
  expect([corner.width, corner.height]).toEqual([8, 8])
  expect(app.accessibility('id:item-badge')?.label).toBe('3 条未读')
  await app.press('id:toggle-collapse')
  await app.wait(400)
  expect(app.texts()).toContain('3')
  expect(Math.round(app.layout('id:item-badge')!.x)).toBe(Math.round(expanded.x))
  await app.press('id:toggle-collapse')
  await app.wait(400)
  await app.press('id:toggle-collapse')
  await app.wait(400)
  expect(app.texts()).toContain('made 1')
})
