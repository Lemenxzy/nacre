import { Text, View, mount, signal } from 'nsh'
import { ListRow, Segmented } from 'nacre'

/** 列表栏的两件：贴边行（选中淡底 + 左缘竖条）、铺满的分段（230 宽的栏里四段不截断） */
const picked = signal('a')
const filter = signal<'all' | 'on' | 'todo' | 'closed'>('all')

mount(() => (
  <View class="flex-1 bg-background">
    <View testID="column" class="w-57.5 py-3 px-4">
      <Segmented
        testID="seg"
        fill
        options={[{ value: 'all', label: '全部' }, { value: 'on', label: '在线' }, { value: 'todo', label: '待办' }, { value: 'closed', label: '已关闭' }]}
        value={filter()}
        onChange={(v) => filter.set(v)}
      />
    </View>
    <View testID="rows" class="w-80">
      <Each of={['a', 'b']}>
        {(id) => <ListRow flush testID={`row-${id()}`} height={64} selected={picked() === id()} onPress={() => picked.set(id())} content={<Text>{`行 ${id()}`}</Text>} />}
      </Each>
    </View>
  </View>
))
