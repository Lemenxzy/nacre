import { Text, View, context, createMotion, effect, untracked } from 'nsh'
import { formatBadge } from './format'
import { MOTION, Presence } from './motion'
import type { Leave } from './motion'
import { TEXT_SIZE, TOUCH } from './textSize'

/** brand / destructive 是 8pt 通知点；recording / live 是文字或计时旁的 6pt 状态点 */
export type BadgeDotTone = 'brand' | 'destructive' | 'recording' | 'live'

export type BadgeProps = {
  /** 计数；0 不显示。dot 时不用 */
  count?: number
  /** 圆点模式，显隐由调用方控制；8pt 计数提醒或 6pt 进行中状态 */
  dot?: boolean
  /** 圆点颜色，默认 brand */
  tone?: BadgeDotTone
  /** 读屏念的完整说法（「3 条待处理留言」），不给就只念数字；dot 单独传意时必给，旁边已有同义文字时省略，避免读屏重复 */
  label?: string
  /** 叠在侧栏图标右上角时用（侧栏收起）：缩成 14 高、10pt 字（「99+」左右留白收到 2，不伸出 48 宽的栏）。dot 时不用 */
  ring?: boolean
  testID?: string
}

/**
 * 叠角场景（侧栏收起后叠在图标右上角）由外层容器提供 true：里面的计数自动缩成 14 高（同 `ring`），调用方传同一个 `<Badge count>` 就行，
 * 不必按收起 / 展开各写一份（2026-11-27 用户审查：收起后仍是 18 高，盖住大半个图标、顶出选中底色）
 */
export const BadgeOverlay = context(false)

/**
 * 计数一律 `brand-strong` 实底：未读（会话、通知中心）与待处理（留言、客诉）在侧栏里是同一种「有事要看」，不再分青与灰两种颜色。
 * 18 高的计数胶囊（ring 时 14）；0 不显示。从无到有时从 0.96 淡入、归零时缩小淡出（成对的进退场）；之后数字变化不再弹。
 */
export function Badge(props: BadgeProps) {
  const overlay = BadgeOverlay()
  return (
    <If when={props.dot === true} else={<CountBadge count={props.count ?? 0} label={props.label} ring={props.ring ?? overlay} testID={props.testID} />}>
      <View
        testID={props.testID}
        accessible={props.label !== undefined}
        accessibilityLabel={props.label}
        class="shrink-0 rounded-full"
        classList={{
          'w-1.5 h-1.5': props.tone === 'recording' || props.tone === 'live',
          'w-2 h-2': props.tone !== 'recording' && props.tone !== 'live',
          'bg-brand-strong': (props.tone ?? 'brand') === 'brand',
          'bg-destructive': props.tone === 'destructive' || props.tone === 'recording',
          'bg-presence-online': props.tone === 'live',
        }}
      />
    </If>
  )
}

function CountBadge(props: { count: number; label?: string; ring?: boolean; testID?: string }) {
  // 挂载时就有数的徽标是「本来就在」：首屏与换页重建都不播入场（design-system §7）；之后从 0 变成有数才播
  let first = untracked(() => props.count > 0)
  return (
    <Presence when={props.count > 0 ? props.count : null}>
      {(count, leave) => {
        const animate = !first
        first = false
        return <BadgeBody count={count()} leave={leave} label={props.label} ring={props.ring} testID={props.testID} animate={animate} />
      }}
    </Presence>
  )
}

function BadgeBody(props: { count: number; leave: Leave; label?: string; ring?: boolean; testID?: string; animate: boolean }) {
  const motion = createMotion({ enter: props.animate ? MOTION.badgeIn : undefined })
  effect(() => {
    if (!props.leave.leaving()) return
    motion.play(MOTION.badgeOut).then(props.leave.done, props.leave.done)
  })
  return (
    <View
      testID={props.testID}
      accessibilityLabel={props.label}
      class="rounded-full items-center justify-center bg-brand-strong"
      style={motion.style}
      classList={{
        'min-w-5 h-5 px-1.5': TOUCH && !props.ring,
        'min-w-4.5 h-4.5 px-1': !TOUCH && !props.ring,
        'min-w-4 h-4': TOUCH && props.ring === true,
        'min-w-3.5 h-3.5': !TOUCH && props.ring === true,
        // scale-allow: 叠角 14 高里两位数居中的光学内边距
        'px-[3px]': props.ring === true && props.count <= 99,
        'px-0.5': props.ring === true && props.count > 99,
      }}
    >
      <Text
        class="font-medium tabular-nums text-brand-foreground"
        classList={{
          [TEXT_SIZE.caption]: TOUCH || props.ring !== true,
          // 唯一低于 caption 11 的字号：叠角 14 高放不下 11pt（component-standard.md §2 指示类例外）；scale-allow: 指示类字号例外
          'text-[10px] leading-3.5': !TOUCH && props.ring === true,
        }}
      >
        {formatBadge(props.count)}
      </Text>
    </View>
  )
}
