import { Text, View, signal } from 'nsh'
import { Button } from '../Button'
import { IconButton } from '../IconButton'
import { DropdownMenu } from '../DropdownMenu'
import type { MenuEntry } from '../menu'
import { uiText } from '../../text'
import { TEXT_SIZE } from '../textSize'

export type RowAction = {
  key: string
  label: string
  disabled?: boolean
  destructive?: boolean
  /** 返回 Promise 时按钮在它结束前不可再点 */
  run: () => void | Promise<unknown>
}

/** 网页版 splitActions：给了内联个数就严格切；没给是 3 个，只多出 1 个时全部内联 */
export function splitActions(actions: readonly RowAction[], inline?: number): { shown: RowAction[]; more: RowAction[] } {
  const limit = inline ?? (actions.length === 4 ? 4 : 3)
  return { shown: actions.slice(0, limit), more: actions.slice(limit) }
}

const textWidth = (text: string) => [...text].reduce((sum, ch) => sum + (ch.charCodeAt(0) > 255 ? 12 : 7), 0)

/** 「操作」列宽：本页各行内联按钮最宽的那一行，加「…」与左右留白 */
export function actionsWidth(lists: readonly RowAction[][], inline?: number): number {
  const widest = lists.reduce((max, actions) => {
    const { shown, more } = splitActions(actions, inline)
    const buttons = shown.reduce((sum, a) => sum + textWidth(a.label) + 16, 0) + Math.max(0, shown.length - 1) * 4
    return Math.max(max, buttons + (more.length ? 32 : 0))
  }, 0)
  return Math.max(72, widest + 24)
}

export const actionMenu = (actions: readonly RowAction[]): MenuEntry[] =>
  actions.map((a) => ({ label: a.label, disabled: a.disabled === true, destructive: a.destructive === true, onSelect: () => void a.run() }))

/** 行内操作：xs ghost 按钮（前景色文字、悬停出底色）。不用链接样式：「详情」「编辑」是应用内的命令，链接样式只给外部资源（NSH Design Guides「Button means application action; Link means external resource」，ADR 0027）；危险操作浅红底红字 */
function ActionButton(props: { action: RowAction; testID: string }) {
  const busy = signal(false)
  const press = () => {
    const result = props.action.run()
    if (result instanceof Promise) {
      busy.set(true)
      result.finally(() => busy.set(false)).catch(() => {})
    }
  }
  return (
    <Button
      testID={props.testID}
      accessibilityLabel={props.action.label}
      size="xs"
      variant={props.action.destructive === true ? 'destructive' : 'ghost'}
      disabled={props.action.disabled === true || busy()}
      onPress={press}
    >
      {props.action.label}
    </Button>
  )
}

/** 一行的操作：内联按钮 + 「…」收起其余 */
export function RowActionsCell(props: { actions: RowAction[]; inline?: number; testID: string }) {
  const parts = () => splitActions(props.actions, props.inline)
  return (
    <View class="flex-1 min-w-0 flex-row items-center gap-1">
      <Each of={parts().shown} key={(a) => a.key}>
        {(action) => <ActionButton action={action()} testID={`${props.testID}-${action().key}`} />}
      </Each>
      <If when={parts().more.length > 0}>
        <DropdownMenu
          items={() => actionMenu(parts().more)}
          trigger={(open) => <IconButton icon="more" size="xs" label={uiText('ui.common.more')} tooltip={open() ? null : undefined} pressed={open()} expanded={open()} testID={`${props.testID}-more`} />}
        />
      </If>
    </View>
  )
}

/** 勾选了行才出现：批量操作 · N 个被选中 · 取消；放在表格底栏左侧，与分页同一行 */
export function SelectionBar(props: { actions: RowAction[]; count: number; onClear: () => void; testID?: string }) {
  const id = () => props.testID ?? 'record-batch'
  return (
    <View testID={`${id()}-bar`} class="flex-1 min-w-0 flex-row items-center gap-2">
      <Text accessibilityLiveRegion="polite" testID={`${id()}-count`} class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>
        {uiText('ui.table.selected_count', { value: props.count })}
      </Text>
      <Each of={props.actions} key={(a) => a.key}>
        {(action) => (
          <Button testID={`${id()}-${action().key}`} size="sm" disabled={action().disabled === true} onPress={() => void action().run()}>
            {action().label}
          </Button>
        )}
      </Each>
      <Button testID={`${id()}-clear`} size="sm" variant="plain" onPress={props.onClear}>
        {uiText('ui.common.cancel')}
      </Button>
    </View>
  )
}
