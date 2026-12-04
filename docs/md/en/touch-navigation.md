# Title and tab bars

> Use TouchNavigationBar for the current title and TouchTabBar for top-level destinations on phones. The bottom bar accounts for the safe area and supports unread counts.

Status: experimental · Components: TouchNavigationBar, TouchTabBar

## Import

```tsx
import { TouchNavigationBar, TouchTabBar } from 'nacre'
```

## Switch destinations

Tap Chats or Me in the bottom bar. The title and the selected tab both follow the same state.

```tsx
import { View, signal } from 'nsh'
import { TouchNavigationBar, TouchTabBar } from 'nacre'

export function TouchNavigationUsage() {
  const tabs = () => [
    { value: 'chats', label: 'Chats', icon: 'chat' as const, testID: 'touch-example-chats' },
    { value: 'me', label: 'Me', icon: 'user' as const, testID: 'touch-example-me' },
  ]
  const page = signal('chats')
  return <View class="mx-4 h-55 rounded-xl overflow-hidden bg-plane">
    <TouchNavigationBar testID="touch-example-title" title={tabs().find((t) => t.value === page())!.label} />
    <TouchTabBar testID="demo-touch-tabs" tabs={tabs()} value={page()} onChange={(v) => page.set(v)} />
  </View>
}
```

## Accessibility

- Give each destination a text label. The bottom tab list exposes the current destination as selected.

## Do / Don’t

**Do**

- Use touchTabBarInset() to leave room below scrollable content.
- Give each destination a short label and a recognizable icon.

**Don’t**

- Use a bottom bar to switch between sections of one view.

## API

### TouchNavigationBar

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` * | `string` | — | Title of the current page. |
| `left` | `TouchNavigationAction` | — | Optional leading action, commonly Back. |
| `right` | `TouchNavigationAction` | — | Optional trailing action for the current page. |
| `testID` | `string` | — | Test identifier for the title bar. |

\* required

### TouchTabBar

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `V` | — | The selected destination. |
| `tabs` * | `readonly TouchTab<V>[]` | — | Destinations in display order, each with a value, label, icon and optional unread count. |
| `onChange` * | `(value: V) => void` | — | Called when the user taps a destination. |
| `testID` | `string` | — | Test identifier for the tab list. |

\* required

## Related

- Tabs (tabs)
