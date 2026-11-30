# 侧栏 Sidebar

> 应用主导航：Sidebar 是整列容器（展开 256 / 收起成 52 的图标栏，右缘可拖宽），SidebarGroup 分组、可折叠，SidebarItem 是导航项，SidebarAccount 是底部账号入口、按下原地长出账号菜单。

状态：stable · 组件：Sidebar、SidebarGroup、SidebarItem、SidebarAccount、FocusRegion

## 引入

```tsx
import { Sidebar, SidebarGroup, SidebarItem, SidebarAccount, FocusRegion } from 'nacre'
```

## 用法

当前页用 active；计数放 trailing（收起后叠在图标右上角）。侧栏不画底色，透出窗口材质。

```tsx
import { View, signal } from 'nsh'
import { Badge, Sidebar, SidebarGroup, SidebarItem } from 'nacre'

const pages = () => [
  { key: 'dashboard', icon: 'dashboard', label: '工作看板' },
  { key: 'chat', icon: 'chat', label: '会话' },
  { key: 'history', icon: 'history', label: '会话记录' },
] as const

export function SidebarUsage() {
  const current = signal('chat')
  return (
    <View class="h-[240px] rounded-xl border border-border overflow-hidden">
      <Sidebar collapsed={false}>
        <SidebarGroup title="工作台">
          {pages().map((page) => (
            <SidebarItem
              icon={page.icon}
              label={page.label}
              active={current() === page.key}
              trailing={page.key === 'chat' ? <Badge count={3} /> : undefined}
              onPress={() => current.set(page.key)}
            />
          ))}
        </SidebarGroup>
      </Sidebar>
    </View>
  )
}
```

## 示例

### 收起与拖宽

改 collapsed 之前调 animateLayout("spatial")；给 onResize 能拖右缘调宽（200–320、双击回 256），给 onCollapsedChange 能拖到窄处收起。收起后每项悬停有提示。

```tsx
import { View, signal } from 'nsh'
import { Badge, Button, SIDEBAR_WIDTH, Sidebar, SidebarGroup, SidebarItem, animateLayout } from 'nacre'

const pages = () => [
  { key: 'dashboard', icon: 'dashboard', label: '工作看板' },
  { key: 'chat', icon: 'chat', label: '会话' },
  { key: 'history', icon: 'history', label: '会话记录' },
] as const

export function SidebarCollapse() {
  const current = signal('chat')
  const collapsed = signal(false)
  const width = signal(SIDEBAR_WIDTH)
  const toggle = () => {
    animateLayout('spatial')
    collapsed.update((v) => !v)
  }
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <View class="h-[240px] rounded-xl border border-border overflow-hidden">
        <Sidebar
          collapsed={collapsed()}
          width={width()}
          onResize={(next) => width.set(next)}
          onCollapsedChange={(next) => collapsed.set(next)}
          resizeLabel="调整侧栏宽度"
        >
          <SidebarGroup title="工作台" collapsed={collapsed()}>
            {pages().map((page) => (
              <SidebarItem
                icon={page.icon}
                label={page.label}
                collapsed={collapsed()}
                active={current() === page.key}
                trailing={page.key === 'chat' ? <Badge testID="demo-collapse-badge" count={3} /> : undefined}
                onPress={() => current.set(page.key)}
              />
            ))}
          </SidebarGroup>
        </Sidebar>
      </View>
      <Button testID="demo-collapse-toggle" size="md" variant="outline" icon="sidebar-left" onPress={toggle}>
        {collapsed() ? '展开侧栏' : '收起侧栏'}
      </Button>
    </View>
  )
}
```

### 可折叠分组

collapsible 让组标题变成开合按钮；open / onOpenChange 受控，开合按钮的读屏名由 expandLabel / collapseLabel 给。侧栏收起时组内项全部显示。

```tsx
import { View, signal } from 'nsh'
import { Sidebar, SidebarGroup, SidebarItem } from 'nacre'

export function SidebarGroups() {
  const current = signal('profile')
  const settingsOpen = signal(true)
  return (
    <View class="h-[280px] rounded-xl border border-border overflow-hidden">
      <Sidebar collapsed={false}>
        <SidebarGroup title="工作台">
          <SidebarItem icon="chat" label="会话" active={current() === 'chat'} onPress={() => current.set('chat')} />
        </SidebarGroup>
        <SidebarGroup
          title="个人设置"
          collapsible
          open={settingsOpen()}
          onOpenChange={(open) => settingsOpen.set(open)}
          expandLabel="展开个人设置"
          collapseLabel="收起个人设置"
        >
          <SidebarItem icon="user" label="信息设置" active={current() === 'profile'} onPress={() => current.set('profile')} />
          <SidebarItem icon="bell" label="通知设置" active={current() === 'notify'} onPress={() => current.set('notify')} />
        </SidebarGroup>
      </Sidebar>
    </View>
  )
}
```

