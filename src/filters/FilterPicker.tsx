import { Text, View, cleanup, createMotion, effect, keymap, signal, untracked } from 'nsh'
import { useActive } from '../Activity'
import { Badge } from '../Badge'
import { Button } from '../Button'
import { Combobox } from '../Combobox'
import { MENU_CURRENT_TEXT } from '../menuRow'
import { textTooltip, estimateTextWidth } from '../HelpTip'
import { Icon } from '../Icon'
import { IconButton } from '../IconButton'
import { Popover } from '../Popover'
import { FOCUS_RING_INSET, MOTION, POINTER, Swap } from '../motion'
import type { SwapMotion } from '../motion'
import { TRANSITION } from '../motionTokens'
import { TEXT_SIZE } from '../textSize'
import { uiText } from '../../text'
import { FieldEditor, colonOf, fieldEditorSurface, summarize } from './FilterChip'
import { splitValues } from './options'
import type { FilterField, FilterValues } from './types'

/** 选择器宽（Panelo dashboard-pages-14 的 w-64）；第二步的菜单类编辑器按同一宽度排 */
const PICKER_WIDTH = 256
/** 胶囊里值的限宽，超出截断、悬停看全文 */
const VALUE_MAX = 220

/** 胶囊中间的关系词（中日文单值不写关系词，op_is 为空串）：多选 / 树选了多项是「属于」，区间两端都有是「介于」，文本是「包含」；单边数值区间的 ≥ / ≤ 已写在值里，不再给关系词 */
export function filterOperator(field: FilterField, value: string): string {
  switch (field.type) {
    case 'multi':
    case 'tree':
      return splitValues(value).length > 1 ? uiText('ui.filter.op_any') : uiText('ui.filter.op_is')
    case 'dateRange':
    case 'dateTimeRange': {
      const [start = '', end = ''] = value.split(',')
      return start && start !== end ? uiText('ui.filter.op_between') : uiText('ui.filter.op_is')
    }
    case 'intRange': {
      const [min = '', max = ''] = value.split(',')
      return min && max ? uiText('ui.filter.op_between') : ''
    }
    case 'text':
      return field.summary || field.render ? uiText('ui.filter.op_is') : uiText('ui.filter.op_contains')
    default:
      return uiText('ui.filter.op_is')
  }
}

export type FilterCapsuleProps = {
  field: FilterField
  value: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onChange: (value: string | undefined) => void
  onRemove: () => void
  /** 挂载时播出现动效（用户刚加上的条件）；页面首屏已有的条件不播 */
  animateIn?: boolean
  testID?: string
}

/**
 * 一条生效的筛选条件：分段胶囊「字段 │ 关系 │ 值 │ ×」，各段之间留 1pt 透出底色的缝，整体一个圆角（参照 Panelo dashboard-pages-14）。
 * 字段、关系、值三段合成一个触发器，点开就地改值；× 单独一个停点。必填、只读的条件没有 ×。
 * 键盘：焦点在胶囊上时 Backspace / Delete 移除（同 FilterChip）。
 */
