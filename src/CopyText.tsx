import { Clipboard, View, cleanup, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Icon } from './Icon'
import { FOCUS_RING, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { uiText } from '../text'

const COPIED_MS = 1500

export type CopyTextProps = {
  /** 写进剪贴板的值；空串时只显示内容、不可点 */
  value: string
  /** 显示的内容（通常是一段 Text）；字号、颜色、截断由调用方给 */
  children: JSX.Element
  /** 读屏名：「复制 客户 ID」；默认「复制」 */
  label?: string
  /** 复制成功后 1.5 秒内的读屏名与提示，默认「已复制」 */
  copiedLabel?: string
  testID?: string
  /** 根节点的布局逃生口（flex、宽、外边距），不改颜色 */
  class?: string
  /** 复制图标在文字前还是后（默认 end）。值靠右对齐时（DescriptionList spread）放 start：平时透明的图标占位不把值从右缘推开 */
  iconSide?: 'start' | 'end'
}

/**
 * 点整段文字就复制（字段值、编号、单元格里的 ID）：悬停淡底 + 行尾复制图标淡入，按下底色深一档，复制后图标换成对勾 1.5 秒。
 * 只有图标的复制用 CopyButton；内容里还有别的按钮（显示明文的眼睛）时把那个按钮放在 CopyText 外面，不要嵌套
 */
export function CopyText(props: CopyTextProps) {
  const copied = signal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => {
    if (timer) clearTimeout(timer)
  })
  const label = () => (copied() ? props.copiedLabel ?? uiText('ui.common.copied') : props.label ?? uiText('ui.common.copy'))
  const copy = () => {
    if (!props.value) return
    Clipboard.writeText(props.value).then(
      () => {
        copied.set(true)
        if (timer) clearTimeout(timer)
        timer = setTimeout(() => copied.set(false), COPIED_MS)
      },
      () => {},
    )
  }
  // 内容只渲染一份：没有值时不可点、不出图标，不要用 If 把 children 放进两个分支（组件只跑一次，两个分支各建一份）
  const active = () => !!props.value
  // 复制 → 对勾两个图标叠放交叉淡入：悬停卡里用 ContentSwap 会让卡内其他按钮点不到（原因未明，2026-11-26）
  const copyIcon = () => (
    <If when={active()}>
      <View class={`relative shrink-0 w-3 h-3 ${TRANSITION.fade}`} classList={{ 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100': !copied() }}>
        <View class={`absolute inset-0 items-center justify-center ${TRANSITION.fade}`} classList={{ 'opacity-0': copied() }}>
          <Icon name="copy" size={12} color="muted-foreground" />
        </View>
        <View class={`absolute inset-0 items-center justify-center ${TRANSITION.fade}`} classList={{ 'opacity-0': !copied() }}>
          <Icon name="check" size={12} color="success" />
        </View>
      </View>
    </If>
  )
  return (
    <View
      role={active() ? 'button' : undefined}
      testID={active() ? props.testID : undefined}
      accessibilityLabel={active() ? label() : undefined}
      onPress={active() ? copy : undefined}
      class={`group min-w-0 flex-row items-center gap-1 -mx-1 px-1 rounded-sm ${TRANSITION.color} ${props.class ?? ''} ${POINTER}`}
      classList={{ [`hover:bg-hover-tint active:bg-selected-tint ${FOCUS_RING}`]: active() }}
    >
      {props.iconSide === 'start' ? copyIcon() : null}
      {props.children}
      {props.iconSide === 'start' ? null : copyIcon()}
    </View>
  )
}
