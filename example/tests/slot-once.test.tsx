// 插槽只建一次：`<If when={props.x}>{props.x}</If>` 对 JSX 插槽读两次，每读一次建一份，白建的那份连同里面的 effect 都是浪费（看板进入那一帧多建了一个时段切换）
import { expect, open, test } from 'nsh/test'

test('插槽内容只建一次：SectionHeader、ListRow、StatStrip、EmptyState、Disclosure、Tabs、StatCard、Alert、Avatar、MediaButton', async () => {
  const app = await open('./fixtures/slot-once.tsx', { platform: 'macos', width: 600, height: 1000 })
  await app.waitFor('id:counts')
  const counts = JSON.parse(app.texts().find((t) => t.startsWith('{'))!) as Record<string, number>
  const names = ['section-icon', 'section-extra', 'section-action', 'row-leading', 'row-trailing', 'row-actions', 'strip-trailing', 'empty-illustration', 'empty-action',
    'disc-leading', 'disc-suffix', 'disc-trailing', 'disc-actions', 'tabs-trailing', 'stat-viz', 'alert-children', 'alert-actions', 'avatar-badge', 'media-overlay']
  expect(Object.fromEntries(names.map((n) => [n, counts[n]]))).toEqual(Object.fromEntries(names.map((n) => [n, 1])))
  // 没渲染的分支里的插槽一份都不建（slot 的 computed 读到才算）
  expect(counts['inline-illustration']).toBeUndefined()
})

test('标题插槽内的条件切换时保留原来的组件实例', async () => {
  const app = await open('./fixtures/slot-once.tsx', { platform: 'macos', width: 600, height: 1000 })
  expect(app.shows('id:conditional-action')).toBe(false)
  await app.press('id:toggle-action')
  expect(app.texts()).toContain('instance 1')
  await app.press('id:toggle-action')
  expect(app.shows('id:conditional-action')).toBe(false)
  await app.press('id:toggle-action')
  expect(app.texts()).toContain('instance 1')
})
