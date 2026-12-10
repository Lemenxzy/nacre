#!/usr/bin/env node
// Nacre 的 MCP 服务器（stdio）：让 AI 编程助手按需查组件库的文档、API、token 与使用规则。
//
//   node --no-warnings scripts/ui-mcp.ts      （Node ≥ 22.6，直接跑 TypeScript；零依赖）
//
// 数据全部读仓库里的生成物，不另存一份：docs/pages（元数据）、docs/md（每页 Markdown，scripts/ui-docs.ts 生成）、
// example/gallery/api.generated.ts（API 表，scripts/ui-api.ts 生成）、theme.json 与 themes/*.json（主题）、src/style.ts（结构 token 与种子）、
// skills/csp-ui/SKILL.md（使用规则）。改了组件先跑生成脚本，这里读到的就是新的。
//
// 协议：MCP 2025-06-18，JSON-RPC 2.0，每行一条消息（stdin 读、stdout 写；日志只写 stderr）。
// 只实现 tools：initialize、tools/list、tools/call、ping。

import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { createInterface } from 'node:readline'
import { fileURLToPath, pathToFileURL } from 'node:url'
import type { Doc } from '../docs/types.ts'
import { canonicalPageKey } from '../docs/page-aliases.ts'
import { API } from '../example/gallery/api.generated.ts'
import { CONTROL_SIZES, DEFAULT_SEED, STYLE_PRESETS, structureTokens } from '../src/style.ts'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PROTOCOL = '2025-06-18'

// ---- 数据 ----
type Page = { key: string; title: string; titleEn: string; group: string; summary: string; summaryEn: string; status: string; components: string[]; kind: Doc['kind'] }
type Locale = 'zh-CN' | 'en'
const localeOf = (args: Record<string, unknown>): Locale => (args.locale === 'en' ? 'en' : 'zh-CN')
const LOCALE_PROP = { type: 'string', enum: ['zh-CN', 'en'], description: '文档语言，默认 zh-CN；en 读英文（还没写英文的页给中文）' }

async function loadPages(): Promise<Page[]> {
  const order = [...readFileSync(join(PKG, 'docs/pages/index.ts'), 'utf8').matchAll(/from '\.\/([\w-]+)'/g)].map((m) => m[1])
  const groups = new Map(
    [...readFileSync(join(PKG, 'example/gallery/pages.tsx'), 'utf8').matchAll(/key: '([\w-]+)', group: '([^']+)'/g)].map((m) => [m[1], m[2]]),
  )
  const pages: Page[] = []
  for (const name of order) {
    const { doc } = (await import(pathToFileURL(join(PKG, 'docs/pages', `${name}.ts`)).href)) as { doc: Doc }
    pages.push({
      key: doc.key,
      title: doc.title,
      titleEn: doc.en?.title ?? doc.title.match(/[A-Za-z][\w ]*$/)?.[0] ?? doc.title,
      group: groups.get(doc.key) ?? '开始',
      summary: doc.summary,
      summaryEn: doc.en?.summary ?? doc.summary,
      status: doc.kind === 'component' ? doc.status : 'guide',
      components: doc.kind === 'component' ? doc.components : [],
      kind: doc.kind,
    })
  }
  return pages
}

const pages = await loadPages()
const markdownOf = (key: string, locale: Locale = 'zh-CN'): string | null => {
  const file = join(PKG, locale === 'en' ? 'docs/md/en' : 'docs/md', `${key}.md`)
  return existsSync(file) ? readFileSync(file, 'utf8') : null
}
const pageOfComponent = (name: string) => pages.find((p) => p.components.some((c) => c.toLowerCase() === name.toLowerCase()))
const status = (name: string): string => {
  const manifest = JSON.parse(readFileSync(join(PKG, 'exports.json'), 'utf8')) as { exports: Record<string, { status: string }> }
  return manifest.exports[name]?.status ?? 'unknown'
}

