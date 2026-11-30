import { Text, View, token } from 'nsh'
import { Divider } from './Divider'
import { HelpTip } from './HelpTip'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import type { JSX } from 'nsh'
import { Skeleton } from './Skeleton'
import { FOCUS_RING, POINTER } from './motion'
import { TILE_CLASS, tileStyle } from './surface'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'

/** 环比：label 由调用方格式化（「较昨日 +5.0%」）；trend 是好坏方向（越低越好的指标由调用方反过来）；tone 给了才上色，同网页版 colored */
export type StatDelta = { label: string; trend: 'up' | 'down'; tone?: 'good' | 'bad' }

export type StatExtra = { label: string; value: string; help?: string; testID?: string }

export type StatCardProps = {
  title: string
  /** 已格式化的值；加载中不给 */
  value?: string
  help?: string
  delta?: StatDelta
  extra?: StatExtra[]
  /** 值是空占位（– / – –） */
  muted?: boolean
  note?: string
  /** 标题前的着色小图标块（看板指标卡；照参考稿：图标给每张卡一个视觉锚点） */
  icon?: IconName
  /** 右上的迷你图（如近期趋势的小柱），有它时不画趋势方块 */
  viz?: JSX.Element
  /** 可点的卡（留言记录的状态切换）：当前项 selected */
  selected?: boolean
  onPress?: () => void
  testID?: string
}

function StatLabel(props: { label: string; help?: string; testID?: string }) {
  return (
    <View class="flex-row items-center gap-1 shrink min-w-0">
      <Text class={`shrink truncate ${TEXT_SIZE.small} text-muted-foreground`}>{props.label}</Text>
      <If when={props.help}>{(help) => <HelpTip text={help()} testID={props.testID ? `${props.testID}-help` : undefined} />}</If>
    </View>
  )
}

