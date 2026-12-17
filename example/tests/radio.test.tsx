// covers: RadioGroup, RadioRow, RadioMark, ThemePicker, LanguagePicker, SwatchPicker
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('RadioRow：点一项选中、同组其他项取消；整行组同样；禁用项不可点', async () => {
  const app = await openPage('radio')
  await app.waitFor('id:example-RadioUsage')
  expect(app.accessibility('label:是')?.checked).toBe('true')
  expect(app.accessibility('label:否')?.checked).toBe('false')
  // 桌面横排项间距 16（圆点到文字 8）；手机拉到 24 的在 touch-alignment 23
  const yes = app.layout('label:是')!
  expect(app.layout('label:否')!.x - (yes.x + yes.width)).toBe(16)
  await app.press('label:否')
  expect(app.accessibility('label:否')?.checked).toBe('true')
  expect(app.accessibility('label:是')?.checked).toBe('false')
  // 整行那组
  await app.waitFor('id:example-RadioRows')
  expect(app.accessibility('label:指定坐席')?.checked).toBe('true')
  await app.press('label:自动分配')
  expect(app.accessibility('label:自动分配')?.checked).toBe('true')
  expect(app.accessibility('label:指定坐席')?.checked).toBe('false')
  expect(app.enabled('label:转给主管（无权限）')).toBe(false)
})

test('RadioGroup：读屏树上是一组单选，带组名', async () => {
  const app = await openPage('radio')
  await app.waitFor('id:example-RadioRows')
  const group = app.accessibility('label:分配方式')
  expect(group?.role).toBe('radiogroup')
  expect(group?.children.filter((c) => c.role === 'radio').length).toBe(3)
})

test('ThemePicker：三张卡是一组单选，点哪张选哪张', async () => {
  const app = await openPage('radio')
  await app.waitFor('id:demo-theme')
  expect(app.accessibility('id:demo-theme')?.role).toBe('radiogroup')
  expect(app.accessibility('id:demo-theme-system')?.checked).toBe('true')
  await app.press('id:demo-theme-dark')
  expect(app.accessibility('id:demo-theme-dark')?.checked).toBe('true')
  expect(app.accessibility('id:demo-theme-system')?.checked).toBe('false')
})

test('LanguagePicker：四张卡是一组单选，点哪张选哪张，方向键切到下一张', async () => {
  const app = await openPage('radio')
  await app.waitFor('id:demo-language')
  expect(app.accessibility('id:demo-language')?.role).toBe('radiogroup')
  expect(app.accessibility('id:demo-language-zh-CN')?.checked).toBe('true')
  expect(app.accessibility('id:demo-language-ja-JP')?.label).toBe('日本語')
  await app.press('id:demo-language-en')
  expect(app.accessibility('id:demo-language-en')?.checked).toBe('true')
  expect(app.accessibility('id:demo-language-zh-CN')?.checked).toBe('false')
  await app.press('id:example-LanguagePickerExample-tab-preview')
  await app.keyboard.press('tab')
  await app.keyboard.press('right')
  await app.waitUntil(() => app.accessibility('id:demo-language-ja-JP')?.checked === 'true')
  expect(app.accessibility('id:demo-language-en')?.checked).toBe('false')
})

test('SwatchPicker：点色点即选中，名字是读屏名', async () => {
  const app = await openPage('radio')
  await app.waitFor('id:demo-swatch')
  expect(app.accessibility('id:demo-swatch-violet')?.checked).toBe('true')
  await app.press('id:demo-swatch-teal')
  expect(app.accessibility('id:demo-swatch-teal')?.checked).toBe('true')
  expect(app.accessibility('id:demo-swatch-teal')?.label).toBe('青')
})
