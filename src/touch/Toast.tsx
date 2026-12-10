import { Overlay, Text, View, cleanup, createMotion, effect, safeArea, signal, untracked } from 'nsh'
import type { Accessor } from 'nsh'
import { FLOAT_CLASS, glassControlStyle } from '../surface'
import { Button } from '../Button'
import { Icon } from '../Icon'
import type { ColorToken, IconName } from '../Icon'
import { IconButton } from '../IconButton'
import { MOTION, animateLayout } from '../motion'
import { uiText } from '../../text'
import { dismiss, removeToast, toastItems } from '../toastStore'
import type { ToastItem, ToastTone } from '../toastStore'
import { TEXT_SIZE } from '../textSize'

const TONE_ICON: Record<ToastTone, { icon: IconName; color: ColorToken }> = {
  info: { icon: 'info', color: 'muted-foreground' },
  success: { icon: 'check', color: 'success-text' },
  warning: { icon: 'warning', color: 'warning-text' },
  destructive: { icon: 'circle-x', color: 'destructive-text' },
}

/** 进场 dropIn、leaving 后播 dropOut 再移出列表（与桌面同一套动效） */
function useExit(item: Accessor<ToastItem>) {
  const motion = createMotion({ enter: MOTION.dropIn })
  let exiting = false
  effect(() => {
    const current = item()
    if (!current.leaving || exiting) return
    exiting = true
    const remove = () => {
      animateLayout()
      removeToast(current.id)
    }
    motion.play(MOTION.dropOut).then(remove, remove)
  })
  return motion
}

/**
 * 失败横幅：占满宽（两侧 16），不计时，关闭键 44pt 好点；带说明照排，动作（复制详情、重试）排在文字下方，窄屏也不挤掉文字、点按区够 44。
 * 坐席看过、处理完自己关；同 key 的新失败替换它，不往下叠。
 */
function StickyBanner(props: { item: Accessor<ToastItem> }) {
  const item = props.item
  const motion = useExit(item)
  return (
    <View
      testID="toast"
      role="alert"
      class={`self-stretch flex-row gap-2.5 pl-3.5 pr-1 py-1 ${FLOAT_CLASS.replace('rounded-xl', 'rounded-3xl')}`}
      classList={{ 'items-center': !item().description && !item().action, 'items-start': !!item().description || !!item().action }}
      style={{ ...glassControlStyle(), ...motion.style, pointerEvents: item().leaving ? 'none' : 'auto' }}
    >
      <View class="h-10 justify-center">
        <Icon name={TONE_ICON[item().tone].icon} size={20} color={TONE_ICON[item().tone].color} />
      </View>
      <View class="flex-1 min-w-0 gap-0.5 py-2">
        <Text class={`${TEXT_SIZE.body} text-popover-foreground`}>{item().message}</Text>
        <If when={item().description}>
          {(text) => (
            <Text testID="toast-description" class={`${TEXT_SIZE.small} text-muted-foreground line-clamp-3`}>
              {text()}
            </Text>
          )}
        </If>
        <If when={item().action}>
          {(action) => (
            <View class="pt-1.5 flex-row">
              <Button
                testID="toast-action"
                variant="secondary"
                size="sm"
                onPress={() => {
                  // 先收起再执行：重试又失败时同一条提示要重新弹出来，不能并进这张正在关的卡片
                  dismiss(item().id)
                  action().onPress()
                }}
              >
                {action().label}
              </Button>
            </View>
          )}
        </If>
      </View>
      <IconButton testID="toast-close" icon="close" size="md" label={uiText('ui.common.close')} onPress={() => dismiss(item().id)} />
    </View>
  )
}

/**
 * 轻提示胶囊：居中、按内容宽，图标加一行字，2 秒后自己收走，点一下提前收起。
 * 只给界面上看不出结果的提示用（复制、等待对方确认），所以不配动作和关闭键。
 */
function NoticePill(props: { item: Accessor<ToastItem> }) {
  const item = props.item
  const motion = useExit(item)
  return (
    <View
      testID="toast"
      role="alert"
      onPress={() => dismiss(item().id)}
      class={`max-w-full flex-row items-center gap-2 h-10 px-4 ${FLOAT_CLASS}`}
      style={{ ...glassControlStyle(), ...motion.style, borderRadius: 20, pointerEvents: item().leaving ? 'none' : 'auto' }}
    >
      <Icon name={TONE_ICON[item().tone].icon} size={16} color={TONE_ICON[item().tone].color} />
      <Text class={`shrink truncate ${TEXT_SIZE.body} text-popover-foreground`}>{item().message}</Text>
    </View>
  )
}

function ToastStack() {
  return (
    <If when={toastItems().length > 0}>
      {/* 落在 44 的导航栏下方（+ 6 的间隙）：常驻的警告 / 错误横幅不盖住返回和标题栏操作 */}
      <Overlay class="left-4 right-4 items-center gap-2" style={{ top: safeArea().top + 50, pointerEvents: 'box-none' }}>
        <Each of={toastItems()} key={(item) => item.id}>
          {(item) => (
            <If when={item().sticky} else={<NoticePill item={item} />}>
              <StickyBanner item={item} />
            </If>
          )}
        </Each>
      </Overlay>
    </If>
  )
}

/** 开着的底部弹层（各自的 ToastLayer）：栈顶那层画提示，根上的让位 */
const layers = signal<number[]>([])
let nextLayer = 1

/**
 * 放进每个底部弹层（nsh/base 的 Sheet）的内容里，open 传弹层自己的开关：Sheet 盖在根视图的一切之上，根上的提示会被它挡住，
 * 弹层里的操作失败（转接、保存）坐席就看不到。弹层开着时提示改由最上面那层画，关了交还根上。
 * 按 open 登记而不是按挂载：弹层关上时内容不一定立刻卸载，按挂载算会把提示画进已经收走的弹层里。
 */
export function ToastLayer(props: { open: boolean }) {
  const id = nextLayer++
  const leave = () => layers.update((list) => list.filter((layer) => layer !== id))
  effect(() => {
    if (!props.open) return leave()
    if (!untracked(layers).includes(id)) layers.update((list) => [...list, id])
  })
  cleanup(leave)
  return (
    <If when={props.open && layers().at(-1) === id}>
      <ToastStack />
    </If>
  )
}

/**
 * 手机端的提示栈：贴在状态栏下方，失败是常驻横幅，其余是居中胶囊；有弹层开着时让给弹层里的 ToastLayer。
 * 哪些不弹、哪些常驻在 toastStore 里定（手机不弹 success，essential 除外；destructive / warning 不计时），这里只管画。
 */
export function TouchToastHost() {
  return (
    <If when={layers().length === 0}>
      <ToastStack />
    </If>
  )
}
