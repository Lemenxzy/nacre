// 铁规（2026-12-02，xuzhiyuan）：凡是「触发器 + 展开的列表」，展开后的选项文字必须和触发器里的值在同一条竖线上，
// 浮层左缘贴着触发器左缘；字段式触发器的行尾勾还要对着触发器的上下箭头。差 1 个渲染像素就是缺陷（NSH Design Guides「Inputs and lists share padding」）。
// 新增任何下拉、选择、组合框、级联、字段切换，都要在这里加一条。
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import type { GalleryApp } from './gallery'

/** 行尾勾的中线离浮层右缘：边 1 + 行区内缩 4 + 行内边距 8 + 半个勾位 8 */
const CHECK_CENTER_FROM_RIGHT = 21

async function reveal(app: GalleryApp, selector: string) {
  await app.waitFor(selector)
  await app.scroll('id:gallery-scroll', app.layout(selector)!.y - 200)
}

/** 触发器里的值与浮层里同一项的文字：左缘相同 */
function expectTextAligned(app: GalleryApp, triggerText: string, optionText: string) {
  const value = app.layout(triggerText)
  const option = app.layout(optionText)
  expect(value).not.toBe(null)
  expect(option).not.toBe(null)
  expect(option!.x).toBe(value!.x)
}

test('SelectMenu（字段式）：选项文字对齐触发器的值，勾对着上下箭头', async () => {
  const app = await openPage('select')
  const trigger = 'id:demo-select-lang-list'
  await reveal(app, trigger)
  const closed = app.layout('id:demo-select-lang-trigger')!
  await app.press(trigger)
  await app.waitFor('id:demo-select-lang-list-option-zh')
  expectTextAligned(app, `${trigger} >> text:简体中文`, 'id:demo-select-lang-list-option-zh >> text:简体中文')
  const box = app.layout(trigger)!
  expect(box.x).toBe(closed.x)
  expect(box.width).toBe(closed.width)
  expect(app.layout('id:demo-select-lang-list-option-zh')!.x).toBe(closed.x + 13)
  const mark = app.layout('id:demo-select-lang-list-check-zh')!
  expect(mark.x + mark.width / 2).toBe(box.x + box.width - CHECK_CENTER_FROM_RIGHT)
})

test('SelectMenu 各尺寸与外观（xs / sm / md / lg、filled、ghost）：选项文字对齐触发器的值', async () => {
  const app = await openPage('select')
  for (const id of ['size-xs', 'size-sm', 'size-md', 'size-lg', 'filled', 'ghost']) {
    const trigger = `id:demo-select-${id}-list`
    await reveal(app, trigger)
    await app.press(trigger)
    await app.waitFor(`id:demo-select-${id}-list-option-zh`)
    expectTextAligned(app, `${trigger} >> text:简体中文`, `id:demo-select-${id}-list-option-zh >> text:简体中文`)
    // 浮层与触发器同宽（行内容宽 = 浮层宽 − 26）：触发器按最长选项留足了宽，浮层不会比它宽出去、在窗口边上被挤偏
    expect(app.layout(`id:demo-select-${id}-list-option-zh`)!.width + 26).toBe(app.layout(trigger)!.width)
    await app.keyboard.press('escape')
    await app.waitFor(`id:demo-select-${id}-list-option-zh`, { state: 'gone' })
  }
})

test('SelectMenu（带搜索）：选项文字对齐触发器的值', async () => {
  const app = await openPage('combobox')
  const trigger = 'id:demo-combo-list'
  await reveal(app, trigger)
  await app.press(trigger)
  await app.waitFor('id:demo-combo-list-search')
  expectTextAligned(app, `${trigger} >> text:林嘉怡`, 'id:demo-combo-list-option-a >> text:林嘉怡')
})

test('Cascader：选项文字对齐触发器里的文字（占位）', async () => {
  const app = await openPage('cascader')
  const trigger = 'id:demo-cascader'
  await reveal(app, trigger)
  const placeholder = app.layout(`${trigger} >> text:请选择分类`)!
  await app.press(trigger)
  await app.waitFor('id:demo-cascader-list')
  const row = app.layout('id:demo-cascader-list >> text:账户')!
  expect(row.x).toBe(placeholder.x)
})

test('KeywordSearch 字段切换：字段名与选项文字对齐，弹层左缘贴着搜索框左缘', async () => {
  const app = await openPage('filter')
  const box = 'id:example-KeywordSearchUsage'
  await reveal(app, box)
  const trigger = `${box} >> id:filter-search-field`
  await app.press(trigger)
  await app.waitFor('id:filter-search-field-select-list-option-nickname')
  expectTextAligned(app, `${trigger} >> text:客户昵称`, 'id:filter-search-field-select-list-option-nickname >> text:客户昵称')
})

test('分页的每页条数：选项文字对齐触发器的值', async () => {
  const app = await openPage('table')
  const trigger = 'id:demo-page-size'
  await reveal(app, trigger)
  const value = app.texts().find((text) => /条\/页$/.test(text) && app.shows(`${trigger} >> text:${text}`))!
  await app.press(trigger)
  await app.waitFor('id:demo-page-size-select-list-option-10')
  const label = app.layout(`${trigger} >> text:${value}`)!
  const option = app.layout(`text:10 条/页 >> nth=0`)!
  expect(option.x).toBe(label.x)
})

test('贴着窗口右缘：浮层比触发器宽又放不下时收窄，不左移；选项文字仍对齐触发器的值', async () => {
  const app = await openPage('combobox')
  const trigger = 'id:demo-combo-list'
  await reveal(app, trigger)
  // 宽敞时这个下拉的浮层 320、触发器 192：把窗口收到触发器右沿外只剩 40，320 放不下
  // 画廊窄了会换成单栏、触发器跟着挪位置：先收到窄布局，再按那时的位置把窗口右边收到触发器外 40
  await app.setViewport(520, 800)
  await reveal(app, trigger)
  const narrow = app.layout(trigger)!
  await app.setViewport(narrow.x + narrow.width + 40, 800)
  await reveal(app, trigger)
  const box = app.layout(trigger)!
  expect(box.x).toBe(narrow.x)
  await app.press(trigger)
  await app.waitFor('id:demo-combo-list-option-a')
  const row = app.layout('id:demo-combo-list-option-a')!
  // 行内容左沿 = 浮层左沿 + 13（边 1 + 行区内缩 4 + 行内边距 8）= 触发器里值的左沿：浮层没有被推到左边
  expect(row.x).toBe(box.x + 13)
  // 浮层收窄到放得下（右边留 8），但不窄于触发器
  const popupWidth = row.width + 26 + 10
  expect(popupWidth).toBeGreaterThanOrEqual(box.width)
  expect(box.x + popupWidth).toBeLessThanOrEqual(box.x + box.width + 40 - 8)
})
