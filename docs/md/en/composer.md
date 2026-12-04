# Message composer

> Use ChatComposerFrame for a conversation with its own editor. Pass the editor as children, quotes and attachments in header, and tools and Send in footer. It uses ComposerFrame for the surface and layout. Use ComposerFrame directly for a controlled multiline input with reference chips, Send and Stop.

Status: experimental · Components: ChatComposerFrame, ComposerFrame

## Import

```tsx
import { ChatComposerFrame, ComposerFrame } from 'nacre/chat'
```

## Custom editor · ChatComposerFrame

A desktop conversation can stay expanded. The example passes the editor’s focus state to focused and puts Quote and Send in the footer. Dismiss the reference to cancel the quote. Press Return or Send to submit.

```tsx
import { Text, View, signal } from 'nsh'
import { IconButton, TEXT_SIZE, TOUCH } from 'nacre'
import { Input } from 'nsh/base'
import { ChatComposerFrame, ChatReplyReference } from 'nacre/chat'

export function ChatComposerUsage() {
  const focused = signal(false)
  const text = signal('')
  const quoting = signal(true)
  const send = () => {
    if (!text().trim()) return
    text.set('')
    quoting.set(false)
  }
  return (
    <View class="w-130 max-w-full h-40">
      <ChatComposerFrame
        testID="demo-composer"
        class="flex-1"
        focused={focused()}
        header={
          <If when={quoting()}>
            <ChatReplyReference
              variant="composer"
              class="mx-3 mt-2"
              prefix="Reply to"
              author="Chen Zhiyuan"
              preview="What’s the allotment rate, roughly?"
              onDismiss={() => quoting.set(false)}
              dismissLabel="Cancel quote"
            />
          </If>
        }
        footer={
          <>
            <IconButton icon="reply" label="Quote last message" disabled={quoting()} onPress={() => quoting.set(true)} />
            <View class="flex-1" />
            <If when={!TOUCH}><Text class={`shrink-0 ${TEXT_SIZE.caption} text-muted-foreground mr-2`}>⏎ to send</Text></If>
            <IconButton testID="demo-composer-send" icon="send" variant="primary" size={TOUCH ? 'xs' : 'md'} round={TOUCH} label="Send" disabled={!text().trim()} onPress={send} />
          </>
        }
      >
        <Input
          testID="demo-composer-input"
          accessibilityLabel="Message"
          multiline
          submitBehavior="submit"
          onSubmit={send}
          value={text()}
          onChange={(e) => text.set(e.value)}
          onFocus={() => focused.set(true)}
          onBlur={() => focused.set(false)}
          placeholder="Write a message…"
          class={`flex-1 px-3 pt-2 ${TEXT_SIZE.body} text-foreground placeholder:text-muted-foreground`}
        />
      </ChatComposerFrame>
    </View>
  )
}
```

## Examples

### Switch between one row and an expanded editor

Type a draft, expand the editor, then collapse it again. The caller controls collapsed. One row shows leading, the editor and trailing. Expanding shows header, the same editor and footer, preserving the draft.

```tsx
import { View, signal } from 'nsh'
import { Button, TEXT_SIZE } from 'nacre'
import { Input } from 'nsh/base'
import { ChatComposerFrame } from 'nacre/chat'

export function ChatComposerCollapsed() {
  const collapsed = signal(true)
  const focused = signal(false)
  const draft = signal('')
  return (
    <View class="w-130 max-w-full" classList={{ 'h-12': collapsed(), 'h-40': !collapsed() }}>
      <ChatComposerFrame
        testID="demo-composer-collapsed"
        class="flex-1"
        focused={focused()}
        collapsed={collapsed()}
        trailing={<Button testID="demo-composer-expand" size="sm" variant="ghost" onPress={() => collapsed.set(false)}>
          Expand
        </Button>}
        footer={<Button testID="demo-composer-collapse" size="sm" variant="ghost" onPress={() => collapsed.set(true)}>
          Collapse
        </Button>}
      >
        <Input
          testID="demo-composer-compact-input"
          accessibilityLabel="Draft"
          value={draft()} onChange={(e) => draft.set(e.value)}
          onFocus={() => focused.set(true)} onBlur={() => focused.set(false)}
          multiline={!collapsed()}
          placeholder="Write a message…"
          class={`flex-1 px-2 ${TEXT_SIZE.body} text-foreground placeholder:text-muted-foreground`}
        />
      </ChatComposerFrame>
    </View>
  )
}
```

