// covers: SelectTrigger, SelectMenu, Combobox
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('SelectMenu + SelectTrigger：读屏名是「标签：当前值」；点开选一项写回值并收起，expanded 跟着变', async () => {
  const app = await openPage('select')
  await app.waitFor('id:example-SelectUsage')
  // 顶栏也有一个「语言」选择（画廊切语言），限定在示例里
  const trigger = (value: string) => `id:example-SelectUsage >> label:语言：${value}`
  expect(app.accessibility(trigger('简体中文'))?.expanded).toBe(false)
  await app.press(trigger('简体中文'))
  expect(app.accessibility(trigger('简体中文'))?.expanded).toBe(true)
  await app.press('text:English')
  await app.waitFor(trigger('English'))
  expect(app.accessibility(trigger('English'))?.expanded).toBe(false)
})

test('SelectTrigger：占位、出错、禁用；尺寸档高度跟 control-h-*', async () => {
  const app = await openPage('select')
  await app.waitFor('id:example-SelectSizes')
  expect(app.shows('label:分类：请选择')).toBe(true)
  expect(app.shows('label:状态：必填未选')).toBe(true)
  expect(app.enabled('label:结果：已解决')).toBe(false)
  const heights = ['xs', 'sm', 'md', 'lg'].map((size) => app.layout(`label:语言 ${size}：简体中文`)!.height)
  expect(heights).toEqual([24, 28, 32, 36])
})

test('Combobox（组合框页）：选项多时出搜索行，输入过滤，回车选第一项', async () => {
  const app = await openPage('combobox')
  await app.waitFor('id:example-ComboboxUsage')
  const trigger = () => app.accessibility('id:example-ComboboxUsage')?.children.find((c) => c.role === 'button' && (c.label ?? '').startsWith('坐席：'))
  const before = trigger()?.label
  await app.press(`label:${before}`)
  await app.waitFor('id:demo-combo-list')
  expect(app.shows('text:输入关键字搜索')).toBe(true)
  await app.type('id:demo-combo-list', '陈')
  await app.submit('id:demo-combo-list')
  await app.waitUntil(() => trigger()?.expanded === false)
  expect(trigger()?.label).toMatch(/^坐席：.*陈/)
})

test('SelectMenu 宽度：内容放得下时与触发器同宽（不再固定最小 220）；勾在行尾', async () => {
  const app = await openPage('select')
  await app.waitFor('id:example-SelectUsage')
  const trigger = 'id:example-SelectUsage >> label:语言：简体中文'
  await app.press(trigger)
  await app.waitFor('id:demo-select-lang-list')
  expect(app.layout('id:demo-select-lang-list')?.width).toBe(app.layout(trigger)?.width)
  // 勾在文字右边
  const label = app.layout('id:demo-select-lang-list >> text:简体中文')
  const check = app.layout('id:demo-select-lang-list >> id:menu-check')
  expect(check && label && check.x > label.x + label.width).toBe(true)
})

test('Combobox 宽度：有放不下的长选项时按内容加宽，320 封顶，长项截断', async () => {
  const app = await openPage('combobox')
  await app.waitFor('id:example-ComboboxUsage')
  const trigger = 'id:example-ComboboxUsage >> label:坐席：林嘉怡'
  await app.press(trigger)
  await app.waitFor('id:demo-combo-list')
  expect(app.layout(trigger)!.width).toBeLessThan(320)
  expect(app.layout('id:demo-combo-list')?.width).toBe(320)
})

test('Combobox：方向键移动到第二项，Esc 取消后能用回车从原入口重开', async () => {
  const app = await openPage('combobox')
  const trigger = 'label:坐席：林嘉怡'
  const list = 'id:demo-combo-list'
  await app.press(trigger)
  await app.waitFor(list)
  await app.keyboard.press('down')
  await app.keyboard.press('escape')
  await app.waitFor(list, { state: 'gone' })
  await app.keyboard.press('enter')
  await app.waitFor(list)
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await app.waitFor(list, { state: 'gone' })
  await app.waitFor('id:example-ComboboxUsage >> label:坐席：陈智源')
  await app.keyboard.press('enter')
  await app.waitFor(list)
})

test('Combobox 异步模式：没输入列最近，输入后不本地过滤、先出「正在搜索」再出结果，自定义行带行尾勾；失败行回车重试', async () => {
  const app = await openPage('combobox')
  await app.waitFor('id:example-ComboboxAsync')
  const list = 'id:demo-combo-async'
  await app.press('id:demo-combo-async-trigger')
  await app.waitFor(list)
  expect(app.texts()).toContain('最近')
  expect(app.shows(`${list} >> text:Michael Wong`)).toBe(true)
  await app.type(list, '陈')
  expect(app.shows(`${list} >> text:正在搜索…`)).toBe(true)
  await app.waitFor(`${list} >> text:陈嘉怡`)
  expect(app.shows(`${list} >> text:Michael Wong`)).toBe(false)
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await app.waitFor(list, { state: 'gone' })
  await app.waitFor('id:example-ComboboxAsync >> label:客户：陈嘉怡')

  await app.press('id:demo-combo-async-trigger')
  await app.waitFor(list)
  expect(app.shows(`${list} >> text:陈嘉怡`)).toBe(true)
  expect(app.count(`${list} >> id:menu-check`)).toBe(1)
  await app.type(list, '500')
  await app.waitFor('id:demo-combo-async-retry')
  await app.keyboard.press('enter')
  expect(app.shows(list)).toBe(true)
  expect(app.shows(`${list} >> text:正在搜索…`)).toBe(true)
  await app.waitFor('id:demo-combo-async-retry')
})
