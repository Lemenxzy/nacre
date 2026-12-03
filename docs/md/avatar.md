# 头像 Avatar

> 代表一个人：有图显示图，没图显示名字首字，客户用人形兜底；右上、右下角可叠状态与角标。

状态：stable · 组件：Avatar

## 引入

```tsx
import { Avatar } from 'nacre'
```

## 用法

```tsx
import { Text, View } from 'nsh'
import { Avatar, TEXT_SIZE } from 'nacre'

export function AvatarUsage() {
  return (
    <View class="flex-row items-center gap-2">
      <Avatar name="陈智源" />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>陈智源</Text>
    </View>
  )
}
```

## 示例

### 尺寸

size 是边长，桌面默认 28、手机默认 40；会话列表 36、行内 24。32 以下首字用 body 字号，更大用 title。

手机：手机上不传 size 时是 40（Ionic、antd-mobile 列表头像）；示例显式写了 24 / 28 / 36 三档。

```tsx
import { View } from 'nsh'
import { Avatar } from 'nacre'

export function AvatarSizes() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name="陈智源" size={24} />
      <Avatar name="陈智源" size={28} />
      <Avatar testID="avatar-36" name="陈智源" size={36} />
    </View>
  )
}
```

### 兜底

没图、加载中或加载失败时露出兜底：坐席显示首字；客户昵称常是系统生成的，传 person 显示实心人像剪影（头 + 肩贴底裁在圆里，macOS 通讯录的占位头像）。tone 按身份给底色与前景色，剪影用前景色。

```tsx
import { View } from 'nsh'
import { Avatar } from 'nacre'

export function AvatarFallback() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name="林嘉怡" size={36} />
      <Avatar name="客户" person size={36} fallbackTestID="avatar-person" />
      <Avatar name="客户" person size={36} tone={['secondary', 'foreground']} />
    </View>
  )
}
```

### 自己的头像

self 用主色底（「我的」），和其他坐席的中性灰区分开。

```tsx
import { View } from 'nsh'
import { Avatar } from 'nacre'

export function AvatarSelf() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name="林嘉怡" size={36} />
      <Avatar name="陈智源" size={36} self />
    </View>
  )
}
```

### 叠状态

badge 放在右下角，topBadge 放在右上角。两个插槽可以同时显示，例如上方放带 ring 的 PresenceDot，下方放渠道或提醒。

```tsx
import { View } from 'nsh'
import { Avatar, Badge, PresenceDot } from 'nacre'

export function AvatarWithPresence() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name="林嘉怡" size={36} badge={<PresenceDot ring kind="online" label="在线" />} />
      <Avatar name="王思敏" size={36} badge={<PresenceDot ring kind="offline" label="离线" />} />
      <Avatar
        testID="avatar-two-badges"
        name="客户"
        size={40}
        person
        topBadge={<PresenceDot testID="avatar-top-status" ring kind="online" label="在线" />}
        badge={<Badge testID="avatar-bottom-alert" dot ring label="有新消息" />}
      />
    </View>
  )
}
```

### 可点头像

给 onPress 就是按钮：点消息里的客户头像打开客户栏。按下降到 80% 透明度、不缩放（同媒体缩略图），Tab 可聚焦、画焦点环；label 是读屏名，打开的是可收起的面板时给 expanded。

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, TEXT_SIZE } from 'nacre'

export function AvatarPressable() {
  const open = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Avatar
        testID="avatar-pressable"
        name="客户"
        person
        size={36}
        tone={['secondary', 'foreground']}
        label="查看客户信息"
        expanded={open()}
        onPress={() => open.update((v) => !v)}
      />
      <Text testID="avatar-pressable-state" class={`${TEXT_SIZE.small} text-muted-foreground`}>
        {open() ? '客户栏已打开' : '点头像打开客户栏'}
      </Text>
    </View>
  )
}
```

## 无障碍

- 头像本身不是读屏节点：名字要在旁边以文字出现。
- 叠的 PresenceDot 读它的 label（「在线」）。
- 可点头像（给了 onPress）是按钮：读 label（不给读 name），Tab 可达，Enter / 空格触发；给了 expanded 读展开 / 收起。

## 该用 / 不该用

**该用**

- 自己用 self 区分
- 客户没有可信昵称时用 person
- 状态用 badge 叠 PresenceDot
- 可点头像用 onPress，不在外面自己包 role="button"

**不该用**

- 放 logo 或图标
- 只放头像不写名字
- 可点头像按下时缩放

## API

### Avatar

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `name` * | `string` | — |  |
| `src` | `string` | — |  |
| `size` | `number` | — |  |
| `self` | `boolean` | — | 当前坐席自己的头像：主色底（「我的」，ADR 0016 允许的品牌位置），和其他坐席的中性灰区分开 |
| `badge` | `JSX.Element` | — | 右下角的角标（在线点、渠道） |
| `topBadge` | `JSX.Element` | — | 右上角的角标，可与右下角 badge 同时显示（在线状态和来源渠道） |
| `tone` | `readonly [ColorToken, ColorToken]` | — | 按身份取的底色与前景色（客户头像）；不给就是中性 avatar 色 |
| `person` | `boolean` | — | 没有图片时露出实心人像剪影而不是首字（客户：昵称常是系统生成的，首字没有意义）；剪影是头 + 肩、贴底裁在圆里（macOS 通讯录的占位头像），用前景色画 |
| `onPress` | `() => void` | — | 给了就是可点头像（点客户头像打开客户栏）：整个头像是按钮，按下降到 80% 透明度、不缩放（同媒体缩略图，ADR 0020）， 键盘可聚焦、画焦点环，Enter / 空格触发 |
| `label` | `string` | — | 可点头像的读屏名，不给读 name |
| `expanded` | `boolean` | — | 可点头像打开的是可收起的面板时给：读屏读展开 / 收起 |
| `testID` | `string` | — |  |
| `fallbackTestID` | `string` | — | 兜底图（人形或首字）自己的 testID |

\* 必填

## 相关

- 在线状态（presence）
- 列表 List（list）
