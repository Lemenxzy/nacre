import { Clipboard, announce, cleanup, effect, signal } from 'nsh'
import { IconButton } from './IconButton'
import { uiText } from '../text'
import { TOUCH } from './textSize'

const COPIED_MS = 1500

export type CopyButtonProps = {
  /** 写进剪贴板的值；空串不复制 */
  value: string
  /** 读屏名与悬停提示，默认「复制」 */
  label?: string
  /** 复制成功后 1.5 秒内的读屏名，默认「已复制」 */
  copiedLabel?: string
  /** 复制失败时通知调用方；不会显示成功对勾 */
  onError?: (error: unknown) => void
  testID?: string
  /** 2xs（默认）嵌在一行小字里；sm 与工具栏、页签行里的 IconButton 并排时用，悬停底与它一致。手机一律 sm */
  size?: '2xs' | 'sm'
  /** 桌面端所在 `group` 悬停或自己聚焦时出现；复制后的对勾保持可见。手机一直显示 */
  reveal?: boolean
}

/** 小复制钮（2xs，嵌在一行小字里）：写剪贴板后换成对勾 1.5 秒；字段值、编号、表格单元格的复制都用它 */
export function CopyButton(props: CopyButtonProps) {
  const copied = signal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  let request = 0
  let current = props.value
  const reset = () => {
    request++
    if (timer !== undefined) clearTimeout(timer)
    copied.set(false)
  }
  effect(() => {
    if (current !== props.value) {
      current = props.value
      reset()
    }
  })
  cleanup(reset)
  const copy = () => {
    const value = props.value
    if (!value) return
    const attempt = ++request
    Clipboard.writeText(value).then(
      () => {
        if (attempt !== request || value !== props.value) return
        if (!copied()) announce(props.copiedLabel ?? uiText('ui.common.copied'))
        copied.set(true)
        if (timer) clearTimeout(timer)
        timer = setTimeout(() => copied.set(false), COPIED_MS)
      },
      (error: unknown) => { if (attempt === request && value === props.value) props.onError?.(error) },
    )
  }
  return (
    <IconButton
      testID={props.testID}
      icon={copied() ? 'check' : 'copy'}
      label={copied() ? props.copiedLabel ?? uiText('ui.common.copied') : props.label ?? uiText('ui.common.copy')}
      size={TOUCH ? 'sm' : (props.size ?? '2xs')}
      iconColor={copied() ? 'success' : undefined}
      disabled={!props.value}
      onPress={copy}
      class={TOUCH ? 'shrink-0 min-w-11 min-h-11' : props.reveal === true && !copied() ? 'shrink-0 opacity-0 group-hover:opacity-100 focus-visible:opacity-100' : 'shrink-0'}
    />
  )
}
