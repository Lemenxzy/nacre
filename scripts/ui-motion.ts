#!/usr/bin/env node
// 组件库动效护栏（ADR 0019）：组件不自己声明时长、曲线、弹簧、模糊，只从 src/motion.tsx 的语义配方里取。
//
//   node scripts/ui-motion.ts --check    超出基线就失败（CI ui-check）
//   node scripts/ui-motion.ts --update   重写基线（迁移掉一处违规后跑，让基线只降不升）
//
// 底座（src/motion.tsx、src/motionTokens.ts）不查。首次启用时把既有用法记成基线 motion-baseline.json，
// 只拦新增；文件里某条规则的次数少于基线时提示更新基线。静态检查管不了性能：玻璃面上的动态组合、大面积模糊靠评审与真窗口基准。

import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(root, 'src')
const BASELINE = join(root, 'motion-baseline.json')
const EXEMPT = new Set(['src/motion.tsx', 'src/motionTokens.ts'])

const RULES: Record<string, { pattern: RegExp; why: string }> = {
  'transition-all': { pattern: /\btransition-all\b/g, why: '写明过渡的属性（ADR 0017）' },
  'transition-list': { pattern: /\btransition-\[/g, why: 'NSH 不支持属性列表（FINDINGS 70）' },
  'tw-duration': { pattern: /\b(?:duration|delay)-(?:\d|\[)/g, why: '时长从 motionRecipe / popupMotion 取' },
  'style-duration': { pattern: /\btransition(?:Duration|Delay)\s*:/g, why: '时长从 motionRecipe 取' },
  'spec-duration': { pattern: /\b(?:duration|delay)\s*:\s*\d/g, why: 'MotionSpec 用 MOTION 预设' },
  'spring': { pattern: /\bstiffness\s*:/g, why: '弹簧用 SPRING 里有名字的那几根' },
  'blur': { pattern: /['"`]blur\(|\bblur-(?:\d|\[|sm|md|lg)|\bfilter\s*:/g, why: '内容模糊只走 ContentSwap effect="blur"' },
  'ignore-reduce-motion': { pattern: /\bignoreReduceMotion\b/g, why: '减少动态效果一律生效' },
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return walk(path)
    return /\.(ts|tsx)$/.test(name) && !name.includes('.generated.') ? [path] : []
  })
}

/** 去掉注释：注释里提到 duration、blur 不算 */
const stripComments = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1')

type Counts = Record<string, Record<string, number>>
const counts: Counts = {}
for (const file of walk(SRC)) {
  const rel = relative(root, file)
  if (EXEMPT.has(rel)) continue
  const src = stripComments(readFileSync(file, 'utf8'))
  for (const [rule, { pattern }] of Object.entries(RULES)) {
    const n = src.match(pattern)?.length ?? 0
    if (n) (counts[rel] ??= {})[rule] = n
  }
}

const sorted = (c: Counts) =>
  Object.fromEntries(Object.keys(c).sort().map((f) => [f, Object.fromEntries(Object.keys(c[f]).sort().map((r) => [r, c[f][r]]))]))

if (process.argv.includes('--update') || !existsSync(BASELINE)) {
  writeFileSync(BASELINE, JSON.stringify(sorted(counts), null, 2) + '\n')
  const total = Object.values(counts).reduce((s, r) => s + Object.values(r).reduce((a, b) => a + b, 0), 0)
  console.log(`已写动效基线：${Object.keys(counts).length} 个文件、${total} 处既有用法（只拦新增，迁移后跑 --update 让它下降）`)
  process.exit(0)
}

const baseline = JSON.parse(readFileSync(BASELINE, 'utf8')) as Counts
const over: string[] = []
const under: string[] = []
for (const file of new Set([...Object.keys(counts), ...Object.keys(baseline)])) {
  for (const rule of Object.keys(RULES)) {
    const now = counts[file]?.[rule] ?? 0
    const was = baseline[file]?.[rule] ?? 0
    if (now > was) over.push(`${file}：${rule} ${was} → ${now}（${RULES[rule].why}）`)
    else if (now < was) under.push(`${file}：${rule} ${was} → ${now}`)
  }
}
if (over.length) {
  console.error('✗ 组件里新增了自己声明的动效（ADR 0019，tokens.md §7）：')
  for (const line of over) console.error(`  ${line}`)
  console.error('  改用 motion.tsx 的语义配方（motionRecipe、ContentSwap、MOTION、SPRING、popupMotion）；确需新配方先加进 motionTokens.ts')
  process.exit(1)
}
if (under.length) {
  console.error('✗ 动效基线可以下降（迁移掉了既有用法）：跑 node scripts/ui-motion.ts --update')
  for (const line of under) console.error(`  ${line}`)
  process.exit(1)
}
const total = Object.values(baseline).reduce((s, r) => s + Object.values(r).reduce((a, b) => a + b, 0), 0)
console.log(`✓ 动效护栏：没有新增自声明动效（基线 ${total} 处待迁移）`)
