import { Text, View, createMotion, effect, signal } from 'nsh'
import { Button, Chevron, ContentSwap, Enter, FOCUS_RING, MOTION, PopLayer, Presence, Segmented, Swap } from 'nacre'
import type { Leave } from 'nacre'
import { TEXT_SIZE, TOUCH } from '../../src/textSize'
import { tx } from '../i18n'

export function MotionEnter() {
  const round = signal(1)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button testID="demo-enter-replay" class="w-[96px]" onPress={() => round.update((n) => n + 1)}>
        重播
      </Button>
      {/* 换 key 重新挂载，Enter 就再播一次 */}
      <Each of={[round()]} key={(n) => n}>
        {(n) => (
          <Enter spec={MOTION.popIn} testID="demo-enter" class="px-4 py-2 rounded-lg bg-plane">
            <Text class={`${TEXT_SIZE.small} text-foreground`}>{`进场 ${n()}`}</Text>
          </Enter>
        )}
      </Each>
    </View>
  )
}

/** Presence 的子组件：leaving 变真时播退场，播完调 done 才真正卸载 */
function NoticeCard(props: { leave: Leave }) {
  const motion = createMotion({ enter: MOTION.popIn })
  effect(() => {
    if (!props.leave.leaving()) return
    motion.play(MOTION.popOut).then(props.leave.done, props.leave.done)
  })
  return (
    <View class="px-4 py-2 rounded-lg bg-plane" style={motion.style}>
      <Text class={`${TEXT_SIZE.small} text-foreground`}>弹入 / 弹出</Text>
    </View>
  )
}

export function MotionPresence() {
  const shown = signal(true)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button class="w-[96px]" onPress={() => shown.update((v) => !v)}>
        {shown() ? '收起' : '出现'}
      </Button>
      <View class="w-[120px] h-10 justify-center">
        <Presence when={shown()}>{(_, leave) => <NoticeCard leave={leave} />}</Presence>
      </View>
    </View>
  )
}

export function MotionPopLayer() {
  const open = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {/* 按钮两态等宽、浮层放进固定占位：开合时同一行不被挤动 */}
      <Button testID="demo-poplayer-toggle" class="w-[96px]" pressed={open()} onPress={() => open.update((v) => !v)}>
        {open() ? '关掉浮层' : '打开浮层'}
      </Button>
      <View class="w-[120px] h-10 justify-center">
        <Presence when={open()}>
          {(_, leave) => (
            <PopLayer leave={leave} testID="demo-poplayer" class="self-start px-4 py-2 rounded-lg bg-popover border border-border">
              <Text class={`${TEXT_SIZE.small} text-popover-foreground`}>3 条新消息</Text>
            </PopLayer>
          )}
        </Presence>
      </View>
    </View>
  )
}

export function MotionSwap() {
  const tab = signal<'a' | 'b'>('a')
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Segmented
        value={tab()}
        onChange={(v) => tab.set(v)}
        accessibilityLabel="内容"
        options={[
          { value: 'a', label: '第一页' },
          { value: 'b', label: '第二页' },
        ]}
      />
      <Swap value={tab()} class="w-[200px] max-w-full">
        <Text class={`${TEXT_SIZE.small} text-foreground`}>{tab() === 'a' ? '第一页的内容' : '第二页的内容'}</Text>
      </Swap>
    </View>
  )
}

export function MotionChevron() {
  const open = signal(false)
  return (
    <View
      testID="demo-chevron-toggle"
      role="button"
      focusable
      accessibilityLabel="质检结果"
      accessibilityState={{ expanded: open() }}
      onPress={() => open.update((v) => !v)}
      class={`${TOUCH ? 'min-h-11' : ''} flex-row items-center gap-1.5 rounded-sm ${FOCUS_RING}`}
    >
      <Chevron open={open()} />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>{open() ? '已展开' : '已收起'}</Text>
    </View>
  )
}

const LEVELS = ['inbox', 'mine', 'done'] as const
type Level = (typeof LEVELS)[number]

export function MotionContentSwap() {
  const level = signal<Level>('inbox')
  const label = (l: Level) => (l === 'inbox' ? tx('待接入', 'Waiting', '待機中', '待接入') : l === 'mine' ? tx('我的会话', 'My chats', '自分のチャット', '我的會話') : tx('已结束', 'Ended', '終了', '已結束'))
  return (
    <View class="gap-3">
      <Segmented testID="demo-swap-level" value={level()} onChange={(v) => level.set(v)} accessibilityLabel={tx('分组', 'Group', 'グループ', '分組')} options={LEVELS.map((l) => ({ value: l, label: label(l) }))} />
      <ContentSwap value={level()} testID="demo-swap" class="w-[260px] max-w-full h-[88px] p-3 rounded-lg border border-border">
        {(shown) => (
          <View class="gap-1.5">
            <Text testID="demo-swap-title" class={`${TEXT_SIZE.body} font-medium text-foreground`}>{label(shown())}</Text>
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('换内容：旧的 80ms 淡出，新的 150ms 淡入，不位移', 'Swap: the old fades out in 80ms, the new fades in over 150ms, nothing moves', '入れ替え：旧は 80ms でフェードアウト、新は 150ms でフェードイン', '換內容：舊的 80ms 淡出，新的 150ms 淡入，不位移')}</Text>
          </View>
        )}
      </ContentSwap>
    </View>
  )
}

export function MotionContentSwapBlur() {
  const page = signal(0)
  const pages = () => [tx('客户资料', 'Profile', 'プロフィール', '客戶資料'), tx('历史会话', 'History', '履歴', '歷史會話'), tx('工单', 'Tickets', 'チケット', '工單')]
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button testID="demo-swap-blur-next" onPress={() => page.update((p) => (p + 1) % 3)}>
        {tx('下一页', 'Next', '次へ', '下一頁')}
      </Button>
      {/* 快速连点：A→B→C 只演到最新的一页，不排队 */}
      <Button testID="demo-swap-blur-burst" variant="outline" onPress={() => page.update((p) => (p + 2) % 3)}>
        {tx('连跳两页', 'Skip two', '2 ページ進む', '連跳兩頁')}
      </Button>
      <ContentSwap value={page()} effect="blur" testID="demo-swap-blur" class="w-[200px] max-w-full h-12 px-3 justify-center rounded-lg bg-muted">
        {(shown) => <Text testID="demo-swap-blur-title" class={`${TEXT_SIZE.body} text-foreground`}>{pages()[shown()]}</Text>}
      </ContentSwap>
    </View>
  )
}
