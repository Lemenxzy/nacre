import { expect, test } from 'nsh/test'
import { placeDropdown } from '../../src/dropdownFit'

test('placeDropdown：放得下左对齐；放不下先收窄；收不动改右对齐', () => {
  // 没量到：按想要的宽左对齐
  expect(placeDropdown({ desired: 320, anchor: 192, window: 1000 })).toEqual({ width: 320, align: 'start' })
  // 放得下
  expect(placeDropdown({ desired: 320, anchor: 192, left: 100, right: 292, window: 1000 })).toEqual({ width: 320, align: 'start' })
  // 右边只剩 232（1000 − 760 − 8）：左对齐，收窄到 232，不窄于触发器
  expect(placeDropdown({ desired: 320, anchor: 192, left: 760, right: 952, window: 1000 })).toEqual({ width: 232, align: 'start' })
  // 触发器比剩下的还宽：浮层与触发器同宽，左对齐
  expect(placeDropdown({ desired: 320, anchor: 192, left: 800, right: 992, window: 1000 })).toEqual({ width: 192, align: 'start' })
  // 窄触发器（60）贴着右缘：收到 120 也放不下（右边只剩 62），改右对齐、往左展开到想要的宽
  expect(placeDropdown({ desired: 200, anchor: 60, left: 930, right: 990, window: 1000 })).toEqual({ width: 200, align: 'end' })
  // 右对齐时左边也不够：收到左边放得下的
  expect(placeDropdown({ desired: 320, anchor: 60, left: 140, right: 200, window: 210 })).toEqual({ width: 192, align: 'end' })
  // 想要的宽本来就不到 120：放得下就左对齐，不因为下限误判
  expect(placeDropdown({ desired: 98, anchor: 85, left: 800, right: 885, window: 1000 })).toEqual({ width: 98, align: 'start' })
})
