import { Text, View, computed, signal, token } from 'nsh'
import { ColumnSettingsButton, FilterBar, QueryTable, TEXT_SIZE } from 'nacre'
import type { ColumnSettings, FilterField, FilterValues, QueryColumn, TableDensity } from 'nacre'
import { tx } from '../i18n'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `${tx('客户', 'Customer', '顧客', '客戶')} ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? tx('已完结', 'Closed', '完了', '已完結') : tx('处理中', 'In progress', '対応中', '處理中'),
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: tx('工单号', 'Ticket no.', 'チケット番号', '工單號'), width: 96 },
  { key: 'customer', title: tx('客户', 'Customer', '顧客', '客戶'), width: 140 },
  { key: 'status', title: tx('状态', 'Status', 'ステータス', '狀態'), width: 96 },
  { key: 'minutes', title: tx('时长（分）', 'Duration (min)', '時間（分）', '時長（分）'), width: 96, numeric: true },
]

export function TableUsage() {
  return (
    <View class="rounded-xl border border-border overflow-hidden" style={{ height: 6 * Number(token('control-h-lg')) + 6 }}>
      <QueryTable columns={columns()} rows={rows().slice(0, 5)} testID="doc-table-usage" />
    </View>
  )
}

export function TableRowActions() {
  const last = signal('')
  const data = rows().slice(0, 5)
  const assign = tx('分配', 'Assign', '割り当て', '分配')
  return (
    <View class="gap-2">
      <View class="rounded-xl border border-border overflow-hidden" style={{ height: 6 * Number(token('control-h-lg')) + 6 }}>
        <QueryTable
          columns={columns()}
          rows={data}
          rowActions={(row) => [
            { key: 'detail', label: tx('详情', 'Details', '詳細', '詳情'), run: () => last.set(`${tx('详情', 'Details', '詳細', '詳情')} ${row.id}`) },
            { key: 'assign', label: assign, run: () => last.set(`${assign} ${row.id}`) },
          ]}
          inlineActions={1}
          selection={{ actions: (selected) => [{ key: 'assign', label: assign, run: () => last.set(`${assign} ${selected.map((row) => row.id).join(', ')}`) }] }}
          testID="doc-table-actions"
        />
      </View>
      <If when={last()}>{(result) => <Text accessibilityLiveRegion="polite" class={`${TEXT_SIZE.small} text-muted-foreground`}>{result()}</Text>}</If>
    </View>
  )
}

export function TablePaged() {
  const page = signal(1)
  const pageSize = 10
  const data = rows()
  const fields: FilterField[] = [{
    key: 'status', type: 'select', label: tx('状态', 'Status', 'ステータス', '狀態'),
    options: [
      { value: 'open', label: tx('处理中', 'In progress', '対応中', '處理中') },
      { value: 'closed', label: tx('已完结', 'Closed', '完了', '已完結') },
      { value: 'withdrawn', label: tx('已撤回', 'Withdrawn', '取り下げ', '已撤回') },
    ],
  }]
  const values = signal<FilterValues>({})
  const filtered = computed(() => data.filter((row) => !values().status || row.statusKey === values().status))
  const setFilters = (next: FilterValues) => {
    values.set(next)
    page.set(1)
  }
  return (
    <View class="h-105 rounded-xl border border-border overflow-hidden">
      <FilterBar mode="collapsed" inset fields={fields} values={values()} onChange={setFilters} />
      <QueryTable
        columns={columns()}
        rows={filtered().slice((page() - 1) * pageSize, page() * pageSize)}
        pager={{ page: page(), pageSize, total: filtered().length, onPage: (next) => page.set(next) }}
        onClearFilters={values().status ? () => setFilters({}) : undefined}
        testID="doc-table-paged"
      />
    </View>
  )
}

export function TableColumnSettings() {
  const all = columns()
  const settings = signal<ColumnSettings>({})
  const density = signal<TableDensity>('dense')
  return (
    <View class="gap-2">
      <View class="flex-row justify-end">
        <ColumnSettingsButton columns={all} locked={['id']} value={settings()} onChange={settings.set}
          onReset={() => settings.set({})} density={density} onDensity={density.set} />
      </View>
      <View class="rounded-xl border border-border overflow-hidden">
        <QueryTable testID="doc-table-card" sizing="content" borderTop={false} keyboard={false}
          density={density()} columns={all.filter((column) => !settings()[column.key]?.hide)} rows={rows().slice(0, 3)} />
      </View>
    </View>
  )
}
