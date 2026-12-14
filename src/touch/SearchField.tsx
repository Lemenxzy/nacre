import { View } from 'nsh'
import type { InputRef } from 'nsh'
import { Input } from 'nsh/base'
import { controlHitSlop, fieldPadding } from '../controlMetrics'
import { Icon } from '../Icon'
import { IconButton } from '../IconButton'
import { uiText } from '../../text'
import { TouchSheetSurface } from './sheetSurface'

export type TouchSearchFieldProps = {
  value: string
  onChange: (value: string) => void
  testID?: string
  placeholder?: string
  inputRef?: (node: InputRef) => void
  onFocus?: () => void
  onBlur?: () => void
  /** 页面底为 plane 时可用 card 加强对比。选择面板里的搜索框跟随面板材质。 */
  surface?: 'secondary' | 'card'
}

/**
 * 手机搜索框（iOS UISearchBar 惯例，Ionic iOS、antd-mobile 同值）：可见默认高 36、圆角 12、16 字、16 放大镜，
 * 有字时右侧圆形清除钮。框上下各补 4 的点击区（点在框外缘也聚焦输入），整体仍够 44 的触控目标。
 * 桌面仍用 packages/ui 的 SearchField（28 高、12 字），这里只在手机路径上用（触控选择面板、会话列表、转接）。
 */
export function TouchSearchField(props: TouchSearchFieldProps) {
  const sheet = TouchSheetSurface()
  let input: InputRef | undefined
  return (
    <View hitSlop={controlHitSlop('sm')} onPress={() => input?.focus()} focusable={false}
      style={{ paddingLeft: fieldPadding('sm', 12) }}
      class="h-(--control-h-sm) pr-0.5 rounded-(--r-pill) flex-row items-center gap-(--control-gap-sm) border border-transparent focus-within:border-ring"
      classList={{ 'bg-card': !sheet && props.surface === 'card', 'bg-muted': sheet || props.surface !== 'card' }}>
      <Icon name="search" size={16} color="muted-foreground" />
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
        submitBehavior="blurAndSubmit"
        onChange={(e) => props.onChange(e.value)}
        onFocus={() => props.onFocus?.()}
        onBlur={() => props.onBlur?.()}
        class="flex-1 min-w-0 self-stretch text-m-body text-foreground placeholder:text-muted-foreground"
      />
      <If when={props.value}>
        <IconButton testID={props.testID ? `${props.testID}-clear` : undefined} icon="circle-x" size="xs" label={uiText('ui.common.clear')} onPress={() => props.onChange('')} />
      </If>
    </View>
  )
}
