import { Text, View, mount, signal } from 'nsh'
import { Alert, Avatar, Button, Disclosure, EmptyState, ListRow, MediaButton, SectionHeader, StatCard, StatStrip, Tabs } from 'nacre'

/** 每个插槽放一个探针：组件函数跑一次记一次。插槽内容只该建一次（`<If when={props.x}>{props.x}</If>` 会读两次、建两份） */
const counts = signal<Record<string, number>>({})

function Probe(props: { name: string }) {
  counts.set({ ...counts(), [props.name]: (counts()[props.name] ?? 0) + 1 })
  return <Text>{props.name}</Text>
}

const ready = signal(false)
let instances = 0
function ConditionalAction() {
  const instance = ++instances
  return <If when={ready()}><Text testID="conditional-action">{`instance ${instance}`}</Text></If>
}

mount(() => (
  <View class="p-4 gap-4 flex-1 bg-background">
    <SectionHeader title="section" icon={<Probe name="section-icon" />} extra={<Probe name="section-extra" />} action={<Probe name="section-action" />} />
    <ListRow title="row" leading={<Probe name="row-leading" />} trailing={<Probe name="row-trailing" />} actions={<Probe name="row-actions" />} />
    <StatStrip items={[{ label: 'a', value: '1' }]} trailing={<Probe name="strip-trailing" />} />
    <EmptyState title="empty" illustration={<Probe name="empty-illustration" />} action={<Probe name="empty-action" />} />
    {/* inline 只显示标题：插画不该建 */}
    <EmptyState size="inline" title="inline" illustration={<Probe name="inline-illustration" />} />
    <Disclosure title="disc" expanded={false} onPress={() => {}} leading={<Probe name="disc-leading" />} suffix={<Probe name="disc-suffix" />}
      trailing={<Probe name="disc-trailing" />} actions={<Probe name="disc-actions" />} />
    <Tabs items={[{ value: 'a', label: 'A' }]} value="a" onChange={() => {}} trailing={<Probe name="tabs-trailing" />} />
    <StatCard title="stat" value="1" viz={<Probe name="stat-viz" />} />
    <Alert actions={<Probe name="alert-actions" />}><Probe name="alert-children" /></Alert>
    <View class="flex-row gap-2">
      <Avatar name="Ann" badge={<Probe name="avatar-badge" />} />
      <MediaButton label="media" overlay={<Probe name="media-overlay" />}><View class="w-8 h-8" /></MediaButton>
    </View>
    <Text testID="counts">{JSON.stringify(counts())}</Text>
    <SectionHeader title="conditional" action={<ConditionalAction />} />
    <Button testID="toggle-action" onPress={() => ready.set(!ready())}>Toggle</Button>
  </View>
))
