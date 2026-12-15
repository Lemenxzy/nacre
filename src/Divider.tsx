import { View } from 'nsh'

export type DividerProps = {
  vertical?: boolean
  /** 竖向线的定长：`sm` 12、`md` 16，在父行交叉轴居中；不给就撑满父行高度 */
  length?: 'sm' | 'md'
  class?: string
  testID?: string
}

export function Divider(props: DividerProps) {
  const fixed = () => props.vertical === true && props.length !== undefined
  return (
    <View
      testID={props.testID}
      class={`bg-border ${props.class ?? ''}`}
      classList={{
        'h-px self-stretch': props.vertical !== true,
        'w-px': props.vertical === true,
        'self-stretch': props.vertical === true && !fixed(),
        'self-center': fixed(),
        'h-3': fixed() && props.length === 'sm',
        'h-4': fixed() && props.length === 'md',
      }}
    />
  )
}
