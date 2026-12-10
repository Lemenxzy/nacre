// covers: Divider
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('Divider：横向 1pt 高、撑满宽；竖向 1pt 宽', async () => {
  const app = await openPage('divider')
  await app.waitFor('id:example-DividerUsage')
  const h = app.layout('id:demo-divider-h')!
  expect(h.height).toBe(1)
  expect(h.width).toBe(320)
  expect(app.layout('id:demo-divider-v')!.width).toBe(1)
})
