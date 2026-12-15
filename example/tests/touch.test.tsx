// covers: TouchSheetFrame, TouchSheet, TouchTrigger, TouchGroup, TouchRow, TouchSearchField, TouchComboboxSheet, ComboboxPopover, TouchValueRow, TouchComposer, TouchCascaderSheet, TouchCascader
import { expect, open, test } from 'nsh/test'

const openAs = (platform: 'ios' | 'macos') => open('./fixtures/touch-pickers.tsx', { colorScheme: 'light', platform, width: 402, height: 874 })

test('触控端：单选下拉从底部面板选，点一行即选中并收起', async () => {
  const app = await openAs('ios')
  const fill = () => app.viewStyle('id:status-trigger')?.backgroundColor
  const closed = fill()
  expect(typeof closed).toBe('string')
  await app.press('id:status-trigger')
  await app.waitFor('id:status-list')
  expect(app.shows('id:status-list-cancel')).toBe(true)
  await app.waitUntil(() => fill() !== closed)
  expect(app.viewStyle('id:status-list-option-done')?.backgroundColor ?? null).toBeNull()
  const cancel = app.layout('id:status-list-cancel')!
  const panel = app.layout('id:status-list')!
  expect(cancel.x + cancel.width).toBeLessThan(panel.x + panel.width / 2)
  expect(cancel.width).toBeGreaterThanOrEqual(44)
  expect(cancel.height).toBeGreaterThanOrEqual(44)
  expect(app.viewStyle('id:status-list-cancel')?.backgroundColor ?? null).toBeNull()
  await app.press('id:status-list-option-done')
  await app.waitFor('id:status-list', { state: 'gone' })
  await app.waitUntil(() => app.texts().includes('done||'))
  await app.waitUntil(() => fill() === closed)
})

test('触控端：级联逐级下钻，返回回上一级，选叶子写回路径；可清空', async () => {
  const app = await openAs('ios')
  await app.press('id:category')
  await app.waitFor('id:category-sheet')
  await app.press('id:category-option-fund')
  await app.waitFor('id:category-back')
  await app.press('id:category-back')
  await app.waitFor('id:category-cancel')
  await app.press('id:category-option-fund')
  await app.press('id:category-option-out')
  await app.waitFor('id:category-sheet', { state: 'gone' })
  await app.waitUntil(() => app.texts().includes('|fund/out|'))
  await app.press('id:category')
  await app.press('id:category-clear')
  await app.waitUntil(() => app.texts().includes('||'))
})

test('触控端：多选逐行打勾，「完成」才交，「取消」放弃', async () => {
  const app = await openAs('ios')
  await app.press('id:tags-trigger')
  await app.press('id:tags-option-a')
  await app.press('id:tags-option-b')
  await app.press('id:tags-cancel')
  await app.waitFor('id:tags', { state: 'gone' })
  await app.waitUntil(() => app.texts().includes('||'))
  await app.press('id:tags-trigger')
  await app.press('id:tags-option-b')
  await app.press('id:tags-apply')
  await app.waitUntil(() => app.texts().includes('||b'))
})

test('触控端：多选「清空」只清草稿，确认后才交空值', async () => {
  const app = await openAs('ios')
  await app.press('id:tags-trigger')
  await app.press('id:tags-option-a')
  await app.press('id:tags-apply')
  await app.waitUntil(() => app.texts().includes('||a'))
  await app.press('id:tags-trigger')
  await app.press('id:tags-clear')
  expect(app.shows('id:tags')).toBe(true)
  expect(app.texts().includes('||a')).toBe(true)
  await app.press('id:tags-apply')
  await app.waitUntil(() => app.texts().includes('||'))
})

test('桌面端：同一份代码仍是贴边浮层，没有触控面板的顶栏', async () => {
  const app = await openAs('macos')
  await app.press('id:status-trigger')
  await app.waitFor('id:status-list')
  expect(app.shows('id:status-list-cancel')).toBe(false)
  await app.press('text:已解决')
  await app.waitUntil(() => app.texts().includes('done||'))
})

test('触控端：HelpTip 点一下弹系统提示框显示说明', async () => {
  const app = await openAs('ios')
  app.onDialog(() => '知道了')
  await app.press('id:help')
  await app.waitUntil(() => app.dialogs().length === 1)
  expect(app.dialogs()[0].message).toBe('近 30 天的平均首响时长')
})

test('触控端：值行点开受控的级联面板，选中写回值行；多行输入到上限为止、计数跟着走', async () => {
  const app = await openAs('ios')
  expect(app.texts()).toContain('请选择')
  await app.press('id:row-category')
  await app.waitFor('id:row-sheet-sheet')
  await app.press('id:row-sheet-option-account')
  await app.waitFor('id:row-sheet-sheet', { state: 'gone' })
  await app.waitUntil(() => app.texts().includes('account'))
  await app.type('id:remark', '一二三四五六七八九十十一')
  await app.waitUntil(() => app.texts().includes('10/10'))
  expect(app.value('id:remark')).toBe('一二三四五六七八九十')
})

test('触控端：多行输入的受控值超出上限时计数照实显示，删到上限内恢复', async () => {
  const app = await openAs('ios')
  await app.waitUntil(() => app.texts().includes('12/10'))
  await app.clear('id:remark-long')
  await app.type('id:remark-long', '一二三')
  await app.waitUntil(() => app.texts().includes('3/10'))
})

