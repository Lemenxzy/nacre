import { Scroll, Text, View, effect, platform, safeArea, signal, token, windowSize } from 'nsh'
import { Sheet } from 'nsh/base'
import type { JSX, ViewRef } from 'nsh'
import { Button } from '../Button'
import { IconButton } from '../IconButton'
import type { TouchNavigationAction } from './Navigation'
import { scrollbarTheme } from '../scrollbar'
import { FOCUS_RING } from '../motion'
import { ToastLayer } from './Toast'

/**
 * 底部弹层面板的键盘避让补丁，拼在 `Sheet` 的 `popupClass` 后面。Android 上 `Sheet` 把面板限高到「窗口减键盘」，
 * 却不把它抬到键盘上方（面板底被键盘盖住，里面的输入框看不见，FINDINGS 103）；按键盘高度给面板加下外边距补上。
 * iOS 面板本来就停在键盘上方，不加
 */
export const SHEET_KEYBOARD = platform.os === 'android' ? ' mb-[env(keyboard-inset-height)]' : ''

export type TouchSheetAction = TouchNavigationAction

export type TouchSheetProps = {
  open: boolean
  onClose: () => void
  title: string
  testID?: string
  left?: TouchSheetAction
  right?: TouchSheetAction
  /** 列表上方固定不滚的一行（搜索框） */
  top?: JSX.Element
  /** 首次显示时的列表高度估算。布局完成后使用实际内容高度，整张面板最高为屏高的 85%。 */
  contentHeight: number
  children?: JSX.Element
}

const HEADER_H = 56
const GRABBER_H = 20

/**
 * 触控端的选择面板外壳（iOS 表单弹层惯例）：底部弹出、按内容定高，标题栏保留取消或返回，多选的确认操作固定在底部；
 * 列表上方可放一行搜索；面板底是 plane，列表是其上的分组卡片。
 * 不用多档 detents：多档时面板按最大档排版、小档下沉，滚动视口够不到底（FINDINGS 98）。
 */
export function TouchSheet(props: TouchSheetProps) {
  const measured = signal(0)
  effect(() => { if (!props.open) measured.set(0) })
  const maxBody = () => windowSize().height * 0.85 - HEADER_H - GRABBER_H
    - (props.top ? 56 : 0) - (props.right?.primary ? Number(token('control-h-md')) + 25 : 0) - safeArea().bottom
  const bodyHeight = () => Math.min(measured() || props.contentHeight, Math.max(48, maxBody()))
  return (
    <Sheet
      open={props.open}
      onOpenChange={(e) => {
        if (!e.open) props.onClose()
      }}
      grabber
      grabberClass={`self-center w-9 h-1 mt-2 mb-1 rounded-full bg-control-border/60 ${FOCUS_RING}`}
      grabberAccessibilityLabel={props.title}
      closeOnSwipe
      accessibilityLabel={props.title}
      // 面板里是分组卡片（TouchGroup），面板底用 plane（iOS 分组弹层的 grouped background），卡片才浮得出来；深色下 card 底会让分组消失
      popupClass={`rounded-t-[24px] bg-plane${SHEET_KEYBOARD}`}
      // 遮罩用 scrim（浅 40% / 深 50%，Ionic、Vaul、HIG）：桌面 overlay 的 10% 在手机上压不住底下的内容
      backdropClass="bg-scrim"
    >
      <View testID={props.testID}>
        <View class="h-14 pl-4 pr-3 flex-row items-center gap-2">
          <If when={props.left?.back}>
            <IconButton testID={props.left?.testID} icon="chevron-left" size="md" label={props.left?.label ?? ''}
              disabled={props.left?.disabled} onPress={() => props.left?.onPress()} />
          </If>
          <Text role="header" class="flex-1 min-w-0 truncate text-[17px] leading-6 font-semibold text-foreground">{props.title}</Text>
          <If when={props.right && !props.right.primary}>
            <Button testID={props.right?.testID} variant="subtle" size="md" disabled={props.right?.disabled}
              onPress={() => props.right?.onPress()}>{props.right?.label}</Button>
          </If>
          <If when={props.left && !props.left.back}>
            <IconButton testID={props.left?.testID} icon="close" size="md" label={props.left?.label ?? ''}
              disabled={props.left?.disabled} onPress={() => props.left?.onPress()} />
          </If>
        </View>
        <If when={props.top}>
          <View class="h-14 px-4 justify-center">{props.top}</View>
        </If>
        <Scroll testID={props.testID ? `${props.testID}-body` : undefined} keyboardShouldPersistTaps="handled"
          scrollbar={scrollbarTheme()} style={{ height: bodyHeight() }}>
          <View class="shrink-0" onLayout={(e) => { if (e.bounds.size.height > 0) measured.set(e.bounds.size.height) }}>
            {props.children}
          </View>
        </Scroll>
        <If when={props.right?.primary}>
          <View class="px-4 py-3 border-t border-border">
            <Button testID={props.right?.testID} size="md" variant="primary" disabled={props.right?.disabled}
              onPress={() => props.right?.onPress()}>{props.right?.label}</Button>
          </View>
        </If>
        <If when={!props.right?.primary}><View class="h-2" /></If>
        <View style={{ height: safeArea().bottom }} />
        <ToastLayer open={props.open} />
      </View>
    </Sheet>
  )
}

/**
 * 触控端触发器外壳：把桌面触发器（SelectTrigger、筛选芯片）原样包一层，按下打开面板。
 * 给了 label 时外层就是读屏上的那一个按钮（角色、名字「字段：值」、展开态、禁用态），里面的触发器合进它、不单独暴露：
 * 里面那个在手机上不响应激活，读屏停在它上面双击没有反应（WCAG 4.1.2）。
 */
export function TouchTrigger(props: { onPress: () => void; disabled?: boolean; block?: boolean; label?: string; expanded?: boolean; viewRef?: (node: ViewRef) => void; children?: JSX.Element }) {
  return (
    <View
      ref={(node: ViewRef) => props.viewRef?.(node)}
      disabled={props.disabled}
      role={props.label ? 'button' : undefined}
      accessible={props.label ? true : undefined}
      accessibilityLabel={props.label}
      accessibilityState={props.label ? { disabled: props.disabled === true, ...(props.expanded === undefined ? {} : { expanded: props.expanded }) } : undefined}
      onPress={() => {
        if (!props.disabled) props.onPress()
      }}
      // 整行模式：和桌面 Popover 宿主一样撑开，触发器的 flex-1 才有效
      class={props.block ? 'flex-1 min-w-0 self-stretch flex-row' : 'flex-row items-center'}
    >
      <If when={!!props.label} else={() => props.children}>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
          class={props.block ? 'flex-1 min-w-0 flex-row' : 'flex-row items-center'} style={{ pointerEvents: 'none' }}>
          {props.children}
        </View>
      </If>
    </View>
  )
}
