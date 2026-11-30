import { View } from 'nsh'
import type { JSX } from 'nsh'
import { FIELD_BOX_BASE } from './surface'

export type FieldBoxProps = {
  /** 出错：红边；同时由外层 Field 的 error 给出文字 */
  invalid?: boolean
  class?: string
  testID?: string
  children?: JSX.Element
}

/** 字段框：给不是 TextField 的输入内容（富文本编辑器加工具行）套上与输入框同一套边、底与聚焦光晕 */
export function FieldBox(props: FieldBoxProps) {
  return (
    <View
      testID={props.testID}
      class={`${FIELD_BOX_BASE} ${props.class ?? ''}`}
      classList={{ 'border-destructive': props.invalid === true, 'border-input focus-within:border-ring': props.invalid !== true }}
    >
      {props.children}
    </View>
  )
}