test('触控端：窄屏长选项按实际行高展开，搜索后面板随结果收短', async () => {
  const app = await openAs('ios')
  await app.setViewport(320, 740)
  await app.press('id:tags-trigger')
  const body = 'id:tags-body'
  await app.waitUntil(() => (app.layout('id:tags-option-review')?.height ?? 0) > 48)
  const row = app.layout('id:tags-option-review')!
  await app.waitUntil(() => {
    const list = app.layout(body)!
    return row.y + row.height <= list.y + list.height
  })
  const fullHeight = app.layout(body)!.height
  await app.type('id:tags-search', '乙')
  await app.waitFor('id:tags-option-review', { state: 'gone' })
  await app.waitUntil(() => app.layout(body)!.height < fullHeight)
  expect(app.accessibility('id:tags-option-b')?.role).toBe('checkbox')
  await app.press('id:tags-option-b')
  expect(app.accessibility('id:tags-option-b')?.checked).toBe('true')
  await app.press('id:tags-apply')
  await app.waitUntil(() => app.texts().includes('||b'))
})

test('触控端：级联搜索把叶子和所属路径分两行显示，选择时保留路径', async () => {
  const app = await openAs('ios')
  await app.press('id:category')
  await app.type('id:category-search', '入金')
  const result = 'id:category-option-fund-in'
  await app.waitFor(result)
  const name = app.layout(result + ' >> text:入金')!
  const path = app.layout(result + ' >> text:资金')!
  expect(path.x).toBe(name.x)
  expect(path.y).toBeGreaterThanOrEqual(name.y + name.height)
  expect(app.accessibility(result)?.name).toContain('资金')
  await app.press(result)
  await app.waitUntil(() => app.texts().includes('|fund/in|'))
})

test('TouchRow content：复合内容整行可点、上下各 12；读屏念卡片上的全部内容；不可点的字段行没有按钮语义', async () => {
  const app = await open('../App.tsx', { host: { params: { lang: 'zh-CN' } }, colorScheme: 'light', platform: 'ios', width: 390, height: 844 })
  await app.press('id:touch-tab-catalog')
  await app.press('id:touch-category-data')
  await app.press('id:touch-go-list')
  await app.waitFor('id:example-ListTouchContent')
  const card = app.accessibility('id:demo-touch-content')
  expect(card?.role).toBe('button')
  expect(card?.name).toContain('已解决')
  expect(card?.name).toContain('客户已补交住址证明')
  const row = app.layout('id:demo-touch-content')!
  const body = app.layout('id:demo-touch-content-body')!
  expect(Math.round(body.y - row.y)).toBe(12)
  expect(Math.round(row.y + row.height - (body.y + body.height))).toBe(12)
  await app.press('id:demo-touch-content')
  expect(app.shows('id:demo-touch-opened')).toBe(true)
  expect(app.accessibility('id:demo-touch-field')?.role ?? null).not.toBe('button')
  expect(app.texts()).toContain('+852 9123 4567')
})

test('TouchRow content：插槽只建一次；只读行保留调用方给的读屏名；separatorByParent 不画线、不改缩进', async () => {
  const app = await open('./fixtures/touch-row-content.tsx', { colorScheme: 'light', platform: 'ios', width: 402, height: 874 })
  await app.waitFor('id:made')
  await app.wait(100)
  expect(JSON.parse(app.texts().find((t) => t.startsWith('{')) ?? '{}')).toEqual({ content: 1 })
  expect(app.accessibility('id:readonly')?.label).toBe('已锁定的小记')
  expect(app.accessibility('id:readonly')?.role ?? null).not.toBe('button')
  // 包在外层（画线并吃掉左 16）里的行与直接放进分组的行左缘对齐
  expect(Math.round(app.layout('id:wrapped')!.x)).toBe(Math.round(app.layout('id:direct')!.x))
  // content 模式不念被替换掉的 label / description，念屏幕上的内容
  const fallback = app.accessibility('id:fallback')
  expect(fallback?.label ?? null).toBeNull()
  expect(fallback?.name).toContain('First')
  // 条件 content 还没渲染（false）时显示标题、念标题，不是空白按钮
  expect(app.texts()).toContain('加载中')
  expect(app.accessibility('id:cond')?.label).toBe('加载中')
})

test('触控端：TouchComposer 收起是一行，点开展开输入与底栏；取消收起保留草稿，提交后清空收起', async () => {
  const app = await openAs('ios')
  expect(app.shows('id:composer')).toBe(false)
  await app.press('id:composer-collapsed')
  await app.waitFor('id:composer')
  expect(app.shows('id:composer-submit')).toBe(true)
  await app.type('id:composer', '已核实')
  await app.waitUntil(() => app.texts().includes('3/10'))
  await app.press('id:composer-cancel')
  await app.waitFor('id:composer', { state: 'gone' })
  // 收起行显示草稿首行
  expect(app.texts()).toContain('已核实')
  await app.press('id:composer-collapsed')
  await app.waitFor('id:composer-submit')
  await app.press('id:composer-submit')
  await app.waitUntil(() => app.texts().includes('sent:已核实'))
  await app.waitFor('id:composer', { state: 'gone' })
})
