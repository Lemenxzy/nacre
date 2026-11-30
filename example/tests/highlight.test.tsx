// covers: Highlight
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('Highlight：命中关键字的那段用品牌文字色（brand-text）并加到 500，不加底色', async () => {
  const app = await openPage('highlight')
  await app.waitFor('id:example-HighlightUsage')
  const hit = app.spanStyle('id:example-HighlightUsage >> text:开户')
  const rest = app.spanStyle('id:example-HighlightUsage >> text:港股')
  expect(hit.backgroundColor ?? null).toBe(null)
  expect(rest.backgroundColor ?? null).toBe(null)
  expect(String(hit.fontWeight)).toBe('500')
  expect(String(rest.fontWeight)).not.toBe('500')
  expect(hit.color === rest.color).toBe(false)
})
