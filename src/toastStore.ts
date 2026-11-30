import { signal } from 'nsh'
import { TOUCH } from './textSize'

/** 提示的数据与调用入口，不含视图：逻辑模块（.ts）从这里引，测试打包不会把组件带进来 */
export type ToastKind = 'info' | 'success' | 'warning' | 'error'
export type ToastAction = { label: string; onPress: () => void }
export type ToastInput = {
  kind?: ToastKind
  message: string
  /** 第二行说明，最多 3 行 */
  description?: string
  action?: ToastAction
  /**
   * 停留毫秒，默认 3000（手机 2000），错误类或带动作的默认 10000（要读、要点，WCAG 2.2.1）；手机上的 error / warning 不计时，常驻到手动关闭。
   * 显式给了就一定按时收走（手机也不常驻）：用于「不是失败、只是知会」的 warning（客户已结束会话）
   */
  duration?: number
  /**
   * 结果在界面上看不出来（复制到剪贴板、要等对方确认的转接、系统替你恢复了状态）：手机端也照弹。
   * 手机端默认不弹 success：界面本身的变化就是反馈，额外的提示只会分散注意力。
   */
  essential?: boolean
  /** 同 key 的提示还在时替换它而不是叠一条（网页版 notification 的 key） */
  key?: string
}
export type ToastItem = {
  id: number
  kind: ToastKind
  message: string
  description?: string
  action?: ToastAction
  key?: string
  /** 手机端的失败提示：不计时，带关闭键，常驻到手动关闭或被同 key 替换 */
  sticky?: boolean
  /** 正在退场：视图播完 popOut 后调 removeToast */
  leaving?: boolean
}

const MAX_TOASTS = 3
const DURATION_MS = TOUCH ? 2000 : 3000
/** 错误与带动作的提示：用户要读原因、可能要点「重试」，3 秒不够（2026-11-26 组件交互评审：2.65s 就收走了带重试的错误） */
const LONG_DURATION_MS = 10000
/** 视图没在 100ms 退场后回调时（headless、被卸载）的兜底移除 */
const EXIT_FALLBACK_MS = 300

/** ToastHost 读它画提示栈 */
export const toastItems = signal<ToastItem[]>([])
let nextId = 1

/** 暂停的来源：指针在上面、键盘焦点在里面；两者都没有才继续计时 */
export type ToastHold = 'hover' | 'focus'
type Timer = { handle: ReturnType<typeof setTimeout> | null; remaining: number; startedAt: number; holds: Set<ToastHold> }
const timers = new Map<number, Timer>()

function startTimer(id: number, ms: number, holds: Set<ToastHold> = new Set()): void {
  const timer: Timer = { handle: null, remaining: ms, startedAt: Date.now(), holds }
  timer.handle = setTimeout(() => dismiss(id), ms)
  timers.set(id, timer)
}

/** 真正移出列表：退场动画播完后由视图调用 */
export function removeToast(id: number): void {
  timers.delete(id)
  toastItems.update((list) => list.filter((item) => item.id !== id))
}

/** 关掉一条：先标 leaving 让视图播退场，再移除 */
export function dismiss(id: number): void {
  const timer = timers.get(id)
  if (timer?.handle) clearTimeout(timer.handle)
  timers.delete(id)
  if (!toastItems().some((item) => item.id === id && !item.leaving)) return
  toastItems.update((list) => list.map((item) => (item.id === id ? { ...item, leaving: true } : item)))
  setTimeout(() => removeToast(id), EXIT_FALLBACK_MS)
}

/** 鼠标停在提示上或键盘焦点进入：暂停计时，用户正在读或正要点动作时不收走 */
export function pauseToast(id: number, hold: ToastHold = 'hover'): void {
  const timer = timers.get(id)
  if (!timer) return
  timer.holds.add(hold)
  if (!timer.handle) return
  clearTimeout(timer.handle)
  timer.handle = null
  timer.remaining = Math.max(0, timer.remaining - (Date.now() - timer.startedAt))
}

/**
 * 鼠标离开 / 焦点离开：只解除这一路暂停；指针和焦点都不在提示上了才按剩余时间继续，至少再停 1 秒
 * （「悬停 → Tab 到重试 → 鼠标移开」时焦点还在按钮上，不能恢复计时，2026-11-26 codex 评审）
 */
export function resumeToast(id: number, hold: ToastHold = 'hover'): void {
  const timer = timers.get(id)
  if (!timer) return
  timer.holds.delete(hold)
  if (timer.handle || timer.holds.size > 0) return
  startTimer(id, Math.max(1000, timer.remaining), timer.holds)
}

/** 超过上限时先挤掉没人在操作的旧提示：正被悬停或聚焦的那条不被新来的挤走 */
function evict(list: ToastItem[]): ToastItem[] {
  const out = [...list]
  while (out.length > MAX_TOASTS) {
    const at = out.findIndex((item) => (timers.get(item.id)?.holds.size ?? 0) === 0)
    out.splice(at >= 0 ? at : 0, 1)
  }
  return out
}

export const toast = {
  show(input: ToastInput): void {
    const kind = input.kind ?? 'info'
    // 手机端：能不弹就不弹，成功只弹界面上看不出结果的；失败不自动消失，免得坐席没看到就错过
    if (TOUCH && kind === 'success' && !input.essential) return
    const sticky = TOUCH && (kind === 'error' || kind === 'warning') && input.duration === undefined
    const item: ToastItem = { id: nextId++, kind, message: input.message, description: input.description, action: input.action, key: input.key, sticky }
    const replaced = toastItems().filter((old) => input.key !== undefined && old.key === input.key)
    for (const old of replaced) {
      const timer = timers.get(old.id)
      if (timer?.handle) clearTimeout(timer.handle)
      timers.delete(old.id)
    }
    toastItems.update((list) => evict([...list.filter((old) => !replaced.includes(old)), item]))
    if (!sticky) startTimer(item.id, input.duration ?? (kind === 'error' || input.action ? LONG_DURATION_MS : DURATION_MS))
  },
  dismiss,
}
