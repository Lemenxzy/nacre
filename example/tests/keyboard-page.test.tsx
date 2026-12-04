// covers: FocusRegion
// 整页键盘（第一期，画廊）：打开页面后只用键盘——F6 / Shift+F6 在五个区域之间走、Tab 在组之间、方向键在组内
import { expect, test } from 'nsh/test'
import { checkedOf, openPage } from './gallery'
import { shotOf } from './shotOf'

// 目录当前项报 aria-current（测试 API 读不到），改看章节是否已滚到正文顶部
const sectionAtTop = (app: Awaited<ReturnType<typeof openPage>>, id: string) => {
  const section = app.layout(`id:doc-section-${id}`)
  const scroll = app.layout('id:gallery-scroll')
  return !!section && !!scroll && Math.abs(section.y - scroll.y) < 48
}

test('画廊冷启动：方向键选页，→ 进正文，← 归还侧栏；示例页签拥有自己的左右键', async () => {
  const app = await openPage('overview')
  await app.keyboard.press('end')
  await app.waitFor('id:gallery-page-composer')
  await app.keyboard.press('right')
  await app.keyboard.press('left')
  await app.keyboard.press('up')
  await app.waitFor('id:gallery-page-chat-composer')
  await app.type('id:gallery-nav-search', 'IconButtonx')
  await app.keyboard.press('left')
  await app.keyboard.press('right')
  await app.keyboard.press('backspace')
  expect(app.value('id:gallery-nav-search')).toBe('IconButton')
  await app.keyboard.press('enter')
  await app.waitFor('id:gallery-page-icon-button')
  await app.keyboard.press('right') // 正文入口
  await shotOf(app, '.nsh/shots/gallery-reading-light.png')
  await app.setColorScheme('dark')
  await shotOf(app, '.nsh/shots/gallery-reading-dark.png')
  await app.keyboard.press('right') // 第一个示例
  await app.keyboard.press('right') // 预览 → 代码
  await app.waitFor('id:example-IconButtonUsage-code')
  await app.keyboard.press('left')
  await app.waitFor('id:example-IconButtonUsage-code', { state: 'gone' })
  await app.keyboard.press('f6') // 从示例进目录
  await app.keyboard.press('left') // 目录返回当前导航项
  await app.keyboard.press('right')
  await app.keyboard.press('f6') // 正文入口也是正文区域
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await app.waitUntil(() => sectionAtTop(app, 'import'))
  // 点过页签也能直接接着按方向键，不用再 Tab 一圈
  await app.press('id:example-IconButtonUsage-tab-code')
  await app.keyboard.press('left')
  await app.waitFor('id:example-IconButtonUsage-code', { state: 'gone' })
})

test('550pt：组件导航与本页目录可展开，姓名输入框完整可见并能编辑', async () => {
  const app = await openPage('overview', { width: 550, height: 900 })
  await app.press('id:gallery-compact-nav')
  await app.waitFor('id:gallery-compact-nav-list-search')
  await app.type('id:gallery-compact-nav-list-search', '表单字段')
  await app.waitFor('id:gallery-compact-nav-list-option-field')
  await app.press('id:gallery-compact-nav-list-option-field')
  await app.waitFor('id:example-FieldUsage')
  const name = 'id:example-FieldUsage >> label:客户姓名'
  await app.type(name, '林嘉怡')
  expect(app.layout(name)?.clipped).toBe(false)
  expect(app.accessibility(name)?.name).toBe('客户姓名')
  await shotOf(app, '.nsh/shots/gallery-field-550.png')
  await app.press('id:doc-compact-toc')
  await app.waitFor('id:doc-compact-toc-list-option-api')
  await app.press('id:doc-compact-toc-list-option-api')
  expect(app.accessibility('id:doc-compact-toc')?.value).toBe('API')
})

