import { expect, test } from 'nsh/test'
import { EXAMPLE_CODE } from '../../docs/generated/examples'
import { PAGE_MARKDOWN } from '../../docs/generated/markdown'
import { checkedOf, openPage } from './gallery'
import { shotOf } from './shotOf'

test('画廊首页和表单字段在浅深两种外观下可阅读', async () => {
  const app = await openPage('overview', { width: 1320, height: 900 })
  for (const page of ['home', 'field']) {
    if (page === 'field') {
      await app.press('id:gallery-go-field')
      await app.waitFor('id:example-FieldUsage')
    } else {
      await app.waitFor('id:gallery-home-button')
    }
    for (const scheme of ['light', 'dark'] as const) {
      await app.setColorScheme(scheme)
      await app.wait(300)
      await shotOf(app, `.nsh/shots/nacre-${page}-${scheme}.png`)
    }
  }
}, 30000)

test('首页可以进入 AI 接入指南并复制本页', async () => {
  const app = await openPage('overview')
  await app.press('id:gallery-home-ai')
  await app.waitFor('id:gallery-page-ai')
  await app.press('id:doc-copy-ai')
  await app.waitUntil(() => app.clipboard() === PAGE_MARKDOWN.ai)
  expect(app.clipboard()).toContain('nacre://catalog')
  await app.press('id:doc-copy-uri')
  await app.waitUntil(() => app.clipboard() === 'nacre://docs/zh-CN/ai')
  await app.press('id:gallery-locale-list')
  await app.press('id:gallery-locale-list-option-ja-JP')
  await app.waitFor('text:MCP URI をコピー')
  await app.press('id:doc-copy-uri')
  await app.waitUntil(() => app.clipboard() === 'nacre://docs/en/ai')
})

test('按示例函数检索，空结果可以恢复全部导航', async () => {
  const app = await openPage('overview')
  await app.type('id:gallery-nav-search', 'NoSuchComponent')
  await app.press('id:gallery-clear')
  await app.type('id:gallery-nav-search', 'FieldHorizontal')
  await app.keyboard.press('enter')
  await app.waitFor('id:example-FieldHorizontal')
  await app.press('id:example-FieldHorizontal-preview-copy')
  await app.waitUntil(() => app.clipboard() === EXAMPLE_CODE['field/FieldHorizontal']!.trimEnd())
})

test('窄窗能展开风格设置并恢复默认', async () => {
  const app = await openPage('overview', { width: 550 })
  await shotOf(app, '.nsh/shots/nacre-home-550.png')
  await app.press('id:gallery-tune')
  await app.press('id:gallery-density-compact')
  await app.waitUntil(() => checkedOf(app, 'id:gallery-density-compact') === 'true')
  await app.press('id:gallery-seeds-reset')
  await app.waitUntil(() => checkedOf(app, 'id:gallery-style-standard') === 'true')
})

test('从组件名跳到指定 API，按属性筛选并恢复', async () => {
  const app = await openPage('field')
  await app.press('id:doc-toc-api')
  await app.wait(420)
  await shotOf(app, '.nsh/shots/nacre-field-api.png')
  await app.press('id:doc-props-FormActions')
  await app.waitUntil(() => app.value('id:doc-api-search') === 'FormActions')
  await app.waitFor('id:gallery-api-FormActions-table')
  expect(app.shows('id:gallery-api-Field-table')).toBe(false)
  await app.press('id:doc-api-search-clear')
  await app.type('id:doc-api-search', 'labelWidth')
  await app.waitFor('id:gallery-api-Field-table')
  expect(app.shows('id:gallery-api-FormActions-table')).toBe(false)
  await app.press('id:doc-api-required')
  await app.press('id:doc-api-reset')
  await app.waitFor('id:gallery-api-FormActions-table')
})

test('从目录进入示例，预览和源码之间切换仍保留编辑内容', async () => {
  const app = await openPage('field')
  await app.press('id:doc-toc-FieldHorizontal')
  await app.waitUntil(() => app.layout('id:example-FieldHorizontal')?.clipped === false)
  await app.type('id:example-FieldUsage', 'Mia')
  await app.press('id:example-FieldUsage-tab-code')
  await app.waitFor('id:example-FieldUsage-code')
  await app.press('id:example-FieldUsage-code-copy')
  await app.waitUntil(() => app.clipboard() === EXAMPLE_CODE['field/FieldUsage']!.trimEnd())
  await app.press('id:example-FieldUsage-tab-preview')
  await app.waitUntil(() => app.value('id:example-FieldUsage') === 'Mia')
})

test('从折叠分组用快捷键查找组件，切换英文和窄窗仍可读', async () => {
  const app = await openPage('overview')
  await app.press('id:gallery-group-输入与选择-toggle')
  await app.waitUntil(() => app.accessibility('id:gallery-group-输入与选择-toggle')?.expanded === false)
  await app.keyboard.press('mod+k')
  await app.keyboard.press('f')
  await app.waitUntil(() => app.value('id:gallery-nav-search') === 'f')
  await app.press('id:gallery-go-field')
  await app.waitFor('id:example-FieldUsage')
  await app.press('id:gallery-nav-search-clear')
  await app.press('id:gallery-locale-list')
  await app.press('id:gallery-locale-list-option-en')
  await app.waitFor('text:Copy MCP URI')
  await app.wait(250)
  await shotOf(app, '.nsh/shots/nacre-field-en.png')
  await app.setViewport(550, 900)
  await app.waitFor('id:doc-compact-toc')
  await app.wait(250)
  await shotOf(app, '.nsh/shots/nacre-field-550.png')
})
