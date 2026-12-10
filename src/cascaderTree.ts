// 级联选择的树操作：桌面 Cascader 与触控 TouchCascader 共用

/** 一个分类节点；searchText 放三语名称等可搜文本（换行分隔），不给就只搜 label */
export type CascaderNode = { value: string; label: string; searchText?: string; children: readonly CascaderNode[] }

export type CascaderLeaf = { path: string[]; labels: string[]; texts: string[] }

export function leavesOf(nodes: readonly CascaderNode[], prefix: CascaderLeaf = { path: [], labels: [], texts: [] }): CascaderLeaf[] {
  return nodes.flatMap((node) => {
    const next = { path: [...prefix.path, node.value], labels: [...prefix.labels, node.label], texts: [...prefix.texts, node.searchText ?? node.label] }
    return node.children.length ? leavesOf(node.children, next) : [next]
  })
}

export function levelAt(tree: readonly CascaderNode[], path: readonly string[]): readonly CascaderNode[] {
  let level = tree
  for (const value of path) {
    const node = level.find((n) => n.value === value)
    if (!node?.children.length) return []
    level = node.children
  }
  return level
}

export function labelsAt(tree: readonly CascaderNode[], path: readonly string[]): string[] {
  const out: string[] = []
  let level = tree
  for (const value of path) {
    const node = level.find((n) => n.value === value)
    if (!node) break
    out.push(node.label)
    level = node.children
  }
  return out
}
