import { View } from 'nsh'
import type { InputRef } from 'nsh'
import { Input } from 'nsh/base'
import { controlHitSlop, fieldPadding } from '../controlMetrics'
import { Icon } from '../Icon'
import { IconButton } from '../IconButton'
import { uiText } from '../../text'
import { FLOAT_RING_CLASS, glassControlStyle } from '../surface'
import { TouchSheetSurface } from './sheetSurface'

export type TouchSearchFieldProps = {
  value: string
  onChange: (value: string) => void
  testID?: string
  placeholder?: string
  inputRef?: (node: InputRef) => void
  /** 出现时就聚焦并弹出键盘（专门的搜索页）；面板里的搜索框不要设，免得一打开就顶起键盘 */
  autoFocus?: boolean
  onFocus?: () => void
  onBlur?: () => void
  /** 页面底为 plane 时可用 card 加强对比；`glass` 是浮在内容上的玻璃胶囊（iOS 26 Liquid Glass，更早的系统退回半透明底 + 模糊），用在玻璃顶栏里。选择面板里的搜索框跟随面板材质。 */
  surface?: 'secondary' | 'card' | 'glass'
  /** 高度档：`sm` 36 用在面板和列表里；`md` 44 给整页搜索的顶栏（专门的搜索页，框是这一屏的主角） */
  size?: 'sm' | 'md'
}

/**
 * 手机搜索框（iOS UISearchBar 惯例，Ionic iOS、antd-mobile 同值）：可见默认高 36、圆角 12、16 字、16 放大镜，
 * 有字时右侧圆形清除钮。框上下各补 4 的点击区（点在框外缘也聚焦输入），整体仍够 44 的触控目标。
 * 桌面仍用 packages/ui 的 SearchField（28 高、12 字），这里只在手机路径上用（触控选择面板、会话列表、转接）。
 */
export function TouchSearchField(props: TouchSearchFieldProps) {
  const sheet = TouchSheetSurface()
  let input: InputRef | undefined
  const glass = () => !sheet && props.surface === 'glass'
  // 系统玻璃自带边缘，只在退回模糊的系统上补那圈 0.5pt 环（同 FLOAT_RING_CLASS）
  const glassRing = () => glass() && FLOAT_RING_CLASS !== ''
  // 玻璃款聚焦不换成品牌色描边（iOS 26 的玻璃搜索框只靠光标表示在输入，彩色粗边压在玻璃上很突兀）；实底款照旧
  const size = () => props.size ?? 'sm'
  return (
    <View hitSlop={controlHitSlop(size())} onPress={() => input?.focus()} focusable={false}
      ios={glass() ? { backdropMaterial: 'regular' } : undefined}
      style={{ paddingLeft: fieldPadding(size(), 12), ...(glass() ? glassControlStyle() : {}) }}
      class="pr-0.5 rounded-(--r-pill) flex-row items-center border"
      classList={{ 'h-(--control-h-sm) gap-(--control-gap-sm)': size() === 'sm', 'h-(--control-h-md) gap-(--control-gap-md)': size() === 'md', 'focus-within:border-ring': !glass(), 'bg-card': !sheet && props.surface === 'card', 'bg-muted': sheet || (props.surface !== 'card' && props.surface !== 'glass'), 'border-foreground/10': glassRing(), 'border-transparent': !glassRing() }}>
      <Icon name="search" size={size() === 'md' ? 18 : 16} color="muted-foreground" />
      <Input
        testID={props.testID}
        accessibilityLabel={props.placeholder ?? uiText('ui.common.search')}
        ref={(node) => {
          input = node
          props.inputRef?.(node)
        }}
        value={props.value}
        placeholder={props.placeholder ?? uiText('ui.common.search')}
        autoCorrect={false}
        autoFocus={props.autoFocus}
        submitBehavior="blurAndSubmit"
        onChange={(e) => props.onChange(e.value)}
        onFocus={() => props.onFocus?.()}
        onBlur={() => props.onBlur?.()}
        class="flex-1 min-w-0 self-stretch text-m-body text-foreground placeholder:text-text-tertiary"
      />
      <If when={props.value}>
        <IconButton testID={props.testID ? `${props.testID}-clear` : undefined} icon="circle-x" size="xs" label={uiText('ui.common.clear')} onPress={() => props.onChange('')} />
      </If>
    </View>
  )
}