export function FilterCapsule(props: FilterCapsuleProps) {
  const id = props.field.key
  const testID = () => props.testID ?? `filter-chip-${id}`
  const hovered = signal(false)
  const removable = () => !props.field.required && props.field.disabled !== true
  const disabled = () => props.field.disabled === true
  const summary = () => (props.field.summary && props.value ? props.field.summary(props.value) : summarize(props.field, props.value))
  const operator = () => filterOperator(props.field, props.value)
  const hint = () => props.field.hint?.(props.value)
  const anchorWidth = signal(0)
  const motion = props.animateIn ? createMotion({ enter: MOTION.chipIn }) : null
  const surface = fieldEditorSurface(props.field)

  let offKeys: (() => void) | null = null
  const unbindKeys = () => {
    offKeys?.()
    offKeys = null
  }
  cleanup(unbindKeys)
  const active = useActive()
  effect(() => {
    if (!active()) unbindKeys()
  })
  const remove = () => {
    if (untracked(removable)) props.onRemove()
  }
  const onFocus = () => {
    unbindKeys()
    if (untracked(active)) offKeys = keymap.bind({ backspace: remove, delete: remove })
  }
  // 段的底：静止 secondary，值段悬停 secondary-hover，打开与按下 secondary-pressed（打开时不挂 hover：NSH 的 hover 是替换底色）
  const seg = 'h-full flex-row items-center px-2 bg-secondary'
  return (
    <View
      testID={`${testID()}-capsule`}
      class="shrink-0 max-w-full flex-row items-stretch h-(--control-h-sm) gap-px rounded-(--r-control-sm) overflow-hidden"
      style={motion?.style}
      onLayout={(e) => anchorWidth.set(e.bounds.size.width)}
    >
      <Popover
        open={props.open}
        onOpenChange={(open) => props.onOpenChange(open)}
        surface={surface === 'menu' ? 'menu' : 'card'}
        flush={surface !== 'date'}
        trigger={(state) => (
          <View
            ref={state.ref}
            role="button"
            testID={testID()}
            // 读屏同芯片：单值「字段：值」，有关系词时「字段 属于 值」
            accessibilityLabel={operator() ? `${props.field.label} ${operator()} ${summary()}` : `${props.field.label}${colonOf(props.field.label)}${summary()}`}
            accessibilityState={{ expanded: state.open(), disabled: disabled() }}
            focusable
            disabled={disabled()}
            onFocus={onFocus}
            onBlur={unbindKeys}
            onMouseEnter={() => hovered.set(true)}
            onMouseLeave={() => hovered.set(false)}
            class={`min-w-0 shrink flex-row items-stretch gap-px disabled:opacity-40 ${FOCUS_RING_INSET} ${POINTER}`}
          >
            <View class={seg}>
              <Text class={`${TEXT_SIZE.body} text-foreground`}>{props.field.label}</Text>
            </View>
            <If when={operator()}>
              <View class={seg}>
                <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{operator()}</Text>
              </View>
            </If>
            <View
              class={`${seg} min-w-0 shrink ${TRANSITION.color}`}
              classList={{
                'bg-secondary-pressed': state.open(),
                'bg-secondary-hover': !state.open() && hovered() && !disabled(),
              }}
            >
              {/* 限宽放在外层：只给 Text 写 max-w 时仍按全文宽度排版 */}
              <View class="shrink min-w-0" style={{ maxWidth: VALUE_MAX }}>
                <Text
                  class={`truncate ${TEXT_SIZE.body} font-medium text-foreground tabular-nums`}
                  tooltip={state.open() ? undefined : hint() ? textTooltip(hint()) : estimateTextWidth(summary()) > VALUE_MAX ? textTooltip(summary()) : undefined}
                >
                  {summary()}
                </Text>
              </View>
            </View>
          </View>
        )}
      >
        <FieldEditor
          field={props.field}
          value={props.value}
          onChange={(value) => props.onChange(value)}
          close={() => props.onOpenChange(false)}
          anchorWidth={Math.max(PICKER_WIDTH, anchorWidth())}
          testID={surface === 'date' ? `filter-date-${id}` : undefined}
        />
      </Popover>
      <If when={removable()}>
        <View
          role="button"
          testID={`filter-clear-${id}`}
          accessibilityLabel={uiText('ui.filter.remove', [props.field.label])}
          focusable
          onPress={remove}
          class={`w-7 items-center justify-center bg-secondary hover:bg-secondary-hover active:bg-secondary-pressed ${TRANSITION.color} ${FOCUS_RING_INSET} ${POINTER}`}
        >
          <Icon name="close" size={14} color="muted-foreground" />
        </View>
      </If>
    </View>
  )
}

export type FilterPickerProps = {
  /** 能从选择器里挑的字段（不含并进关键词框的文本字段） */
  fields: FilterField[]
  values: FilterValues
  /** 第二步编辑器改了值 */
  onValue: (key: string, value: string | undefined) => void
  /** 生效条件数，按钮上的计数 */
  count: number
  testID?: string
}

