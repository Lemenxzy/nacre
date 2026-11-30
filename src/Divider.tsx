import { View } from 'nsh'

export type DividerProps = { vertical?: boolean; class?: string; testID?: string }

export function Divider(props: DividerProps) {
  return (
    <View
      testID={props.testID}
      class={`bg-border ${props.class ?? ''}`}
      classList={{ 'h-px self-stretch': props.vertical !== true, 'w-px self-stretch': props.vertical === true }}
    />
  )
}
