import { Text, View, signal } from 'nsh'
import { Avatar, Button, Card, Skeleton, TOUCH, TEXT_SIZE } from 'nacre'
import { tx } from '../i18n'

export function SkeletonUsage() {
  return (
    <View class="w-[320px] max-w-full gap-2">
      <Skeleton testID="demo-skeleton-line" class="h-2.5 w-full" />
      <Skeleton class="h-2.5 w-5/6" />
      <Skeleton class="h-2.5 w-2/3" />
    </View>
  )
}

export function SkeletonListRow() {
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-[280px] max-w-full rounded-xl border border-border'} p-1.5 gap-0.5`}>
      {[0, 1, 2].map(() => (
        <View class="h-[52px] px-2.5 flex-row items-center gap-2.5">
          <Skeleton class="w-[22px] h-[22px] rounded-full" />
          <View class="flex-1 gap-2">
            <Skeleton class="h-3 w-1/2" />
            <Skeleton class="h-2.5 w-3/4" />
          </View>
        </View>
      ))}
    </View>
  )
}

export function SkeletonCard() {
  return (
    <View classList={{ 'flex-row gap-[21px] p-[21px] rounded-xl bg-plane': !TOUCH, 'gap-3': TOUCH }}>
      {[0, 1, 2].map(() => (
        <View class="flex-1">
          <Card variant="tile" size="sm">
            <Skeleton class="h-3 w-16" />
            <Skeleton class="h-6 w-24" />
            <Skeleton class="h-2.5 w-20" />
          </Card>
        </View>
      ))}
    </View>
  )
}

export function SkeletonLoading() {
  const loading = signal(true)
  return (
    <View class="gap-3">
      <View class="w-[280px] max-w-full h-[52px] px-2.5 flex-row items-center gap-2.5 rounded-xl border border-border">
        <If
          when={!loading()}
          else={
            <>
              <Skeleton class="w-[22px] h-[22px] rounded-full" />
              <View class="flex-1 gap-2">
                <Skeleton class="h-3 w-1/2" />
                <Skeleton class="h-2.5 w-3/4" />
              </View>
            </>
          }
        >
          <Avatar name={tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')} size={22} />
          <View class="flex-1 gap-0.5">
            <Text class={`${TEXT_SIZE.body} text-foreground`}>{tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')}</Text>
            <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{tx('港股开户 · 一线', 'HK stock account opening · Tier 1', '香港株口座開設 · 一次対応', '港股開戶 · 一線')}</Text>
          </View>
        </If>
      </View>
      <View class="flex-row">
        <Button size="sm" variant="outline" onPress={() => loading.update((v) => !v)}>
          {loading() ? tx('模拟数据到达', 'Simulate data arrival', 'データ到着をシミュレート', '模擬數據到達') : tx('重新加载', 'Reload', '再読み込み', '重新載入')}
        </Button>
      </View>
    </View>
  )
}
