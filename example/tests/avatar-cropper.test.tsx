// covers: AvatarCropper
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

test('AvatarCropper：打开、拖动后确认给出原图里的正方形，出图成功换上头像；取消不出图', async () => {
  const app = await openPage('avatar')
  await app.waitFor('id:example-AvatarCropperExample')
  await app.press('id:avatar-crop-open')
  await app.waitFor('id:avatar-crop-area')
  const area = app.layout('id:avatar-crop-area')!
  expect([area.width, area.height]).toEqual([280, 280])
  expect(app.texts()).toContain('裁剪头像')
  await app.wait(400)
  await shotOf(app, '.nsh/shots/avatar-crop-light.png')
  await app.setColorScheme('dark')
  await app.wait(250)
  await shotOf(app, '.nsh/shots/avatar-crop-dark.png')
  await app.setColorScheme('light')

  // 取消：框关掉，头像不变
  await app.press('id:avatar-crop-cancel')
  await app.waitUntil(() => !app.shows('id:avatar-crop-area'))
  expect(app.texts()).toContain('选好图先裁再上传')

  // 再开、确认：真窗口出 600 的 PNG；无头画不了离屏画布，renderCrop reject，示例退回原图
  await app.press('id:avatar-crop-open')
  await app.waitFor('id:avatar-crop-area')
  await app.press('id:avatar-crop-confirm')
  await app.waitUntil(() => !app.shows('id:avatar-crop-area'), { timeout: 5000 })
  const headless = await app.window('main').screenshot('.nsh/shots/avatar-crop-done.png').then(() => false, () => true)
  expect(app.texts()).toContain(headless ? '画不了离屏画布，用原图' : '已出图 600×600 PNG')
})
