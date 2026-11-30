// covers: CallStatusCard, CallPanelHeader
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shot } from 'nacre/testing'

test('通话卡在画廊可打开，接通与待机用同一卡面，来电标题沿用弹框底色', async () => {
  const app = await openPage('call-status-card')
  await app.waitFor('id:demo-hotline')
  for (const scheme of ['light', 'dark'] as const) {
    await app.setColorScheme(scheme)
    await app.press('text:通话中')
    await app.waitFor('id:demo-hotline-end')
    const connected = app.viewStyle('id:demo-hotline')?.backgroundColor
    expect(typeof connected).toBe('string')
    expect(app.viewStyle('id:demo-incoming-header')?.backgroundColor ?? null).toBe(null)
    await shot(app, `.nsh/shots/gallery-call-status-${scheme}.png`)
    await app.press('id:demo-hotline-end')
    await app.waitFor('id:demo-hotline-end', { state: 'gone' })
    expect(app.viewStyle('id:demo-hotline')?.backgroundColor).toBe(connected)
  }
})
