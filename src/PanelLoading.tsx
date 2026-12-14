import { Text, View, createMotion } from 'nsh'
import { uiText } from '../text'
import { Icon } from './Icon'
import { MOTION } from './motion'
import { delayed } from './Skeleton'
import { TEXT_SIZE } from './textSize'

export type PanelLoadingProps = {
  /** 文字，缺省为当前语言的「加载中…」。 */
  label?: string
  /** 根节点的测试标识。 */
  testID?: string
  /** 补充布局类。 */
  class?: string
}

/**
 * 右栏分区、详情面板的加载态：一个 16 的 loader 加一行次要色小字，水平居中，
 * 位置与 EmptyState size="sm"（无图标）的标题行重合，加载换空态时不跳。
 * 挂上 300ms 内什么都不画，之后淡入：接口很快返回就不闪。
 */
export function PanelLoading(props: PanelLoadingProps) {
  const shown = delayed(() => true)
  return (
    <View testID={props.testID} accessibilityLabel={props.label || uiText('ui.panel_loading.label')} accessibilityState={{ busy: true }} class={`items-center justify-center px-4 py-6 ${props.class ?? ''}`}>
      <If when={shown()}>
        <FadeIn label={props.label} />
      </If>
    </View>
  )
}

function FadeIn(props: { label?: string }) {
  const motion = createMotion({ enter: MOTION.fadeIn })
  return (
    <View style={motion.style} class="min-h-5 flex-row items-center gap-1.5">
      <Icon name="loader" size={16} color="text-tertiary" />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{props.label || uiText('ui.panel_loading.label')}</Text>
    </View>
  )
}
