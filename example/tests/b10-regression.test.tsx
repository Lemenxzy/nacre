// covers: Timeline, RadioRow, CheckRow, QueryTable
// B10 回归：文档布局、状态、长文案与浅深色截图。
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import type { GalleryApp } from './gallery'
import { shotOf } from './shotOf'

const OUT = '.nsh/shots/b10'

async function scrollTo(app: GalleryApp, selector: string, top = 120) {
  await app.waitFor(selector)
  const y = app.layout(selector)!.y
  const scroller = app.shows('id:gallery-scroll') ? 'id:gallery-scroll' : selector
  if (Math.abs(y - top) > 4) await app.scroll(scroller, y - top)
  await app.wait(150)
}

async function both(app: GalleryApp, name: string) {
  await app.setColorScheme('light')
  await app.wait(250)
  await shotOf(app, `${OUT}/${name}-light.png`)
  await app.setColorScheme('dark')
  await app.wait(250)
  await shotOf(app, `${OUT}/${name}-dark.png`)
  await app.setColorScheme('light')
  await app.wait(150)
}

test('b10 timeline + disclosure', async () => {
  const app = await openPage('timeline', { width: 1100 })
  await scrollTo(app, 'id:example-TimelineUsage')
  await both(app, '01-timeline')
  await app.press('id:gallery-go-disclosure')
  await scrollTo(app, 'id:example-DisclosureSubtle')
  await both(app, '01-disclosure-subtle')
  await scrollTo(app, 'id:example-DisclosureSection')
  await both(app, '01-disclosure-section')
}, 120000)

test('b10 import code blocks', async () => {
  const app = await openPage('table', { width: 1100 })
  for (const key of ['table', 'sidebar', 'filter', 'chat-message', 'chat-timeline']) {
    await app.press(`id:gallery-go-${key}`)
    await scrollTo(app, 'id:doc-import', 200)
    await both(app, `02-import-${key}`)
  }
}, 180000)

test('b10 keyword search en', async () => {
  const app = await openPage('filter', { width: 1100 })
  await app.press('id:gallery-topbar >> label:语言：简体中文')
  await app.press('text:English')
  await scrollTo(app, 'id:example-KeywordSearchUsage', 200)
  await both(app, '03-keyword-en')
  await scrollTo(app, 'id:example-FilterBarUsage', 200)
  await both(app, '03-filterbar-en')
}, 120000)

test('b10 radio + checkbox', async () => {
  const app = await openPage('radio', { width: 1100 })
  await scrollTo(app, 'id:example-RadioWithDescription', 160)
  await both(app, '04-radio-desc')
  await scrollTo(app, 'id:example-RadioUsage', 160)
  await both(app, '04-radio-usage')
  await app.press('id:gallery-go-checkbox')
  await scrollTo(app, 'id:example-CheckboxStates', 160)
  await both(app, '04-checkbox')
}, 120000)

test('b10 table examples + cell tip', async () => {
  const app = await openPage('table', { width: 1100 })
  await scrollTo(app, 'id:example-TableRowActions', 160)
  expect(app.layout('id:doc-table-actions-table')!.height).toBeGreaterThan(200)
  expect(app.texts()).toContain('T005')
  await both(app, '05-table-rowactions')
  await scrollTo(app, 'id:example-TableUsage', 160)
  await both(app, '05-table-usage')
}, 120000)

test('b10 sizes + button rows + seeds', async () => {
  const app = await openPage('sizes', { width: 1100 })
  await app.wait(200)
  await both(app, '06-sizes')
  await app.press('id:gallery-style >> text:紧凑')
  await app.wait(300)
  expect(app.texts().some((text) => /^xs \d+$/.test(text))).toBe(true)
  await shotOf(app, `${OUT}/11-sizes-compact-light.png`)
  await app.press('id:gallery-style >> text:圆润')
  await app.wait(300)
  await shotOf(app, `${OUT}/11-sizes-soft-light.png`)
  await app.press('id:gallery-style >> text:标准')
  await app.press('id:gallery-go-button')
  await scrollTo(app, 'id:demo-button-row-xs', 200)
  await both(app, '06-button-rows')
}, 120000)

test('b10 query table empty result: no scrollToRow warning', async () => {
  const app = await openPage('table', { width: 1100 })
  await app.waitFor('id:demo-pager')
  await app.press('id:gallery-table >> id:demo-pagination >> text:2')
  await app.type('id:gallery-table >> id:filter-search', 'zzzz\n')
  await app.wait(200)
  await scrollTo(app, 'id:gallery-table', 120)
  await shotOf(app, `${OUT}/12-table-empty-light.png`)
})
