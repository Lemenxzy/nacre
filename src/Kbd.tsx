import { Text, View } from 'nsh'
import { TEXT_SIZE } from './textSize'

/** 快捷键键帽：高 20、最小宽 20（reui `cn-kbd`） */
/**
 * 键帽；bare 去掉底色（放在半透明填充里时，不透明的 bg-muted 会成为最亮的一块）。
 * 字用 text-secondary：键帽总是落在灰底上（自己的 bg-muted，或 bare 时宿主的填充及其悬停档），
 * 11pt 的 muted-foreground 在这些底上不到 4.5:1
 */
export function Kbd(props: { children: string; testID?: string; bare?: boolean }) {
  return (
    <View testID={props.testID} class="h-5 min-w-5 px-1 rounded-sm items-center justify-center" classList={{ 'bg-muted': !props.bare }}>
      <Text class={`${TEXT_SIZE.caption} font-medium text-text-secondary`}>{props.children}</Text>
    </View>
  )
}