### 账号入口

SidebarAccount 放在侧栏最底部：头像带在线状态，名字下一行写状态与时长；按下长出账号菜单，切状态、退出登录。

```tsx
import { View, signal } from 'nsh'
import { Avatar, PresenceDot, SIDEBAR_WIDTH, Sidebar, SidebarAccount } from 'nacre'

export function SidebarAccountMenu() {
  const open = signal(false)
  const away = signal(false)
  return (
    <View class="h-[160px] rounded-xl border border-border overflow-hidden">
      <Sidebar collapsed={false}>
        <View class="flex-1" />
        {/* 账号菜单按侧栏贴窗口左下定位：放在应用侧栏的最底部 */}
        <SidebarAccount
          testID="demo-account"
          menuTestID="demo-account-menu"
          closeTestID="demo-account-close"
          accessibilityLabel="账号操作"
          tooltip="林嘉怡"
          avatar={() => <Avatar name="林嘉怡" self size={28} badge={<PresenceDot ring kind={away() ? 'offline' : 'online'} label={away() ? '挂起' : '在线'} />} />}
          name="林嘉怡"
          status={away() ? '挂起 · 不接新会话' : '在线 · 01:24:08'}
          collapsed={false}
          width={SIDEBAR_WIDTH}
          open={open()}
          onPress={() => open.set(true)}
          onClose={() => open.set(false)}
          items={[
            { label: '在线', presence: 'online', checked: !away(), onSelect: () => away.set(false) },
            { label: '挂起', presence: 'offline', checked: away(), onSelect: () => away.set(true) },
            { type: 'separator' },
            { label: '退出登录', icon: 'logout', destructive: true, onSelect: () => {} },
          ]}
        />
      </Sidebar>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| F6 / Shift+F6 | 在页面的 FocusRegion 之间前后循环。每个区域有唯一 id 和顺序 order，entry 返回聚焦当前导航项的函数，例如 entry={() => item ? () => item.focus() : null}。空区域返回 null，键盘自动跳过。 |
| Tab | 在导航项、可折叠组标题、账号入口之间移动 |
| Space / Return | 打开导航项；切换分组开合；打开账号菜单 |
| ↑ ↓ / Home / End | 焦点在导航项上时，按显示顺序走到上 / 下一项、首尾（到头停住，跳过折叠分组）；arrowActivates 时直接打开那一项（画廊），否则只移焦点、回车才打开。焦点不在侧栏时方向键不归侧栏 |
| →（画廊） | 进入所选页的正文。正文入口按 ← 回当前导航项，组件页再按 → 操作首个示例。进入页签、输入框或菜单后，方向键只操作该控件。 |
| ↑ ↓ / Home / End（菜单） | 账号菜单开着时在菜单项之间移动，到头回绕 |
| Esc | 收起账号菜单，焦点回到账号入口 |

## 无障碍

- SidebarItem 是 button，读屏名是 label，当前项读作已选中；收起成图标后 label 同时是悬停提示。
- 可折叠的组标题是 button，展开态读作 expanded，读屏名取 expandLabel / collapseLabel（库不带文案）。
- SidebarAccount 的 accessibilityLabel 必填（「账号操作」），入口读作 expanded / collapsed；菜单是 role="menu"。
- 拖宽条的读屏名由 resizeLabel 给。

## 该用 / 不该用

**该用**

- 当前项用 active（实底 + 品牌字色）
- 收起后每项有提示（label 自动当 tooltip）
- 开合前调 animateLayout("spatial")
- 账号入口放在侧栏最底部

**不该用**

- 当前项加粗（宽度会跳）
- 在侧栏里放业务内容或筛选
- 组标题和导航项混用不同尺寸

## API

### Sidebar

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `collapsed` * | `boolean` | — |  |
| `width` | `number` | — | 展开宽度，默认 256（reui SIDEBAR_WIDTH） |
| `onResize` | `(width: number) => void` | — | 给了就能拖右缘调宽（200–320），双击右缘回到 256；拖动中每步回调 |
| `onCollapsedChange` | `(collapsed: boolean) => void` | — | 拖到 140 以下收起、收起后往外拖过 140 展开；不给就只能调宽、不能拖收 |
| `resizeLabel` | `string` | — | 拖动条的无障碍名（库不碰 i18n） |
| `header` | `JSX.Element` | — | 顶部一段（标题栏高）：访达式整列通顶，红绿灯与开合钮放这里；由调用方给，含窗口拖动 |
| `testID` | `string` | — |  |
| `children` | `JSX.Element` | — |  |

\* 必填

### SidebarGroup

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` | `string` | — |  |
| `collapsed` | `boolean` | — | 侧栏收成图标栏：不显示组标题，组内项照常显示 |
| `collapsible` | `boolean` | — | 组标题可点开合（网页版导航面板的分支） |
| `open` | `boolean` | — | 受控开合；不给就用内部状态，默认展开 |
| `defaultOpen` | `boolean` | `true` |  |
| `onOpenChange` | `(open: boolean) => void` | — |  |
| `expandLabel` | `string` | — | 开合按钮的无障碍名与 tooltip，由调用方给文案（库不碰 i18n） |
| `collapseLabel` | `string` | — |  |
| `testID` | `string` | — |  |
| `children` | `JSX.Element` | — |  |

