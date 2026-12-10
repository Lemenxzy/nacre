import { expect, test } from 'nsh/test'
import { placeDropdown } from '../../src/dropdownFit'

test('placeDropdown：放得下左对齐；放不下且没给下限时不收窄，改右对齐保持整宽', () => {
  // 没量到：按想要的宽左对齐
  expect(placeDropdown({ desired: 320, anchor: 192, window: 1000 })).toEqual({ width: 320, align: 'start' })
  // 放得下
  expect(placeDropdown({ desired: 320, anchor: 192, left: 100, right: 292, window: 1000 })).toEqual({ width: 320, align: 'start' })
  // 右边只剩 232（1000 − 760 − 8）、没给下限：不为贴左沿把内容收窄截断，改右对齐保持 320
  expect(placeDropdown({ desired: 320, anchor: 192, left: 760, right: 952, window: 1000 })).toEqual({ width: 320, align: 'end' })
  // 给了下限（选项读得全要 232）：左对齐，只收掉选项之外的余量，收到 232
  expect(placeDropdown({ desired: 320, anchor: 192, left: 760, right: 952, window: 1000, minUsable: 232 })).toEqual({ width: 232, align: 'start' })
  // 触发器比剩下的还宽、选项读得全只要触发器那么宽：浮层与触发器同宽，左对齐
  expect(placeDropdown({ desired: 320, anchor: 192, left: 800, right: 992, window: 1000, minUsable: 192 })).toEqual({ width: 192, align: 'start' })
  // 窄触发器（60）贴着右缘（顶栏右上角的状态钮）：右边只剩 62，改右对齐、往左展开到想要的宽
  expect(placeDropdown({ desired: 200, anchor: 60, left: 930, right: 990, window: 1000 })).toEqual({ width: 200, align: 'end' })
  // 右对齐时左边也不够：收到左边放得下的
  expect(placeDropdown({ desired: 320, anchor: 60, left: 140, right: 200, window: 210 })).toEqual({ width: 192, align: 'end' })
  // 定宽的宽行（下限 = 想要的 362）两边都放不下：右边 336 比左边 88 宽，仍左沿对齐、收到 336，不往窄的一侧挤
  expect(placeDropdown({ desired: 362, anchor: 80, left: 16, right: 96, window: 360, minUsable: 362 })).toEqual({ width: 336, align: 'start' })
  // 想要的宽本来就不到 120：放得下就左对齐，不因为下限误判
  expect(placeDropdown({ desired: 98, anchor: 85, left: 800, right: 885, window: 1000 })).toEqual({ width: 98, align: 'start' })
})

test('minUsable：收窄到选项会被截断时不收，改成右沿对齐保持想要的宽度', () => {
  // 筛选芯片 1263–1370，窗口 1440：右边只剩 169，最长选项要 200 才不截断
  expect(placeDropdown({ desired: 222, anchor: 107, left: 1263, right: 1370, window: 1440, minUsable: 200 })).toEqual({ width: 222, align: 'end' })
  // 不给 minUsable 时同样不收窄（2026-12-09 用户定：选项不能被藏成省略号），改右沿对齐
  expect(placeDropdown({ desired: 222, anchor: 107, left: 1263, right: 1370, window: 1440 })).toEqual({ width: 222, align: 'end' })
  // 下限只到最长选项读得全：右边够放选项（169 ≥ 160）就左对齐、收到 169，收掉的是选项之外的余量
  expect(placeDropdown({ desired: 222, anchor: 107, left: 1263, right: 1370, window: 1440, minUsable: 160 })).toEqual({ width: 169, align: 'start' })
})

test('minUsable 传函数：右边放得下时不求值（不扫选项估宽），放不下才求值', () => {
  let calls = 0
  const minUsable = () => {
    calls++
    return 200
  }
  expect(placeDropdown({ desired: 222, anchor: 107, left: 100, right: 207, window: 1440, minUsable })).toEqual({ width: 222, align: 'start' })
  expect(calls).toBe(0)
  expect(placeDropdown({ desired: 222, anchor: 107, left: 1263, right: 1370, window: 1440, minUsable })).toEqual({ width: 222, align: 'end' })
  expect(calls).toBe(1)
})
