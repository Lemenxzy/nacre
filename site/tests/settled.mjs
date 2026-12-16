import { expect } from '@playwright/test'

// 转场期间点按不生效（同 iOS），无头 Chromium 帧慢时目标已可见、转场还没播完：等页面与面板停稳两帧再点
export async function settled(frame) {
  await expect.poll(() => frame.locator('body').evaluate(async () => {
    const still = () =>
      !document.getAnimations().some((a) => a.playState === 'running' && a.effect?.target?.matches?.('.nsh-screen, .nsh-modal')) &&
      [...document.querySelectorAll('.nsh-modal')].every((m) => getComputedStyle(m).opacity === '1' && getComputedStyle(m).transform === 'none')
    if (!still()) return false
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
    return still()
  })).toBe(true)
}