\* 必填

### SidebarItem

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `icon` * | `IconName` | — |  |
| `label` * | `string` | — |  |
| `active` | `boolean` | — |  |
| `expanded` | `boolean` | — | 作为弹层触发器时的展开态 |
| `collapsed` | `boolean` | — |  |
| `trailing` | `JSX.Element` | — | 右侧计数或在线点；收起时叠在图标右上角 |
| `size` | `'sm' \| 'default' \| 'lg'` | `'default'` | sm / default / lg：桌面 28 / 36 / 48，手机 44 / 48 / 56 |
| `onPress` | `() => void` | — |  |
| `arrowActivates` | `boolean` | — | ↑↓ 走到这一项时直接打开它（onPress），像 Finder 侧栏；不给时只移动焦点，回车才打开。 打开要拉数据的导航（会话页、看板）别开：按住方向键扫过会连发请求 |
| `onEnterContent` | `() => void` | — | 双栏浏览：焦点在这一项时按 →，进入它对应的正文；没给时不接管 → |
| `tabOut` | `{ next?: () => void; previous?: () => void }` | — | 整组只算一个 Tab 停点：焦点在任一项上时 Tab 交给 next、Shift+Tab 交给 previous，不再逐项走完。 NSH 没有 tabIndex=-1（FINDINGS 76），各项仍可聚焦，这里在键盘层面做成 roving 的效果。 |
| `navGroup` | `string` | — | 方向键在哪一组项之间走（同一个侧栏的项给同一个名字），默认 `sidebar` |
| `buttonRef` | `(node: ViewRef) => void` | — | 拿到这一项的按钮（焦点区域的入口：F6 进侧栏时落在当前页那一项） |
| `testID` | `string` | — |  |

\* 必填

### SidebarAccount

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `avatar` * | `(inMenu: boolean) => JSX.Element` | — | 28 的头像（含状态点）；`inMenu` 为真时画在菜单底行，状态点不要再挂 testID（同一时刻会有两份） |
| `name` * | `string` | — |  |
| `status` * | `string` | — | 名字下一行：状态 · 时长，或连接中断的提示 |
| `statusTone` | `'muted' \| 'warning'` | — |  |
| `collapsed` * | `boolean` | — |  |
| `width` * | `number` | — | 侧栏展开宽：展开时账号菜单与侧栏同宽 |
| `open` * | `boolean` | — | 账号菜单开着 |
| `onPress` * | `() => void` | — |  |
| `onClose` * | `() => void` | — |  |
| `items` * | `readonly GrowMenuEntry[]` | — |  |
| `accessibilityLabel` * | `string` | — | 读屏名（「账号操作」），触发行与菜单底行共用 |
| `tooltip` | `string` | — | 收起成 36 圆钮时的悬停提示；展开时不显示（名字就在旁边） |
| `testID` | `string` | — |  |
| `menuTestID` | `string` | — |  |
| `closeTestID` | `string` | — | 菜单底行 |
| `statusTestID` | `string` | — | 状态那一行文字 |

\* 必填

### FocusRegion

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `id` * | `string` | — | 区域的身份（同一窗口里唯一） |
| `order` * | `number` | — | F6 的先后（小的在前） |
| `entry` * | `FocusEntry` | — | 进区域时焦点落在哪（当前页的导航项、选中的分段、第一个示例的页签） |
| `class` | `string` | — |  |
| `testID` | `string` | — |  |
| `children` * | `JSX.Element` | — |  |

\* 必填

## 相关

- 账号菜单 GrowMenu（grow-menu）
- 头像 Avatar（avatar）
- 徽标 Badge（badge）
