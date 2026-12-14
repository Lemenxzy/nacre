// 文档站的颜色只从组件库色源取：packages/ui/theme/*.json 与 theme.json（青）。
// 生成 src/styles/tokens.generated.css，站点样式只用 --n-* 变量，不写色值。
// `node scripts/site-tokens.mjs --check` 只比对，不一致时退出码 1（站点测试也会比对）。
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import whale from '../../theme/whale.json' with { type: 'json' }
import neutral from '../../theme/neutral.json' with { type: 'json' }
import olo from '../../theme.json' with { type: 'json' }
import amber from '../../theme/amber.json' with { type: 'json' }

const output = fileURLToPath(new URL('../src/styles/tokens.generated.css', import.meta.url))

/** 站点默认色板在前；key 与画廊 PresetKey 一致 */
export const palettes = [
  { key: 'whale', theme: whale, zh: '紫', en: 'Violet' },
  { key: 'neutral', theme: neutral, zh: '中性', en: 'Neutral' },
  { key: 'olo', theme: olo, zh: '青', en: 'Teal' },
  { key: 'amber', theme: amber, zh: '琥珀', en: 'Amber' },
]
export const defaultPalette = palettes[0].key

const COLORS = [
  'background', 'foreground', 'card', 'card-foreground', 'popover', 'popover-foreground',
  'primary', 'primary-foreground', 'primary-hover', 'secondary', 'secondary-foreground', 'secondary-hover',
  'muted', 'muted-foreground', 'text-secondary', 'text-tertiary', 'border', 'input', 'ring', 'separator',
  'brand', 'brand-strong', 'brand-foreground', 'brand-text', 'brand-text-chrome', 'brand-subtle', 'brand-subtle-border',
  'selection', 'selection-raised', 'selection-foreground', 'selection-indicator', 'highlight', 'hover-tint', 'fill-subtle', 'fill-strong',
  'plane', 'surface', 'raised', 'field', 'scrim',
  'success', 'success-text', 'warning', 'warning-text', 'info', 'info-text', 'destructive', 'destructive-text',
]
const THEME = ['radius', 'control-h-sm', 'r-control-sm', 'r-control-inner-sm', 'control-h-md', 'r-control-md', 'r-control-inner-md',
  'control-h-lg', 'control-px-lg', 'control-gap-lg', 'control-icon-lg', 'r-control-lg']

/** 顶栏色板圆点用的品牌色（浅色值） */
export const swatches = () => Object.fromEntries(palettes.map((palette) => [palette.key, palette.theme.cssVars.light.brand]))

/** 放在 <head> 里、先于首帧执行：按 localStorage 恢复色板 */
export const paletteScript = `try{var p=localStorage.getItem('nacre-palette');if(${JSON.stringify(palettes.map((p) => p.key))}.indexOf(p)>0)document.documentElement.dataset.palette=p}catch(e){}`

function block(selector, vars, keys) {
  const lines = keys.map((key) => {
    const value = vars[key]
    if (value === undefined) throw new Error(`Missing token ${key} for ${selector}`)
    return `  --n-${key}: ${value};`
  })
  return `${selector} {\n${lines.join('\n')}\n}`
}

export function render() {
  const parts = ['/* 由 scripts/site-tokens.mjs 从组件库色源生成，不要手改。 */']
  for (const [index, palette] of palettes.entries()) {
    const { cssVars } = palette.theme
    const own = `:is(:root, .feature-stage)[data-palette='${palette.key}']`
    // Starlight：无 data-theme 或 dark 为深色，data-theme=light 为浅色。默认色板也挂在裸 :root 上，脚本未执行时同样有值。
    const dark = index === 0 ? `:root, ${own}:not([data-theme='light'])` : `${own}:not([data-theme='light'])`
    const light = index === 0 ? `:root[data-theme='light'], ${own}[data-theme='light']` : `${own}[data-theme='light']`
    if (index === 0) parts.push(block(':root', cssVars.theme, THEME))
    parts.push(block(dark, cssVars.dark, COLORS), block(light, cssVars.light, COLORS))
  }
  return parts.join('\n') + '\n'
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const css = render()
  if (process.argv.includes('--check')) {
    if (readFileSync(output, 'utf8') !== css) { console.error('tokens.generated.css is stale: run node scripts/site-tokens.mjs'); process.exit(1) }
  } else writeFileSync(output, css)
}
