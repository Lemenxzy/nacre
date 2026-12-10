// scripts/ui-mcp.ts 的自测：起服务器，走一遍 MCP 握手与 5 个工具，断言关键内容。
//   node --no-warnings scripts/ui-mcp.selftest.ts
// CI ui-check 跑；改了 MCP 服务器、文档生成物或它读的源（style.ts、theme.json、SKILL.md）都会被这里拦住。

import { existsSync, readFileSync } from 'node:fs'
import { API } from '../example/gallery/api.generated.ts'
import { pageAliases } from '../docs/page-aliases.ts'
import { spawn } from 'node:child_process'
import { dirname, join } from 'node:path'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const child = spawn(process.execPath, ['--no-warnings', join(ROOT, 'scripts/ui-mcp.ts')], { cwd: ROOT, stdio: ['pipe', 'pipe', 'pipe'] })
let stderr = ''
child.stderr.on('data', (chunk) => (stderr += chunk))

type Response = { id: number; result?: Record<string, any>; error?: { code: number; message: string } }
const waiting = new Map<number, (r: Response) => void>()
createInterface({ input: child.stdout }).on('line', (line) => {
  const msg = JSON.parse(line) as Response
  waiting.get(msg.id)?.(msg)
  waiting.delete(msg.id)
})

let nextId = 1
function request(method: string, params?: Record<string, unknown>): Promise<Response> {
  const id = nextId++
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${method} 超时；stderr：${stderr}`)), 10000)
    waiting.set(id, (r) => (clearTimeout(timer), resolve(r)))
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n')
  })
}
async function call(name: string, args: Record<string, unknown> = {}): Promise<string> {
  const r = await request('tools/call', { name, arguments: args })
  if (r.error || r.result?.isError) throw new Error(`${name} 出错：${JSON.stringify(r.error ?? r.result)}`)
  return r.result!.content[0].text as string
}

let failed = 0
function check(label: string, ok: boolean, detail = '') {
  if (ok) console.log(`✓ ${label}`)
  else {
    failed++
    console.error(`✗ ${label}${detail ? `：${detail}` : ''}`)
  }
}

try {
  const init = await request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'selftest', version: '0' } })
  check('initialize 返回 tools 能力与服务名', init.result?.capabilities?.tools !== undefined && init.result?.serverInfo?.name === 'csp-ui')
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n')

  const list = await request('tools/list')
  const names = (list.result?.tools ?? []).map((t: { name: string }) => t.name).sort()
  check('tools/list 五个工具', names.join() === 'get_component,get_rules,get_tokens,list_components,search_components', names.join())

  const all = await call('list_components')
  check('list_components 含分类与组件', all.includes('## 操作') && all.includes('`Button`') && all.includes('key `select`'))

  const byName = await call('get_component', { name: 'SelectMenu' })
  check('get_component 按组件名取页（含示例与 API）', byName.startsWith('# 选择 Select') && byName.includes("from 'nacre'") && byName.includes('| 属性 |'))
  for (const [name, entry] of [['ChatMessage', 'nacre/chat'], ['CallPanelHeader', 'nacre/call']]) {
    const page = await call('get_component', { name })
    check(name + ' 文档列出扩展入口', page.includes("from '" + entry + "'"))
  }
  const byKey = await call('get_component', { name: 'dropdown-menu' })
  check('get_component 按页 key 取页', byKey.startsWith('# 下拉菜单 DropdownMenu'))
  const en = await call('get_component', { name: 'Button', locale: 'en' })
  check('get_component locale en 取英文页（示例代码是英文字面量）', en.startsWith('# Button') && en.includes('## Import') && en.includes('Save'))
  const enList = await call('list_components', { locale: 'en' })
  check('list_components locale en', enList.startsWith('# Nacre components') && enList.includes('**Dialog**'))
  for (const [locale, listing] of [['zh-CN', all], ['en', enList]]) {
    for (const [oldKey, key] of pageAliases) {
      const canonical = await call('get_component', { name: key, locale })
      const previous = await call('get_component', { name: oldKey, locale })
      check(`${locale} 的 ${oldKey} 指向 ${key} 的完整文档，目录只列新入口`,
        previous === canonical && canonical.includes('## API') && !listing.includes('key `' + oldKey + '`') && listing.includes('key `' + key + '`'))
    }
  }
  for (const [locale, listing] of [['zh-CN', all], ['en', enList]]) {
    const entries = ['nacre', 'nacre/chat', 'nacre/call']
    check(`${locale} 的组件目录给出三个公开包入口`, entries.every((entry) => listing.includes(`\`${entry}\``)) && !listing.includes('../../packages/ui'))
  }
  for (const [locale, file] of [['zh-CN', 'llms.txt'], ['en', 'llms.en.txt']]) {
    const index = readFileSync(join(ROOT, 'docs', file), 'utf8')
    const missing: string[] = []
    for (const name of Object.keys(API)) {
      const page = await call('get_component', { name, locale })
      if (!new RegExp(`\\b${name}\\b`).test(index) || !page.includes(`### ${name}\n`) || !page.includes("from 'nacre'")) missing.push(name)
    }
    check(`${locale} 的目录与 MCP 能按每个公开组件名找到完整用法和 API`, missing.length === 0, missing.join(', '))
  }
  check('presence 页保留在线状态控件，Presence 组件仍可按名查动效', (await call('get_component', { name: 'presence' })).includes('### PresenceDot'))
  const enSearch = await call('search_components', { query: 'reassign', locale: 'en' })
  check('search_components 英文关键词命中对话框', enSearch.split('\n')[0].includes('key `dialog`'), enSearch.split('\n')[0])
  const missing = await call('get_component', { name: 'NoSuchThing' })
  check('get_component 不存在时给提示', missing.includes('没有叫 NoSuchThing'))

  const search = await call('search_components', { query: '多选 筛选' })
  check('search_components 中文关键词命中筛选栏', search.split('\n')[0].includes('key `filter`'), search.split('\n')[0])

  const color = await call('get_tokens', { kind: 'color', theme: 'neutral' })
  check('get_tokens 颜色表含选中态 token', color.includes('`selection-indicator`') && color.includes('主题 neutral'))
  const structure = await call('get_tokens', { kind: 'structure' })
  check('get_tokens 结构 token 与预设', structure.includes('--control-h-sm') && structure.includes('`lit`'))

  const rules = await call('get_rules')
  check('get_rules 读 SKILL.md 正文（去掉 frontmatter）', rules.includes('# csp-ui') && !rules.startsWith('---'))
  const nodeCommands = [...rules.matchAll(/\bnode (scripts\/[\w.-]+\.ts)\b/g)].map((match) => match[1])
  const missingTools = nodeCommands.filter((script) => !existsSync(join(ROOT, script)))
  check('独立包中可找到 get_rules 推荐的 Node 工具', nodeCommands.length > 0 && missingTools.length === 0, missingTools.join('、'))

  const bad = await request('tools/call', { name: 'nope', arguments: {} })
  check('未知工具返回 JSON-RPC 错误', bad.error?.code === -32602)
} catch (error) {
  failed++
  console.error(`✗ ${(error as Error).message}`)
} finally {
  child.kill()
}

if (failed) {
  console.error(`ui-mcp 自测：${failed} 项失败`)
  process.exit(1)
}
console.log('ui-mcp 自测通过')
