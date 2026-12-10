# Select

> Picks one option from a set. SelectMenu owns the popup and the options (nsh/base Select; the list opens below the trigger, not over it), SelectTrigger is the trigger in a form; more than 10 options get a search row that filters by title.

Status: stable · Components: SelectTrigger, SelectMenu

## Import

```tsx
import { SelectTrigger, SelectMenu } from 'nacre'
```

## Usage

Pass SelectTrigger as the trigger to follow the menu’s open state. Use the function form for a custom button whose appearance depends on that state.

```tsx
import { signal } from 'nsh'
import { SelectMenu, SelectTrigger } from 'nacre'

const LANGS = [
  { value: 'zh', label: '简体中文' },
  { value: 'hk', label: '繁體中文' },
  { value: 'en', label: 'English' },
]

const labelOf = (value: string) => LANGS.find((o) => o.value === value)?.label

export function SelectUsage() {
  const lang = signal('zh')
  return (
    <SelectMenu
      testID="demo-select-lang"
      accessibilityLabel="Language"
      options={LANGS}
      value={lang()}
      onChange={(value) => lang.set(value)}
      searchable={false}
      trigger={<SelectTrigger testID="demo-select-lang-trigger" class="w-40" value={labelOf(lang())} accessibilityLabel="Language" />}
    />
  )
}
```

## Examples

### States

Placeholder, invalid and disabled. Pair invalid with a Field that says what is wrong, not the red border alone.

```tsx
import { View } from 'nsh'
import { SelectTrigger } from 'nacre'

export function SelectStates() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <SelectTrigger class="w-40" placeholder="Choose…" accessibilityLabel="Category" />
      <SelectTrigger class="w-40" placeholder="Required" invalid accessibilityLabel="Status" />
      <SelectTrigger class="w-40" value="Resolved" disabled accessibilityLabel="Result" />
    </View>
  )
}
```

### Status colors

Give tone when the options are statuses (resolved, in progress, unresolved). A status dot sits before the option text and the trigger value, in the color of a Tag dot in lists. Once any option has a color, every row keeps that column, and so does the trigger: its dot is 13 pt from the trigger's left edge, in line with the row dots. Leave it out for options that are not statuses.

```tsx
import { signal } from 'nsh'
import { SelectMenu, SelectTrigger } from 'nacre'

const STATUSES = [
  { value: 'resolved', label: 'Resolved', tone: 'success' as const },
  { value: 'processing', label: 'In progress', tone: 'warning' as const },
  { value: 'unresolved', label: 'Unresolved', tone: 'destructive' as const },
]

export function SelectTones() {
  const status = signal('')
  return (
    <SelectMenu
      testID="demo-select-status"
      accessibilityLabel="Status"
      options={STATUSES}
      value={status()}
      onChange={(value) => status.set(value)}
      trigger={
        <SelectTrigger
          testID="demo-select-status-trigger"
          valueTestID="demo-select-status-value"
          class="w-40"
          value={STATUSES.find((o) => o.value === status())?.label}
          placeholder="Status"
          accessibilityLabel="Status"
        />
      }
    />
  )
}
```

### Prefix and icon

The trigger value can follow a prefix (“Hotline: ”) or a leading icon. Opened, the options start from the menu's left edge as usual (13 pt in, in line with the prefix or icon); the menu adds no indent to line up with the value. The popup edges stay on the trigger edges. The trigger reserves room for the longest option plus the prefix or icon, so its width and trailing arrow stay put when the value changes.

```tsx
import { View, signal } from 'nsh'
import { Icon, SelectMenu, SelectTrigger } from 'nacre'

const LANGS = [
  { value: 'zh', label: '简体中文' },
  { value: 'hk', label: '繁體中文' },
  { value: 'en', label: 'English' },
]

const labelOf = (value: string) => LANGS.find((o) => o.value === value)?.label

export function SelectPrefix() {
  const lang = signal('zh')
  const line = signal('zh')
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <SelectMenu
        testID="demo-select-globe"
        accessibilityLabel="Language"
        options={LANGS}
        value={lang()}
        onChange={(value) => lang.set(value)}
        searchable={false}
        trigger={<SelectTrigger variant="ghost" leading={<Icon name="globe" size={14} color="muted-foreground" />} value={labelOf(lang())} valueTestID="demo-select-globe-value" accessibilityLabel="Language" />}
      />
      <SelectMenu
        testID="demo-select-prefix"
        accessibilityLabel="Hotline"
        options={LANGS}
        value={line()}
        onChange={(value) => line.set(value)}
        searchable={false}
        trigger={<SelectTrigger variant="filled" prefix="Hotline: " value={labelOf(line())} valueTestID="demo-select-prefix-value" accessibilityLabel="Hotline" />}
      />
    </View>
  )
}
```

### Sizes

The same size steps as TextField and Button; controls in one row share one step.