### Built-in input and reference chips · ComposerFrame

Pass value and onChange to control the input, and chips and onRemoveChip to manage references. The input grows to 108 pt by default, then scrolls. Keyboard submission calls onSubmit and the Send button calls onSend. The example uses the same handler for both.

Phone: Tap a chip’s remove button to dismiss the reference. Tap Send to submit. canSend controls the Send button.

```tsx
import { Text, View, signal } from 'nsh'
import { TEXT_SIZE, TOUCH } from 'nacre'
import { ComposerFrame } from 'nacre/chat'
import type { ComposerChip } from 'nacre/chat'

export function ComposerUsage() {
  const text = signal('')
  const sent = signal<string[]>([])
  const chips = signal<ComposerChip[]>([
    { id: 'q1', text: 'What’s the allotment rate, roughly?' },
  ])
  const canSend = () => text().trim() !== '' || chips().length > 0
  const send = () => {
    if (!canSend()) return
    sent.update((list) => [...list, text()])
    text.set('')
    chips.set([])
  }
  return (
    <View class="w-105 max-w-full gap-2">
      <ComposerFrame
        testID="demo-composer-frame"
        value={text()}
        onChange={(value) => text.set(value)}
        onSubmit={send}
        placeholder="Ask anything"
        chips={chips()}
        onRemoveChip={(id) => chips.update((list) => list.filter((chip) => chip.id !== id))}
        onSend={send}
        sendIcon="sparkles"
        canSend={canSend()}
      />
      <Text testID="demo-composer-frame-sent" class={`${TOUCH ? 'px-4' : ''} ${TEXT_SIZE.small} text-muted-foreground`}>{`$Sent ${sent().length}`}</Text>
    </View>
  )
}
```

### Stop generation

With streaming set to true and onStop supplied, a Stop button appears at the end of the row. Stopping restores Send.

```tsx
import { View, signal } from 'nsh'
import { ComposerFrame } from 'nacre/chat'

export function ComposerStreaming() {
  const text = signal('')
  const streaming = signal(true)
  return (
    <View class="w-105 max-w-full">
      <ComposerFrame
        testID="demo-composer-streaming"
        value={text()}
        onChange={(value) => text.set(value)}
        placeholder="Follow up"
        streaming={streaming()}
        onStop={() => streaming.set(false)}
        onSend={() => streaming.set(true)}
        canSend={text().trim() !== ''}
      />
    </View>
  )
}
```

### Restart an ended conversation

The disabled state disables the built-in input, chip removal and Send. The Start conversation button supplied in footer stays available and restores editing.

