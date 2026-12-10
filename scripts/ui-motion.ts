#!/usr/bin/env node
// 组件库动效护栏（ADR 0019）：组件不自己声明时长、曲线、弹簧、模糊，只从 src/motion.tsx 的语义配方里取。
//
//   node scripts/ui-motion.ts --check    超出基线就失败（CI ui-check）
//   node scripts/ui-motion.ts --update   重写基线（迁移掉一处违规后跑，让基线只降不升）
//   node scripts/ui-motion.ts --self     自测：每条规则对正例报、对反例不报（CI ui-check）
//
// 组件规则不查底座（src/motion.tsx、src/motionTokens.ts）；底座另有两条 base-* 规则，管「同一个值在配方表和类名里各写一份」
// （2026-12 审计：菜单退场在 popup.menu 写 120、popupMotion 写 110，各自漂移）。首次启用时把既有用法记成基线 motion-baseline.json，
// 只拦新增；文件里某条规则的次数少于基线时提示更新基线。静态检查管不了性能：玻璃面上的动态组合、大面积模糊靠评审与真窗口基准。

import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(root, 'src')
const BASELINE = join(root, 'motion-baseline.json')
const EXEMPT = new Set(['src/motion.tsx', 'src/motionTokens.ts'])

type Rule = { pattern: RegExp; why: string; scope?: 'components' | 'base'; files?: string[] }

