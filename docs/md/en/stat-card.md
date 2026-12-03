# StatCard

> One metric on a dashboard: title, value, change, and secondary metrics below a divider. It can be pressable and selected (press a card to switch the trend chart’s metric). Place it on plane.

Status: stable · Components: StatCard, StatCardGroup, StatStrip

## Import

```tsx
import { StatCard, StatCardGroup, StatStrip } from 'nacre'
```

## Usage

```tsx
import { View } from 'nsh'
import { StatCard, TOUCH } from 'nacre'

export function StatCardUsage() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard title="Chats handled" value="1,284" delta={{ label: '+5.0% vs. yesterday', trend: 'up', tone: 'good' }} />
      <StatCard title="Avg. response time" value="38s" delta={{ label: '+12.0% vs. yesterday', trend: 'up', tone: 'bad' }} />
    </View>
  )
}
```

## Examples

### Help and secondary metrics

help puts a question-mark explanation next to the title; the caller formats delta’s label, trend is the direction and tone is good or bad (the caller flips it for lower-is-better metrics); extra holds the secondary metrics below the divider, which can also carry help.

```tsx
import { View } from 'nsh'
import { StatCard, TOUCH } from 'nacre'

export function StatCardDetail() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard
        title="Chats handled"
        help="Chats accepted today"
        value="1,284"
        delta={{ label: '+5.0% vs. yesterday', trend: 'up', tone: 'good' }}
        extra={[
          { label: 'Handled by agents', value: '932', help: 'Handled by an agent after transfer to a human' },
          { label: 'Handled by bot', value: '352' },
        ]}
      />
      <StatCard
        title="Avg. queue time"
        value="1m 12s"
        delta={{ label: '-8.0% vs. yesterday', trend: 'down', tone: 'good' }}
        extra={[
          { label: 'Longest wait', value: '6m 40s' },
          { label: 'Abandoned', value: '17' },
        ]}
      />
    </View>
  )
}
```

### Pressable and selected

With onPress the card is a button: a faint border on hover, a slightly stronger border on press (no scaling), and a 1pt foreground border on the selected card.

Phone: With onPress it is a button: the outline darkens on press (no scaling), and the selected card gets a 1 pt foreground outline.

```tsx
import { View, signal } from 'nsh'
import { StatCard, TOUCH } from 'nacre'

export function StatCardSelectable() {
  const metric = signal('sessions')
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard title="Chats handled" value="1,284" selected={metric() === 'sessions'} onPress={() => metric.set('sessions')} />
      <StatCard title="Avg. response time" value="38s" selected={metric() === 'response'} onPress={() => metric.set('response')} />
      <StatCard title="Satisfaction" value="96.2%" selected={metric() === 'csat'} onPress={() => metric.set('csat')} />
    </View>
  )
}
```

### A row of tray cards (StatCardGroup)

variant="tray": a muted tray holds a raised card with the title, value and change, and the secondary metrics sit on the tray. Put a row of cards in StatCardGroup for equal heights and widths with --space-panel between them; when every card’s secondary metrics fit on one line they all lay out across, and when one does not (a narrow window, long labels) they all stack, so no card leaves an empty line at the bottom.

```tsx
import { StatCard, StatCardGroup } from 'nacre'

export function StatCardTrayGroup() {
  return (
    <StatCardGroup>
      <StatCard
        variant="tray"
        title="Chats handled"
        value="128"
        delta={{ label: '+28.0%', trend: 'up', tone: 'good' }}
        extra={[
          { label: 'Online', value: '96' },
          { label: 'Calls', value: '32' },
        ]}
      />
      <StatCard
        variant="tray"
        title="Avg. response time"
        value="38s"
        delta={{ label: '-6.0%', trend: 'down', tone: 'good' }}
        extra={[
          { label: 'First reply', value: '21s' },
          { label: 'Longest', value: '4m' },
          { label: 'Overdue', value: '3' },
        ]}
      />
    </StatCardGroup>
  )
}
```

### Joined stat strip (StatCardGroup joined)

joined: a row of cards merges into one flat panel (the stat strips in Tessel and Linear Insights) with a hairline between cells and the secondary metrics under one hairline running across; every cell’s top takes the tallest one’s height so that line stays straight. One layer lighter than a row of tray cards, for the first row of a page’s main area. Cards are still written as variant="tray".

