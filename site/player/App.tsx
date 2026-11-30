import { View, effect, host, mount } from 'nsh'
import { TOUCH } from 'nacre'
import { SelectUsage } from '../../docs/pages/select.examples'
import { ButtonUsage } from '../../docs/pages/button.examples'
import { SegmentedUsage } from '../../docs/pages/segmented.examples'
import { Gallery } from '../../example/Gallery'
import { TouchGallery } from '../../example/gallery/TouchGallery'
import { hasTouchPage } from '../../example/gallery/TouchCatalog'
import { setGalleryLocale } from '../../example/gallery/lang'
import { PAGES } from '../../example/gallery/pages'
import { PRESETS, applyInitialTheme, applyPreset, applyScheme, preset } from '../../example/gallery/themes'
import type { PresetKey } from '../../example/gallery/themes'

const params = host.params
const key = typeof params.component === 'string' ? params.component : ''
const start = TOUCH ? (hasTouchPage(key) ? key : 'catalog') : (PAGES.some((p) => p.key === key) ? key : 'overview')
const scheme = params.scheme === 'dark' ? 'dark' : 'light'
const navigate = (page: string) => host.post('nacre.page', page)
applyInitialTheme()
// 站点顶栏的配色：未指定时用站点默认的鲸紫，与外壳一致
const palette = (value: unknown): PresetKey | undefined => PRESETS.find((p) => p.key === value)?.key
// 站点发来的色板记在 synced 里，只把画廊里用户自己换的品牌回传给站点，避免两边互相回声
let synced: PresetKey = palette(params.palette) ?? 'whale'
host.on('nacre.palette', (value) => {
  const key = palette(value)
  if (!key) return
  synced = key
  if (key !== preset()) applyPreset(key)
})
setGalleryLocale(params.lang === 'en' ? 'en' : 'zh-CN')
applyScheme(scheme)
host.on('nacre.scheme', (value) => {
  if (value === 'dark' || value === 'light') applyScheme(value)
})

mount(() => {
  if (params.sample) {
    const Sample = key === 'button' ? ButtonUsage : key === 'segmented' ? SegmentedUsage : SelectUsage
    return <View testID={`site-${key}-sample`} class="flex-1 items-center pt-12 bg-background"><Sample /></View>
  }
  return TOUCH ? <TouchGallery initialPage={start} onNavigate={navigate} /> : <Gallery initialPage={start} onNavigate={navigate} scheme={scheme} embedded autoFocus={params.autofocus === true} />
})
// 入口第一轮里的 setTheme 会被随后到达的打包主题盖掉（FINDINGS 115）：下一轮再套品牌
// 套上之后才开始回传画廊里的品牌切换，免得把初始的「中性」发给站点
setTimeout(() => {
  applyPreset(synced)
  effect(() => {
    const key = preset()
    if (key === synced) return
    synced = key
    host.post('nacre.palette', key)
  })
}, 0)
host.post('nacre.ready', start)
