/**
 * 富文本排版配方：给 nsh/base 的 `TextView`（Markdown）与 `RichTextEditor` 的 `classes`，正文一律 `${TEXT_SIZE.body}`（13），
 * 不再各处手写 `text-[13px]`。只有行距按场景分两档：
 *
 * - `message`：聊天气泡、Copilot 回答、编辑器里的正文，行高 20，紧凑。
 * - `article`：通知公告这类成篇长文，行高 24，读起来不累。
 *
 * 小标题 `${TEXT_SIZE.title}`，链接 `text-brand-text`（品牌色只给链接这类位置）。
 * 字号经 TEXT_SIZE 按端取值：触控端正文 16、行高随之放大（message 24 / article 28），和手机的纯文本消息同字号。
 */

import { TEXT_SIZE, TOUCH } from './textSize'

export type ProseKind = 'message' | 'article'

/** TextView 的 classes 里排版相关的几项 */
export type ProseClasses = { root: string; paragraph: string; listItem: string; heading: string; link: string }

const LEADING: Record<ProseKind, string> = TOUCH ? { message: 'leading-[24px]', article: 'leading-[28px]' } : { message: 'leading-[20px]', article: 'leading-[24px]' }

/**
 * Markdown 正文的排版：`<TextView classes={proseClasses('article')} />`。
 * `root` 是外层文字颜色等附加类，默认 `text-foreground`（气泡里传气泡自己的前景色）。
 */
export function proseClasses(kind: ProseKind = 'message', root = 'text-foreground'): ProseClasses {
  return {
    root: `${TEXT_SIZE.body} ${root}`,
    paragraph: `${TEXT_SIZE.body} ${LEADING[kind]}`,
    listItem: `${TEXT_SIZE.body} ${LEADING[kind]}`,
    heading: `${TEXT_SIZE.title} font-medium`,
    link: 'text-brand-text',
  }
}

/**
 * 富文本编辑器（RichTextEditor）的正文段落与行内标记：会话输入区与快捷回复编辑器共用，和 `proseClasses('message')`
 * 的气泡正文同字号同行距，发出去前后看起来一样。内边距、光标、占位、图片这类按编辑器自己的位置另传。
 */
export const PROSE_EDITOR = {
  paragraph: `${TEXT_SIZE.body} ${LEADING.message} text-foreground`,
  marks: { bold: 'font-semibold', underline: 'underline', link: 'text-brand-text underline', code: 'bg-secondary rounded' },
}
