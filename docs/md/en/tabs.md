# Tabs

> Switch content panes with a controlled value and onChange. The default underline variant marks the current section with a 2 pt underline and moves overflow into More on desktop. Set variant="rail" for an icon rail in an inspector. The rail supports collapsing and compact horizontal layouts.

> Phone: Primary navigation between a few large sections of an area: a 44 bar, the current item in the foreground color with a 3 pt brand-colored indicator, others secondary; when they don’t fit, the bar scrolls horizontally and fades at the right edge. Controlled value + onChange.

Status: experimental · Components: Tabs, TabPanel, RailTabs

## Import

```tsx
import { Tabs, TabPanel, RailTabs } from 'nacre'
```

## Usage

Place the bar at the top of the area. The bottom divider spans its width. Each label sits 8 pt inside its tab, in addition to any horizontal padding on the bar. On desktop the default sm bar is 40 pt tall and md is 44 pt. Tab labels use body text in both sizes. More uses small text in sm and body text in md.

```tsx
import { Text, View, signal } from 'nsh'
import { Tabs, TEXT_SIZE, TOUCH } from 'nacre'
import type { TabItem } from 'nacre'

type Section = 'profile' | 'assets' | 'trading' | 'access' | 'marketing' | 'service'

const sections = (): TabItem<Section>[] => [
  { value: 'profile', label: 'Profile' },
  { value: 'assets', label: 'Assets' },
  { value: 'trading', label: 'Trading' },
  { value: 'access', label: 'Accounts' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'service', label: 'Service' },
]

export function TabsUsage() {
  const section = signal<Section>('profile')
  return (
    <View class="rounded-lg border border-border overflow-hidden bg-card">
      <Tabs
        testID="tabs-usage"
        accessibilityLabel="Customer sections"
        items={sections()}
        value={section()}
        onChange={(value) => section.set(value)}
        class="px-2"
      />
      <View class={TOUCH ? 'px-5 py-4' : 'p-4'}>
        <Text testID="tabs-usage-current" class={`${TEXT_SIZE.body} text-foreground`}>
          {sections().find((s) => s.value === section())?.label ?? ''}
        </Text>
      </View>
    </View>
  )
}
```

## Examples

### When tabs don’t fit

Tabs are packed in order and the rest go into “More ⌄”; a tab chosen from the menu swaps into the last visible place and the one it pushes out goes back into the menu. A width change redistributes them.

Phone: On phones nothing moves into “More”: the bar scrolls horizontally and fades at the right edge to show there are more items.

```tsx
import { Text, View, signal } from 'nsh'
import { Tabs, TEXT_SIZE, TOUCH } from 'nacre'
import type { TabItem } from 'nacre'

type Section = 'profile' | 'assets' | 'trading' | 'access' | 'marketing' | 'service'

const sections = (): TabItem<Section>[] => [
  { value: 'profile', label: 'Profile' },
  { value: 'assets', label: 'Assets' },
  { value: 'trading', label: 'Trading' },
  { value: 'access', label: 'Accounts' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'service', label: 'Service' },
]

export function TabsOverflow() {
  const section = signal<Section>('profile')
  return (
    <View class="w-60 rounded-lg border border-border bg-card">
      <Tabs
        testID="tabs-overflow"
        size="md"
        accessibilityLabel="Customer sections"
        items={sections()}
        value={section()}
        onChange={(value) => section.set(value)}
        class="px-2"
      />
      <View class={TOUCH ? 'px-5 py-4' : 'p-4'}>
        <Text testID="tabs-overflow-current" class={`${TEXT_SIZE.body} text-foreground`}>
          {sections().find((s) => s.value === section())?.label ?? ''}
        </Text>
      </View>
    </View>
  )
}
```

### Keep a draft across tabs

Give each tab that should remember its state a TabPanel with the same name. The active prop controls visibility. Type a note, open Profile, and return to Notes to find the draft intact.

