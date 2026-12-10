// covers: ComboboxPopover
// 桌面 ComboboxPopover 要把远程搜索相关的参数交给 Combobox：此前公开类型收 onSearch / loading / status / renderOption，实现却没转发，
// 结果是搜索词被本地过滤、加载提示与自定义行都不出现。
// 结果由夹具按手动时钟延时返回：原先点浮层外面的「返回结果」按钮，那一下 pressOutside 会关掉浮层，
// 新结果只在浮层退场动画还没走完时才看得到，跑得快慢决定过不过（偶发失败的根因）
import { expect, open, test } from 'nsh/test'

test('ComboboxPopover 远程搜索：搜索词交给调用方、不本地过滤，加载中出提示行，结果用自定义行画', async () => {
  const app = await open('./fixtures/combobox-popover-remote.tsx', { platform: 'macos', colorScheme: 'light', width: 520, height: 420, clock: {} })
  await app.press('id:remote-trigger')
  await app.waitFor('id:remote')
  // 自定义行：默认行不会带「客户 」前缀
  await app.waitFor('id:row-recent')
  expect(app.shows('text:客户 Michael Wong')).toBe(true)
  await app.type('id:remote', 'chen')
  await app.waitFor('text:query chen')
  // 加载中：提示行在，原有结果不被本地按「chen」滤掉
  await app.waitFor('id:remote-status')
  expect(app.shows('text:正在搜索…')).toBe(true)
  expect(app.shows('id:row-recent')).toBe(true)
  // 服务端答复（夹具 1000ms 后换进结果）：浮层一直开着，结果换进同一个浮层
  await app.clock!.runFor(1000)
  await app.waitFor('id:row-c1')
  // 退场动画早该走完了：结果仍在，说明浮层没被关掉
  await app.clock!.runFor(600)
  expect(app.shows('id:row-c1')).toBe(true)
  expect(app.shows('id:remote-status')).toBe(false)
  // 「陈嘉怡」不含搜索词也留着：结果以调用方为准
  expect(app.shows('text:客户 陈嘉怡')).toBe(true)
})
