/** width：用户拖出来的列宽（没拖过就用模板默认宽） */
export type ColumnSetting = { hide?: boolean; weight?: number; width?: number }
export type ColumnSettings = Record<string, ColumnSetting>
export type ColumnInfo = { key: string; title: string }

/** 列顺序：按设置里的 weight，没设过的按原顺序 */
export function orderColumns<T extends ColumnInfo>(columns: readonly T[], settings: ColumnSettings): T[] {
  return columns
    .map((column, index) => ({ column, weight: settings[column.key]?.weight ?? index }))
    .sort((a, b) => a.weight - b.weight)
    .map((entry) => entry.column)
}

/** 表头拖动后的新顺序写成 weight */
export function weightsFromOrder(order: readonly string[], settings: ColumnSettings): ColumnSettings {
  const next: ColumnSettings = { ...settings }
  order.forEach((key, index) => {
    next[key] = { ...next[key], weight: index }
  })
  return next
}
