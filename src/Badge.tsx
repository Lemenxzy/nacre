import { Text, View, context, createMotion, effect, untracked } from 'nsh'
import { formatBadge } from './format'
import { MOTION, Presence } from './motion'
import type { Leave } from './motion'
import { TEXT_SIZE, TOUCH } from './textSize'

/** brand / destructive 是 8pt 通知点；recording / live 是文字或计时旁的 6pt 状态点 */
export type BadgeDotTone = 'brand' | 'destructive' | 'recording' | 'live'

/** soft：淡底 + 同色字的小圆角方块（默认）；solid：实底胶囊；plain：只有灰色数字、不铺底（不催人的计数） */
export type BadgeVariant = 'soft' | 'solid' | 'plain'
/**
 * brand：品牌色（默认，未读这类「有事要看」）；neutral：中性灰；destructive：出错、失败这类真正的警示才用（红色只表示危险与错误，NSH Design Guides「destructive only for destructive actions and errors」）。
 * `'attention'` 是 destructive 的旧名（已弃用，改用 destructive），仍可用、效果相同
 */
export type BadgeTone = 'destructive' | 'brand' | 'neutral' | 'attention'
type CountTone = Exclude<BadgeTone, 'attention'>

export type BadgeProps = {
  /** 计数；0 不显示。dot 时不用 */
  count?: number
  /** 计数的样子，默认 soft；叠角（ring）时一律色调实底 */
  variant?: BadgeVariant
  /** 计数的色调，默认 brand；dot 时这里是圆点颜色（BadgeDotTone，默认 brand） */
  tone?: BadgeTone | BadgeDotTone
  /** 圆点模式，显隐由调用方控制；8pt 计数提醒或 6pt 进行中状态 */
  dot?: boolean
  /** 读屏念的完整说法（「3 条待处理留言」），不给就只念数字；dot 单独传意时必给，旁边已有同义文字时省略，避免读屏重复 */
  label?: string
  /** 叠在侧栏图标右上角时用（侧栏收起）：计数缩成 14 高、10pt 字（「99+」左右留白收到 2，不伸出栏）；dot 时给圆点加一圈 2pt 的侧栏底色描边，压在图标上也分得清（Panelo 图标栏的提醒点） */
  ring?: boolean
  testID?: string
}

/**
 * 叠角场景（侧栏收起后叠在图标右上角）由外层容器提供 true：里面的计数自动缩成 14 高（同 `ring`），调用方传同一个 `<Badge count>` 就行，
 * 不必按收起 / 展开各写一份（2026-11-27 用户审查：收起后仍是 18 高，盖住大半个图标、顶出选中底色）。
 * 值也可以是函数：同一个角标在叠角与行尾之间挪动时（侧栏项收起 / 展开）只建一次，叠角与否跟着函数变
 */
export const BadgeOverlay = context<boolean | (() => boolean)>(false)

const SOFT: Record<CountTone, string> = { destructive: 'bg-destructive/10', brand: 'bg-brand-subtle', neutral: 'bg-fill-subtle' }
const SOFT_TEXT: Record<CountTone, string> = { destructive: 'text-destructive-text', brand: 'text-brand-text', neutral: 'text-text-secondary' }
const SOLID: Record<CountTone, string> = { destructive: 'bg-destructive', brand: 'bg-brand-strong', neutral: 'bg-foreground' } // ui-detail-allow foreground-fill: 中性实底计数（不带语义的条数），品牌与提醒各有自己的色调
const SOLID_TEXT: Record<CountTone, string> = { destructive: 'text-destructive-foreground', brand: 'text-brand-foreground', neutral: 'text-background' }
const countTone = (tone: BadgeProps['tone']): CountTone => (tone === 'destructive' || tone === 'attention' ? 'destructive' : tone === 'neutral' ? 'neutral' : 'brand')

/**
 * 计数徽标（ADR 0027，Panelo 的侧栏计数）：默认是 18 高的淡底胶囊，同色 600 字重的数字——有事要看，但不像实心胶囊那样抢眼；
 * `plain` 只有灰色数字（待处理这类不催人的计数，Panelo dashboard-pages-9）；`solid` 是实底胶囊；叠角（ring，图标栏）只亮一个 8pt 主色点、数字进读屏名。0 不显示。
 * 动效：从无到有 0.96 淡入、归零缩小淡出；数字变了，新数字从变化的方向滑入 4pt（增加从下、减少从上，150ms 软落定），只动数字、框不动。
 */
