import { Text, View, computed, effect, signal, untracked } from 'nsh'
import type { ComboboxProps } from '../Combobox'
import type { ComboboxOption } from '../Combobox'
import { COMBOBOX_SEARCH_THRESHOLD } from '../Combobox'
import { uiText } from '../../text'
import { TEXT_SIZE } from '../textSize'
import { TouchGroup, TouchRow } from './list'
import { TouchSearchField } from './SearchField'
import { TouchSheet } from './Sheet'
import { ToneDot } from '../Tag'

export type TouchComboboxSheetProps = ComboboxProps & {
  open: boolean
  /** 面板标题：字段名 */
  title: string
}

const ROW_H = 48
const GROUP_TITLE_H = 26
const GROUP_GAP = 16
const PAD_TOP = 4
const PAD_BOTTOM = 12

function matches(option: ComboboxOption, q: string): boolean {
  if (!q) return true
  return option.label.toLowerCase().includes(q) || (option.keywords ?? []).some((k) => k.toLowerCase().includes(q))
}

/** 相邻同组的选项归一块（与桌面 Combobox 的组标题同一规则） */
function groupOf(options: readonly ComboboxOption[]): { title: string; options: ComboboxOption[] }[] {
  const out: { title: string; options: ComboboxOption[] }[] = []
  for (const option of options) {
    const last = out[out.length - 1]
    if (last && last.title === (option.group ?? '')) last.options.push(option)
    else out.push({ title: option.group ?? '', options: [option] })
  }
  return out
}

/**
 * 触控端的单选 / 多选：桌面 Combobox 的同一份 props，长成底部选择面板。
 * 单选点一行即交并关闭；多选逐行打勾，底部「清空 / 确认」，确认才提交，关闭放弃草稿。选项多于 10 个出搜索。
 * 列表平铺在面板上（不套圆角卡片），文字、分隔线与标题栏、搜索框对齐。
 */
export function TouchComboboxSheet(props: TouchComboboxSheetProps) {
  const query = signal('')
  const draft = signal<string[]>([...props.value])
  // 每次打开从当前值重来
  effect(() => {
    if (!props.open) return
    untracked(() => {
      query.set('')
      draft.set([...props.value])
    })
  })
  const searchable = () => props.searchable ?? props.options.length > COMBOBOX_SEARCH_THRESHOLD
  const groups = computed(() => {
    const q = query().trim().toLowerCase()
    return groupOf(props.options.filter((o) => matches(o, q)))
  })
  const height = () => {
    const g = groups()
    if (g.length === 0) return 96
    const rows = g.reduce((n, group) => n + group.options.length, 0)
    const titles = g.filter((group) => group.title).length
    return PAD_TOP + PAD_BOTTOM + rows * ROW_H + titles * GROUP_TITLE_H + (g.length - 1) * GROUP_GAP
  }
  const checked = (value: string) => (props.multiple ? draft() : props.value).includes(value)
  const finish = (values: string[]) => {
    if (props.onChange(values) === false) return
    props.onDone('select')
  }
  const press = (value: string) => {
    if (!props.multiple) return finish([value])
    const current = untracked(draft)
    draft.set(current.includes(value) ? current.filter((v) => v !== value) : [...current, value])
  }
  return (
    <TouchSheet
      testID={props.testID}
      open={props.open}
      onClose={() => props.onDone('cancel')}
      title={props.title}
      left={{ label: uiText('ui.common.cancel'), testID: `${props.testID}-cancel`, onPress: () => props.onDone('cancel') }}
      right={props.multiple ? { label: uiText('ui.select.apply_count', { value: draft().length }), testID: `${props.testID}-apply`, primary: true, onPress: () => finish(untracked(draft)) } : undefined}
      footer={props.multiple ? { label: uiText('ui.common.clear'), testID: `${props.testID}-clear`, disabled: draft().length === 0, onPress: () => draft.set([]) } : undefined}
      top={
        searchable() ? (
          <TouchSearchField testID={`${props.testID}-search`} placeholder={props.searchPlaceholder ?? uiText('ui.select.search_placeholder')} value={query()} onChange={(v) => query.set(v)} />
        ) : undefined
      }
      contentHeight={height()}
    >
      <If
        when={groups().length > 0}
        else={
          <View class="h-24 items-center justify-center">
            <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>{uiText('ui.select.no_options')}</Text>
          </View>
        }
      >
        <View class="pt-1 pb-3 gap-4">
          <Each of={groups()} key={(group) => group.title}>
            {(group) => (
              <TouchGroup plain title={group().title || undefined}>
                <Each of={group().options} key={(option) => option.value}>
                  {(option) => (
                    <TouchRow
                      testID={`${props.testID}-option-${option().value}`}
                      label={option().label}
                      leading={props.leading ? props.leading(option().value) : option().tone ? <ToneDot tone={option().tone!} /> : undefined}
                      trailing={props.trailing?.(option().value)}
                      checked={checked(option().value)}
                      checkRole={props.multiple ? 'checkbox' : 'radio'}
                      disabled={option().disabled}
                      onPress={() => press(option().value)}
                    />
                  )}
                </Each>
              </TouchGroup>
            )}
          </Each>
        </View>
      </If>
    </TouchSheet>
  )
}
