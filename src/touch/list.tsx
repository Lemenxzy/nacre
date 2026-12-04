import { Text, View, pixelRatio, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Icon } from '../Icon'
import { CheckMark } from '../Checkbox'
import { FOCUS_RING_INSET } from '../motion'
import { TRANSITION } from '../motionTokens'
import { present, slot } from '../slot'
import { TouchSheetSurface } from './sheetSurface'

/** 发丝线粗细：一个物理像素（3x 屏 0.33pt），随屏幕密度变 */
export const hairline = (): number => 1 / pixelRatio()

/**
 * 分组里一行的外层：左缩 16 的发丝分隔线（iOS inset grouped，线从文字起点画到右边），最后一行不画。
 * 线不用 border 画：iOS 上带左外边距的视图加底边框，会在组顶多描一道不受圆角裁切的细线（FINDINGS 102）；
 * 改成外层铺分隔线色、底部留一个物理像素的内边距露出来，里层 `TOUCH_CELL` 铺卡片底盖住其余部分。
 * 外层吃掉了左 16，里层伸回去，按下高亮仍铺满整宽、文字从 16 起。
 */
export const touchSeparator = (): string => `ml-4 bg-separator pb-[${hairline()}px] last:pb-0`
/** 配 `touchSeparator` 的里层：伸回外层吃掉的左 16，自己带 px-4 和卡片底 */
export const TOUCH_CELL = '-ml-4 px-4 bg-card'
/** 通栏发丝线（导航栏下沿、tab 栏上沿、输入区上沿） */
export const hairlineTop = (): string => `border-t-[${hairline()}px] border-separator`
export const hairlineBottom = (): string => `border-b-[${hairline()}px] border-separator`

/**
 * 手机的分组列表（iOS inset grouped）：页面底用 `bg-plane`，组是无描边的 `bg-card` 圆角块，行间左缩的发丝分隔（`touchSeparator`）。
 * 在 TouchSheet 里，默认平铺在面板材质上；其他容器可传 plain 使用通栏布局。
 * 「我的」、转接弹层、触控选择面板共用；只在手机路径上出现，桌面不用。
 */
export function TouchGroup(props: { testID?: string; title?: string; hint?: string; plain?: boolean; children?: JSX.Element }) {
  const sheet = TouchSheetSurface()
  const plain = () => props.plain ?? sheet
  return (
    <View testID={props.testID} class="gap-1.5">
      <If when={props.title}>
        <Text role="header" class="text-m-small font-medium text-muted-foreground" classList={{ 'px-8': !plain(), 'px-4': plain() }}>{props.title}</Text>
      </If>
      {/* iOS 26 的分组列表圆角约 24（Konsta UI v5 同值），连续曲率 */}
      <View class="overflow-hidden" classList={{ 'bg-card': !sheet, 'mx-4 rounded-3xl': !plain() }} style={plain() ? undefined : { borderCurve: 'continuous' }}>{props.children}</View>
      <If when={props.hint}>
        <Text class="text-m-caption text-muted-foreground" classList={{ 'px-8': !plain(), 'px-4': plain() }}>{props.hint}</Text>
      </If>
    </View>
  )
}

export type TouchRowProps = {
  testID?: string
  /** 标题；给了 content 时可省 */
  label?: string
  /** 标题下面的说明或所属路径。长文字换行，整行随内容增高。 */
  description?: string
  /** 行首（色点、图标），宽度由调用方给 */
  leading?: JSX.Element
  /** 行尾的说明文字（当前值、接待量），灰字；与标题同字号（iOS 设置页惯例，同 TouchValueRow 的值） */
  detail?: string
  detailClass?: string
  /** 行尾自定义内容（开关） */
  trailing?: JSX.Element
  /** 选中项右侧打勾；默认单选，复选行传 checkRole="checkbox" */
  checked?: boolean
  checkRole?: 'checkbox' | 'radio'
  /** 进入下一级：右侧箭头 */
  chevron?: boolean
  destructive?: boolean
  disabled?: boolean
  onPress?: () => void
  /** 长按（LongPressMenu 的 children 写成函数时拿到的 openMenu）：行自己接点按，外层收不到长按，要交给行 */
  onLongPress?: () => void
  /** 点按由外层接（MenuTrigger 加 `group` 和 `touchSeparator()`）：分隔线由外层画，按下高亮跟外层走，仍铺满整宽 */
  pressedByParent?: boolean
  /**
   * 复合内容，替换标题与说明那一列（记录卡、小记、字段名 + 值）：上下各 12，宽度占满，行首、行尾、箭头照常。
   * 内容自己排版，字号走 TEXT_SIZE；读屏名用 accessibilityLabel 给，不给就念内容里的文字。
   */
  content?: JSX.Element
  accessibilityLabel?: string
  /**
   * 分隔线与左缩进由外层负责：行被 LongPressMenu 这类包裹层包着时，外层带 `touchSeparator()` 画线并吃掉左 16，行不再画线。
   * 行被包住后永远是包裹层的唯一子元素，自己画的线会被 `last:pb-0` 吃掉，所以必须交给外层。直接放在 TouchGroup 里的行不要传。
   */
  separatorByParent?: boolean
}

