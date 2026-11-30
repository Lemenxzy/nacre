import { Text, View } from 'nsh'
import type { JSX } from 'nsh'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import { TEXT_SIZE, TOUCH } from './textSize'

export type EmptyStateProps = {
  icon?: IconName
  /**
   * 插画：代替图标徽记放在标题上方（会话区欢迎页那种整块示意图）。插画是装饰，留在应用里画，库只管位置与间距；
   * 给了就不画 icon
   */
  illustration?: JSX.Element
  title: string
  description?: string
  action?: JSX.Element
  testID?: string
  /** md 整页（默认，撑满、上下等距居中）；sm 放在右栏分区、浮层、列表里——不撑满、边距小一档，图标块小一档。inline 只显示一行标题，放在还有其它内容的列表分区 */
  size?: 'inline' | 'sm' | 'md'
  class?: string
}

/**
 * 空态：图标徽记 + 标题 + 一句引导 + 可选动作，上下等距（放进卡片时不会底下空一大块，评审 B9）。
 * 图标徽记只有一层：淡品牌底（brand-subtle）圆角方块 + 品牌标记色图标，不叠描边、投影或第二层卡（一处装饰只用一种深度手段，
 * component-standard §15 D5；原先「淡底套白卡」的双层在 2026-11-27 用户审查里读成多出来的描边）
 */
export function EmptyState(props: EmptyStateProps) {
  const compact = () => props.size === 'sm'
  return (
    <If when={props.size === 'inline'} else={
      <View
        testID={props.testID}
        class={`items-center justify-center ${props.class ?? ''}`}
        classList={{ 'flex-1 px-6 py-10': !compact(), 'px-4 py-6': compact() }}
      >
        <If when={props.illustration}>
          <View testID={props.testID ? `${props.testID}-illustration` : undefined} classList={{ 'mb-6': !compact(), 'mb-4': compact() }}>
            {props.illustration}
          </View>
        </If>
        {/* 手机：只画一个次要色图标（iOS ContentUnavailableView、antd-mobile Empty 的克制做法），不套两层徽记块（2026-11-27 去 AI 味） */}
        <If when={TOUCH && !props.illustration ? props.icon : undefined}>
          {(name) => (
            <View testID={props.testID ? `${props.testID}-icon` : undefined} classList={{ 'mb-3': !compact(), 'mb-2': compact() }}>
              <Icon name={name()} size={compact() ? 28 : 40} color="text-tertiary" />
            </View>
          )}
        </If>
        <If when={!TOUCH && !props.illustration ? props.icon : undefined}>
          {(name) => (
            <View
              testID={props.testID ? `${props.testID}-icon` : undefined}
              class="bg-brand-subtle items-center justify-center"
              classList={{ 'w-12 h-12 mb-4 rounded-xl': !compact(), 'w-9 h-9 mb-3 rounded-lg': compact() }}
            >
              <Icon name={name()} size={compact() ? 16 : 22} color="selection-indicator" />
            </View>
          )}
        </If>
        <Text class="font-medium text-foreground text-center" classList={{ [TEXT_SIZE.body]: !compact(), [TEXT_SIZE.small]: compact() }}>
          {props.title}
        </Text>
        <If when={props.description}>
          <Text class="mt-1 max-w-[280px] text-muted-foreground text-center" classList={{ [TEXT_SIZE.small]: !compact() || TOUCH, [TEXT_SIZE.caption]: compact() && !TOUCH }}>
            {props.description}
          </Text>
        </If>
        <If when={props.action}>
          <View classList={{ 'mt-4': !compact(), 'mt-3': compact() }}>{props.action}</View>
        </If>
      </View>
    }>
      <Text testID={props.testID} class={`${TEXT_SIZE.small} text-muted-foreground ${props.class ?? ''}`}>{props.title}</Text>
    </If>
  )
}