```tsx
import { StatCard, StatCardGroup } from 'nacre'

export function StatCardJoinedGroup() {
  return (
    <StatCardGroup joined>
      <StatCard
        variant="tray"
        title="Chats handled"
        value="128"
        delta={{ label: '+28.0%', trend: 'up', tone: 'good' }}
        extra={[
          { label: 'Online', value: '96' },
          { label: 'Calls', value: '32' },
        ]}
      />
      <StatCard
        variant="tray"
        title="Avg. response time"
        value="38s"
        delta={{ label: '-6.0%', trend: 'down', tone: 'good' }}
        extra={[
          { label: 'First reply', value: '21s' },
          { label: 'Overdue', value: '3' },
        ]}
      />
    </StatCardGroup>
  )
}
```

### StatStrip

After Panelo dashboard-pages-11’s “Today in numbers”: a few numbers of the same scope in one row (small label, 20pt number, a quieter note), wrapping when narrow. Separate two groups of different scope with separated, which draws a vertical rule; trailing holds the one number to act on or an action. Hovering a label shows its help. variant="inline" drops the card for one line of “label value” under a PageIntro title (see Page intro on the PaneHeader page).

```tsx
import { View } from 'nsh'
import { Button, StatStrip } from 'nacre'

export function StatStripUsage() {
  return (
    <View class="w-140 max-w-full">
      <StatStrip
        testID="strip-usage"
        accessibilityLabel="Today"
        items={[
          { label: 'First online', value: '09:02', testID: 'strip-first' },
          { label: 'Working', value: '5h 12m', help: 'Time online and available today' },
          { label: 'On break', value: '22m', note: '7%' },
          { label: 'Suspended', value: '0s', muted: true },
        ]}
        trailing={<Button size="sm" variant="secondary">Reply</Button>}
      />
    </View>
  )
}
```

### Empty and loading

muted dims the value to the placeholder color, and note gives the reason; without value, the number area is a skeleton. icon gives each card a visual anchor, and the change direction becomes a small arrow next to the number.

```tsx
import { View } from 'nsh'
import { StatCard, TOUCH } from 'nacre'

export function StatCardStates() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard title="First contact resolution" value="– –" muted note="Unavailable under current filters" />
      <StatCard title="Satisfaction" />
      <StatCard icon="headset" title="Online agents" value="42" delta={{ label: '+3 vs. yesterday', trend: 'up' }} />
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Focus a pressable card (with onPress) and the help question mark |
| Space / Return | Press the card (toggle selection) |

## Accessibility

- The accessible name is “title value”; a pressable card has role button, and selected announces the selected state.
- Color alone doesn’t say whether a change is good: write the full direction and amount in delta’s label (“+5.0% vs. yesterday”).

## Do / Don’t

**Do**

- Place it on plane
- Let the metric’s direction decide whether a change is good (tone)
- Give cards in a row the same structure (all with or all without secondary metrics)

**Don’t**

- Place it directly on a white background
- Put long text or charts in the card (use viz for sparklines)

## API

### StatCard

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'tile' \| 'tray'` | — | `tile`（默认）：一张平面板，副指标在分隔线下； `tray`：托盘式（Panelo stats-1、dashboard-pages-3）：凸起的内卡放标题、大数与环比胶囊，下沉的托盘放副指标，主次靠面的高低分开。只在桌面，手机按 tile |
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

\* required

### StatCardGroup

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` * | `JSX.Element` | — |  |
| `class` | `string` | — | 附加类（外边距） |
| `testID` | `string` | — |  |
| `joined` | `boolean` | — | 拼接式（Tessel、Linear Insights 的指标条）：一排卡合成一个平面板，格与格之间一根发丝竖线，副指标在一根贯穿的发丝横线下。 比一排托盘卡轻一层（没有托盘、没有内卡），适合页面上主区的第一行指标。卡用 variant="tray" 写，进了 joined 的组按格画 |

\* required

### StatStrip

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` * | `readonly StatFigure[]` | — |  |
| `variant` | `'tile' \| 'inline'` | — | `tile`（默认）：一张卡里小标签在上、20 号数字在下，自成一段； `inline`：不套卡、一行「标签 值」，跟在页面标题下面当一句补充（Panelo dashboard-pages-9 的副标题行） |
| `trailing` | `JSX.Element` | — | 行尾（右对齐）：一个要处理的数或一个动作 |
| `accessibilityLabel` | `string` | — | 整条的读屏名（「今天」） |
| `testID` | `string` | — |  |

\* required

## Related

- Card (card)
- Skeleton (skeleton)
- Tooltip (tooltip)
