// NSH 要求文件型图片位于消费应用内。将原始 SVG 封装为可直接传给 Image 的资源。
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const names: string[] = JSON.parse(readFileSync(join(root, 'assets/icon-order.json'), 'utf8'))
assert.equal(new Set(names).size, names.length, '图标目录中有重名')

function table(folder: string, variable: string, subset = false): string {
  const directory = join(root, 'assets', folder)
  const files = readdirSync(directory).filter((name) => name.endsWith('.svg')).sort()
  // 导航栏只覆盖常用图标，名称仍须来自公共图标集。
  const keys = subset ? names.filter((name) => files.includes(name + '.svg')) : names
  assert.deepEqual(files, keys.map((name) => name + '.svg').sort(), folder + ' 与 icon-order.json 的图标不一致')
  const entries = keys.map((name) => {
    const file = join(directory, name + '.svg')
    const svg = readFileSync(file)
    const tag = /<svg\b[^>]*>/.exec(svg.toString('utf8'))?.[0]
    const dimension = (key: string) => {
      const value = Number(new RegExp('\\s' + key + '="([\\d.]+)"').exec(tag ?? '')?.[1])
      assert.ok(Number.isFinite(value) && value > 0, file + ' 缺少有效的 ' + key)
      return value
    }
    return `  '${name}': asset('${svg.toString('base64')}', ${dimension('width')}, ${dimension('height')}),`
  })
  return 'export const ' + variable + ' = {\n' + entries.join('\n') + '\n}\n'
}

// 插画与库内绘制用的形状（分隔圆点）：按文件名登记，不进图标目录
function folder(dir: string, variable: string): string {
  const directory = join(root, 'assets', dir)
  const entries = readdirSync(directory).filter((name) => name.endsWith('.svg')).sort().map((file) => {
    const svg = readFileSync(join(directory, file))
    const tag = /<svg\b[^>]*>/.exec(svg.toString('utf8'))?.[0] ?? ''
    const width = Number(/\swidth="([\d.]+)"/.exec(tag)?.[1])
    const height = Number(/\sheight="([\d.]+)"/.exec(tag)?.[1])
    assert.ok(width > 0 && height > 0, file + ' 缺少有效的 width / height')
    return `  '${file.slice(0, -4)}': asset('${svg.toString('base64')}', ${width}, ${height}),`
  })
  return 'export const ' + variable + ' = {\n' + entries.join('\n') + '\n}\n'
}

const output = [
  '// 由 scripts/icons.ts 从 assets/ 生成。',
  'function asset(svg: string, width: number, height: number) {',
  "  return { url: 'data:image/svg+xml;base64,' + svg, size: { width, height } }",
  '}\n',
  table('icons', 'UNIFORM_ICONS'),
  table('icons-vw', 'ICONS_VARIABLE'),
  table('icons-rail', 'RAIL_ICONS', true),
  folder('illustrations', 'ILLUSTRATIONS'),
  folder('shapes', 'SHAPES'),
].join('\n')
const target = join(root, 'src/icons.generated.ts')
if (process.argv.includes('--check')) {
  assert.equal(readFileSync(target, 'utf8') === output, true, '图标生成物已过期，请运行 node scripts/icons.ts')
} else {
  writeFileSync(target, output)
}
