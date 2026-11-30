import { Text, View, signal } from 'nsh'
import { Card, Tag } from 'nacre'
import { API, UNRESOLVED } from './api.generated'
import { propertyText } from '../../docs/property-text'
import { chromeOf } from '../../docs/locale'
import { galleryLocale } from './lang'

const c = () => chromeOf(galleryLocale())
import type { ApiProp } from './api.generated'
import { Section } from './Section'

/**
 * 组件页末尾的「API」：每个组件一张属性表（名字、类型、默认值、说明），由 scripts/ui-api.ts 从源码生成，
 * 改 props 或 JSDoc 后重新生成；CI 的 ui-check 检查生成物没过期
 */
export function ApiSection(props: { components: string[]; bare?: boolean }) {
  const names = () => props.components.filter((name) => name in API || UNRESOLVED.includes(name))
  return (
    <If when={names().length > 0}>
      <If
        when={props.bare}
        else={
          <Section title="API" testID="gallery-api">
            <Each of={names()} key={(name) => name}>
              {(name) => <ApiTable name={name()} />}
            </Each>
          </Section>
        }
      >
        <View testID="gallery-api" class="gap-3">
          <Each of={names()} key={(name) => name}>
            {(name) => <ApiTable name={name()} />}
          </Each>
        </View>
      </If>
    </If>
  )
}

/** 四列（150 + 200 + 80 + 说明 ≥ 240，列距 3 × 12）放得下的最小表宽；更窄时每个属性改成上下排，不撑出卡片 */
const WIDE_MIN = 706

function ApiTable(props: { name: string }) {
  const rows = () => (API[props.name] ?? []).map((row) => ({
    ...row, doc: propertyText(galleryLocale(), props.name, row.name, row.doc),
  }))
  const width = signal(0)
  const wide = () => width() === 0 || width() >= WIDE_MIN
  return (
    <Card variant="outline" size="sm" testID={`gallery-api-${props.name}`}>
      <View class="flex-row items-center gap-2">
        <Text class="text-body font-semibold text-foreground">{props.name}</Text>
        <Text class="text-caption text-muted-foreground">{UNRESOLVED.includes(props.name) ? c().seeSource : rows().length ? (galleryLocale() === 'zh-CN' || galleryLocale() === 'zh-HK' ? `${rows().length} 个属性` : `${rows().length} props`) : c().noProps}</Text>
      </View>
      <If when={rows().length > 0}>
        <View testID={`gallery-api-${props.name}-table`} class="min-w-0" onLayout={(e) => width.set(e.bounds.size.width)}>
          <If when={wide()}>
            <View class="flex-row gap-3 py-1.5 border-b border-border">
              <Text class="w-[150px] text-caption text-muted-foreground">{c().prop}</Text>
              <Text class="w-[200px] text-caption text-muted-foreground">{c().type}</Text>
              <Text class="w-[80px] text-caption text-muted-foreground">{c().default}</Text>
              <Text class="flex-1 min-w-0 text-caption text-muted-foreground">{c().description}</Text>
            </View>
          </If>
          <Each of={rows()} key={(row) => row.name}>
            {(row, index) => (
              <If when={wide()} else={<ApiRowStacked row={row()} first={index() === 0} />}>
                <ApiRow row={row()} first={index() === 0} />
              </If>
            )}
          </Each>
        </View>
      </If>
    </Card>
  )
}

/** 行间线画在行顶（表头下已有线，第一行不再画）：最后一行底下不留线 */
function ApiRow(props: { row: ApiProp; first: boolean }) {
  return (
    <View class="flex-row items-start gap-3 py-1.5" classList={{ 'border-t border-border': !props.first }}>
      <View class="w-[150px] flex-row items-center gap-1.5">
        <Text class="shrink truncate text-small font-medium text-foreground">{props.row.name}</Text>
        <If when={props.row.required}>
          <Tag size="sm" variant="text" tone="destructive" label={c().required} />
        </If>
      </View>
      <Text class="w-[200px] text-small text-muted-foreground">{props.row.type}</Text>
      <Text class="w-[80px] truncate text-small text-muted-foreground tabular-nums">{props.row.default ?? '—'}</Text>
      <Text class="flex-1 min-w-0 text-small text-foreground">{props.row.doc ?? ''}</Text>
    </View>
  )
}

/** 窄表：属性名、必填与默认值一行，类型一行，说明一行 */
function ApiRowStacked(props: { row: ApiProp; first: boolean }) {
  return (
    <View class="gap-0.5 py-2" classList={{ 'border-t border-border': !props.first }}>
      <View class="flex-row items-center gap-1.5">
        <Text class="shrink truncate text-small font-medium text-foreground">{props.row.name}</Text>
        <If when={props.row.required}>
          <Tag size="sm" variant="text" tone="destructive" label={c().required} />
        </If>
        <If when={props.row.default}>
          <Text class="shrink-0 text-caption text-muted-foreground tabular-nums">{`${c().default} ${props.row.default}`}</Text>
        </If>
      </View>
      <Text class="text-small text-muted-foreground">{props.row.type}</Text>
      <If when={props.row.doc}>
        <Text class="text-small text-foreground">{props.row.doc ?? ''}</Text>
      </If>
    </View>
  )
}