```tsx
import { Text, View, signal } from 'nsh'
import { TabPanel, Tabs, TextField, TEXT_SIZE } from 'nacre'
import type { IconTabItem, TabItem } from 'nacre'

type Section = 'profile' | 'assets' | 'trading' | 'access' | 'marketing' | 'service'

const sections = (): TabItem<Section>[] => [
  { value: 'profile', label: 'Profile' },
  { value: 'assets', label: 'Assets' },
  { value: 'trading', label: 'Trading' },
  { value: 'access', label: 'Accounts' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'service', label: 'Service' },
]

function NoteDraft() {
  const draft = signal('')
  return (
    <TextField
      testID="tabs-note-draft"
      accessibilityLabel="Draft note"
      placeholder="Write a note"
      value={draft()}
      onChange={(value) => draft.set(value)}
    />
  )
}

export function TabsWithPanels() {
  const active = signal<'profile' | 'note'>('profile')
  const items = () => [
    { value: 'profile' as const, label: 'Profile' },
    { value: 'note' as const, label: 'Notes' },
  ]
  return (
    <View class="rounded-lg border border-border bg-card">
      <Tabs
        testID="tabs-panels"
        accessibilityLabel="Customer sections"
        items={items()}
        value={active()}
        onChange={(value) => active.set(value)}
        class="px-2"
      />
      <Each of={items()} key={(item) => item.value}>
        {(item) => (
          <TabPanel active={active() === item().value} accessibilityLabel={item().label} class="p-4">
            <If
              when={item().value === 'note'}
              else={<Text class={`${TEXT_SIZE.body} text-foreground`}>Casey Lin</Text>}
            >
              <NoteDraft />
            </If>
          </TabPanel>
        )}
      </Each>
    </View>
  )
}

type Panel = 'member' | 'copilot' | 'note' | 'quickReply'

const panels = (): IconTabItem<Panel>[] => [
  { value: 'member', label: 'Customer info', shortLabel: 'Info', icon: 'user' },
  { value: 'copilot', label: 'AI answers', shortLabel: 'AI', icon: 'sparkles' },
  { value: 'note', label: 'Service notes', shortLabel: 'Notes', icon: 'pencil' },
  { value: 'quickReply', label: 'Quick replies', shortLabel: 'Replies', icon: 'zap' },
]
```

### Icon rail

Use variant="rail" on the edge of an inspector. Each 52 × 46 pt tab shows its icon and short name, with the full name in its tooltip. With collapsible, pressing the current tab calls onChange with null and closes the panel. The rail stays visible.

```tsx
import { Text, View, signal } from 'nsh'
import { Swap, Tabs, TEXT_SIZE } from 'nacre'
import type { IconTabItem } from 'nacre'

type Panel = 'member' | 'copilot' | 'note' | 'quickReply'

const panels = (): IconTabItem<Panel>[] => [
  { value: 'member', label: 'Customer info', shortLabel: 'Info', icon: 'user' },
  { value: 'copilot', label: 'AI answers', shortLabel: 'AI', icon: 'sparkles' },
  { value: 'note', label: 'Service notes', shortLabel: 'Notes', icon: 'pencil' },
  { value: 'quickReply', label: 'Quick replies', shortLabel: 'Replies', icon: 'zap' },
]

export function TabsRail() {
  const panel = signal<Panel | null>('member')
  const current = () => panels().find((p) => p.value === panel())
  return (
    <View class="flex-row w-110 max-w-full h-60 rounded-lg border border-border overflow-hidden">
      <View class="flex-1 p-3 bg-card">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Conversation</Text>
      </View>
      {/* 面板开合：轨道页签在收起 / 打开前自己配好布局动画，面板宽度 0 ↔ 180 顺滑过去；面板之间切换用 Swap 换内容 */}
      <If when={current()}>
        {(item) => (
          <View testID="rail-tabs-usage-panel" class="w-45 p-3 border-l border-border bg-card overflow-hidden">
            <Swap value={item().value}>
              <Text testID="rail-tabs-usage-current" class="text-body font-medium text-foreground">{item().label}</Text>
            </Swap>
          </View>
        )}
      </If>
      <View class="w-15 items-center py-2 border-l border-border bg-background">
        <Tabs
          variant="rail"
          testID="rail-tabs-usage"
          accessibilityLabel="Panels"
          items={panels()}
          value={panel()}
          onChange={(value) => panel.set(value)}
          collapsible
        />
      </View>
    </View>
  )
}
```

### Vertical and compact horizontal rails

The rail is vertical by default. Use orientation="horizontal" and compact in an inspector toolbar for 28 pt square icons with tooltips and full accessible names. The existing RailTabs export remains available.

