#!/usr/bin/env node
// 组件库文档生成（packages/ui/docs）：一份源（docs/pages/<key>.ts 元数据 + <key>.examples.tsx 示例函数），产出
//   packages/ui/docs/generated/examples.ts   每个示例的展示代码（画廊「代码」页签）
//   packages/ui/docs/generated/markdown.ts   每页的 Markdown（画廊「复制给 AI」）
//   packages/ui/docs/md/<key>.md             同上，给人和 AI 直接读
//   packages/ui/docs/llms.txt                目录（llmstxt.org 格式）
//   packages/ui/docs/llms-full.txt           全文：文档页 + 其余组件的 API 附录
//   packages/ui/docs/md/en/<key>.md、llms.en.txt、llms-full.en.txt   英文（每页 `en` 字段；没有英文的页用中文）
//
//   node scripts/ui-docs.ts           重新生成
//   node scripts/ui-docs.ts --check   只比对，生成物与源不一致时退出码 1（CI 的 ui-check 跑这个）
//
// 展示代码自给自足：示例函数用到的顶层声明（常量、类型、辅助函数）与 import 一起带上，
// 保留可直接复制的 nshm 入口。示例里的 `tx('中', 'En', '日'?, '繁'?)` 按语言换成
// 字面量（属性 `label={tx(…)}` → `label="…"`，JSX 子文本 → 文字，其余 → 字符串），各语言各出一份。需要 Node ≥ 22.6。

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { pageAliases } from '../docs/page-aliases.ts'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import type { ComponentDoc, Doc } from '../docs/types.ts'
import { DOC_LOCALES, chromeOf, localizeDoc, pick } from '../docs/locale.ts'
import type { DocLocale } from '../docs/locale.ts'
import { propertyText } from '../docs/property-text.ts'
import { API } from '../example/gallery/api.generated.ts'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DOCS = join(root, 'docs')
const PAGES = join(DOCS, 'pages')
const GEN = join(DOCS, 'generated')
const MD = join(DOCS, 'md')
const MD_EN = join(MD, 'en')
const entries: Record<string, { entry: string }> = JSON.parse(readFileSync(join(root, 'exports.json'), 'utf8')).exports

// ---- 读源：按 pages/index.ts 的登记顺序 ----
const order = [...readFileSync(join(PAGES, 'index.ts'), 'utf8').matchAll(/from '\.\/([\w-]+)'/g)].map((m) => m[1])
const docs: Doc[] = []
for (const name of order) {
  const mod = (await import(pathToFileURL(join(PAGES, `${name}.ts`)).href)) as { doc: Doc }
  docs.push(mod.doc)
}
const fileOf = new Map(docs.map((d, i) => [d.key, order[i]]))

// 画廊分类页的名字（相关页链接用；还没迁到新文档的页也有名字）
const galleryLabels = new Map(
  [...readFileSync(join(root, 'example/gallery/pages.tsx'), 'utf8').matchAll(/key: '([\w-]+)', group: '[^']*', icon: '[^']*', label: '([^']+)'/g)].map((m) => [m[1], m[2]]),
)

// ---- 提取示例源码 ----
function matchBrace(src: string, open: number): number {
  let depth = 0
  for (let i = open; i < src.length; i++) {
    const c = src[i]
    if (c === "'" || c === '"' || c === '`') {
      const q = c
      for (i++; i < src.length && src[i] !== q; i++) if (src[i] === '\\') i++
    } else if (c === '/' && src[i + 1] === '/') i = src.indexOf('\n', i)
    else if (c === '{') depth++
    else if (c === '}') {
      depth--
      if (depth === 0) return i
    }
  }
  return -1
}

type Decl = { name: string; text: string }

/** 顶层声明：export function、const、type、function（各自的完整源码） */
function topLevel(src: string): { imports: string[]; decls: Decl[] } {
  const imports = [...src.matchAll(/^import [^\n]+$/gm)].map((m) => m[0])
  const decls: Decl[] = []
  const re = /^(export )?(function|const|type) ([A-Za-z_$][\w$]*)/gm
  for (const m of src.matchAll(re)) {
    const start = m.index!
    let end: number
    if (m[2] === 'function') {
      end = matchBrace(src, src.indexOf('{', src.indexOf(')', start))) + 1
    } else {
      // const / type：读到顶层的空行或下一个顶层声明
      const next = src.slice(start + 1).search(/\n(?=(export )?(function|const|type|import) |\n)/)
      end = next < 0 ? src.length : start + 1 + next
    }
    decls.push({ name: m[3], text: src.slice(start, end).trimEnd() })
  }
  return { imports, decls }
}

