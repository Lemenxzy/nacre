import { expect, open, test } from 'nsh/test'

for (const platform of ['ios', 'android'] as const) {
  test(`${platform}：行尾复制无需悬停，触区至少 44pt，复制不触发链接`, async () => {
    const app = await open('./fixtures/touch-link.tsx', { platform })
    await app.waitFor('id:copy')
    const button = app.layout('id:copy')!
    expect(Math.min(button.width, button.height)).toBeGreaterThanOrEqual(44)
    expect(app.layout('id:link')!.height).toBeGreaterThanOrEqual(button.height)
    expect(app.viewStyle('id:copy')?.effectiveOpacity).toBe(1)
    const inline = app.layout('id:copy-id')!
    expect(app.layout('id:next-value')!.y).toBeGreaterThanOrEqual(inline.y + inline.height)
    await app.press('id:copy')
    expect(app.clipboard()).toBe('https://example.com/help')
    expect(app.texts()).toContain('打开 0 次')
    await app.press('id:link')
    expect(app.texts()).toContain('打开 1 次')
  })
}
