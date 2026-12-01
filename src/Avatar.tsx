import { Image, Text, View, signal, token } from 'nsh'
import type { JSX } from 'nsh'
import { Icon } from './Icon'
import type { ColorToken } from './Icon'
import { FOCUS_RING, POINTER } from './motion'
import { PRESS_TRANSITION_STYLE, TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'

export type AvatarProps = {
  name: string
  src?: string
  size?: number
  /** 当前坐席自己的头像：主色底（「我的」，ADR 0016 允许的品牌位置），和其他坐席的中性灰区分开 */
  self?: boolean
  /** 右下角的角标（在线点、渠道） */
  badge?: JSX.Element
  /** 按身份取的底色与前景色（客户头像）；不给就是中性 avatar 色 */
  tone?: readonly [ColorToken, ColorToken]
  /** 没有图片时露出人形图标而不是首字（客户：昵称常是系统生成的，首字没有意义） */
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

function initial(name: string): string {
  const first = Array.from(name.trim())[0]
  return first ? first.toUpperCase() : '?'
}

export function Avatar(props: AvatarProps) {
  // 默认尺寸按端：桌面 28（reui 列表密度），手机 40（Ionic iOS 列表头像、antd-mobile List 的 40–44）
  const size = () => props.size ?? (TOUCH ? 40 : 28)
  // 记住失败的那个地址而不是一个开关：换了地址（启动时缓存的旧头像 → 接口返回的新头像）要重新加载
  const failedSrc = signal<string | undefined>(undefined)
  const src = () => (props.src && props.src !== failedSrc() ? props.src : undefined)
  // 自己的头像是「我的」（ADR 0016）：主色底，和其他坐席的中性灰区分开
  const fg = (): ColorToken => props.tone?.[1] ?? (props.self === true ? (TOUCH ? 'primary-solid-foreground' : 'primary-foreground') : 'avatar-foreground')
  const pressable = () => props.onPress !== undefined
  return (
    <View
      testID={props.testID}
      role={pressable() ? 'button' : undefined}
      accessibilityLabel={pressable() ? props.label ?? props.name : undefined}
      accessibilityState={pressable() && props.expanded !== undefined ? { expanded: props.expanded } : undefined}
      hitSlop={TOUCH && pressable() ? Math.max(0, Math.ceil((44 - size()) / 2)) : undefined}
      onPress={pressable() ? () => props.onPress?.() : undefined}
      class={pressable() ? `relative rounded-full ${TRANSITION.press} active:opacity-80 ${FOCUS_RING} ${POINTER}` : 'relative'}
      style={{ width: size(), height: size(), ...(pressable() ? PRESS_TRANSITION_STYLE : {}) }}
    >
      <View
        class="w-full h-full rounded-full items-center justify-center overflow-hidden"
        classList={{ 'bg-avatar': props.self !== true && !props.tone, [TOUCH ? 'bg-primary-solid' : 'bg-primary']: props.self === true && !props.tone }}
        style={props.tone ? { backgroundColor: token(props.tone[0]) as string } : undefined}
      >
        {/* 兜底常驻在底层、图片叠在上面：没有头像、加载中、超时或失败时都露出兜底 */}
        <If
          when={props.person}
          else={
            <Text
              testID={props.fallbackTestID}
              class="font-medium"
              style={{ color: token(fg()) as string }}
              classList={{ [TEXT_SIZE.body]: size() <= 32, [TEXT_SIZE.title]: size() > 32 }}
            >
              {initial(props.name)}
            </Text>
          }
        >
          <View testID={props.fallbackTestID}>
            <Icon name="user" size={Math.round(size() / 2)} color={fg()} />
          </View>
        </If>
        <If when={src()}>
          {(url) => <Image testID={props.testID ? `${props.testID}-img` : undefined} src={url()} onError={() => failedSrc.set(url())} class="absolute inset-0 w-full h-full" />}
        </If>
      </View>
      <If when={props.badge}>
        <View class="absolute right-0 bottom-0">{props.badge}</View>
      </If>
    </View>
  )
}