/**
 * 「筛选」按钮 + 两步选择器（参照 Panelo dashboard-pages-14）：一个浮层，第一步是可搜索的字段列表（已生效的打勾），
 * 选中后在同一个浮层里换成该字段的编辑器，顶部一行「‹ 字段名」回到第一步。步与步之间从来的方向滑入 8pt（150ms）。
 * 键盘：打开即在搜索框，↑↓ 走、⏎ 进下一步；Esc 收起；第二步的返回钮在 Tab 序列第一位。
 */
export function FilterPicker(props: FilterPickerProps) {
  const open = signal(false)
  const step = signal<string | null>(null)
  let dir: SwapMotion = 'next'
  const field = () => props.fields.find((f) => f.key === step()) ?? null
  const close = () => open.set(false)
  const go = (key: string) => {
    dir = 'next'
    step.set(key)
  }
  const back = () => {
    dir = 'prev'
    step.set(null)
  }
  const label = () => (props.count > 0 ? `${uiText('ui.filter.title')}, ${uiText('ui.filter.more_active', [props.count])}` : uiText('ui.filter.title'))
  return (
    <Popover
      open={open()}
      onOpenChange={(next) => {
        if (next) step.set(null)
        open.set(next)
      }}
      surface="menu"
      flush
      testID={props.testID ? `${props.testID}-panel` : 'filter-picker'}
      trigger={(state) => (
        <Button
          variant="outline"
          size="sm"
          icon="filter"
          testID={props.testID ?? 'filter-menu'}
          accessibilityLabel={label()}
          expanded={state.open()}
          pressed={state.open()}
          viewRef={state.ref}
        >
          <View class="flex-row items-center gap-1.5">
            <Text class={`${TEXT_SIZE.small} font-medium text-foreground`}>{uiText('ui.filter.title')}</Text>
            <Badge testID="filter-menu-count" variant="soft" tone="neutral" count={props.count} label={uiText('ui.filter.more_active', [props.count])} />
          </View>
        </Button>
      )}
    >
      <Swap value={step()} motion={() => dir}>
        <If
          when={field()}
          else={
            <Combobox
              testID="filter-fields"
              options={props.fields.map((f) => ({ value: f.key, label: f.label, keywords: [f.key], disabled: f.disabled === true }))}
              value={props.fields.filter((f) => !!props.values[f.key]).map((f) => f.key)}
              searchable
              searchPlaceholder={uiText('ui.filter.search_fields')}
              accessibilityLabel={uiText('ui.filter.title')}
              minWidth={PICKER_WIDTH}
              // 自定义行只为给每个字段一个稳定的 testID（filter-field-<key>）；外观同默认行：13 号字、截断、当前行跟着变色
              renderOption={(option) => (
                <Text testID={`filter-field-${option.value}`} class={`flex-1 min-w-0 truncate ${TEXT_SIZE.body} text-popover-foreground ${MENU_CURRENT_TEXT}`}>
                  {option.label}
                </Text>
              )}
              onChange={(values) => {
                const key = values[0]
                if (key) go(key)
                return false
              }}
              onDone={(reason) => {
                if (reason !== 'select') close()
              }}
            />
          }
        >
          {(picked) => (
            <View testID={`filter-step-${picked().key}`} style={{ minWidth: PICKER_WIDTH }}>
              <View class="h-9 flex-row items-center gap-1 pl-1 pr-3 border-b border-border">
                <IconButton icon="chevron-left" size="xs" testID="filter-step-back" label={uiText('ui.filter.back')} onPress={back} />
                <Text class={`flex-1 truncate ${TEXT_SIZE.small} font-medium text-foreground`}>{picked().label}</Text>
              </View>
              {/* 日期是内容卡，内缩 12（同 FilterChip 的非 flush 浮层）；菜单类与小表单的内缩由编辑器自己给 */}
              <View class={fieldEditorSurface(picked()) === 'date' ? 'p-3' : ''}>
                <FieldEditor
                  field={picked()}
                  value={props.values[picked().key] ?? ''}
                  onChange={(value) => props.onValue(picked().key, value)}
                  close={close}
                  anchorWidth={PICKER_WIDTH}
                />
              </View>
            </View>
          )}
        </If>
      </Swap>
    </Popover>
  )
}
