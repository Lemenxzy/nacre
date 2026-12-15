import { TOUCH } from '../textSize'
import { View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Button } from '../Button'
import { animateLayout } from '../motion'

export type ChatCollapsibleMessageProps = {
  /** 是否展开（受控：应用按消息 key 记住，列表复用格子时不丢） */
  open: boolean
  onOpenChange: (open: boolean) => void
  /** 收起时最多露出的高度（pt），默认 240（约 12 行正文）；内容不超过它就不出「展开」 */
  maxHeight?: number
  /** 「展开全文」 */
  showMoreLabel: string
  /** 「收起」 */
  showLessLabel: string
  /** 根节点；切换钮是 `${testID}-toggle` */
  testID?: string
  /** 正文（纯文本或 Markdown 视图）；不放图片与附件 */
  children: JSX.Element
}

/**
 * 长消息折叠（coss ChatCollapsibleMessage）：超过 maxHeight 的正文收起时裁到这个高度，下面一枚「展开全文」；
 * 按渲染后的实际高度判断，不截断 Markdown 源（链接、代码块不会被切坏）。展开 / 收起走布局动画，减少动态效果时直接落位
 */
export function ChatCollapsibleMessage(props: ChatCollapsibleMessageProps) {
  const limit = () => props.maxHeight ?? 240
  /** 正文排完的自然高度 */
  const natural = signal(0)
  const overflowing = () => natural() > limit() + 1
  const toggle = () => {
    animateLayout('spatial')
    props.onOpenChange(!props.open)
  }
  return (
    <View testID={props.testID} class="items-start">
      <View class="self-stretch overflow-hidden" style={{ maxHeight: overflowing() && !props.open ? limit() : undefined }}>
        <View class="shrink-0" onLayout={(e) => natural.set(e.bounds.size.height)}>
          {props.children}
        </View>
      </View>
      <If when={overflowing()}>
        {/* 说明色 + 上下箭头：静止就看得出是可点的切换、不像紧接着的正文；不用品牌色（应用内操作不占强调色，design-system §4.3）。
            两端都用 inline：没有左右内边距，文字和正文共用左边；触控端 inline 自带 44pt 最小点击高度 */}
        <Button
          testID={props.testID ? `${props.testID}-toggle` : undefined}
          variant="subtle"
          size="inline"
          class={TOUCH ? '' : 'mt-1'}
          trailingIcon={props.open ? 'chevron-up' : 'chevron-down'}
          expanded={props.open}
          onPress={toggle}
        >
          {props.open ? props.showLessLabel : props.showMoreLabel}
        </Button>
      </If>
    </View>
  )
}
