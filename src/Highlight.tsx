import { Text } from 'nsh'
import { MENU_CURRENT_TEXT } from './menuRow'

type Part = { text: string; hit: boolean }

/** 按关键字（不区分大小写）切开，命中段落单独成段 */
export function splitByKeyword(text: string, keyword: string): Part[] {
  const k = keyword.trim().toLowerCase()
  if (!k) return [{ text, hit: false }]
  const lower = text.toLowerCase()
  const parts: Part[] = []
  let cursor = 0
  for (let at = lower.indexOf(k); at >= 0; at = lower.indexOf(k, cursor)) {
    if (at > cursor) parts.push({ text: text.slice(cursor, at), hit: false })
    parts.push({ text: text.slice(at, at + k.length), hit: true })
    cursor = at + k.length
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor), hit: false })
  return parts
}

/**
 * 单行文字，命中关键字的部分换品牌文字色并加到 500（Spotlight 的命中也加粗）；不加底色。
 * 只靠颜色时中性主题下命中段对旁边只有 2.5:1（WCAG 1.4.1，2026-11-27 组件交互复评）。高亮不是选中态，不受 §6「选中不改字重」约束。
 * 在菜单当前行里跟着整行换前景色
 */
export function Highlight(props: { text: string; keyword?: string; class?: string; testID?: string }) {
  return (
    <Text testID={props.testID} class={`truncate ${props.class ?? ''}`}>
      <Each of={splitByKeyword(props.text, props.keyword ?? '')} key="index">
        {(part) => <Text class={part().hit ? `font-medium text-brand-text ${MENU_CURRENT_TEXT}` : undefined}>{part().text}</Text>}
      </Each>
    </Text>
  )
}
