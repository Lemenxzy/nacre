import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { API, UNRESOLVED } from '../gallery/api.generated'

test('API 表：每个公开组件都解析出了属性表；组件页末尾按页上的组件列出', async () => {
  expect(UNRESOLVED).toEqual([])
  expect(API.Button.find((p) => p.name === 'size')?.default).toBe("'sm'")
  expect(API.Dialog.find((p) => p.name === 'open')?.required).toBe(true)
  // DialogPanel = Omit<DialogProps, 'open'> & { leave? }
  expect(API.DialogPanel.some((p) => p.name === 'open')).toBe(false)
  expect(API.DialogPanel.some((p) => p.name === 'leave')).toBe(true)
  const entry = API.SidebarStatusEntry
  expect(entry.find((prop) => prop.name === 'label')?.required).toBe(true)
  expect(entry.find((prop) => prop.name === 'collapsed')?.required).toBe(false)
  expect(entry.some((prop) => prop.name === 'menu')).toBe(true)
  expect(entry.some((prop) => prop.name === 'tone')).toBe(true)
  const app = await openPage('dialog')
  await app.waitFor('id:gallery-api-Dialog')
  expect(app.shows('id:gallery-api-DialogPanel')).toBe(true)
  expect(app.texts()).toContain('footerHint')
})
