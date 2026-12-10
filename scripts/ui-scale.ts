#!/usr/bin/env node
// 组件库刻度护栏：类名里不写任意像素值（`p-[13px]`、`rounded-[12px]`、`text-[17px]`），走间距刻度、
// 主题 token（`p-(--space-panel)`、`rounded-(--r-control-md)`）、圆角档（tailwind.json 的 xs … xl）和字阶。
// 原始颜色只在主题定义里：surface.ts 的投影档、style.ts 的输入框「井」色，组件不写 rgba / #hex。
//
//   node scripts/ui-scale.ts           检查，有违规就失败（CI ui-check）
//
// 例外只给物理或外部几何：1.5pt 描边与焦点环（component-standard §16），以及照搬平台控件的尺寸（iOS 开关、
// 分段的内缩）、光学居中等。例外在同一行或上一行写 `scale-allow: <原因>`，原因给评审看。注释里的数值不算。
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(root, 'src')
/** 主题定义：投影档与覆盖色在这里集中写原始值 */
const COLOR_DEFINITIONS = new Set(['src/surface.ts', 'src/style.ts'])

const LITERAL = /(?:^|[\s'"`{(])(-?(?:[a-z-]+:)*[a-z-]+-\[(\d+(?:\.\d+)?)px\])/g
const COLOR = /\brgba?\(|['"`]#[0-9a-fA-F]{3,8}['"`]/g
/** 1.5pt 描边：焦点环、单选 / 勾选框的触控描边、状态点的环（component-standard §16 记的例外） */
const STROKE = /^(?:[a-z-]+:)*(?:ring|border|h)-\[1\.5px\]$/

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return walk(path)
    return /\.(ts|tsx)$/.test(name) && !name.includes('.generated.') ? [path] : []
  })
}

/** 去掉注释但保留行号：块注释换成同样多的换行 */
const stripComments = (src: string) => src
  .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, ''))
  .replace(/(^|[^:'"`])\/\/.*$/gm, '$1')

const problems: string[] = []
for (const file of walk(SRC)) {
  const path = relative(root, file)
  const raw = readFileSync(file, 'utf8').split('\n')
  const code = stripComments(raw.join('\n')).split('\n')
  code.forEach((line, i) => {
    const allowed = /scale-allow:\s*\S/.test(raw[i]) || (i > 0 && /scale-allow:\s*\S/.test(raw[i - 1]))
    if (allowed) return
    for (const m of line.matchAll(LITERAL)) {
      if (STROKE.test(m[1])) continue
      problems.push(`${path}:${i + 1}  ${m[1]}`)
    }
    if (!COLOR_DEFINITIONS.has(path)) for (const m of line.matchAll(COLOR)) problems.push(`${path}:${i + 1}  原始颜色 ${m[0]}`)
  })
}

if (problems.length) {
  console.error(`✗ 组件库类名里有 ${problems.length} 处任意像素值或原始颜色：\n  ${problems.join('\n  ')}`)
  console.error('改用间距刻度（4pt 一步，可到 0.5 步）、主题 token、圆角档 xs … xl 或字阶；确属物理 / 外部几何的，同一行或上一行写 `scale-allow: <原因>`')
  process.exit(1)
}
console.log('✓ 组件库没有未登记的任意像素值和原始颜色')
