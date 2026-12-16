// covers: DropdownMenu, GrowMenu
import { expect, open, test } from 'nsh/test'

const fixture = (platform: 'macos' | 'ios') => open('./fixtures/menu-detail.tsx', { platform, colorScheme: 'light', width: 402, height: 600 })

for (const platform of ['macos', 'ios'] as const) {
  test(`${platform}：detail 画在行尾、两端都显示，读屏名是项名与 detail 用逗号连起来；没有 detail 的行读屏名只是项名`, async () => {
    const app = await fixture(platform)
    await app.press('id:dropdown-trigger')
    await app.waitFor('text:登录中')
    expect(app.accessibility('label:热线 A，登录中')).toBeTruthy()
    expect(app.accessibility('label:热线 B')).toBeTruthy()
    const name = app.layout('text:热线 A')!
    const detail = app.layout('text:登录中')!
    expect(detail.x).toBeGreaterThan(name.x + name.width)
    await app.keyboard.press('escape')
    await app.waitFor('text:登录中', { state: 'gone' })
    await app.press('id:grow-trigger')
    await app.waitFor('text:可接来电')
    expect(app.accessibility('label:空闲，可接来电')).toBeTruthy()
  })
}

test('macos：同一菜单里 detail 与快捷键在行尾同一列收尾，勾列不挪', async () => {
  const app = await fixture('macos')
  await app.press('id:dropdown-trigger')
  await app.waitFor('text:登录中')
  const detail = app.layout('text:登录中')!
  const keys = app.layout('text:⌘1')!
  expect(Math.abs(detail.x + detail.width - (keys.x + keys.width))).toBeLessThanOrEqual(0.5)
})

test('macos：GrowMenu 里没勾的行也留勾列，各行的 detail 右缘对齐', async () => {
  const app = await fixture('macos')
  await app.press('id:grow-trigger')
  await app.waitFor('text:不接呼入，可外呼')
  const checked = app.layout('text:可接来电')!
  const unchecked = app.layout('text:不接呼入，可外呼')!
  expect(Math.abs(checked.x + checked.width - (unchecked.x + unchecked.width))).toBeLessThanOrEqual(0.5)
})