const uses = (text: string, name: string) => new RegExp(`\\b${name.replace(/\$/g, '\\$')}\\b`).test(text)

/** 一个示例的展示代码：用到的顶层声明（递归）+ 用到的 import + 函数本身 */
/** 读一个 JS 字符串字面量（单引号或双引号），返回值与结束位置 */
function readString(src: string, at: number): { value: string; end: number } {
  const quote = src[at]
  if (quote !== "'" && quote !== '"') throw new Error(`tx() 的参数只能是字符串字面量：${src.slice(at, at + 40)}`)
  let value = ''
  let i = at + 1
  while (src[i] !== quote) {
    if (i >= src.length) throw new Error('tx() 的字符串没有结束')
    if (src[i] === '\\') {
      const c = src[i + 1]
      value += c === 'n' ? '\n' : c
      i += 2
    } else value += src[i++]
  }
  return { value, end: i + 1 }
}

/** 把示例源码里的 `tx(...)` 换成 `locale` 的字面量 */
function localizeCode(code: string, locale: DocLocale): string {
  let out = ''
  let at = 0
  const re = /\btx\(/g
  for (let m = re.exec(code); m; m = re.exec(code)) {
    const args: string[] = []
    let i = m.index + 3
    for (;;) {
      while (/[\s,]/.test(code[i])) i++
      if (code[i] === ')') break
      const str = readString(code, i)
      args.push(str.value)
      i = str.end
    }
    if (args.length < 2) throw new Error(`tx() 至少要给中文与英文：${code.slice(m.index, i + 1)}`)
    const value = pick(locale, args[0], args[1], args[2], args[3])
    let start = m.index
    let end = i + 1
    // `{tx(...)}`：JSX 表达式容器
    const before = code.slice(0, start).match(/\{\s*$/)
    const after = code.slice(end).match(/^\s*\}/)
    let replacement: string
    if (before && after) {
      start -= before[0].length
      end += after[0].length
      const isAttr = /=\s*$/.test(code.slice(0, start))
      if (isAttr) replacement = value.includes('"') ? `{${JSON.stringify(value)}}` : `"${value}"`
      else replacement = /[{}<>]/.test(value) ? `{${JSON.stringify(value)}}` : value
    } else replacement = `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
    out += code.slice(at, start) + replacement
    at = end
    re.lastIndex = end
  }
  return out + code.slice(at)
}

function exampleCode(file: string, fn: string, locale: DocLocale = 'zh-CN'): string {
  const src = readFileSync(file, 'utf8')
  const { imports, decls } = topLevel(src)
  const target = decls.find((d) => d.name === fn)
  if (!target) throw new Error(`${file}: 找不到示例函数 ${fn}`)
  const picked = new Set<string>([fn])
  let grew = true
  while (grew) {
    grew = false
    for (const d of decls) {
      if (picked.has(d.name)) continue
      if ([...picked].some((name) => uses(decls.find((x) => x.name === name)!.text, d.name))) {
        picked.add(d.name)
        grew = true
      }
    }
  }
  const body = decls.filter((d) => picked.has(d.name)).map((d) => (d.name === fn ? d.text : d.text.replace(/^export /, '')))
  const all = localizeCode(body.join('\n\n'), locale)
  const usedImports = imports
    .map((line) => {
      const m = /^import (type )?\{([^}]*)\} from '([^']+)'$/.exec(line)
      if (!m) return line
      const names = m[2].split(',').map((s) => s.trim()).filter((n) => n && uses(all, n.split(/\s+as\s+/).pop()!))
      if (names.length === 0) return ''
      const from = m[3]
      return `import ${m[1] ?? ''}{ ${names.join(', ')} } from '${from}'`
    })
    .filter(Boolean)
  return `${usedImports.join('\n')}\n\n${all}\n`
}

const exampleCodes: Record<string, string> = {}
// 其余语言只存和中文不同的（多数示例没有演示文字）
const exampleCodesI18n: Record<DocLocale, Record<string, string>> = { 'zh-CN': {}, 'zh-HK': {}, en: {}, 'ja-JP': {} }
const codeOf = (key: string, locale: DocLocale) => exampleCodesI18n[locale][key] ?? exampleCodes[key]
for (const doc of docs) {
  if (doc.kind !== 'component') continue
  const file = join(PAGES, `${fileOf.get(doc.key)}.examples.tsx`)
  for (const ex of [doc.usage, ...doc.examples]) {
    const key = `${doc.key}/${ex.fn}`
    exampleCodes[key] = exampleCode(file, ex.fn)
    for (const locale of DOC_LOCALES) {
      if (locale === 'zh-CN') continue
      const code = exampleCode(file, ex.fn, locale)
      if (code !== exampleCodes[key]) exampleCodesI18n[locale][key] = code
    }
  }
}

// ---- Markdown ----
const fence = (code: string) => '```tsx\n' + code.trimEnd() + '\n```'
const esc = (s: string) => s.replace(/\|/g, '\\|').replace(/\n/g, ' ')

function apiTable(name: string, locale: DocLocale = 'zh-CN'): string {
  const c = chromeOf(locale)
  const rows = API[name]
  if (!rows) return `### ${name}\n\n${c.seeSource}`
  if (rows.length === 0) return `### ${name}\n\n${c.noProps}`
  const lines = rows.map((p) => `| \`${p.name}\`${p.required ? ' *' : ''} | \`${esc(p.type)}\` | ${p.default ? `\`${esc(p.default)}\`` : '—'} | ${esc(propertyText(locale, name, p.name, p.doc))} |`)
  return `### ${name}\n\n| ${c.prop} | ${c.type} | ${c.default} | ${c.description} |\n|---|---|---|---|\n${lines.join('\n')}\n\n\\* ${c.required}`
}

/** 页名：中文用画廊的名字；英文取页的英文标题，没有时取名字里的英文部分 */
const titleOf = (key: string, locale: DocLocale) => {
  const doc = docs.find((d) => d.key === key)
  const zh = galleryLabels.get(key) ?? doc?.title ?? key
  if (locale !== 'en') return zh
  return doc?.en?.title ?? zh.match(/[A-Za-z][\w ]*$/)?.[0] ?? zh
}

const importsFor = (names: string[]) => [...Map.groupBy(names, (name) => entries[name].entry)]
  .map(([entry, symbols]) => `import { ${symbols.join(', ')} } from '${entry}'`).join('\n')
const pageImports = Object.fromEntries(docs.flatMap((d) => d.kind === 'component' ? [[d.key, importsFor(d.components)]] : []))

function componentMarkdown(source: ComponentDoc, locale: DocLocale): string {
  const doc = localizeDoc(source, locale).doc
  const c = chromeOf(locale)
  const zh = locale !== 'en'
  const sep = zh ? '、' : ', '
  const colon = zh ? '：' : ': '
  const out: string[] = []
  out.push(`# ${doc.title}`, '', `> ${doc.summary}`, '', ...(doc.touchSummary ? [`> ${zh ? '手机' : 'Phone'}${colon}${doc.touchSummary}`, ''] : []), `${c.status}${colon}${doc.status} · ${c.components}${colon}${doc.components.join(sep)}`)
  out.push('', `## ${c.import}`, '', fence(pageImports[doc.key]!))
  out.push('', `## ${doc.usage.title}`, '')
  if (doc.usage.description) out.push(doc.usage.description, '')
  out.push(fence(codeOf(`${doc.key}/${doc.usage.fn}`, locale)))
  if (doc.examples.length) {
    out.push('', `## ${c.examples}`)
    for (const ex of doc.examples) {
      out.push('', `### ${ex.title}`, '')
      if (ex.description) out.push(ex.description, '')
      if (ex.touch) out.push(`${zh ? '手机' : 'Phone'}${colon}${ex.touch}`, '')
      out.push(fence(codeOf(`${doc.key}/${ex.fn}`, locale)))
    }
  }
  if (doc.keyboard?.length) out.push('', `## ${c.keyboard}`, '', `| ${c.key} | ${c.action} |`, '|---|---|', ...doc.keyboard.map((k) => `| ${esc(k.keys)} | ${esc(k.action)} |`))
  if (doc.a11y?.length) out.push('', `## ${c.accessibility}`, '', ...doc.a11y.map((a) => `- ${a}`))
  out.push('', `## ${c.guidelines}`, '', `**${c.dos}**`, '', ...doc.dos.map((d) => `- ${d}`), '', `**${c.donts}**`, '', ...doc.donts.map((d) => `- ${d}`))
  out.push('', '## API', '', ...doc.components.flatMap((name) => [apiTable(name, locale), '']))
  if (doc.related?.length) out.push(`## ${c.related}`, '', ...doc.related.map((k) => (zh ? `- ${titleOf(k, locale)}（${k}）` : `- ${titleOf(k, locale)} (${k})`)), '')
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n'
}

const pageMarkdown = (doc: Doc, locale: DocLocale) => {
  if (doc.kind === 'component') return componentMarkdown(doc, locale)
  const d = localizeDoc(doc, locale).doc
  return `# ${d.title}\n\n> ${d.summary}\n\n${d.markdown.trim()}\n`
}
const markdown: Record<string, string> = {}
const markdownEn: Record<string, string> = {}
for (const doc of docs) {
  markdown[doc.key] = pageMarkdown(doc, 'zh-CN')
  markdownEn[doc.key] = pageMarkdown(doc, 'en')
}
const untranslated = docs.filter((d) => !d.en).map((d) => d.key)

// ---- llms.txt / llms-full.txt ----
const covered = new Set(docs.flatMap((d) => (d.kind === 'component' ? d.components : [])))
const rest = Object.keys(API).filter((name) => !covered.has(name)).sort((a, b) => a.localeCompare(b))
const indexTitle = (doc: Doc, title: string) => {
  if (doc.kind !== 'component') return title
  const words = new Set(title.match(/[A-Za-z][A-Za-z0-9]*/g))
  const names = doc.components.filter((name) => !words.has(name))
  return names.length ? `${title} (${names.join(', ')})` : title
}
const llms = [
  '# Nacre',
  '',
  '> NSH 原生 TSX 组件库。主题控制颜色、圆角和密度，会话和电话组件分别从 nacre/chat 和 nacre/call 导入。',
  '',
  '## 指南',
  '',
  ...docs.filter((d) => d.kind === 'guide').map((d) => `- [${d.title}](md/${d.key}.md): ${d.summary}`),
  '',
  '## 组件',
  '',
  ...docs.filter((d) => d.kind === 'component').map((d) => `- [${indexTitle(d, d.title)}](md/${d.key}.md): ${d.summary}`),
  '',
  '## Optional',
  '',
  `- [全文](llms-full.txt): 以上全部页面${rest.length ? `，加其余 ${rest.length} 个组件的 API 表` : ''}`,
  '',
].join('\n')
const full = [
  ...docs.map((d) => markdown[d.key]),
  ...(rest.length ? [`# 其余组件的 API\n\n文档页还在迁移的组件，先给属性表。\n\n${rest.map((name) => apiTable(name)).join('\n\n')}\n`] : []),
].join('\n---\n\n')
const enEntry = (d: Doc) => `- [${indexTitle(d, titleOf(d.key, 'en'))}](md/en/${d.key}.md): ${localizeDoc(d, 'en').doc.summary}`
const llmsEn = [
  '# Nacre',
  '',
  '> Native TSX components for NSH. Themes control color, radius and density. Chat and call components have dedicated entry points. Some property descriptions use the original Chinese comments.',
  '',
  '## Guides',
  '',
  ...docs.filter((d) => d.kind === 'guide').map(enEntry),
  '',
  '## Components',
  '',
  ...docs.filter((d) => d.kind === 'component').map(enEntry),
  '',
  '## Optional',
  '',
  `- [Full text](llms-full.en.txt): every page above${rest.length ? `, plus the API tables of ${rest.length} more components` : ''}`,
  '',
].join('\n')
const fullEn = [
  ...docs.map((d) => markdownEn[d.key]),
  ...(rest.length ? [`# API of the other components\n\nComponents whose pages are still being written: their props for now.\n\n${rest.map((name) => apiTable(name, 'en')).join('\n\n')}\n`] : []),
].join('\n---\n\n')

// ---- 写 / 比对 ----
const outputs = new Map<string, string>()
const ts = (name: string, value: unknown, note: string) =>
  `// 由 scripts/ui-docs.ts 生成，不要手改：${note}\nexport const ${name}: Record<string, string> = ${JSON.stringify(value, null, 2)}\n`
outputs.set(join(GEN, 'imports.ts'), ts('PAGE_IMPORTS', pageImports, '来自 exports.json 与各页组件名'))
const groupsByKey = new Map([...readFileSync(join(root, 'example/gallery/pages.tsx'), 'utf8')
  .matchAll(/key: '([\w-]+)', group: '([^']+)'/g)].map((m) => [m[1], m[2]]))
const catalog = docs.map((d) => ({
  key: d.key, kind: d.kind, group: groupsByKey.get(d.key), title: d.title,
  en: localizeDoc(d, 'en').doc.title, components: d.kind === 'component' ? d.components : [],
  ...(d.kind === 'component' && {
    status: d.status, device: d.device,
    examples: [d.usage, ...d.examples].map((example) => ({
      fn: example.fn, title: example.title, en: d.en?.examples[example.fn]?.title ?? example.title, device: example.device,
    })),
  }),
}))
outputs.set(join(GEN, 'catalog.json'), JSON.stringify({ pages: catalog, api: rest, aliases: Object.fromEntries(pageAliases) }, null, 2) + '\n')
outputs.set(join(GEN, 'examples.ts'), ts('EXAMPLE_CODE', exampleCodes, '改 docs/pages/<key>.examples.tsx 后跑 node scripts/ui-docs.ts'))
outputs.set(
  join(GEN, 'examples-i18n.ts'),
  `// 由 scripts/ui-docs.ts 生成，不要手改：示例展示代码的其他语言版本（只存和中文不同的）\nexport const EXAMPLE_CODE_I18N: Record<string, Record<string, string>> = ${JSON.stringify(exampleCodesI18n, null, 2)}\n`,
)
outputs.set(join(GEN, 'markdown.ts'), ts('PAGE_MARKDOWN', markdown, '改 docs/pages 后跑 node scripts/ui-docs.ts'))
outputs.set(join(GEN, 'markdown-en.ts'), ts('PAGE_MARKDOWN_EN', markdownEn, '改 docs/pages 的 en 后跑 node scripts/ui-docs.ts'))
for (const [key, text] of Object.entries(markdown)) outputs.set(join(MD, `${key}.md`), text)
for (const [key, text] of Object.entries(markdownEn)) outputs.set(join(MD_EN, `${key}.md`), text)
outputs.set(join(DOCS, 'llms.txt'), llms)
outputs.set(join(DOCS, 'llms-full.txt'), full)
outputs.set(join(DOCS, 'llms.en.txt'), llmsEn)
outputs.set(join(DOCS, 'llms-full.en.txt'), fullEn)

const staleIn = (dir: string) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.md') && !outputs.has(join(dir, f))) : [])
const stale = [...staleIn(MD), ...staleIn(MD_EN).map((f) => `en/${f}`)]
const enNote = untranslated.length ? `；英文缺 ${untranslated.length} 页（显示中文）` : '；英文齐全'

if (process.argv.includes('--check')) {
  const bad = [...outputs].filter(([path, text]) => !existsSync(path) || readFileSync(path, 'utf8') !== text).map(([path]) => path.slice(root.length + 1))
  if (bad.length || stale.length) {
    console.error(`✗ 组件文档生成物与源不一致：${[...bad, ...stale.map((f) => `packages/ui/docs/md/${f}（已无对应页）`)].join('、')}`)
    console.error('  跑 node scripts/ui-docs.ts 重新生成')
    process.exit(1)
  }
  console.log(`✓ 组件文档与源一致：${docs.length} 页、${Object.keys(exampleCodes).length} 个示例${enNote}`)
} else {
  mkdirSync(GEN, { recursive: true })
  mkdirSync(MD_EN, { recursive: true })
  for (const [path, text] of outputs) writeFileSync(path, text)
  console.log(`已生成组件文档：${docs.length} 页、${Object.keys(exampleCodes).length} 个示例、llms.txt / llms-full.txt 与英文版${enNote}`)
}
