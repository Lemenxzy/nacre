import type { JSX } from 'nsh'
import { Button } from './Button'
import type { ButtonProps } from './Button'
import type { FormActionsProps } from './FormActions'
import { uiText } from '../text'

// FormActions 桌面与手机共用的两颗按钮（库内部用，不对外导出）

/** 取消：一律 secondary；提交中、或调用方说没有改动时不可点 */
export function cancelButton(props: FormActionsProps, size: () => 'sm' | 'md'): JSX.Element {
  const locked = () => props.loading === true || props.busy === true
  return (
    <Button
      testID={props.cancelTestID}
      size={size()}
      variant="secondary"
      disabled={locked() || props.cancelDisabled === true}
      onPress={() => props.onCancel?.()}
    >
      {props.cancelLabel ?? uiText('ui.common.cancel')}
    </Button>
  )
}

/**
 * 提交按钮：调用方给了 loading 才交给 Button（Button 只在收到 loading 时预留转圈的位置，从不转圈的「保存」不该变宽）
 */
export function submitButton(props: FormActionsProps, size: () => 'sm' | 'md'): JSX.Element {
  const variant = () => {
    if (props.destructive) return 'destructive'
    if (props.quietWhenDisabled && (props.submitDisabled === true || props.busy === true || props.loading === true)) return 'secondary'
    return 'primary'
  }
  const button = {
    get testID() { return props.submitTestID },
    get size() { return size() },
    get variant() { return variant() },
    get disabled() { return props.busy === true || props.submitDisabled === true },
    onPress: () => props.onSubmit(),
    get children() { return props.submitLabel ?? uiText('ui.common.save') },
  }
  if ('loading' in props) Object.defineProperty(button, 'loading', { enumerable: true, get: () => props.loading === true })
  return Button(button as ButtonProps)
}