/** 分组行最少 48pt，长标题和说明换行；分隔线只出现在相邻两行之间。 */
export function TouchRow(props: TouchRowProps) {
  // content 是 getter，条件渲染给的又是取值函数：缓存取到底的值，判断、渲染、读屏名用同一份，子树只建一次
  const sheet = TouchSheetSurface()
  const content = slot(() => props.content)
  const hasContent = () => present(content())
  const leading = slot(() => props.leading)
  const trailing = slot(() => props.trailing)
  // 有说明时行首对齐标题那一行
  const leadingTop = () => !!props.description && !hasContent()
  const pressable = () => !!props.onPress
  const hasRole = () => pressable() || props.checked !== undefined
  // 分隔线从文字起点画起（iOS 设置页：有行首图标时线让过图标）。量文字列在行里的 x，外层左缩这么多、里层伸回来；
  // 分隔线交给外层（touchSeparator 固定左缩 16）时按 16 伸回
  const textX = signal(16)
  const selfLine = () => !props.pressedByParent && !props.separatorByParent
  const inset = () => (selfLine() && props.leading ? textX() : 16)
  const cell = (
      <View
        style={{ marginLeft: sheet && selfLine() ? 0 : -inset() }}
        role={props.checked !== undefined ? props.checkRole ?? 'radio' : pressable() ? 'button' : undefined}
        testID={props.testID}
        // 调用方给的读屏名总是生效（只读的小记卡也要念状态与分类）；标题 + 说明拼出来的读屏名只给有角色、且显示着标题列的行，
        // content 模式下屏幕上是 content，不念被它替换掉的 label
        accessibilityLabel={props.accessibilityLabel ?? (hasRole() && !hasContent() ? [props.label, props.description].filter(Boolean).join(', ') || undefined : undefined)}
        // 只读但带勾选状态的行也要是读屏元素（iOS 只有可点、有读屏名或显式 accessible 才算），否则勾选状态读不到
        accessible={props.checked !== undefined ? true : undefined}
        accessibilityValue={hasRole() && props.detail ? { text: props.detail } : undefined}
        accessibilityState={hasRole() ? { checked: props.checked, disabled: !!props.disabled } : undefined}
        disabled={props.disabled}
        onPress={props.onPress}
        onLongPress={props.onLongPress}
        class={`relative min-h-12 px-4 flex-row items-center gap-3 ${FOCUS_RING_INSET} ${TRANSITION.state}`}
        classList={{
          'bg-card': !sheet,
          'active:bg-chrome-press': sheet && pressable() && !props.disabled,
          'active:bg-highlight': !sheet && pressable() && !props.disabled,
          'group-active:bg-highlight': !!props.pressedByParent && !props.disabled,
        }}
      >
        {/* 选中只靠行尾打勾、不铺底色（iOS 设置页惯例）：底色叠在一组卡片里像按下没松开 */}
        {/* 置灰只淡内容：卡片底半透明会透出外层铺的分隔线色，整组成了灰块（接待状态切换中三行一起灰，像全选了） */}
        <View class="flex-1 min-w-0 flex-row items-center gap-3" classList={{ 'opacity-40': !!props.disabled }}>
          {/* 有说明时行首对齐标题那一行（iOS 惯例）：同字号的不可见占位字撑出标题行高，色点在这一行里居中 */}
          <If when={present(leading())}>
            {/* 行首只建一份：对齐方式换成类名切换，不分两个分支各读一次插槽 */}
            <View class="shrink-0 flex-row items-center" classList={{ 'self-start py-2.5': leadingTop(), 'justify-center': !leadingTop() }}>
              <If when={leadingTop()}>
                <Text class="w-0 text-m-body opacity-0" accessible={false}>{'\u200b'}</Text>
              </If>
              {leading() as JSX.Element}
            </View>
          </If>
          <If
            when={!hasContent()}
            else={<View class="flex-1 min-w-0 justify-center py-3">{content() as JSX.Element}</View>}
          >
            <View class="flex-1 min-w-0 justify-center py-2.5 gap-0.5" onLayout={(e) => { if (e.bounds.origin.x > 0) textX.set(16 + e.bounds.origin.x) }}>
              <Text class="text-m-body" classList={{ 'text-destructive-text text-center': !!props.destructive, 'text-foreground': !props.destructive }}>
                {props.label ?? ''}
              </Text>
              <If when={props.description}>{(detail) => <Text class="text-m-small text-muted-foreground">{detail()}</Text>}</If>
            </View>
          </If>
          <If when={props.detail}>
            <Text class={`max-w-[42%] text-right text-m-body tabular-nums ${props.detailClass ?? 'text-muted-foreground'}`}>{props.detail}</Text>
          </If>
          <If when={present(trailing())}><View class="shrink-0 items-end justify-center">{trailing() as JSX.Element}</View></If>
          <If when={props.checked !== undefined}>
            <View class="shrink-0 w-5.5 h-5.5 items-center justify-center">
              <If when={props.checkRole === 'checkbox'} else={
                <If when={props.checked}><Icon name="check" size={20} color="brand-text" /></If>
              }>
                <CheckMark checked={!!props.checked} />
              </If>
            </View>
          </If>
          <If when={props.chevron}>
            <Icon name="chevron-right" size={14} color="text-tertiary" />
          </If>
        </View>
      </View>
  )
  // 外层画线（LongPressMenu 带 touchSeparator()）或按下由外层接时直接交出这一行：外层就是长按与按下的触发框，
  // 再套一层会让触发框从左缩 16 处起算，长按最左 16 不响应、上浮预览被裁掉一条
  if (sheet && selfLine()) {
    return <>{cell}<View accessible={false} class="shrink-0 bg-separator last:hidden" style={{ marginLeft: inset(), height: hairline() }} /></>
  }
  return selfLine()
    ? <View class={`bg-separator pb-[${hairline()}px] last:pb-0`} style={{ marginLeft: inset() }}>{cell}</View>
    : cell
}
