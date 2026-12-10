/** 能接键盘焦点的引用（ViewRef、InputRef 都是） */
export type Focusable = { focus(): void; blur?(): void }

/**
 * 此刻有键盘焦点的输入框（库里的 TextField、SearchField、ComposerFrame 获得焦点时记下、失去时清掉）。
 * NSH 查不到「当前焦点在哪个视图」，不用 Dialog 的浮层（命令面板）关闭时要靠它把焦点还给打开前的输入框，接着打字
 */
let current: Focusable | null = null

export function noteFieldFocus(node: Focusable | null | undefined): void {
  if (node) current = node
}

export function noteFieldBlur(node: Focusable | null | undefined): void {
  if (node && current === node) current = null
}

/** 打开浮层那一刻有焦点的输入框；没有就是 null */
export function focusedField(): Focusable | null {
  return current
}
