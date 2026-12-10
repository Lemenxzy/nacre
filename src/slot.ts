import { computed } from 'nsh'

/** 插槽里的取值函数（条件渲染）取到底，拿到实际内容；数组逐项取 */
export function resolveSlot(v: unknown): unknown {
  let x = v
  for (let k = 0; typeof x === 'function' && k < 4; k++) x = (x as () => unknown)()
  return Array.isArray(x) ? x.map(resolveSlot) : x
}

/** 取到底之后还有可渲染的内容：false、空串、没渲染的分支、全空的数组都算没有 */
export const present = (v: unknown): boolean =>
  v !== undefined && v !== null && v !== false && v !== '' && !(Array.isArray(v) && !v.some(present))

/**
 * 插槽缓存成取到底的值：判断与渲染用同一份，子树只建一次（插槽是 getter，条件渲染给的又是取值函数，
 * 多读一次就多建一棵子树，effect、订阅跟着翻倍）。值随依赖变化重新计算，渲染时照样响应。
 *
 *   const action = slot(() => props.action)
 *   <If when={present(action())}><View>{action() as JSX.Element}</View></If>
 *
 * 不要写 `<If when={props.action}>{props.action}</If>`：JSX 插槽每读一次就建一份（example/tests/slot-once.test.tsx）
 */
export const slot = (read: () => unknown) => {
  // 调用方换插槽时才重建组件，组件内部 If / Each 的变化只重新取当前内容。
  const content = computed(read)
  return computed(() => resolveSlot(content()))
}
