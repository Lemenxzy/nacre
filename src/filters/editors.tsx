import { List, Text, View, computed, signal, untracked } from 'nsh'
import type { JSX } from 'nsh'
import { FIELD_INPUT } from '../surface'
import { Input } from 'nsh/base'
import { Combobox } from '../Combobox'
import { Button } from '../Button'
import { CheckMark } from '../Checkbox'
import { Icon } from '../Icon'
import { FOCUS_RING, POINTER } from '../motion'
import { scrollbarTheme } from '../scrollbar'
import { toast } from '../toastStore'
import { uiText } from '../../text'
import { checkStates, splitValues, toggleNode, treeIndex } from './options'
import type { CheckState } from './options'
import type { FilterField } from './types'
import { TRANSITION } from '../motionTokens'
import { TEXT_SIZE } from '../textSize'

export type EditorProps = {
  field: FilterField
  value: string
  onChange: (value: string | undefined) => void
  onDone: () => void
  anchorWidth?: number
  /** 编辑器根节点的 testID，默认 `filter-editor-${field.key}`；多选的「应用」「清空」在它后面加 `-apply` / `-clear` */
  testID?: string
}

// Input sm 28：1pt input 边，焦点 border-ring + 3pt ring/50（tokens §3）
const INPUT_CLASS = `h-(--control-h-sm) px-(--field-px-sm) ${TEXT_SIZE.small} text-foreground ${FIELD_INPUT}`

/** 多选：同一浮层里搜索（多于 10 项才出）+ 勾选列表，「应用」才生效 */
export function MultiEditor(props: EditorProps) {
  return (
    <Combobox
      testID={props.testID ?? `filter-editor-${props.field.key}`}
      multiple
      options={(props.field.options ?? []).filter((o) => o.value)}
      value={splitValues(props.value)}
      onChange={(values) => {
        if (props.field.maxSelected !== 0 && overLimit(values, props.field.maxSelected ?? MAX_SELECTED)) return false
        props.onChange(values.join(',') || undefined)
      }}
      onDone={props.onDone}
      searchPlaceholder={props.field.searchPlaceholder}
      accessibilityLabel={props.field.label}
      anchorWidth={props.anchorWidth}
    />
  )
}

const SEARCH_THRESHOLD = 10
const TREE_ROW = 32
const TREE_MAX_HEIGHT = 264
export const MAX_SELECTED = 50

/** 选太多时提示并拒绝（网页版单个筛选条件最多 50 项） */
function overLimit(values: readonly string[], max: number): boolean {
  if (values.length <= max) return false
  toast.show({ kind: 'warning', message: uiText('ui.filter.max_reached', [max]) })
  return true
}

type TreeRowProps = { testID: string; label: string; checked: boolean; mixed: boolean; depth: number; muted?: boolean; lane: boolean; onToggle: () => void; fold?: JSX.Element }