export function Badge(props: BadgeProps) {
  const overlayValue = BadgeOverlay()
  const overlay = () => (typeof overlayValue === 'function' ? overlayValue() : overlayValue)
  const dotTone = () => (props.tone === 'attention' ? 'destructive' : props.tone ?? 'brand') as BadgeDotTone
  // 叠在图标上的计数（ring，或图标栏的叠角）只亮一个点，不写数字（Panelo 图标栏：铃铛、导航项右上角 8pt 的主色点，2026-12-02 用户）；
  // 数字留给读屏：调用方没给 label 时读数字。0 不显示
  const overlayCount = () => props.dot !== true && (props.ring ?? overlay()) === true
  const dot = () => props.dot === true || (overlayCount() && (props.count ?? 0) > 0)
  const dotLabel = () => (overlayCount() ? props.label ?? String(props.count ?? 0) : props.label)
  return (
    <If when={dot()} else={<If when={!overlayCount()}><CountBadge count={props.count ?? 0} label={props.label} ring={props.ring ?? overlay()} variant={props.variant ?? 'soft'} tone={countTone(props.tone)} testID={props.testID} /></If>}>
      <View
        testID={props.testID}
        accessible={dotLabel() !== undefined}
        accessibilityLabel={dotLabel()}
        class="shrink-0 rounded-full"
        classList={{
          'ring-2 ring-cutout': props.ring === true || overlayCount(),
          'w-1.5 h-1.5': dotTone() === 'recording' || dotTone() === 'live',
          'w-2 h-2': dotTone() !== 'recording' && dotTone() !== 'live',
          'bg-brand-strong': dotTone() === 'brand',
          'bg-destructive': dotTone() === 'destructive' || dotTone() === 'recording',
          'bg-presence-online': dotTone() === 'live',
        }}
      />
    </If>
  )
}

type CountProps = { count: number; label?: string; ring?: boolean; variant: BadgeVariant; tone: CountTone; testID?: string }

function CountBadge(props: CountProps) {
  // 挂载时就有数的徽标是「本来就在」：首屏与换页重建都不播入场（design-system §7）；之后从 0 变成有数才播
  let first = untracked(() => props.count > 0)
  return (
    <Presence when={props.count > 0 ? props.count : null}>
      {(count, leave) => {
        const animate = !first
        first = false
        return <BadgeBody count={count()} leave={leave} label={props.label} ring={props.ring} variant={props.variant} tone={props.tone} testID={props.testID} animate={animate} />
      }}
    </Presence>
  )
}

function BadgeBody(props: CountProps & { leave: Leave; animate: boolean }) {
  const motion = createMotion({ enter: props.animate ? MOTION.badgeIn : undefined })
  effect(() => {
    if (!props.leave.leaving()) return
    motion.play(MOTION.badgeOut).then(props.leave.done, props.leave.done)
  })
  // 数字变化：新数字从变化的方向滑入（只动数字这一层的 opacity / translateY，框不重排）
  const digits = createMotion()
  let last = untracked(() => props.count)
  effect(() => {
    const now = props.count
    if (now === last || now <= 0) return
    const up = now > last
    last = now
    untracked(() => digits.play(up ? MOTION.countUp : MOTION.countDown).catch(() => {}))
  })
  const ring = () => props.ring === true
  const solid = () => ring() || props.variant === 'solid'
  const plain = () => !ring() && props.variant === 'plain'
  return (
    <View
      testID={props.testID}
      accessibilityLabel={props.label}
      class="items-center justify-center overflow-hidden"
      style={motion.style}
      classList={{
        [SOLID[props.tone]]: solid(),
        [SOFT[props.tone]]: !solid() && !plain(),
        // 计数一律胶囊（macOS 邮件、访达侧栏的计数都是圆的）：浅底原先是小圆角方块，读成标签（2026-12-07 用户定）
        'rounded-full': !plain(),
        'min-w-5 h-5 px-1.5': TOUCH && !ring(),
        'min-w-4.5 h-4.5 px-1.5': !TOUCH && !ring() && solid(),
        'min-w-4.5 h-4.5 px-1': !TOUCH && !ring() && !solid() && !plain(),
        'h-4.5': !TOUCH && plain(),
        'min-w-4 h-4': TOUCH && ring(),
        'min-w-3.5 h-3.5': !TOUCH && ring(),
        // scale-allow: 叠角 14 高里两位数居中的光学内边距
        'px-[3px]': ring() && props.count <= 99,
        'px-0.5': ring() && props.count > 99,
      }}
    >
      <View style={digits.style}>
        <Text
          class="tabular-nums"
          classList={{
            'font-semibold': !plain(),
            [SOLID_TEXT[props.tone]]: solid(),
            [SOFT_TEXT[props.tone]]: !solid() && !plain(),
            'text-muted-foreground': plain(),
            [TEXT_SIZE.caption]: TOUCH || !ring(),
            // 唯一低于 caption 11 的字号：叠角 14 高放不下 11pt（component-standard.md §2 指示类例外）；scale-allow: 指示类字号例外
            'text-[10px] leading-3.5': !TOUCH && ring(),
          }}
        >
          {formatBadge(props.count)}
        </Text>
      </View>
    </View>
  )
}
