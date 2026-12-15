import { Text, View, cleanup, effect, signal, untracked } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Card, SectionHeader } from './Card'
import { Field } from './Field'
import { TRANSITION } from './motionTokens'
import { HIGHLIGHT_TINT_CLASS } from './surface'
import { present, slot } from './slot'
import { TEXT_SIZE } from './textSize'

export type FormGroupProps = {
  testID?: string
  title?: string
  hint?: string
  children?: JSX.Element
}

export type FormRowProps = {
  testID?: string
  label?: string
  description?: string
  detail?: string
  trailing?: JSX.Element
  content?: JSX.Element
  accessibilityLabel?: string
  error?: string | null
  errorTestID?: string
  required?: boolean
  highlighted?: boolean
  viewRef?: (node: ViewRef) => void
}

/** 高亮层淡出后卸载，等 TRANSITION.color 走完 */
const FADE_MS = 120

export function FormGroup(props: FormGroupProps) {
  return (
    <View testID={props.testID} class="gap-1.5">
      <If when={props.title}>{(title) => <SectionHeader title={title()} />}</If>
      <Card testID={props.testID ? `${props.testID}-card` : undefined} flush class="overflow-hidden">
        {/* 每行都在下沿画线；组底往里收一根线高、由卡裁掉，末行后面跟着不渲染的兄弟时也不会多一根线（同 TouchGroup，touch/list.tsx:44-48） */}
        {/* 裁在没有描边的内层：直接让卡裁，线会压在卡的描边上，深色下底边变亮 */}
        <View class="overflow-hidden">
          <View class="-mb-px">{props.children}</View>
        </View>
      </Card>
      <If when={props.hint}>{(hint) => <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{hint()}</Text>}</If>
    </View>
  )
}

export function FormRow(props: FormRowProps) {
  const content = slot(() => props.content)
  const trailing = slot(() => props.trailing)
  const hasContent = () => present(content())
  const shown = signal(false)
  const lit = signal(false)
  effect(() => {
    const on = !!props.highlighted
    untracked(() => {
      if (on) {
        shown.set(true)
        queueMicrotask(() => lit.set(true))
        return
      }
      lit.set(false)
      const timer = setTimeout(() => shown.set(false), FADE_MS)
      cleanup(() => clearTimeout(timer))
    })
  })
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined)
  return (
    <View
      testID={props.testID}
      ref={(node) => props.viewRef?.(node)}
      role={hasContent() && !props.label ? 'group' : undefined}
      accessibilityLabel={hasContent() && !props.label ? props.accessibilityLabel : undefined}
      class="relative px-(--space-panel)"
      classList={{ 'py-2 min-h-12 justify-center': !hasContent(), 'py-3 gap-3': hasContent() }}
    >
      <If when={shown()}>
        <View testID={id('highlight')} class={`absolute inset-0 ${TRANSITION.color}`} classList={{ [HIGHLIGHT_TINT_CLASS]: lit() }} style={{ pointerEvents: 'none' }} />
      </If>
      <If
        when={hasContent()}
        else={
          <Field orientation="horizontal" labelWidth="flex" labelWeight="normal" label={props.label} description={props.description} error={props.error} errorTestID={props.errorTestID} required={props.required}>
            <View class="flex-row items-center gap-3">
              <If when={props.detail}>{(detail) => <Text class={`${TEXT_SIZE.body} text-muted-foreground text-right tabular-nums`}>{detail()}</Text>}</If>
              <If when={present(trailing())}>{trailing() as JSX.Element}</If>
            </View>
          </Field>
        }
      >
        <If when={props.label}>
          {(label) => (
            <View class="gap-0.5">
              <Text class={`${TEXT_SIZE.body} text-foreground`}>{label()}</Text>
              <If when={props.description}>{(text) => <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{text()}</Text>}</If>
            </View>
          )}
        </If>
        {content() as JSX.Element}
      </If>
      <View testID={id('line')} accessibilityElementsHidden class="absolute bottom-0 left-(--space-panel) right-(--space-panel) h-px bg-border" style={{ pointerEvents: 'none' }} />
    </View>
  )
}