```tsx
import { View, signal } from 'nsh'
import { SelectMenu, SelectTrigger } from 'nacre'

const LANGS = [
  { value: 'zh', label: '简体中文' },
  { value: 'hk', label: '繁體中文' },
  { value: 'en', label: 'English' },
]

const labelOf = (value: string) => LANGS.find((o) => o.value === value)?.label

export function SelectSizes() {
  return (
    <View class="gap-2">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => {
        const lang = signal('zh')
        return (
          <SelectMenu
            testID={`demo-select-size-${size}`}
            accessibilityLabel={'Language' + ` ${size}`}
            options={LANGS}
            value={lang()}
            onChange={(value) => lang.set(value)}
            searchable={false}
            trigger={<SelectTrigger class="w-40" size={size} value={labelOf(lang())} accessibilityLabel={'Language' + ` ${size}`} />}
          />
        )
      })}
      {(['filled', 'ghost'] as const).map((variant) => {
        const lang = signal('zh')
        return (
          <SelectMenu
            testID={`demo-select-${variant}`}
            accessibilityLabel={'Language' + ` ${variant}`}
            options={LANGS}
            value={lang()}
            onChange={(value) => lang.set(value)}
            searchable={false}
            trigger={<SelectTrigger variant={variant} size="sm" value={labelOf(lang())} accessibilityLabel={'Language' + ` ${variant}`} />}
          />
        )
      })}
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Space / Return / ↓ | Open |
| ↑ ↓ | Move between options |
| Return | Choose and close |
| Esc | Close; the focus goes back to the trigger |
| Tab / ⇧Tab | Close and move the focus on |

## Accessibility

- The trigger reads as a combo box: its name is the field (“Language”), its value the chosen option (“English”), and it reads as expanded while open.
- accessibilityLabel is required: the field’s name.
- To search options by alias (an English name, pinyin), use ComboboxPopover from the Combobox page.

## Do / Don’t

**Do**

- 5–10 mutually exclusive options
- In a form, pair it with a Field for the label and the error

**Don’t**

- Use it for 2–5 options that should all be visible at once (use Segmented)
- Offer more than 10 options without search (use Combobox)

## API

### SelectTrigger

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string \| null` | — | Text for the selected value. An empty value shows the placeholder. |
| `placeholder` | `string` | — | Text to show when the field has no value. |
| `prefix` | `string` | — | Muted text before the value, such as a field name. |
| `leading` | `JSX.Element` | — | Element before the value, such as an icon or status dot. |
| `trailing` | `JSX.Element` | — | Replaces the arrow. For a clear action, reserve this space and place the clear button outside the trigger. |
| `variant` | `'field' \| 'filled' \| 'ghost'` | `'field'` | Use field in a form, filled for a toolbar filter, or ghost for a text-only trigger. |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'sm'` | Desktop heights are 24, 28, 32 and 36 points from xs to lg. Touch uses the corresponding device tokens. |
| `textSize` | `'small'` | — | Text size of the value and prefix, taken from size by default. Use small (12pt) beside small buttons in the same row. Options stay at 13pt and still line up on the left edge. |
| `invalid` | `boolean` | — | Marks the field as invalid visually and for assistive technology. |
| `disabled` | `boolean` | — | Disables the trigger. |
| `block` | `boolean` | — | Fill the row. Pair with the block prop on SelectMenu. |
| `class` | `string` | — | Additional layout or width classes. |
| `expanded` | `boolean` | — | Inherits the open state of its SelectMenu. Pass an explicit value to override it or to control a standalone trigger. |
| `testID` | `string` | — | Test identifier for the trigger. |
| `valueTestID` | `string` | — | Test identifier for the displayed value. |
| `accessibilityLabel` | `string` | — | Field name spoken before the current value. Supply it when there is no visible label. |
| `onLayout` | `(event: { bounds: { size: { width: number } } }) => void` | — | Called when the trigger is measured. |
| `viewRef` | `(node: ViewRef) => void` | — | Provides the trigger node for restoring focus. |

\* required

### SelectMenu

| Prop | Type | Default | Description |
|---|---|---|---|
| `testID` * | `string` | — | Base test identifier for the menu and its options. |
| `accessibilityLabel` * | `string` | — | Spoken field name and title of the touch sheet. |
| `options` * | `readonly SelectOption[]` | — | Choices in display order. |
| `value` * | `string` | — | The currently selected option value. |
| `onChange` * | `(value: string) => void` | — | Called when a different option is selected. |
| `trigger` * | `JSX.Element \| ((open: () => boolean) => JSX.Element)` | — | SelectTrigger follows the menu automatically. A custom trigger function receives the open state. |
| `minWidth` | `number` | — | Minimum popup width. By default it matches the trigger and grows for long content, up to 320 points. |
| `fitTrigger` | `boolean` | — | Size the trigger for the longest option (true by default). Pass false when the layout already fixes the trigger width: the trigger keeps its width, a wider popup still lines up on the left, and when space runs out it narrows or aligns to the right edge. |
| `searchable` | `boolean` | — | Show the search field. By default it appears for more than ten options. |
| `placement` | `'top' \| 'bottom'` | — | Open below the trigger by default. Use top for a field near the bottom of a window. |
| `disabled` | `boolean` | — | Prevents the menu from opening. Set disabled on the trigger to show its disabled appearance. |
| `block` | `boolean` | — | Fill the row. The trigger also needs flexible width. |

\* required

## Related

- Combobox (combobox)
- Segmented (segmented)
- Field (field)
