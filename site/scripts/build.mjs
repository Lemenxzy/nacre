import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { localized, pages, pagePath } from '../src/catalog.mjs'

const site = fileURLToPath(new URL('..', import.meta.url))
const ui = dirname(site)
const docs = join(ui, 'docs')
const runtime = join(site, 'public/runtime')
const [mode] = process.argv.slice(2)
if (mode && !['--runtime-only', '--docs-only'].includes(mode)) throw new Error('Unknown build mode: ' + mode)

if (mode !== '--docs-only') {
  const stage = realpathSync(mkdtempSync(join(tmpdir(), 'nacre-runtime-')))
  try {
    const app = join(stage, 'app')
    mkdirSync(app)
    const example = join(ui, 'example')
    const manifest = JSON.parse(readFileSync(join(example, 'nsh.json'), 'utf8'))
    manifest.id = 'dev.nacre.playground'
    manifest.web = { host: 'host.js', history: false }
    manifest.capabilities = { application: true, clipboard: true, host: ['nacre.page', 'nacre.ready', 'nacre.palette', 'nacre.doc', 'nacre.size'] }
    manifest.theme = relative(app, join(ui, 'theme.json'))
    manifest.dependencies.nacre.path = relative(app, ui)
    const lock = JSON.parse(readFileSync(join(example, 'nsh.lock'), 'utf8'))
    lock.packages.find((item) => item.name === 'nacre').path = relative(app, ui)
    writeFileSync(join(app, 'nsh.json'), JSON.stringify(manifest))
    writeFileSync(join(app, 'nsh.lock'), JSON.stringify(lock))
    writeFileSync(join(app, 'App.tsx'), 'import ' + JSON.stringify(relative(app, join(site, 'player/App.tsx'))) + '\n')
    cpSync(join(site, 'player/host.js'), join(app, 'host.js'))
    writeFileSync(join(app, 'tsconfig.json'), JSON.stringify({ extends: './.nsh/tsconfig.json' }))
    execFileSync('nsh', ['check', app], { stdio: 'inherit' })
    execFileSync('nsh', ['package', app, '--target', 'web', '-o', stage], { stdio: 'inherit' })
    const releases = readdirSync(stage).filter((name) => existsSync(join(stage, name, 'index.html')))
    if (releases.length !== 1) throw new Error('Expected one NSH web package')
    rmSync(runtime, { recursive: true, force: true })
    cpSync(join(stage, releases[0]), runtime, { recursive: true })
  } finally { rmSync(stage, { recursive: true, force: true }) }
}

const attr = (value) => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
/** 带浮层的页（菜单、弹窗、选择框）给示例留出展开的地方；手机示例按一屏高 */
const OVERLAY_GROUPS = new Set(['浮层', '菜单', '输入与选择'])
/**
 * 组件页正文：每个示例标题下先放现场渲染（nacre-example，滚到附近才起运行时），源码收进「查看代码」默认折叠。
 * 只改站点页面；docs/md、llms.txt 给 AI 读的仍是完整代码。
 */
function liveExamples(body, page, en) {
  if (page.kind !== 'component') return body
  const byTitle = new Map(page.examples.map((example) => [en ? example.en : example.title, example]))
  const out = []
  let pending
  let fence = false
  for (const line of body.split('\n')) {
    const heading = /^#{2,3} (.+)$/.exec(line)
    if (heading && !fence) pending = byTitle.get(heading[1].trim())
    if (!fence && pending && line.startsWith('```tsx')) {
      const device = pending.device ?? page.device
      const floor = device === 'touch' ? 640 : OVERLAY_GROUPS.has(page.group) ? 320 : 0
      out.push('<nacre-example data-component="' + attr(page.key) + '" data-example="' + attr(pending.fn) + '" data-title="' + attr(en ? pending.en : pending.title) + '" data-lang="' + (en ? 'en' : 'zh-CN') + '"' + (device === 'touch' ? ' data-device="touch"' : '') + (floor ? ' data-min-height="' + floor + '"' : '') + '></nacre-example>', '')
      out.push('<details class="code-fold"><summary>' + (en ? 'View code' : '查看代码') + '</summary>', '')
      fence = true
      pending = undefined
      out.push(line)
      continue
    }
    out.push(line)
    if (fence && line === '```') {
      out.push('', '</details>')
      fence = false
    }
  }
  return out.join('\n')
}

if (mode !== '--runtime-only') {
  if (!existsSync(join(runtime, 'index.html'))) throw new Error('Build the NSH runtime before the documentation')
  const content = join(site, 'src/content/docs')
  rmSync(content, { recursive: true, force: true })
  function write(route, title, description, body, hub = false) {
    const path = join(content, route)
    mkdirSync(dirname(path), { recursive: true })
    const front = ['---', 'title: ' + JSON.stringify(title), 'description: ' + JSON.stringify(description)]
    if (hub) front.push('template: splash', 'pagefind: false')
    writeFileSync(path, [...front, '---', '', body].join('\n'))
  }
  for (const en of [false, true]) {
    const prefix = en ? 'en/' : ''
    for (const page of pages) {
      const markdown = readFileSync(join(docs, 'md', prefix, page.key + '.md'), 'utf8')
      const [, title, description, body] = /^# ([^\n]+)\n\n> ([^\n]+)\n\n([\s\S]*)$/.exec(markdown) ?? []
      if (!title || !description || !body) throw new Error('Missing document header: ' + page.key)
      const related = body.replace(/^(?:- )(.+?)[（(]([\w-]+)[）)]$/gm, (line, label, key) => {
        const target = pages.find((item) => item.key === key)
        return target ? '- [' + label.trim() + '](' + localized(en, pagePath(target)) + ')' : line
      })
      const reference = en && /[\u3400-\u9fff]/.test(related.split('## API\n')[1]?.split('\n## ')[0] ?? '')
        ? related.replace('## API\n', '## API\n\nProperty descriptions follow the Chinese source comments.\n')
        : related
      write(prefix + pagePath(page) + '.md', title, description, description + '\n\n' + liveExamples(reference, page, en))
    }
    for (const [route, component, zh, english, summaryZh, summaryEn] of [
      ['index', 'Home', 'Nacre 组件库', 'Nacre components', '适用于 NSH 桌面和触控应用的原生 TSX 组件。', 'Native TSX components for desktop and touch NSH apps.'],
      ['components/index', 'Catalog', '组件目录', 'Components', '按用途浏览组件、示例和 API。', 'Browse components, examples and API references by purpose.'],
      ['playground/index', 'Playground', '交互画廊', 'Playground', '在浏览器中运行 Nacre 的桌面与触控画廊。', 'Run the Nacre desktop and touch galleries in your browser.'],
    ]) {
      write(prefix + route + '.mdx', en ? english : zh, en ? summaryEn : summaryZh,
        'import Hub from "@site/' + component + '.astro"\n\n<Hub />\n', true)
    }
  }
  execFileSync(process.execPath, [join(site, 'node_modules/astro/bin/astro.mjs'), 'build'], { cwd: site, stdio: 'inherit' })
}
