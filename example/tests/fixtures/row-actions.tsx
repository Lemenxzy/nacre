import { Text, View, mount, signal } from 'nsh'
import { ConfirmPopover, ListRow, RailTabs } from 'nacre'

/** 行尾操作三件：悬停才显现的操作不占宽、删除钮上的气泡确认、图标页签的滑动选中底 */
const deleted = signal(0)
const confirming = signal(false)
const tab = signal<'a' | 'b' | 'c' | null>('a')

mount(() => (
  <View class="flex-1 bg-background p-4 gap-4">
    <View class="w-80">
      <ListRow
        testID="row-plain"
        onPress={() => {}}
        content={<Text class="text-foreground">行</Text>}
        trailing={<View testID="row-plain-meta" class="w-4 h-4" />}
      />
      <ListRow
        testID="row-actions"
        onPress={() => {}}
        revealActions={confirming() ? 'always' : 'hover'}
        content={<Text class="text-foreground">带操作的行</Text>}
        trailing={<View testID="row-actions-meta" class="w-4 h-4" />}
        actions={
          <ConfirmPopover
            testID="confirm"
            title="确定要删除吗？"
            onConfirm={() => deleted.set(deleted() + 1)}
            onOpenChange={(open) => confirming.set(open)}
            trigger={{ testID: 'row-delete', icon: 'trash', label: '删除', size: 'xs' }}
          />
        }
      />
    </View>
    <Text testID="deleted" class="text-foreground">{String(deleted())}</Text>
    <RailTabs
      testID="rail"
      compact
      orientation="horizontal"
      value={tab()}
      onChange={(v) => tab.set(v)}
      collapsible
      items={[
        { value: 'a', label: 'A', shortLabel: 'A', icon: 'user' },
        { value: 'b', label: 'B', shortLabel: 'B', icon: 'star' },
        { value: 'c', label: 'C', shortLabel: 'C', icon: 'zap' },
      ]}
    />
  </View>
))
