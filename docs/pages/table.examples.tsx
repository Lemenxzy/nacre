import { View, signal, token } from 'nsh'
import { QueryTable, createTableState } from 'nacre'
import type { QueryColumn } from 'nacre'
import { tx } from '../i18n'

type Ticket = { id: string; customer: string; status: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `${tx('客户', 'Customer', '顧客', '客戶')} ${i + 1}`,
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
  const data = rows()
  return (
    <View class="rounded-xl border border-border overflow-hidden" style={{ height: 6 * Number(token('control-h-lg')) + 6 }}>
      <QueryTable
        columns={columns()}
        rows={data.slice(0, 5)}
        state={createTableState()}
        rowActions={(row) => [
          { key: 'detail', label: tx('详情', 'Details', '詳細', '詳情'), run: () => last.set(`${tx('详情', 'Details', '詳細', '詳情')} ${row.id}`) },
          { key: 'assign', label: tx('分配', 'Assign', '割り当て', '分配'), run: () => last.set(`${tx('分配', 'Assign', '割り当て', '分配')} ${row.id}`) },
          { key: 'close', label: tx('完结', 'Finish', '完了', '完結'), run: () => last.set(`${tx('完结', 'Finish', '完了', '完結')} ${row.id}`) },
        ]}
        inlineActions={1}
        testID="doc-table-actions"
      />
    </View>
  )
}

export function TablePaged() {
  const page = signal(1)
  const pageSize = 10
  const data = rows()
  return (
    <View class="h-[420px] rounded-xl border border-border overflow-hidden">
      <QueryTable
        columns={columns()}
        rows={data.slice((page() - 1) * pageSize, page() * pageSize)}
        pager={{ page: page(), pageSize, total: data.length, onPage: (next) => page.set(next) }}
        testID="doc-table-paged"
      />
    </View>
  )
}
