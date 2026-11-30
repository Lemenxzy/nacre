# 指标卡 StatCard

> 看板上的一项指标：标题、数值、环比、分隔线下的副指标；可点可选中（点卡切换趋势图的指标）。放在 plane 上。

状态：stable · 组件：StatCard

## 引入

```tsx
import { StatCard } from 'nacre'
```

## 用法

```tsx
import { View } from 'nsh'
import { StatCard, TOUCH } from 'nacre'

export function StatCardUsage() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard title="接待量" value="1,284" delta={{ label: '较昨日 +5.0%', trend: 'up', tone: 'good' }} />
      <StatCard title="平均响应时长" value="38s" delta={{ label: '较昨日 +12.0%', trend: 'up', tone: 'bad' }} />
    </View>
  )
}
```

## 示例

### 说明与副指标

help 在标题旁放问号说明；delta 的 label 由调用方格式化，trend 是方向、tone 是好坏（越低越好的指标由调用方反过来）；extra 是分隔线下的副指标，也可以带 help。

```tsx
import { View } from 'nsh'
import { StatCard, TOUCH } from 'nacre'

export function StatCardDetail() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard
        title="接待量"
        help="今日已接入的会话数"
        value="1,284"
        delta={{ label: '较昨日 +5.0%', trend: 'up', tone: 'good' }}
        extra={[
          { label: '人工接待', value: '932', help: '转人工后由坐席接待' },
          { label: '机器人接待', value: '352' },
        ]}
      />
      <StatCard
        title="平均排队时长"
        value="1m 12s"
        delta={{ label: '较昨日 -8.0%', trend: 'down', tone: 'good' }}
        extra={[
          { label: '最长排队', value: '6m 40s' },
          { label: '放弃排队', value: '17' },
        ]}
      />
    </View>
  )
}
```

### 可点与选中

给 onPress 就是按钮：悬停加淡描边、按下描边再深一档（不缩放），当前项 selected 加 1pt foreground 描边。

手机：给 onPress 就是按钮：按下描边加深（不缩放），当前项 selected 加 1pt foreground 描边。

```tsx
import { View, signal } from 'nsh'
import { StatCard, TOUCH } from 'nacre'

export function StatCardSelectable() {
  const metric = signal('sessions')
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard title="接待量" value="1,284" selected={metric() === 'sessions'} onPress={() => metric.set('sessions')} />
      <StatCard title="平均响应时长" value="38s" selected={metric() === 'response'} onPress={() => metric.set('response')} />
      <StatCard title="满意度" value="96.2%" selected={metric() === 'csat'} onPress={() => metric.set('csat')} />
    </View>
  )
}
```

### 空值与加载

muted 把值降成占位色，note 写原因；value 不给时数值处是骨架。icon 给每张卡一个视觉锚点，这时环比方向改为数字旁的小箭头。

```tsx
import { View } from 'nsh'
import { StatCard, TOUCH } from 'nacre'

export function StatCardStates() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard title="一次解决率" value="– –" muted note="当前条件下不可用" />
      <StatCard title="满意度" />
      <StatCard icon="headset" title="在线坐席" value="42" delta={{ label: '较昨日 +3', trend: 'up' }} />
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 聚焦到可点的卡（有 onPress 时）与说明问号 |
| Space / Return | 按下卡片（切换选中） |

## 无障碍

- 读屏名是「标题 数值」；可点时 role 是 button，selected 报选中态。
- 环比只靠颜色时读不出好坏：delta 的 label 要写全方向与幅度（「较昨日 +5.0%」）。

## 该用 / 不该用

**该用**

- 放在 plane 上
- 环比的好坏由指标方向决定（tone）
- 一行的卡用同样的结构（都有或都没有副指标）

**不该用**

- 在白底上直接放
- 在卡里放大段文字或图表（迷你图用 viz）

## API

### StatCard

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` * | `string` | — |  |
| `value` | `string` | — | 已格式化的值；加载中不给 |
| `help` | `string` | — |  |
| `delta` | `StatDelta` | — |  |
| `extra` | `StatExtra[]` | — |  |
| `muted` | `boolean` | — | 值是空占位（– / – –） |
| `note` | `string` | — |  |
| `icon` | `IconName` | — | 标题前的着色小图标块（看板指标卡；照参考稿：图标给每张卡一个视觉锚点） |
| `viz` | `JSX.Element` | — | 右上的迷你图（如近期趋势的小柱），有它时不画趋势方块 |
| `selected` | `boolean` | — | 可点的卡（留言记录的状态切换）：当前项 selected |
| `onPress` | `() => void` | — |  |
| `testID` | `string` | — |  |

\* 必填

## 相关

- 卡片 Card（card）
- 骨架 Skeleton（skeleton）
- 提示 Tooltip（tooltip）