```tsx
import { View, signal } from 'nsh'
import { Tabs } from 'nacre'
import type { IconTabItem } from 'nacre'

type Panel = 'member' | 'copilot' | 'note' | 'quickReply'

const panels = (): IconTabItem<Panel>[] => [
  { value: 'member', label: 'Customer info', shortLabel: 'Info', icon: 'user' },
  { value: 'copilot', label: 'AI answers', shortLabel: 'AI', icon: 'sparkles' },
  { value: 'note', label: 'Service notes', shortLabel: 'Notes', icon: 'pencil' },
  { value: 'quickReply', label: 'Quick replies', shortLabel: 'Replies', icon: 'zap' },
]

export function TabsRailLayouts() {
  const panel = signal<Panel | null>('copilot')
  return (
    <View class="flex-row flex-wrap items-start gap-6">
      <Tabs
        variant="rail"
        testID="rail-tabs-fixed"
        accessibilityLabel="Panels (always open)"
        items={panels()}
        value={panel()}
        onChange={(value) => panel.set(value)}
      />
      <Tabs
        variant="rail"
        testID="rail-tabs-row"
        orientation="horizontal"
        compact
        accessibilityLabel="Panels (row)"
        items={panels()}
        value={panel()}
        onChange={(value) => panel.set(value)}
      />
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | The group is one Tab stop: entering lands on the current tab; Tab again reaches “More”, again leaves |
| ← → | Move between the visible tabs and switch at once, wrapping at the ends |
| Home / End | Go to the first / last visible tab and switch to it |
| Space / Return | On “More”: open the menu, ↑↓ to pick, Return to switch |
| ↑ ↓ / ← → | In a rail, arrows along its axis switch panes and wrap at the ends. Home and End select the first and last tabs. The rail is one Tab stop. |
| Space / Return | On the current tab in a collapsible rail, close the panel and keep focus in the rail. |

## Accessibility

- The group is a tab list (nsh/base Tabs, tablist) and the current tab is read as selected; accessibilityLabel says what the group switches (“Customer sections”).
- “More” reads as a button with its expanded state; the menu holds the tabs that didn’t fit.
- TabPanel exposes the current content as a named tabpanel. Inactive panels and their descendants leave the layout and accessibility tree. Remove a TabPanel from the page when its content should unmount.
- The current tab is shown by color and the indicator; the weight never changes, so other tabs don’t move.
- Each rail tab uses label for both its tooltip and accessible name. Standard rail tabs show shortLabel and compact tabs show only the icon. A collapsed panel has no selected tab.

## Do / Don’t

**Do**

- Use a single row per area and put second-level views in the first row of the content (Segmented xs or a dropdown)
- Keep names to a couple of words
- Give the root a background matching the surface when it sticks in a scroll view

**Don’t**

- Stack two rows of tabs
- Scroll tabs sideways when they don’t fit
- Use it to pick a value (use Segmented)

## API

### Tabs

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'underline' \| 'rail'` | `'underline'` | Use underline for text tabs with optional counts or rail for inspector icons. |
| `items` * | `readonly TabItem<T>[] \| readonly IconTabItem<T>[]` | — | Use TabItem entries with labels for underline, or IconTabItem entries with icons and short labels for rail. |
| `value` * | `T \| null` | — | The selected tab. A rail also accepts null when the panel is collapsed. |
| `onChange` * | `((value: T) => void) \| ((value: T \| null) => void)` | — | Receives the selected value. A collapsible rail sends null when its current tab closes. |
| `size` | `'sm' \| 'md'` | `'sm'` | Desktop underline bars are 40 pt (sm) or 44 pt (md) tall. Both use body text for the tabs. More uses small text in sm and body text in md. |
| `accessibilityLabel` | `string` | — | Accessible name of the tab list. |
| `testID` | `string` | — | Test identifier for the group. Each tab defaults to `${testID}-${value}`. |
| `trailing` | `JSX.Element` | — | Content after the underline tabs and their overflow menu, such as a refresh button. |
| `class` | `string` | — | Layout classes on the underline bar. Its divider spans the full width. |
| `collapsible` | `boolean` | — | Allow pressing the selected rail tab to close its panel. |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | Use vertical for an inspector rail or horizontal for a row. The arrow keys follow the orientation. |
| `compact` | `boolean` | — | Use 28 pt square icon tabs. Full labels remain available to screen readers and as tooltips. |
| `itemTestID` | `(value: T) => string` | — | Return a custom test identifier for each tab. |

\* required

### TabPanel

| Prop | Type | Default | Description |
|---|---|---|---|
| `active` * | `boolean` | — | Show this panel. An inactive panel keeps its local state and is hidden from layout and assistive technology. |
| `accessibilityLabel` * | `string` | — | Accessible name of the panel. Use the label of the tab that opens it. |
| `testID` | `string` | — | Test identifier for the panel. |
| `class` | `string` | — | Layout classes for the panel, such as padding or flex sizing. |
| `children` * | `JSX.Element` | — | Content that remains mounted when another tab is selected. |

\* required

### RailTabs

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` * | `readonly IconTabItem<T>[]` | — | Icon tabs in display order. Supply value, label, shortLabel and icon for each item. |
| `value` * | `T \| null` | — | The open panel. Pass null to collapse the panel and keep the rail visible. |
| `onChange` * | `(value: T \| null) => void` | — | Receives the selected value, or null when a collapsible rail closes its current panel. |
| `collapsible` | `boolean` | — | Allow pressing the selected rail tab to close its panel. |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | Use vertical for an inspector rail or horizontal for a row. The arrow keys follow the orientation. |
| `compact` | `boolean` | — | Use 28 pt square icon tabs. Full labels remain available to screen readers and as tooltips. |
| `accessibilityLabel` | `string` | — | Accessible name of the tab list. |
| `testID` | `string` | — | Test identifier for the group. Each tab defaults to `${testID}-${value}`. |
| `itemTestID` | `(value: T) => string` | — | Return a custom test identifier for each tab. |

\* required

## Related

- Segmented (segmented)
- Title and tab bars (touch-navigation)
- Sidebar (sidebar)
- DropdownMenu (dropdown-menu)
