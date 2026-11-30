import { View, computed, context, effect, untracked } from 'nsh'
import type { Accessor, JSX } from 'nsh'

/** 所在的页面是否激活：壳把访问过的页面留着、切走时隐藏，隐藏的页面读到 false；不在任何页面里时为激活 */
export const ActivityContext = context<Accessor<boolean>>(() => true)

/** 当前是否激活，组件体里调用；返回的 accessor 随激活状态变 */
export function useActive(): Accessor<boolean> {
  return ActivityContext()
}

/**
 * 组件体里调用：激活时执行 `fn`，失活（或组件卸载）时执行它返回的清理。
 * 全局只有一份、最后登记的生效（标题、记录页动作），或绑在应用上而不是视图上（keymap）的东西用它包住，隐藏的页面就不会抢当前页面的
 */
export function whenActive(fn: () => void | (() => void)): void {
  const active = ActivityContext()
  effect(() => {
    if (!active()) return
    return untracked(fn)
  })
}

/**
 * 保活的页面（参照 React 19 的 `<Activity>`）：失活时 `display: none` 隐藏、不参与排版，子树留着（状态、滚动位置都在），
 * 里面的 `useActive` / `whenActive` 读到失活；嵌套时外层失活，里面也失活
 */
export function Activity(props: { active: boolean; class?: string; testID?: string; children?: JSX.Element }) {
  const parent = ActivityContext()
  const active = computed(() => parent() && props.active)
  return (
    <View testID={props.testID} class={props.class} style={{ display: active() ? 'flex' : 'none' }}>
      <ActivityContext.Provider value={active}>{props.children}</ActivityContext.Provider>
    </View>
  )
}
