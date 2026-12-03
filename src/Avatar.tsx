import { Canvas, Text, View, token } from 'nsh'
import { Avatar as BaseAvatar, Button as BaseButton } from 'nsh/base'
import type { JSX } from 'nsh'
import type { ColorToken } from './Icon'
import { FOCUS_RING, POINTER } from './motion'
import { PRESS_TRANSITION_STYLE, TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'
import { present, slot } from './slot'

export type AvatarProps = {
  name: string
  src?: string
  size?: number
  /** 当前坐席自己的头像：主色底（「我的」，ADR 0016 允许的品牌位置），和其他坐席的中性灰区分开 */
  self?: boolean
  /** 右下角的角标（在线点、渠道） */
  badge?: JSX.Element
  /** 右上角的角标，可与右下角 badge 同时显示（在线状态和来源渠道） */
  topBadge?: JSX.Element
  /** 按身份取的底色与前景色（客户头像）；不给就是中性 avatar 色 */
  tone?: readonly [ColorToken, ColorToken]
  /** 没有图片时露出实心人像剪影而不是首字（客户：昵称常是系统生成的，首字没有意义）；剪影是头 + 肩、贴底裁在圆里（macOS 通讯录的占位头像），用前景色画 */
  person?: boolean
  /**
   * 给了就是可点头像（点客户头像打开客户栏）：整个头像是按钮，按下降到 80% 透明度、不缩放（同媒体缩略图，ADR 0020），
   * 键盘可聚焦、画焦点环，Enter / 空格触发
   */
  onPress?: () => void
  /** 可点头像的读屏名，不给读 name */
  label?: string
  /** 可点头像打开的是可收起的面板时给：读屏读展开 / 收起 */
  expanded?: boolean
  testID?: string
  /** 兜底图（人形或首字）自己的 testID */
  fallbackTestID?: string
}

/**
 * 占位人像：头 + 肩的实心剪影，肩膀贴着圆底被裁掉（macOS 通讯录、信息的占位头像），比细线人形图标在 20–48 的头像上饱满、不发虚。
 * 前景色按 55% 画在色底上，读成同色系深一档；颜色取 token，换主题、浅深色跟着变
 */
function PersonGlyph(props: { size: number; color: ColorToken }) {
  return (
    <Canvas
      accessible={false}
      style={{ width: props.size, height: props.size }}
      draw={(cx) => {
        const s = props.size
        cx.beginPath()
        cx.arc(s / 2, s / 2, s / 2, 0, Math.PI * 2)
        cx.clip()
        cx.globalAlpha = 0.55
        cx.fillStyle = token(props.color)
        cx.beginPath()
        cx.arc(s / 2, s * 0.4, s * 0.19, 0, Math.PI * 2)
        cx.fill()
        cx.beginPath()
        cx.ellipse(s / 2, s * 1.0, s * 0.36, s * 0.32, 0, 0, Math.PI * 2)
        cx.fill()
      }}
    />
  )
}

function initial(name: string): string {
  const first = Array.from(name.trim())[0]
  return first ? first.toUpperCase() : '?'
}

export function Avatar(props: AvatarProps) {
  // 默认尺寸按端：桌面 28（reui 列表密度），手机 40（Ionic iOS 列表头像、antd-mobile List 的 40–44）
  const size = () => props.size ?? (TOUCH ? 40 : 28)
  // 自己的头像是「我的」（ADR 0016）：主色底，和其他坐席的中性灰区分开
  const fg = (): ColorToken => props.tone?.[1] ?? (props.self === true ? (TOUCH ? 'primary-solid-foreground' : 'primary-foreground') : 'avatar-foreground')
  const pressable = () => props.onPress !== undefined
  // 角标只建一份；可点与否换了外壳时重建一份，不把同一棵子树挪到新外壳里
  const badge = slot(() => (pressable(), props.badge))
  const topBadge = slot(() => (pressable(), props.topBadge))
  // 图片与兜底用 NSH 官方的 Avatar（nsh/base）：加载、失败退回兜底由原生按图片自己的加载 / 出错事件处理，换了地址自己重载；
  // 兜底（首字或人形）、底色、尺寸是我们的。不可点的头像读屏跳过（旁边多半就有名字）；可点的整个头像是一颗 Button
  const picture = () => (
    <>
      <BaseAvatar
        testID={props.testID ? `${props.testID}-img` : undefined}
        src={props.src ?? ''}
        name={props.name}
        accessibilityLabel=""
        // 有图片时兜底等 300ms 再出：重新挂上的头像（点开账号菜单时菜单里那一份）图片多半已在缓存里，马上就到，
        // 不先闪一下首字再换成照片（2026-12-02 用户：头像点击会闪烁一下）；没有图片时立即显示首字
        fallbackDelay={props.src ? 300 : 0}
        class="w-full h-full"
        imageClass="rounded-full"
        fallbackClass={`items-center justify-center rounded-full ${props.tone ? '' : props.self === true ? (TOUCH ? 'bg-primary-solid' : 'bg-primary') : 'bg-avatar'}`}
        fallbackStyle={props.tone ? { backgroundColor: token(props.tone[0]) as string } : undefined}
        fallback={
          <If
            when={props.person}
            else={
              <Text
                testID={props.fallbackTestID}
                class="font-semibold"
                style={{ color: token(fg()) as string }}
                // 首字随头像分档：≤ 24 → 11，≤ 32 → 12，≤ 40 → 13，更大 16（Panelo：22–28 的头像 10 / 600）
                classList={{ [TEXT_SIZE.caption]: size() <= 24, [TEXT_SIZE.small]: size() > 24 && size() <= 32, [TEXT_SIZE.body]: size() > 32 && size() <= 40, [TEXT_SIZE.title]: size() > 40 }}
              >
                {initial(props.name)}
              </Text>
            }
          >
            <View testID={props.fallbackTestID}>
              <PersonGlyph size={size()} color={fg()} />
            </View>
          </If>
        }
      />
      {/* 1pt 内描边只给照片：浅色照片落在白底或选中行底上要有边缘（Panelo avatar 的 after 描边）；色底兜底自己就有边，再描一圈读成脏灰边 */}
      <If when={props.src}>
        <View class="absolute inset-0 rounded-full border border-foreground/10" style={{ pointerEvents: 'none' }} />
      </If>
      <If when={present(topBadge())}>
        <View class="absolute right-0 top-0">{topBadge() as JSX.Element}</View>
      </If>
      <If when={present(badge())}>
        {/* 小头像（≤ 24）上角标往外挪 3：12 的状态点带 2 的描边，贴角放会盖住首字。圆角画在图片与兜底上、不裁头像，角标在边上才完整（官方 Avatar 的做法） */}
        <View class="absolute" classList={{ 'right-0 bottom-0': size() > 24, '-right-0.75 -bottom-0.75': size() <= 24 }}>{badge() as JSX.Element}</View>
      </If>
    </>
  )
  return (
    <If
      when={pressable()}
      else={
        <View testID={props.testID} class="relative" style={{ width: size(), height: size() }}>
          {picture()}
        </View>
      }
    >
      {/* 可点头像（点客户头像打开客户栏）：按下降到 80% 透明度、不缩放（同媒体缩略图，ADR 0020），键盘可聚焦、画焦点环 */}
      <BaseButton
        testID={props.testID}
        accessibilityLabel={props.label ?? props.name}
        accessibilityState={props.expanded !== undefined ? { expanded: props.expanded } : undefined}
        hitSlop={TOUCH ? Math.max(0, Math.ceil((44 - size()) / 2)) : undefined}
        onPress={() => props.onPress?.()}
        class={`relative rounded-full ${TRANSITION.press} active:opacity-80 ${FOCUS_RING} ${POINTER}`}
        style={{ width: size(), height: size(), ...PRESS_TRANSITION_STYLE }}
      >
        {picture()}
      </BaseButton>
    </If>
  )
}