```tsx
import { View, signal } from 'nsh'
import { Button } from 'nacre'
import { ComposerFrame } from 'nacre/chat'

export function ComposerDisabled() {
  const started = signal(false)
  const text = signal('')
  const canSend = () => started() && text().trim().length > 0
  const send = () => { if (canSend()) text.set('') }
  return (
    <View class="w-105 max-w-full" classList={{ 'h-30': !started() }}>
      <ComposerFrame
        testID="demo-composer-disabled"
        class="flex-1"
        disabled={!started()}
        stacked={!started()}
        value={text()}
        onChange={(value) => text.set(value)}
        onSubmit={send}
        onSend={send}
        canSend={canSend()}
        accessibilityLabel="Message"
        placeholder={started()
          ? 'Write a message…'
          : 'This conversation has ended'}
        footer={
          <>
            <View class="flex-1" />
            <Button testID="demo-composer-start" variant="primary" size="sm" onPress={() => started.set(true)}>
              Start conversation
            </Button>
          </>
        }
      />
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Return | Call onSubmit in the built-in editor. Custom editors handle their own submit key. |
| Shift+Return | Insert a line break in the built-in multiline input. |
| Tab | Move between available reference actions, the editor and its buttons. |

## Accessibility

- The built-in input reads accessibilityLabel, falling back to placeholder. Send, Stop and chip removal each have a localized accessible name.
- With ChatComposerFrame, provide names for the custom editor and toolbar controls, and set their availability according to conversation state.

## Do / Don’t

**Do**

- Keep drafts, submission rules and sending in the caller.
- Use ChatReplyReference in the header to display a quoted message.
- Use onFooterWidth to decide when to hide a keyboard hint in a narrow window.

**Don’t**

- Automatically collapse every desktop conversation on blur.
- Rely on the disabled appearance to block a custom editor or button from sending.

## API

### ChatComposerFrame

| Prop | Type | Default | Description |
|---|---|---|---|
| `focused` * | `boolean` | — | Pass the custom editor’s focus state for a 50% focus border and a 15% halo. |
| `collapsed` | `boolean` | — | Show leading, the editor and trailing in one row. The expanded layout shows header, the editor and footer. |
| `disabled` | `boolean` | — | Use the disabled surface. Set the disabled state on your editor and actions separately. |
| `overlay` | `JSX.Element` | — | Overlay anchor for suggestions or writing tools. |
| `header` | `JSX.Element` | — | Content above the expanded editor, such as a quote or pending attachments. |
| `leading` | `JSX.Element` | — | Content before the collapsed editor. |
| `trailing` | `JSX.Element` | — | Content after the collapsed editor. |
| `footer` | `JSX.Element` | — | Toolbar below the expanded editor. |
| `onFooterWidth` | `(width: number) => void` | — | Receives the width of the expanded toolbar in points. |
| `onPress` | `() => void` | — | Called when the frame is pressed. Use it to focus your editor. |
| `class` | `string` | — | Layout classes for the frame. |
| `testID` | `string` | — | Test identifier for the frame. |
| `children` * | `JSX.Element` | — | The custom editor. The same editor is used in both layouts. |

\* required

### ComposerFrame

| Prop | Type | Default | Description |
|---|---|---|---|
| `focused` | `boolean` | — | Override the focus state of the built-in input. Focus draws a 50% border and a 15% halo. |
| `disabled` | `boolean` | — | Disable the built-in input, chip removal and Send. Custom actions keep their own enabled state. |
| `align` | `'end' \| 'center'` | — | Align inline controls to the last line (end) or center them in a fixed-height row (center). |
| `overlay` | `JSX.Element` | — | Overlay anchor for suggestions or writing tools. |
| `chips` | `readonly ComposerChip[]` | — | Reference chips displayed above the editor. |
| `onRemoveChip` | `(id: string) => void` | — | Receives the ID of the chip to remove. |
| `removeChipLabel` | `string` | — | Accessible name of each chip’s remove button. |
| `header` | `JSX.Element` | — | Content between the reference chips and the editor. |
| `leading` | `JSX.Element` | — | Content before the inline editor. |
| `trailing` | `JSX.Element` | — | Content after the inline editor, before the built-in action. |
| `stacked` | `boolean` | — | Stack the editor and footer below the header and chips. |
| `footer` | `JSX.Element` | — | Toolbar below the editor in a stacked frame. |
| `onFooterWidth` | `(width: number) => void` | — | Receives the toolbar width in points. |
| `onPress` | `() => void` | — | Called when the frame is pressed. Use it to focus your editor. |
| `value` | `string` | — | Controlled value of the built-in multiline input. |
| `onChange` | `(value: string) => void` | — | Receives the updated text of the built-in input. |
| `onSubmit` | `() => void` | — | Called on keyboard submission. Check whether sending is allowed in this handler. |
| `placeholder` | `string` | — | Hint shown when the built-in input is empty. |
| `accessibilityLabel` | `string` | — | Accessible name of the built-in input. Defaults to the placeholder. |
| `inputRef` | `(node: InputRef) => void` | — | Receives the built-in native input reference. |
| `maxHeight` | `number` | `108` | Maximum height in points for the built-in input before it scrolls. Defaults to 108. |
| `onSend` | `() => void` | — | Show an inline Send button that calls this handler. |
| `sendLabel` | `string` | — | Accessible name of the Send button. |
| `sendIcon` | `IconName` | `'send'` | Icon for the Send button. Defaults to send. |
| `canSend` | `boolean` | — | Set to false to disable the built-in Send button. |
| `streaming` | `boolean` | — | Display Stop in place of the inline Send button when onStop is supplied. |
| `onStop` | `() => void` | — | Called when the user presses Stop. |
| `stopLabel` | `string` | — | Accessible name of the Stop button. |
| `class` | `string` | — | Layout classes for the frame. |
| `testID` | `string` | — | Test identifier for the frame. The input, send, stop, chips, chip and chip-remove parts append their names to this value. |
| `children` | `JSX.Element` | — | A custom editor supplied in place of the built-in multiline input. |

\* required

## Related

- Chat messages (chat-message)
- Reply references (chat-reply)
- TextField (text-field)
