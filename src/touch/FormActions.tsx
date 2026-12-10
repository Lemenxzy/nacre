import { View } from 'nsh'
import type { JSX } from 'nsh'
import { cancelButton, submitButton } from '../formActionButtons'
import type { FormActionsProps } from '../FormActions'
import { present, slot } from '../slot'

/** 手机的表单按钮行：竖排、主操作在上、按钮撑满，与对话框一致；尺寸默认 md，调用方给了就用 */
export function TouchFormActions(props: FormActionsProps) {
  const leading = slot(() => props.leading)
  const size = () => props.size ?? 'md'
  return (
    <View testID={props.testID} class={`flex-col items-stretch gap-2 ${props.class ?? ''}`}>
      <If when={present(leading())}>
        <View class="flex-row items-center gap-2">{leading() as JSX.Element}</View>
      </If>
      <View class="flex-col-reverse items-stretch gap-2">
        <If when={props.onCancel}>{cancelButton(props, size)}</If>
        {submitButton(props, size)}
      </View>
    </View>
  )
}
