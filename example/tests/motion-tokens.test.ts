// 配方表与类名配方要给出同一段动画：菜单退场曾在 popup.menu 写 120、popupMotion('menu') 写 110 各自漂开。
// 比的是类名最终生效的值（同类后写的覆盖先写的），不比类名怎么拼：换成等价写法不误报，追加一个冲突的值会被测出来
import { expect, test } from 'nsh/test'
import { popupMotion } from '../../src/motion'
import { resolveMotion } from '../../src/motionTokens'

/** 一串类名（按生效顺序拼起来）里最后生效的时长（ms）：duration-150 与 duration-[150ms] 等价 */
function effectiveDuration(...classes: string[]): number | undefined {
  let ms: number | undefined
  for (const cls of classes.join(' ').split(/\s+/)) {
    const m = /^(?:[\w-]+:)*duration-(?:\[(\d+(?:\.\d+)?)ms\]|(\d+))$/.exec(cls)
    if (m) ms = Number(m[1] ?? m[2])
  }
  return ms
}

/** 最后生效的缩放：scale-95 与 scale-[0.95] 等价 */
function effectiveScale(...classes: string[]): number | undefined {
  let value: number | undefined
  for (const cls of classes.join(' ').split(/\s+/)) {
    const m = /^(?:[\w-]+:)*scale-(?:\[(\d*\.?\d+)\]|(\d+))$/.exec(cls)
    if (m) value = m[1] !== undefined ? Number(m[1]) : Number(m[2]) / 100
  }
  return value
}

test('菜单退场：popupMotion("menu") 关闭时生效的时长等于 popup.menu 配方的退场时长', () => {
  const recipe = resolveMotion('popup.menu', { platform: 'macos' })
  const menu = popupMotion('menu')
  // 关闭时浮层同时挂着 transition 与 ending，后者在后
  expect(effectiveDuration(menu.transition, menu.ending)).toBe(recipe.exit.duration)
  // 菜单不做进场
  expect(recipe.enter.duration).toBe(0)
  expect(menu.starting).toBe('')
})

test('提示：popupMotion("hint") 的缩放起点与进退时长等于 popup.hint 配方', () => {
  const recipe = resolveMotion('popup.hint', { platform: 'macos' })
  const hint = popupMotion('hint')
  expect(effectiveScale(hint.transition, hint.starting)).toBe(recipe.scaleFrom)
  expect(effectiveScale(hint.transition, hint.ending)).toBe(recipe.scaleFrom)
  expect(effectiveDuration(hint.transition, hint.starting)).toBe(recipe.enter.duration)
  expect(effectiveDuration(hint.transition, hint.ending)).toBe(recipe.exit.duration)
})

test('解析按生效顺序取最后一个值：等价写法相同，追加的冲突值被认出', () => {
  expect(effectiveDuration('duration-110')).toBe(110)
  expect(effectiveDuration('duration-[110ms]')).toBe(110)
  expect(effectiveDuration('opacity-0 duration-[110ms] ease-exit duration-200')).toBe(200)
  expect(effectiveScale('opacity-0 scale-95')).toBe(0.95)
  expect(effectiveScale('scale-[0.95] motion-safe:scale-90')).toBe(0.9)
})