test('整页键盘：侧栏 → 顶栏 → 种子栏 → 正文 → 目录，F6 一路走通，Shift+F6 回退，到头回绕', async () => {
  const app = await openPage('button')
  // ① 侧栏（打开页面时点过「按钮」，焦点在侧栏）：↓ 切到下一页
  await app.keyboard.press('down')
  await app.waitFor('id:gallery-page-icon-button')

  // ② F6 → 顶栏：落在「外观」的选中项，→ 换到「浅色」
  await app.keyboard.press('f6')
  await app.keyboard.press('right')
  await app.waitUntil(() => checkedOf(app, 'id:gallery-scheme-light') === 'true')

  // ③ F6 → 种子栏：落在「品牌」，→ 换品牌；Tab 到下一组「风格」，→ 换风格
  const brand = checkedOf(app, 'id:gallery-preset-olo')
  await app.keyboard.press('f6')
  await app.keyboard.press('right')
  await app.waitUntil(() => checkedOf(app, 'id:gallery-preset-olo') !== brand)
  await app.keyboard.press('tab')
  await app.keyboard.press('right')
  await app.waitUntil(() => checkedOf(app, 'id:gallery-style-compact') === 'true')

  // ④ F6 → 正文：落在「用法」的预览 / 代码页签，→ 切到代码
  await app.keyboard.press('f6')
  await app.keyboard.press('right')
  await app.waitFor('id:example-IconButtonUsage-code')

  // ⑤ F6 → 目录：落在当前章节，↓ 到「引入」、⏎ 跳过去
  await app.keyboard.press('f6')
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await app.waitUntil(() => sectionAtTop(app, 'import'))

  // Shift+F6 回到正文：← 切回预览
  await app.keyboard.press('shift+f6')
  await app.keyboard.press('left')
  await app.waitFor('id:example-IconButtonUsage-code', { state: 'gone' })

  // F6 两次：正文 → 目录 → 回绕到侧栏，落在当前页，↓ 再切一页
  await app.keyboard.press('f6')
  await app.keyboard.press('f6')
  await app.keyboard.press('down')
  await app.waitFor('id:gallery-page-toolbar-button')
})

test('分段：Tab 进组只停一次，←→ 选值并到头回绕（单选组不补 Home / End）', async () => {
  const app = await openPage('button')
  await app.keyboard.press('f6')
  await app.keyboard.press('f6')
  // 种子栏「品牌」：在第一个上按 ← 回绕到最后一个，→ 回到第一个
  await app.keyboard.press('left')
  await app.waitUntil(() => checkedOf(app, 'id:gallery-preset-amber') === 'true')
  await app.keyboard.press('right')
  await app.waitUntil(() => checkedOf(app, 'id:gallery-preset-neutral') === 'true')
})

test('→ 看正文之后，↑↓、翻页、Home/End 滚动正文', async () => {
  const app = await openPage('button')
  await app.keyboard.press('right') // 正文入口
  const top = () => app.layout('id:gallery-page-button')!.y
  // 滚动带动画：每一步等位置停稳再取基准
  const settle = async () => {
    let last = top()
    for (;;) { await new Promise((r) => setTimeout(r, 120)); const now = top(); if (now === last) return now; last = now }
  }
  const start = await settle()
  await app.keyboard.press('down')
  const down = await settle()
  expect(down).toBeLessThan(start - 20)
  await app.keyboard.press('pagedown')
  const paged = await settle()
  expect(paged).toBeLessThan(down - 100)
  await app.keyboard.press('up')
  expect(await settle()).toBeGreaterThan(paged + 20)
  await app.keyboard.press('home')
  expect(Math.abs((await settle()) - start)).toBeLessThan(2)
  await app.keyboard.press('end')
  expect(await settle()).toBeLessThan(start - 300)
  // 方向键滚动不抢走 ← 回侧栏：回去后 ↓ 又是切到下一页
  await app.keyboard.press('left')
  await app.keyboard.press('down')
  await app.waitFor('id:gallery-page-icon-button')
})

test('组件列表只占一个 Tab 停点：Tab 进正文、Shift+Tab 回搜索框；正文是有名字的 region', async () => {
  const app = await openPage('button')
  // role=button 不带 aria-selected（当前页改报 aria-current）
  expect(app.accessibility('id:gallery-go-button')?.selected).toBe(false)
  expect(app.accessibility('id:gallery-reading-pane')?.role).toBe('region')
  const top = () => app.layout('id:gallery-page-button')!.y
  const start = top()
  // 一次 Tab 就离开列表进正文：↓ 滚正文而不是切到下一页
  await app.keyboard.press('tab')
  await app.keyboard.press('down')
  await app.waitUntil(() => top() < start - 20)
  expect(app.layout('id:gallery-page-button')).not.toBeNull()
  // ← 回列表，Shift+Tab 一次就到搜索框
  await app.keyboard.press('left')
  await app.keyboard.press('shift+tab')
  await app.keyboard.press('i')
  await app.waitUntil(() => app.value('id:gallery-nav-search') === 'i')
})

test('进了示例的页签之后，Esc 回到侧栏当前项', async () => {
  const app = await openPage('button')
  await app.keyboard.press('right') // 正文入口
  await app.keyboard.press('right') // 示例页签
  await app.keyboard.press('right') // 预览 → 代码
  await app.waitFor('id:example-ButtonUsage-code')
  await app.keyboard.press('escape')
  // 回到侧栏：↓ 切到下一页
  await app.keyboard.press('down')
  await app.waitFor('id:gallery-page-icon-button')
})