function TreeRow(props: TreeRowProps) {
  return (
    <View class="h-(--menu-item-h) mx-1.5 pr-2 rounded-(--r-menu-item) flex-row items-center gap-2 hover:bg-highlight" style={{ paddingLeft: 8 + props.depth * 16 }}>
      <View
        role="checkbox"
        testID={props.testID}
        accessibilityLabel={props.label}
        accessibilityState={{ checked: props.mixed ? 'mixed' : props.checked }}
        onPress={props.onToggle}
        class={`flex-1 min-w-0 self-stretch flex-row items-center gap-2 rounded-sm ${FOCUS_RING} ${POINTER}`}
      >
        <CheckMark checked={props.checked} mixed={props.mixed} />
        <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.body}`} classList={{ 'text-popover-foreground': !props.muted, 'text-muted-foreground': props.muted === true }}>
          {props.label}
        </Text>
      </View>
      <If when={props.lane}>
        <View class="w-4 h-4 items-center justify-center">{props.fold}</View>
      </If>
    </View>
  )
}

/** 树形多选（网页版 DataTreeSelect），骨架与 Combobox 一致：搜索栏（选项多于 10 个才出）· 32 行高列表（首行全选）· 底部「清空 / 应用」；
 * 行内是勾选框、名称、行尾 16 的展开箭头列（同菜单子级箭头放右，文字左缘对齐触发器），间距都是 8，每层缩进 16；父节点半选；改动先落草稿，「应用」才生效 */
export function TreeEditor(props: EditorProps) {
  const index = computed(() => treeIndex(props.field.options))
  const branched = () => index().branches.size > 0
  const draft = signal<string[]>(splitValues(props.value))
  const query = signal('')
  const collapsed = signal<Set<string>>(new Set())
  const states = computed(() => checkStates(index(), new Set(draft())))
  const state = (value: string) => states().get(value) ?? 'off'
  const matches = computed(() => {
    const q = query().trim().toLowerCase()
    if (!q) return null
    const { items, parentOf } = index()
    const hit = new Set<string>()
    for (const o of items) {
      if (!o.label.toLowerCase().includes(q)) continue
      let value: string | undefined = o.value
      while (value && !hit.has(value)) {
        hit.add(value)
        value = parentOf.get(value)
      }
    }
    return hit
  })
  const visible = computed(() => {
    const { items } = index()
    const hit = matches()
    if (hit) return items.filter((o) => hit.has(o.value))
    const out: typeof items = []
    let skipBelow = Infinity
    for (const o of items) {
      if (o.depth > skipBelow) continue
      skipBelow = Infinity
      out.push(o)
      if (collapsed().has(o.value)) skipBelow = o.depth
    }
    return out
  })
  const visibleLeaves = computed(() => {
    const { subtree, branches } = index()
    const leaves = new Set<string>()
    for (const o of visible()) for (const v of subtree.get(o.value) ?? []) if (!branches.has(v)) leaves.add(v)
    return [...leaves]
  })
  const allState = computed<CheckState>(() => {
    const leaves = visibleLeaves()
    const count = leaves.filter((leaf) => state(leaf) === 'on').length
    return leaves.length > 0 && count === leaves.length ? 'on' : count > 0 ? 'mixed' : 'off'
  })
  const toggle = (value: string) => draft.set(toggleNode(untracked(index), untracked(draft), value, untracked(() => state(value)) !== 'on'))
  const toggleAll = () => {
    const leaves = untracked(visibleLeaves)
    const drop = new Set(leaves)
    draft.set(untracked(allState) === 'on' ? untracked(draft).filter((v) => !drop.has(v)) : [...new Set([...untracked(draft), ...leaves])])
  }
  const flip = (value: string) =>
    collapsed.update((set) => {
      const next = new Set(set)
      if (next.has(value)) next.delete(value)
      else next.add(value)
      return next
    })
  const folded = (value: string) => collapsed().has(value) && !matches()
  const apply = () => {
    if (props.field.maxSelected !== 0 && overLimit(draft(), props.field.maxSelected ?? MAX_SELECTED)) return
    props.onChange(draft().join(',') || undefined)
    props.onDone()
  }
  return (
    <View testID={props.testID ?? `filter-editor-${props.field.key}`} class="w-[280px]">
      <If when={index().items.length > SEARCH_THRESHOLD}>
        <View class="flex-row items-center gap-2 h-9 px-3 border-b border-border">
          <Icon name="search" size={14} color="muted-foreground" />
          <Input
            testID={`filter-search-${props.field.key}`}
            autoFocus
            value={query()}
            onChange={(e) => query.set(e.value)}
            placeholder={props.field.searchPlaceholder ?? uiText('ui.select.search_placeholder')}
            class={`flex-1 ${TEXT_SIZE.body} text-foreground placeholder:text-muted-foreground`}
          />
        </View>
      </If>
      <If
        when={visible().length > 0}
        else={<Text class={`h-8 px-3 leading-8 ${TEXT_SIZE.small} text-muted-foreground`}>{uiText('ui.select.no_options')}</Text>}
      >
        <List
          scrollbar={scrollbarTheme()}
          each={visible()}
          keyExtractor={(o) => o.value}
          estimatedItemSize={TREE_ROW}
          contentClass="py-1.5"
          style={{ height: Math.min(TREE_MAX_HEIGHT, (visible().length + 1) * TREE_ROW + 12) }}
          header={
            <TreeRow
              testID={`filter-tree-all-${props.field.key}`}
              label={uiText('ui.common.select_all')}
              checked={allState() === 'on'}
              mixed={allState() === 'mixed'}
              depth={0}
              muted
              lane={branched()}
              onToggle={toggleAll}
            />
          }
        >
          {(o) => (
            <TreeRow
              testID={`filter-tree-${o().value}`}
              label={o().label}
              checked={state(o().value) === 'on'}
              mixed={state(o().value) === 'mixed'}
              depth={o().depth}
              lane={branched()}
              onToggle={() => toggle(o().value)}
              fold={
                index().branches.has(o().value) ? (
                  <View
                    role="button"
                    testID={`filter-tree-fold-${o().value}`}
                    accessibilityLabel={uiText(folded(o().value) ? 'ui.common.expand' : 'ui.common.collapse')}
                    accessibilityState={{ expanded: !folded(o().value) }}
                    hitSlop={4}
                    onPress={() => flip(o().value)}
                    class={`w-4 h-4 items-center justify-center rounded-sm ${TRANSITION.color} hover:bg-hover-tint active:bg-selected-tint ${FOCUS_RING} ${POINTER}`}
                  >
                    <Icon name={folded(o().value) ? 'chevron-right' : 'chevron-down'} size={12} color="muted-foreground" />
                  </View>
                ) : undefined
              }
            />
          )}
        </List>
      </If>
      <View class="flex-row justify-end gap-2 px-2 py-2 border-t border-border">
        <Button testID={`filter-tree-clear-${props.field.key}`} variant="ghost" size="sm" onPress={() => draft.set([])}>
          {uiText('ui.common.clear')}
        </Button>
        <Button testID={`filter-apply-${props.field.key}`} variant="primary" size="sm" onPress={apply}>
          {uiText('ui.common.apply')}
        </Button>
      </View>
    </View>
  )
}

const digitsOnly = (text: string) => text.replace(/[^\d]/g, '')

/** 数字区间：最小值、最大值两个数字框，回车或「确定」生效 */
export function RangeEditor(props: EditorProps) {
  const [min0 = '', max0 = ''] = props.value.split(',')
  const min = signal(min0)
  const max = signal(max0)
  const commit = () => {
    props.onChange(min() || max() ? `${min()},${max()}` : undefined)
    props.onDone()
  }
  return (
    <View testID={props.testID ?? `filter-editor-${props.field.key}`} class="flex-row items-center gap-2">
      <Input
        testID={`filter-min-${props.field.key}`}
        autoFocus
        value={min()}
        placeholder={uiText('ui.number_range.min')}
        onChange={(e) => min.set(digitsOnly(e.value))}
        onSubmit={commit}
        class={`w-[88px] ${INPUT_CLASS} tabular-nums`}
      />
      <Text class={`${TEXT_SIZE.small} text-text-tertiary`}>–</Text>
      <Input
        testID={`filter-max-${props.field.key}`}
        value={max()}
        placeholder={uiText('ui.number_range.max')}
        onChange={(e) => max.set(digitsOnly(e.value))}
        onSubmit={commit}
        class={`w-[88px] ${INPUT_CLASS} tabular-nums`}
      />
      <Button testID={`filter-apply-${props.field.key}`} size="sm" variant="primary" onPress={commit}>
        {uiText('ui.common.apply')}
      </Button>
    </View>
  )
}

/** 文本 / 整数：回车生效，整数只收数字 */
export function TextEditor(props: EditorProps) {
  const draft = signal(props.value)
  const numeric = props.field.type === 'int'
  const commit = () => {
    props.onChange(draft().trim() || undefined)
    props.onDone()
  }
  return (
    <Input
      testID={props.testID ?? `filter-editor-${props.field.key}`}
      autoFocus
      value={draft()}
      placeholder={props.field.label}
      onChange={(e) => draft.set(numeric ? digitsOnly(e.value) : e.value)}
      onSubmit={commit}
      onBlur={() => props.onChange(draft().trim() || undefined)}
      class={`w-[220px] ${INPUT_CLASS}`}
    />
  )
}