function apiMarkdown(name: string): string {
  const rows = API[name]
  if (!rows) return `没有 ${name} 的 API 表。`
  const esc = (s: string) => s.replace(/\|/g, '\\|').replace(/\n/g, ' ')
  return [
    `# ${name}`,
    '',
    `状态：${status(name)}。还没有文档页，只有 API 表（scripts/ui-api.ts 从源码生成）。`,
    '',
    '| 属性 | 类型 | 默认 | 说明 |',
    '|---|---|---|---|',
    ...rows.map((p) => `| \`${p.name}\`${p.required ? ' *' : ''} | \`${esc(p.type)}\` | ${p.default ? `\`${esc(p.default)}\`` : '—'} | ${esc(p.doc ?? '')} |`),
  ].join('\n')
}

// ---- 工具 ----
type Tool = { name: string; description: string; inputSchema: Record<string, unknown>; run: (args: Record<string, unknown>) => string }

const TOOLS: Tool[] = [
  {
    name: 'list_components',
    description: '列出 Nacre（NSH 原生 TSX 组件库，packages/ui）的全部文档页与公开组件：分类、页 key、组件名、稳定性、一句话用途。写界面前先看有哪些组件可用。',
    inputSchema: { type: 'object', properties: { locale: LOCALE_PROP }, additionalProperties: false },
    run: (args) => {
      if (localeOf(args) === 'en') {
        const out = ['# Nacre components', '', 'Import general UI components from `nacre`, chat components from `nacre/chat`, and call components from `nacre/call`.', '']
        for (const p of pages) out.push(`- **${p.titleEn}** (key \`${p.key}\`${p.components.length ? `; ${p.components.map((c) => `\`${c}\``).join(', ')}` : ''}; ${p.status}): ${p.summaryEn}`)
        out.push('', 'Use get_component with locale "en" for a whole page (usage, example code, API, keyboard and accessibility, do / don’t).')
        return out.join('\n')
      }
      const lines = ['# Nacre 组件', '', '通用组件从 `nacre` 导入，会话组件从 `nacre/chat` 导入，电话组件从 `nacre/call` 导入。', '']
      const groups = [...new Set(pages.map((p) => p.group))]
      for (const g of groups) {
        lines.push(`## ${g}`, '')
        for (const p of pages.filter((x) => x.group === g)) {
          lines.push(`- **${p.title}**（key \`${p.key}\`${p.components.length ? `；组件 ${p.components.map((c) => `\`${c}\``).join('、')}` : ''}；${p.status}）：${p.summary}`)
        }
        lines.push('')
      }
      const covered = new Set(pages.flatMap((p) => p.components))
      const rest = Object.keys(API).filter((n) => !covered.has(n)).sort()
      if (rest.length) lines.push('## 只有 API 表的组件', '', rest.map((n) => `\`${n}\``).join('、'), '')
      lines.push('用 get_component 取某页的完整文档（用法、示例代码、API、键盘与无障碍、该用 / 不该用）。')
      return lines.join('\n')
    },
  },
  {
    name: 'get_component',
    description: '取一个组件的完整文档（Markdown）：引入、用法、可直接复制的示例代码、API 表（属性 / 类型 / 默认 / 说明）、键盘与无障碍、该用 / 不该用。name 可以是组件名（Button、SelectMenu）或页 key（button、select）。',
    inputSchema: { type: 'object', properties: { name: { type: 'string', description: '组件名或页 key，不区分大小写' }, locale: LOCALE_PROP }, required: ['name'], additionalProperties: false },
    run: (args) => {
      const name = String(args.name ?? '').trim()
      const page = pages.find((p) => p.key === name) ?? pageOfComponent(name) ?? pages.find((p) => p.key === canonicalPageKey(name.toLowerCase()))
      if (page) return markdownOf(page.key, localeOf(args)) ?? `页 ${page.key} 的 Markdown 还没生成：跑 node scripts/ui-docs.ts。`
      const api = Object.keys(API).find((n) => n.toLowerCase() === name.toLowerCase())
      if (api) return apiMarkdown(api)
      const near = searchHits(name).slice(0, 5).map((h) => h.page.key)
      return `没有叫 ${name} 的组件或页。${near.length ? `相近的：${near.join('、')}。` : ''}用 list_components 看全部。`
    },
  },
  {
    name: 'search_components',
    description: '按关键词在 Nacre 文档里找组件（中英文都行：「下拉」「多选」「toast」「焦点」）：返回匹配的页、命中的段落片段。不确定该用哪个组件时用。',
    inputSchema: { type: 'object', properties: { query: { type: 'string' }, locale: LOCALE_PROP }, required: ['query'], additionalProperties: false },
    run: (args) => {
      const locale = localeOf(args)
      const hits = searchHits(String(args.query ?? ''), locale)
      if (!hits.length) return locale === 'en' ? 'No match. Try other words, or list_components.' : '没有匹配。换个说法，或用 list_components 看全部。'
      return hits
        .slice(0, 8)
        .map((h) =>
          locale === 'en'
            ? `## ${h.page.titleEn} (key \`${h.page.key}\`, score ${h.score})\n${h.page.summaryEn}\n${h.snippets.map((s) => `> ${s}`).join('\n')}`
            : `## ${h.page.title}（key \`${h.page.key}\`，得分 ${h.score}）\n${h.page.summary}\n${h.snippets.map((s) => `> ${s}`).join('\n')}`,
        )
        .join('\n\n')
    },
  },
  {
    name: 'get_tokens',
    description: '取 Nacre 的设计 token：语义颜色（浅 / 深，按主题：olo 青默认、whale 紫、amber 琥珀、neutral 中性）、结构 token（控件高 / 内边距 / 圆角，随风格种子变）、风格种子与预设。写样式只用这些 token 的类名（bg-background、text-muted-foreground、h-(--control-h-sm)），不写调色板类与魔法数。',
    inputSchema: {
      type: 'object',
      properties: {
        kind: { type: 'string', enum: ['color', 'structure', 'all'], description: '默认 all' },
        theme: { type: 'string', enum: ['olo', 'whale', 'amber', 'neutral'], description: '颜色取哪套主题，默认 olo' },
      },
      additionalProperties: false,
    },
    run: (args) => {
      const kind = String(args.kind ?? 'all')
      const theme = String(args.theme ?? 'olo')
      const out: string[] = []
      if (kind !== 'structure') {
        const file = theme === 'olo' ? join(PKG, 'theme.json') : join(PKG, 'theme', `${theme}.json`)
        const vars = (JSON.parse(readFileSync(file, 'utf8')) as { cssVars: { light: Record<string, string>; dark: Record<string, string> } }).cssVars
        out.push(`# 颜色 token（主题 ${theme}）`, '', '类名写法：`bg-<token>` / `text-<token>` / `border-<token>`；图标颜色传 token 名（`color="muted-foreground"`）。', '', '| token | 浅 | 深 |', '|---|---|---|')
        for (const k of Object.keys(vars.light).sort()) out.push(`| \`${k}\` | \`${vars.light[k]}\` | \`${vars.dark[k] ?? vars.light[k]}\` |`)
        out.push('', '扩展颜色的用途见 theme/extensions.json，基础色值见 theme/src/olo.source.json；品牌青只在「我的 / 当前的 / 要马上处理的 / 链接」四类位置（design-system §4.3）。', '')
      }
      if (kind !== 'color') {
        out.push('# 结构 token（默认种子）', '', '类名写法：`h-(--control-h-sm)`、`rounded-(--r-control-sm)`；内边距按钮类 `px-(--control-px-sm)`；输入类的值离外缘同样是 13：有 1pt 描边的（输入框、搜索框）`px-(--field-inset-sm)`（描边 1 + 12），没有描边的触发器 `pl-(--field-px-sm)`（13），不自写 `pl-*`。同一行的控件用同一尺寸档。字号经 TEXT_SIZE.<档>（heading / title / body / small / smallLoose / caption，按端取桌面或手机字阶），多行小字用 smallLoose，不叠 leading-*；桌面指标 text-metric、手机大标题 text-m-large 直接写。', '')
        const t = structureTokens(DEFAULT_SEED)
        out.push('| token | 值 |', '|---|---|', ...Object.entries(t).map(([k, v]) => `| \`${k}\` | ${v} |`))
        out.push('', `尺寸档：${CONTROL_SIZES.join(' / ')}（24 / 28 / 32 / 36）。`, '', '# 风格种子与预设', '', '种子：radius（none / subtle / default / full）、density（compact / default / comfy）、surface（standard / lit）。预设：')
        for (const [k, v] of Object.entries(STYLE_PRESETS)) out.push(`- \`${k}\`：${JSON.stringify(v)}`)
      }
      return out.join('\n')
    },
  },
  {
    name: 'get_rules',
    description: '取在本仓库用 Nacre 写界面必须遵守的规则（只用组件库、颜色只用语义 token、缺组件先补进库并写文档与测试、NSH 不是 React 等）。开始写任何界面代码前先读一遍。',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    run: () => {
      const file = join(PKG, 'skills/csp-ui/SKILL.md')
      return existsSync(file) ? readFileSync(file, 'utf8').replace(/^---[\s\S]*?---\n/, '') : '规则文件 skills/csp-ui/SKILL.md 不存在。'
    },
  },
]

