import type { TagTone } from '../Tag'

/** `tone`：选项是状态（已解决 / 未解决）时给，选项前出 6pt 状态点，和列表里 Tag 的 dot 同一种颜色；不是状态的选项不给 */
export type FilterOption = { value: string; label: string; parent?: string; tone?: TagTone }
export type TreeOption = { value: string; label: string; depth: number }

export const splitValues = (raw: string | undefined): string[] => (raw ? raw.split(',').filter(Boolean) : [])

/** 按 parent 建树，深度优先排好（选项列表的缩进顺序） */
export function flattenTree(options: readonly FilterOption[] | undefined): TreeOption[] {
  const items = (options ?? []).filter((o) => o.value)
  const values = new Set(items.map((o) => o.value))
  const children = new Map<string, FilterOption[]>()
  const roots: FilterOption[] = []
  for (const item of items) {
    if (item.parent && values.has(item.parent)) children.set(item.parent, [...(children.get(item.parent) ?? []), item])
    else roots.push(item)
  }
  const out: TreeOption[] = []
  const walk = (list: FilterOption[], depth: number) => {
    for (const item of list) {
      out.push({ value: item.value, label: item.label, depth })
      walk(children.get(item.value) ?? [], depth + 1)
    }
  }
  walk(roots, 0)
  return out
}

export type TreeIndex = {
  /** 深度优先顺序 */
  items: TreeOption[]
  parentOf: Map<string, string>
  /** 节点自己连同全部子孙，深度优先顺序 */
  subtree: Map<string, string[]>
  branches: Set<string>
}

/** 选项只建一次的索引：打开、勾选、搜索都靠它，不再每次扫全表 */
export function treeIndex(options: readonly FilterOption[] | undefined): TreeIndex {
  const items = flattenTree(options)
  const values = new Set(items.map((o) => o.value))
  const parentOf = new Map<string, string>()
  for (const o of options ?? []) if (o.value && o.parent && values.has(o.parent)) parentOf.set(o.value, o.parent)
  const subtree = new Map<string, string[]>()
  const branches = new Set<string>()
  items.forEach((o, i) => {
    let end = i + 1
    while (end < items.length && items[end].depth > o.depth) end++
    subtree.set(o.value, items.slice(i, end).map((x) => x.value))
    if (end > i + 1) branches.add(o.value)
  })
  return { items, parentOf, subtree, branches }
}

export type CheckState = 'on' | 'mixed' | 'off'

/** 自底向上一遍：叶子看是否选中，父节点在自己被选中或子节点全选时为选中，部分选中为半选 */
export function checkStates(index: TreeIndex, picked: ReadonlySet<string>): Map<string, CheckState> {
  const kids = new Map<string, string[]>()
  for (const [child, parent] of index.parentOf) kids.set(parent, [...(kids.get(parent) ?? []), child])
  const out = new Map<string, CheckState>()
  for (let i = index.items.length - 1; i >= 0; i--) {
    const value = index.items[i].value
    const children = kids.get(value)
    if (picked.has(value)) out.set(value, 'on')
    else if (!children) out.set(value, 'off')
    else {
      const states = children.map((c) => out.get(c))
      out.set(value, states.every((s) => s === 'on') ? 'on' : states.some((s) => s !== 'off') ? 'mixed' : 'off')
    }
  }
  return out
}

/** 勾上一个节点连带勾上全部子孙；取消一个节点连带取消它的子孙与祖先 */
export function toggleNode(index: TreeIndex, picked: readonly string[], value: string, on: boolean): string[] {
  const result = new Set(picked)
  const nodes = index.subtree.get(value) ?? [value]
  if (on) for (const v of nodes) result.add(v)
  else {
    for (const v of nodes) result.delete(v)
    let parent = index.parentOf.get(value)
    while (parent) {
      result.delete(parent)
      parent = index.parentOf.get(parent)
    }
  }
  return [...result]
}
