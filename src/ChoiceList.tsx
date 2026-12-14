import { Text, View, cleanup, computed, signal } from 'nsh'
import { TEXT_SIZE } from './textSize'
import type { InputRef, ViewRef } from 'nsh'
import { Avatar } from './Avatar'
import { CheckRow } from './Choice'
import { themedGap } from './controlMetrics'
import { EmptyState } from './EmptyState'
import { Icon } from './Icon'
import { ListBox, ListRow } from './ListRow'
import { ScrollArea } from './ScrollArea'
import { SearchField } from './SearchField'
import { Tag } from './Tag'
import { uiText } from '../text'

export type ChoiceListOption = {
  value: string
  label: string
  description?: string
  /** 空串显示姓名头像，省略则不占头像位置。 */
  avatar?: string
  /** 头像按人取色的种子（Avatar colorSeed，如坐席 `agent:<id>`）；不给是中性色 */
  colorSeed?: string
  disabled?: boolean
}

export type ChoiceListProps = {
  options: readonly ChoiceListOption[]
  value: readonly string[]
  onChange: (value: string[]) => void
  /** single 单选、multiple 多选、tags 多选并显示已选标签。默认 single。 */
  mode?: 'single' | 'multiple' | 'tags'
  fallbackNames?: Readonly<Record<string, string>>
  placeholder: string
  emptyText: string
  loadingText?: string
  disabledText?: string
  heading?: string
  invalid?: boolean
  height?: number
  limit?: number
  testID?: string
}

/** 常驻的搜索选择列表。过滤只影响候选，每次选择直接回写表单。 */
export function ChoiceList(props: ChoiceListProps) {
  const keyword = signal('')
  const tags = () => props.mode === 'tags'
  const visible = computed(() => {
    const query = keyword().trim().toLowerCase()
    const matches = query ? props.options.filter((item) => item.label.toLowerCase().includes(query)) : props.options
    return props.limit === undefined ? matches : matches.slice(0, Math.max(0, props.limit))
  })
  const id = (suffix: string) => props.testID ? `${props.testID}-${suffix}` : undefined
  const label = (key: string) => props.options.find((o) => o.value === key)?.label ?? props.fallbackNames?.[key] ?? key
  const selected = (key: string) => props.value.includes(key)
  const toggle = (item: ChoiceListOption) => {
    if (item.disabled) return
    if (props.mode !== 'multiple' && !tags()) return props.onChange([item.value])
    props.onChange(selected(item.value) ? props.value.filter((key) => key !== item.value) : [...props.value, item.value])
  }
  let search: InputRef | undefined
  const buttons = new Map<string, ViewRef>()
  const remove = (key: string) => {
    const index = props.value.indexOf(key)
    const rest = props.value.filter((item) => item !== key)
    const candidates = [...rest.slice(index), ...rest.slice(0, index).reverse()]
    const next = candidates.find((value) => buttons.has(value) && !props.options.some((o) => o.value === value && o.disabled))
    props.onChange(rest)
    const target = (next && buttons.get(next)) || search
    target?.focus()
  }
  return (
    <View testID={props.testID} style={{ gap: themedGap(tags() ? 6 : 8) }} classList={{
      'rounded-(--r-detail-md) border p-1.5': tags(),
      'border-border': tags() && !props.invalid,
      'border-destructive': tags() && props.invalid === true,
    }}>
      <SearchField testID={id('search')} inputRef={(node) => (search = node)} value={keyword()}
        accessibilityLabel={props.placeholder} placeholder={props.placeholder} onChange={(next) => keyword.set(next)} />
      <If when={props.heading}>{(heading) => <Text class={`px-1 ${TEXT_SIZE.caption} text-muted-foreground`}>{heading()}</Text>}</If>
      <ScrollArea fade class={tags() ? undefined : 'rounded-(--r-detail-md) border'} classList={{
        'border-destructive': !tags() && props.invalid === true,
        'border-border': !tags() && !props.invalid,
      }} style={{ height: props.height ?? 220 }}>
        <If when={visible().length > 0} else={
          <If when={props.loadingText} else={<EmptyState size="sm" testID={id('empty')} title={props.emptyText} />}>
            {(text) => <View class={`h-16 items-center justify-center`}><Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{text()}</Text></View>}
          </If>
        }>
          <ListBox>
            <Each of={visible()} key={(item) => item.value}>
              {(item) => (
                <If when={tags()} else={
                  <ListRow testID={id(`item-${item().value}`)} title={item().label} subtitle={item().description}
                    selected={selected(item().value)} disabled={item().disabled} onPress={() => toggle(item())}
                    leading={item().avatar === undefined ? undefined : <Avatar name={item().label} src={item().avatar || undefined} colorSeed={item().colorSeed} size={22} />}
                    trailingWidth={props.disabledText ? 44 : 16}
                    trailing={item().disabled && props.disabledText
                      ? <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{props.disabledText}</Text>
                      : selected(item().value) ? <Icon name="check" size={14} color="selection-indicator" /> : undefined}
                  />
                }>
                  <View class="min-h-9 px-1 justify-center">
                    <CheckRow testID={id(`option-${item().value}`)} checked={selected(item().value)} disabled={item().disabled}
                      label={item().label} onChange={() => toggle(item())} />
                  </View>
                </If>
              )}
            </Each>
          </ListBox>
        </If>
      </ScrollArea>
      <If when={tags() && props.value.length > 0}>
        <View class="flex-row flex-wrap pt-1.5 border-t border-border" style={{ gap: themedGap(4, 2) }}>
          <Each of={[...props.value]} key={(key) => key}>
            {(key) => {
              const value = key()
              cleanup(() => buttons.delete(value))
              return <Tag testID={id(`tag-${value}`)} label={label(value)}
                removeLabel={uiText('ui.tag.remove', { label: label(value) })}
                onRemove={props.options.some((o) => o.value === value && o.disabled) ? undefined : () => remove(value)}
                removeRef={(node) => buttons.set(value, node)} />
            }}
          </Each>
        </View>
      </If>
    </View>
  )
}