const RULES: Record<string, Rule> = {
  'transition-all': { pattern: /\btransition-all\b/g, why: '写明过渡的属性（ADR 0017）' },
  'transition-list': { pattern: /\btransition-\[/g, why: 'NSH 不支持属性列表（FINDINGS 70）' },
  'tw-duration': { pattern: /\b(?:duration|delay)-(?:\d|\[)/g, why: '时长从 motionRecipe / popupMotion 取' },
  'style-duration': { pattern: /\btransition(?:Duration|Delay)\s*:/g, why: '时长从 motionRecipe 取' },
  'spec-duration': { pattern: /\b(?:duration|delay)\s*:\s*\d/g, why: 'MotionSpec 用 MOTION 预设' },
  'spring': { pattern: /\bstiffness\s*:/g, why: '弹簧用 SPRING 里有名字的那几根' },
  // 类名里的弹簧曲线（ease-spring-[刚度,阻尼]）和 cubic-bezier 任意值：原先只认 stiffness:，Switch 的 ease-spring-[620,36] 漏过去
  'tw-spring': { pattern: /\bease-spring-\[/g, why: '弹簧曲线类用 springEase(名字)，参数在 SPRING' },
  'tw-ease': { pattern: /\bease-\[/g, why: '曲线用 ease-ui / ease-exit 这类已登记的名字，或 EASE / easeCss' },
  // 样式对象与 MotionSpec 里的曲线、弹簧：只拦写死的字面量（'cubic-bezier(…)'、'spring(…)'、[0.4, 0, …]），
  // 从 token 取的 easeCss(名字)、[...EASE.名字] 放行
  'style-easing': { pattern: /\btransitionTimingFunction\s*:\s*['"`]/g, why: '曲线用 easeCss(名字)，弹簧用 SPRING' },
  'spec-easing': { pattern: /\beasing\s*:\s*\[\s*-?\.?\d/g, why: 'MotionSpec 的曲线用 [...EASE.名字]' },
  // 底座：配方表的时长写 DURATION 的名字，类名里的任意时长从 DURATION 插值，不再各写一个数
  'base-recipe-duration': { pattern: /\bduration\s*:\s*[1-9]/g, why: '配方的时长写 DURATION.名字，同一个值只登记一处', scope: 'base', files: ['src/motionTokens.ts'] },
  // 写死的两种拼法都拦：duration-[120ms] 与 duration-120（NSH 当成同一个时长），延迟 delay-* 同理；duration-[${DURATION.x}ms] 插值放行
  'base-class-duration': { pattern: /\b(?:duration|delay)-(?:\[\d|\d)/g, why: '类名里的时长与延迟从 DURATION 插值（duration-[${DURATION.x}ms]），不写 duration-120 / duration-[120ms] / delay-[80ms]', scope: 'base' },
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

/** 一个文件按哪些规则数：组件文件只用组件规则，底座文件只用 base-* 规则（限定 files 的只查列出的文件） */
function scan(rel: string, text: string): Record<string, number> {
  const base = EXEMPT.has(rel)
  const src = stripComments(text)
  const out: Record<string, number> = {}
  for (const [rule, { pattern, scope, files }] of Object.entries(RULES)) {
    if ((scope === 'base') !== base) continue
    if (files && !files.includes(rel)) continue
    const n = src.match(pattern)?.length ?? 0
    if (n) out[rule] = n
  }
  return out
}

function selfTest(): void {
  const cases: { rule: string; bad: string; good: string; file?: string }[] = [
    { rule: 'transition-all', bad: "'transition-all'", good: "'transition-colors'" },
    { rule: 'transition-list', bad: "'transition-[opacity]'", good: "'transition-opacity'" },
    { rule: 'tw-duration', bad: "'duration-[110ms]'", good: 'TRANSITION.fade' },
    { rule: 'style-duration', bad: '{ transitionDuration: 150 }', good: '{ transitionProperty: "opacity" }' },
    { rule: 'spec-duration', bad: '{ duration: 200 }', good: '{ duration: DURATION.normal }' },
    { rule: 'spring', bad: '{ stiffness: 620, damping: 36 }', good: "springMotion(c, 'crisp')" },
    { rule: 'tw-spring', bad: "'rounded-full ease-spring-[620,36]'", good: "`rounded-full ${springEase('switch')}`" },
    { rule: 'tw-ease', bad: "'ease-[0.4,0,0.2,1]'", good: "'ease-ui'" },
    { rule: 'style-easing', bad: "{ transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)' }", good: "{ transitionTimingFunction: easeCss('enter') }" },
    { rule: 'style-easing', bad: "{ transitionTimingFunction: 'spring(620, 36)' }", good: "{ transitionProperty: 'opacity' }" },
    { rule: 'spec-easing', bad: '{ duration: DURATION.fast, easing: [0.4, 0, 0.2, 1] }', good: '{ duration: DURATION.fast, easing: [...EASE.state] as [number, number, number, number] }' },
    { rule: 'spec-easing', bad: '{ easing: [.4, 0, .2, 1] }', good: "{ easing: 'easeOut' }" },
    { rule: 'blur', bad: "'blur-sm'", good: "'shadow-sm'" },
    { rule: 'ignore-reduce-motion', bad: 'ignoreReduceMotion', good: 'reduceMotion()' },
    { rule: 'base-recipe-duration', bad: "exit: { duration: 120, easing: 'exit' }", good: "exit: { duration: DURATION.menuExit, easing: 'exit' }", file: 'src/motionTokens.ts' },
    { rule: 'base-class-duration', bad: "'opacity-0 duration-[110ms] ease-exit'", good: '`opacity-0 duration-[${DURATION.menuExit}ms] ease-exit`', file: 'src/motion.tsx' },
    { rule: 'base-class-duration', bad: "'opacity-0 duration-110 ease-exit'", good: '`opacity-0 duration-[${DURATION.menuExit}ms] ease-exit`', file: 'src/motion.tsx' },
    { rule: 'base-class-duration', bad: "'transition-colors duration-120 ease-out'", good: "'transition-colors ease-out'", file: 'src/motionTokens.ts' },
    { rule: 'base-class-duration', bad: "'opacity-0 delay-[80ms]'", good: '`opacity-0 delay-[${DURATION.micro}ms]`', file: 'src/motion.tsx' },
    { rule: 'base-class-duration', bad: "'opacity-0 delay-75'", good: "'opacity-0'", file: 'src/motion.tsx' },
  ]
  let failed = 0
  for (const c of cases) {
    const file = c.file ?? 'src/X.tsx'
    const bad = (scan(file, `const a = ${c.bad}`)[c.rule] ?? 0) > 0
    const good = (scan(file, `const a = ${c.good}`)[c.rule] ?? 0) > 0
    if (!bad || good) {
      failed++
      console.error(`✗ ${c.rule}：正例${bad ? '报了' : '没报'}，反例${good ? '误报' : '没报'}`)
    }
  }
  // 范围：组件规则不查底座，底座规则不查组件，限定文件的规则不查别的底座文件
  const scoped: [string, string, string, boolean][] = [
    ['tw-duration', 'src/motion.tsx', "'duration-[110ms]'", false],
    ['base-class-duration', 'src/X.tsx', "'duration-[110ms]'", false],
    ['base-class-duration', 'src/X.tsx', "'duration-110'", false],
    ['base-recipe-duration', 'src/motion.tsx', '{ duration: 360 }', false],
  ]
  for (const [rule, file, text, expected] of scoped) {
    const hit = (scan(file, `const a = ${text}`)[rule] ?? 0) > 0
    if (hit !== expected) {
      failed++
      console.error(`✗ ${rule} 在 ${file}：${expected ? '该报没报' : '不该报却报了'}`)
    }
  }
  const missing = Object.keys(RULES).filter((rule) => !cases.some((c) => c.rule === rule))
  if (missing.length) {
    failed++
    console.error(`✗ 这些规则没有自测用例：${missing.join('、')}`)
  }
  if (failed) process.exit(1)
  console.log(`✓ ui-motion 自测通过（${cases.length} 条正反例、${scoped.length} 条范围）`)
}

if (process.argv.includes('--self')) {
  selfTest()
  process.exit(0)
}

type Counts = Record<string, Record<string, number>>
const counts: Counts = {}
for (const file of walk(SRC)) {
  const rel = relative(root, file)
  const found = scan(rel, readFileSync(file, 'utf8'))
  if (Object.keys(found).length) counts[rel] = found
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
  console.error('✗ 组件库里新增了自己声明的动效或底座散值（ADR 0019，tokens.md §7）：')
  for (const line of over) console.error(`  ${line}`)
  console.error('  改用 motion.tsx 的语义配方（motionRecipe、ContentSwap、MOTION、SPRING / springEase、popupMotion）；确需新配方先加进 motionTokens.ts；底座里的数值登记成 DURATION 的名字再引用')
  process.exit(1)
}
if (under.length) {
  console.error('✗ 动效基线可以下降（迁移掉了既有用法）：跑 node scripts/ui-motion.ts --update')
  for (const line of under) console.error(`  ${line}`)
  process.exit(1)
}
const total = Object.values(baseline).reduce((s, r) => s + Object.values(r).reduce((a, b) => a + b, 0), 0)
console.log(`✓ 动效护栏：没有新增自声明动效（基线 ${total} 处待迁移）`)