// ---- 搜索：标题 / 组件名 / 摘要权重高，正文命中给片段 ----
function searchHits(query: string, locale: Locale = 'zh-CN') {
  const terms = query.toLowerCase().split(/[\s,，、]+/).filter(Boolean)
  if (!terms.length) return []
  return pages
    .map((page) => {
      // 中英两份都参与打分（中文问英文页、英文问中文页都能找到），片段取所选语言
      const md = markdownOf(page.key, locale) ?? ''
      const head = `${page.title} ${page.titleEn} ${page.key} ${page.components.join(' ')}`.toLowerCase()
      const summary = `${page.summary} ${page.summaryEn}`.toLowerCase()
      let score = 0
      const snippets: string[] = []
      for (const t of terms) {
        if (head.includes(t)) score += 10
        if (summary.includes(t)) score += 5
        // 标题行、摘要引用行已经计过分，正文片段只取其余段落
        const lines = md.split('\n').filter((l) => l.toLowerCase().includes(t) && !/^(#|>|```|import )/.test(l))
        score += Math.min(lines.length, 5)
        for (const l of lines.slice(0, 2)) if (snippets.length < 3 && !snippets.includes(l.trim())) snippets.push(l.trim().slice(0, 160))
      }
      return { page, score, snippets }
    })
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score)
}

// ---- JSON-RPC over stdio ----
type Message = { jsonrpc: '2.0'; id?: number | string; method?: string; params?: Record<string, unknown> }
const send = (msg: unknown) => process.stdout.write(JSON.stringify(msg) + '\n')
const reply = (id: Message['id'], result: unknown) => send({ jsonrpc: '2.0', id, result })
const fail = (id: Message['id'] | null, code: number, message: string) => send({ jsonrpc: '2.0', id, error: { code, message } })

function handle(msg: Message): void {
  const { id, method, params } = msg
  if (method === undefined) return
  if (id === undefined) return // 通知（notifications/initialized 等）不回
  switch (method) {
    case 'initialize':
      return reply(id, {
        protocolVersion: typeof params?.protocolVersion === 'string' ? params.protocolVersion : PROTOCOL,
        capabilities: { tools: {} },
        serverInfo: { name: 'csp-ui', version: '0.2.0' },
        instructions: 'Nacre 是 NSH 原生 TSX 应用（桌面与触控）的组件库。写界面前先 get_rules；不确定用哪个组件先 search_components；用某个组件前 get_component 看示例与 API。',
      })
    case 'ping':
      return reply(id, {})
    case 'tools/list':
      return reply(id, { tools: TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) })
    case 'tools/call': {
      const tool = TOOLS.find((t) => t.name === params?.name)
      if (!tool) return fail(id, -32602, `没有工具 ${String(params?.name)}`)
      try {
        const text = tool.run((params?.arguments as Record<string, unknown>) ?? {})
        return reply(id, { content: [{ type: 'text', text }], isError: false })
      } catch (error) {
        return reply(id, { content: [{ type: 'text', text: `出错：${(error as Error).message}` }], isError: true })
      }
    }
    default:
      return fail(id, -32601, `不支持的方法 ${method}`)
  }
}

const rl = createInterface({ input: process.stdin })
rl.on('line', (line) => {
  if (!line.trim()) return
  let msg: Message
  try {
    msg = JSON.parse(line) as Message
  } catch {
    return fail(null, -32700, '不是合法的 JSON')
  }
  handle(msg)
})
process.stderr.write(`csp-ui MCP：${pages.length} 页、${Object.keys(API).length} 个组件\n`)

