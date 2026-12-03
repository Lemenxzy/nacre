import { FLOAT_RING_CLASS, glassControlStyle } from '../surface'
import { Scroll, Text, View, effect, safeArea, signal, token, windowSize } from 'nsh'
import { Sheet } from 'nsh/base'
import type { JSX, ViewRef } from 'nsh'
import { Button } from '../Button'
import { IconButton } from '../IconButton'
import type { TouchNavigationAction } from './Navigation'
import { scrollbarTheme } from '../scrollbar'
import { FOCUS_RING } from '../motion'
import { ToastLayer } from './Toast'
import { present, slot } from '../slot'

export type TouchSheetAction = TouchNavigationAction

export type TouchSheetProps = {
  open: boolean
  onClose: () => void
  title: string
  testID?: string
  left?: TouchSheetAction
  right?: TouchSheetAction
  /** 底部确认按钮左边的次要操作（多选的「清空」）；只在 right 是 primary 时出现 */
  footer?: TouchSheetAction
  /** 列表上方固定不滚的一行（搜索框） */
  top?: JSX.Element
  /** 首次显示时的列表高度估算。布局完成后使用实际内容高度，整张面板最高为屏高的 85%。 */
  contentHeight: number
  children?: JSX.Element
}

const HEADER_H = 52
const GRABBER_H = 20

/**
 * 触控端的选择面板外壳（iOS 表单弹层惯例）：底部弹出、按内容定高，标题栏保留取消或返回，多选的确认操作固定在底部；
 * 列表上方可放一行搜索；面板底是 plane，列表是其上的分组卡片。
 * 不用多档 detents：多档时面板按最大档排版、小档下沉，滚动视口够不到底（FINDINGS 98）。
 */
export function TouchSheet(props: TouchSheetProps) {
  const top = slot(() => props.top)
  const measured = signal(0)
  const secondary = () => !!props.right && !props.right.primary
  effect(() => { if (!props.open) measured.set(0) })
  // iOS 26：有关闭钮时不画拖拽条（下滑照样能关），顶部只留一个关闭入口；左上是返回（级联）时保留拖拽条提示可下滑
  const grabber = () => !props.left || !!props.left.back
  const maxBody = () => windowSize().height * 0.85 - HEADER_H - (grabber() ? GRABBER_H : 0)
    - (present(top()) ? 56 : 0) - (props.right?.primary ? Number(token('control-h-md')) + 25 : 0) - safeArea().bottom
  const bodyHeight = () => Math.min(measured() || props.contentHeight, Math.max(48, maxBody()))
  return (
    <Sheet
      open={props.open}
      onOpenChange={(e) => {
        if (!e.open) props.onClose()
      }}
      grabber={grabber()}
      grabberClass={`self-center w-9 h-1 mt-2 mb-1 rounded-full bg-control-border/60 ${FOCUS_RING}`}
      grabberAccessibilityLabel={props.title}
      closeOnSwipe
      accessibilityLabel={props.title}
      // 面板与列表同底（card），列表平铺不套圆角卡片，文字与分隔线和标题栏、搜索框对齐
      // scale-allow: iOS 表单弹层的上圆角
      // iOS 26 的底部面板顶角约 32（Konsta UI v5 同值），连续曲率
      // 面是玻璃（iOS 26 系统 Liquid Glass，更早的系统退回半透明底 + 背景模糊），背后有 scrim 压着，列表仍好读
      popupClass={`rounded-t-4xl ${FLOAT_RING_CLASS}`}
      popupStyle={{ borderCurve: 'continuous', ...glassControlStyle() }}
      // 遮罩用 scrim（浅 40% / 深 50%，Ionic、Vaul、HIG）：桌面 overlay 的 10% 在手机上压不住底下的内容
      backdropClass="bg-scrim"
    >
      <View testID={props.testID}>
        {/* 标题居中（iOS 表单弹层惯例）：标题铺满整行、两侧让出操作区，按钮叠在它上面，左右按钮多少都不挪标题 */}
        <View class="relative h-13 px-4 flex-row items-center gap-2">
          <View class="absolute inset-y-0 items-center justify-center" style={{ pointerEvents: 'none' }}
            classList={{ 'inset-x-14': !secondary(), 'inset-x-28': secondary() }}>
            <Text role="header" class="max-w-full truncate text-m-title font-semibold text-foreground">{props.title}</Text>
          </View>
          <If when={props.left?.back}>
            <IconButton testID={props.left?.testID} icon="chevron-left" size="md" label={props.left?.label ?? ''}
              disabled={props.left?.disabled} onPress={() => props.left?.onPress()} />
          </If>
          <View class="flex-1" />
          <If when={props.right && !props.right.primary}>
            <Button testID={props.right?.testID} variant="subtle" size="md" disabled={props.right?.disabled}
              onPress={() => props.right?.onPress()}>{props.right?.label}</Button>
          </If>
          <If when={props.left && !props.left.back}>
            {/* 关闭：灰底圆钮（iOS 系统弹层同款），比裸图标更像「可点」 */}
            <IconButton testID={props.left?.testID} icon="close" size="xs" variant="secondary" round iconColor="muted-foreground"
              label={props.left?.label ?? ''} disabled={props.left?.disabled} onPress={() => props.left?.onPress()} />
          </If>
        </View>
        <If when={present(top())}>
          <View class="h-14 px-4 justify-center">{top() as JSX.Element}</View>
        </If>
        <Scroll testID={props.testID ? `${props.testID}-body` : undefined} keyboardShouldPersistTaps="handled"
          scrollbar={scrollbarTheme()} style={{ height: bodyHeight() }}>
          <View class="shrink-0" onLayout={(e) => { if (e.bounds.size.height > 0) measured.set(e.bounds.size.height) }}>
            {props.children}
          </View>
        </Scroll>
        <If when={props.right?.primary}>
          <View class="px-4 py-3 border-t border-border flex-row gap-3">
            <If when={props.footer}>
              <Button testID={props.footer?.testID} class="flex-1" size="md" variant="secondary" disabled={props.footer?.disabled}
                onPress={() => props.footer?.onPress()}>{props.footer?.label}</Button>
            </If>
            <Button testID={props.right?.testID} class="flex-[2]" size="md" variant="primary" disabled={props.right?.disabled}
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
