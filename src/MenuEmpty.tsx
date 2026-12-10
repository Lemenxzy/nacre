import { Text, View } from 'nsh'
import { TEXT_SIZE } from './textSize'

/**
 * 下拉列表里没有可选项时的那一行（选择框、组合框、级联、筛选值）：在浮层里上下左右居中，次要字。
 * 不是选项，不按选项文字的 13 左缘排；不加图标，一行字比图标 + 字更不抢（浮层本身只有这一行时也不会被撑高成空态卡）。
 * 用 View 居中而不是 Text 的 leading：NSH 的 Text 行高不把字形放在行框正中，会偏下。
 * `balance`：空列表自己的上下内边距（nsh/base 列表把 listClass 的内边距整段排在 empty 上面，FINDINGS 51）在底下补同样多，字才上下居中
 */
/** 字所在的那一行高 40 */
const ROW = 40

export function MenuEmpty(props: { text: string; testID?: string; balance?: number }) {
  return (
    <View testID={props.testID} class="px-3 items-center justify-center" style={{ height: ROW + (props.balance ?? 0), paddingBottom: props.balance ?? 0 }}>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground text-center`}>{props.text}</Text>
    </View>
  )
}
