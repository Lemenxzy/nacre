// covers: CallPanelHeader
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shot } from 'nacre/testing'

test('来电与拨号表头沿用弹框底色，拨号表头的关闭按钮能关掉面板', async () => {
  const app = await openPage('call-panel-header')
  await app.waitFor('id:demo-incoming-header')
  for (const scheme of ['light', 'dark'] as const) {
    await app.setColorScheme(scheme)
    expect(app.viewStyle('id:demo-incoming-header')?.backgroundColor ?? null).toBe(null)
    await shot(app, `.nsh/shots/gallery-call-panel-header-${scheme}.png`)
  }
  await app.press('label:关闭')
  await app.waitFor('text:打开拨号盘')
})
