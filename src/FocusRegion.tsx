import { View, cleanup, keymap } from 'nsh'
import type { JSX } from 'nsh'

/** 进区域时焦点落在哪：返回一个会把焦点交过去的函数；当前没有可落的地方（区域收起、空）就返回空，F6 跳过它 */
export type FocusEntry = () => (() => void) | null | undefined

type Region = { id: string; order: number; entry: FocusEntry }
const REGIONS = new Map<string, Region>()
/** 焦点现在在哪个区域里（onFocusIn / onFocusOut 记的） */
let current: string | null = null
let users = 0
let unbindKeys: (() => void) | null = null

/** 按 order 走到下 / 上一个能落焦点的区域，到头回绕；当前不在任何区域时 F6 进第一个、Shift+F6 进最后一个 */
export function focusRegion(step: 1 | -1): void {
  const list = [...REGIONS.values()].sort((a, b) => a.order - b.order)
  if (list.length === 0) return
  const at = list.findIndex((r) => r.id === current)
  for (let i = 1; i <= list.length; i++) {
    const index = at < 0 ? (step === 1 ? i - 1 : list.length - i) : (at + step * i + list.length * i) % list.length
    const focus = list[index]!.entry()
    if (focus) {
      focus()
      return
    }
  }
}

export type FocusRegionProps = {
  /** 区域的身份（同一窗口里唯一） */
  id: string
  /** F6 的先后（小的在前） */
  order: number
  /** 进区域时焦点落在哪（当前页的导航项、选中的分段、第一个示例的页签） */
  entry: FocusEntry
  class?: string
  testID?: string
  children: JSX.Element
}

/**
 * 页面上的一个焦点区域（整页键盘模型第一层，ADR 0021）：F6 / Shift+F6 在区域之间循环，落在区域的入口上；
 * 区域里面用 Tab 走控件、方向键在复合控件内走。挂上第一个区域时绑 F6，最后一个卸下时解绑。
 * 「回到这个区域上次的焦点」要 NSH 能查当前焦点视图（FINDINGS 75），现在落在入口
 */
export function FocusRegion(props: FocusRegionProps) {
  const region: Region = { id: props.id, order: props.order, entry: () => props.entry() }
  REGIONS.set(props.id, region)
  if (users++ === 0) unbindKeys = keymap.bind({ f6: () => focusRegion(1), 'shift+f6': () => focusRegion(-1) }, { when: 'always' })
  cleanup(() => {
    if (REGIONS.get(props.id) === region) REGIONS.delete(props.id)
    if (current === props.id) current = null
    if (--users === 0) {
      unbindKeys?.()
      unbindKeys = null
    }
  })
  return (
    <View
      testID={props.testID}
      class={props.class}
      onFocusIn={() => {
        current = props.id
      }}
      onFocusOut={() => {
        if (current === props.id) current = null
      }}
    >
      {props.children}
    </View>
  )
}