/** 指标卡（照网页版 metric-card）：标题 12 + 数字 34 tabular，右上趋势方块，副指标在分隔线下；内边 21；小卡的面（ADR 0009）；可点时悬停加淡描边、按下描边再深一档（不缩放），当前项 1pt foreground 描边 */
export function StatCard(props: StatCardProps) {
  const toneClass = () => ({ 'text-success-text': props.delta?.tone === 'good', 'text-destructive-text': props.delta?.tone === 'bad', 'text-muted-foreground': props.delta?.tone === undefined })
  return (
    <View
      role={props.onPress ? 'button' : undefined}
      testID={props.testID}
      accessibilityLabel={`${props.title} ${props.value ?? ''}`}
      accessibilityState={{ selected: props.selected === true }}
      onPress={props.onPress ? () => props.onPress?.() : undefined}
      // 手机上指标卡多半竖排：flex-1 在竖排里把高度基准压到 0，副指标被截（2026-11-27 手机组件评审）；改成按内容撑高、横排时仍平分多出的宽
      class={`${TOUCH ? 'grow shrink-0 basis-auto p-4' : 'flex-1 p-(--space-section)'} min-w-0 ${TILE_CLASS} ${TRANSITION.color} ${props.onPress ? POINTER : ''}`}
      classList={{
        'border-foreground': props.selected === true,
        // 可点的卡：悬停只加淡描边、按下再深一档（不抬升、不换阴影、不缩放，motion.tsx PRESS），键盘焦点环
        // 不用 hover:bg-<半透明>：tile 底是不透明渐变，会换掉它、透出投影（评分 B7）；悬停与按下都弱于选中（选中是 foreground 描边）
        [FOCUS_RING]: props.onPress !== undefined && props.selected !== true,
      }}
      // 悬停 / 按下的描边也走内联状态样式：类名 hover:border-* 排在 TILE_CLASS 的 dark:border-foreground/10 之后不生效，深色悬停看不出（2026-11-26 组件交互评审）。
      // 由浅到深：静止透明（深色 10%）→ 悬停 text-tertiary → 按下 control-border → 选中 foreground
      hoverStyle={props.onPress && props.selected !== true ? { borderColor: token('text-tertiary') as string } : undefined}
      activeStyle={props.onPress && props.selected !== true ? { borderColor: token('control-border') as string } : undefined}
      // 选中边写进内联样式：tileStyle 的深色内联描边会盖掉 border-foreground 类（评分系列 B 第五轮：深色下选中看不出来）
      style={props.selected === true ? { ...tileStyle(), borderColor: token('foreground') as string } : tileStyle()}
      // 焦点环和描边之间留 2pt 底色间隙：选中卡聚焦时选中描边仍在、焦点环在外圈，两者同时看得出（原先焦点阴影盖掉了选中描边，2026-11-27 组件交互复评）
      focusVisibleStyle={props.onPress ? {
        ...(props.selected === true ? { borderColor: token('foreground') as string } : {}),
        boxShadow: `0 0 0 2px ${token('background') as string}, 0 0 0 3.5px ${token('ring') as string}, ${tileStyle().boxShadow as string}`,
      } : undefined}
    >
      <View class="flex-row items-start justify-between gap-2">
        <View class="flex-row items-center gap-2 shrink min-w-0">
          <If when={props.icon}>
            {(name) => (
              // 指标图标块：选中态的淡品牌底 + 品牌标记色，每张卡带一点主题，又不抢数值
              <View class="w-7 h-7 rounded-lg items-center justify-center bg-selection">
                <Icon name={name()} size={16} color="selection-indicator" />
              </View>
            )}
          </If>
          <StatLabel label={props.title} help={props.help} testID={props.testID} />
        </View>
        <If when={props.viz}>{props.viz}</If>
        <If when={!props.viz && !props.icon ? props.delta : undefined}>
          {(delta) => (
            <View testID={props.testID ? `${props.testID}-trend` : undefined} class="w-7 h-7 rounded-md bg-muted items-center justify-center">
              <Icon
                name={delta().trend === 'down' ? 'trending-down' : 'trending-up'}
                size={16}
                color={delta().tone === 'good' ? 'success-text' : delta().tone === 'bad' ? 'destructive-text' : 'foreground'}
              />
            </View>
          )}
        </If>
      </View>
      <View class="flex-row flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 mt-1">
        <If when={props.value !== undefined} else={<Skeleton class="h-10 w-16" />}>
          <Text class={`${TOUCH ? 'text-m-large' : 'text-metric'} font-medium tabular-nums`} classList={{ 'text-foreground': props.muted !== true, 'text-muted-foreground': props.muted === true }}>
            {props.value ?? ''}
          </Text>
        </If>
        <If when={props.delta}>
          {(delta) => (
            <View class="flex-row items-center gap-1">
              {/* 有图标块时趋势方块不画，方向改由数字旁的小箭头表达 */}
              <If when={props.icon}>
                <View testID={props.testID ? `${props.testID}-trend` : undefined}>
                  <Icon
                    name={delta().trend === 'down' ? 'trending-down' : 'trending-up'}
                    size={12}
                    color={delta().tone === 'good' ? 'success-text' : delta().tone === 'bad' ? 'destructive-text' : 'muted-foreground'}
                  />
                </View>
              </If>
              <Text testID={props.testID ? `${props.testID}-delta` : undefined} class={`${TEXT_SIZE.small} tabular-nums`} classList={toneClass()}>
                {delta().label}
              </Text>
            </View>
          )}
        </If>
      </View>
      <If when={props.extra && props.extra.length > 0 ? props.extra : undefined}>
        {(extra) => (
          <>
            <Divider class="my-3" />
            <View class="gap-2">
              <Each of={extra()} key={(item) => item.label}>
                {(item) => (
                  <View testID={item().testID} class="flex-row items-center justify-between gap-2">
                    <StatLabel label={item().label} help={item().help} testID={item().testID} />
                    <Text class={`${TEXT_SIZE.small} tabular-nums text-foreground`}>{item().value}</Text>
                  </View>
                )}
              </Each>
            </View>
          </>
        )}
      </If>
      <If when={props.note}>
        <Text class={`mt-2 ${TEXT_SIZE.caption} text-muted-foreground`}>{props.note}</Text>
      </If>
    </View>
  )
}
