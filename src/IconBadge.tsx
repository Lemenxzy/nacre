import { View } from 'nsh'
import { controlHeight, controlIcon, themedRadius } from './controlMetrics'
import { Icon } from './Icon'
import type { ColorToken, IconName, IconRender } from './Icon'

export type IconBadgeTone = 'neutral' | 'success' | 'warning' | 'destructive'
export type IconBadgeProps = {
  icon: IconName | IconRender
  tone?: IconBadgeTone
  /**
   * 按控件档位命名（component-standard §2）：xs 是 24pt 底座和 14pt 图标，md（默认）/ lg 分别是 32 / 36pt 底座与 16pt 图标。
   * `'sm'` 是 xs 的旧名（已弃用，改用 xs），仍可用、效果相同
   * @default 'md'
   */
  size?: 'xs' | 'md' | 'lg' | 'sm'
  round?: boolean
  /** 与文字并排时作装饰；独立表达含义时给读屏名 */
  label?: string
  class?: string
  testID?: string
}

const COLORS: Record<IconBadgeTone, { fill: string; icon: ColorToken }> = {
  neutral: { fill: 'bg-muted', icon: 'muted-foreground' },
  success: { fill: 'bg-success/10', icon: 'success-text' },
  warning: { fill: 'bg-warning/10', icon: 'warning-text' },
  destructive: { fill: 'bg-destructive/10', icon: 'destructive-text' },
}

const SIZES = { xs: 24, md: 32, lg: 36 } as const
/** 旧名 sm 归到 xs */
const sizeOf = (size: IconBadgeProps['size']): keyof typeof SIZES => (size === 'sm' ? 'xs' : size ?? 'md')

/** 列表行首的类型图标。父行负责交互，徽记本身不进入键盘焦点序列。 */
export function IconBadge(props: IconBadgeProps) {
  const size = () => sizeOf(props.size)
  const side = () => controlHeight(size(), SIZES[size()])
  const colors = () => COLORS[props.tone ?? 'neutral']
  const glyph = {
    get size() { return controlIcon(size(), size() === 'xs' ? 14 : 16) },
    get color() { return colors().icon },
  }
  return (
    <View testID={props.testID} accessible={props.label !== undefined} accessibilityLabel={props.label}
      style={{ width: side(), height: side(), borderRadius: props.round ? undefined : themedRadius(10, size()) }}
      class={`shrink-0 items-center justify-center ${props.round ? 'rounded-full' : ''} ${colors().fill} ${props.class ?? ''}`}>
      <If when={typeof props.icon === 'string' ? props.icon : undefined}>{(name) => <Icon name={name()} size={glyph.size} color={glyph.color} />}</If>
      <If when={typeof props.icon === 'function' ? props.icon : undefined}>{(render) => render()(glyph)}</If>
    </View>
  )
}
