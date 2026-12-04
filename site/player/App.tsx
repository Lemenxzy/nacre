import { canonicalPageKey } from '../../docs/page-aliases'
import { Scroll, View, effect, host, mount, safeArea, signal } from 'nsh'
import { TOUCH } from 'nacre'
import { examplesForDevice } from '../../docs/types'
import { SelectUsage } from '../../docs/pages/select.examples'
import { ButtonUsage } from '../../docs/pages/button.examples'
import { SegmentedUsage } from '../../docs/pages/segmented.examples'
import { Gallery } from '../../example/Gallery'
import { TouchGallery } from '../../example/gallery/TouchGallery'
import { hasTouchPage } from '../../example/gallery/TouchCatalog'
import { setGalleryLocale } from '../../example/gallery/lang'
import { DESKTOP_PAGES, PAGES } from '../../example/gallery/pages'
import { PRESETS, applyInitialTheme, applyPreset, applyScheme, preset } from '../../example/gallery/themes'
import type { PresetKey } from '../../example/gallery/themes'

const params = host.params
const key = canonicalPageKey(typeof params.component === 'string' ? params.component : '')
const start = TOUCH ? (hasTouchPage(key) ? key : 'catalog') : (DESKTOP_PAGES.some((p) => p.key === key) ? key : 'overview')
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
  if (params.doc) {
    // 组件文档页：只跑当前选中的示例，不加载整个画廊（标题、简介、API 文档页上已经有）
    const page = PAGES.find((p) => p.key === key)
    const available = page?.doc?.kind === 'component' ? examplesForDevice(page.doc, TOUCH ? 'touch' : 'desktop') : []
    // 文档页预览上方的「示例」下拉选哪个就跑哪个：首次从参数取，之后站点发 nacre.example 就地切换，不重新加载
    const pick = (value: unknown) => available.find((example) => example.fn === value) ?? available[0]
    const current = signal(pick(params.example))
    host.on('nacre.example', (value) => current.set(pick(value)))
    return (
      // 桌面示例沿用画廊的宽度规则，表格等宽示例占整行；长内容可以滚动
      // 手机上让开状态栏与 Home 指示条（站点的 iPhone 外框给了真机安全区）
      <Scroll testID={`site-${key}-doc-sample`} class="flex-1 bg-background" style={{ paddingTop: safeArea().top, paddingBottom: safeArea().bottom }}>
        <View class="min-h-full" classList={{
          'justify-center p-6': current()?.layout !== 'thread',
          'items-start': !TOUCH && !current()?.wide,
        }}>
          <Each of={current() ? [current()!] : []} key={(example) => example.fn}>
            {(example) => {
              const Example = page?.examples?.[example().fn]
              return Example ? <Example /> : null
            }}
          </Each>
        </View>
      </Scroll>
    )
  }
  if (params.sample) {
    const Sample = key === 'button' ? ButtonUsage : key === 'segmented' ? SegmentedUsage : SelectUsage
    // 桌面：贴上方留 48；手机：让开状态栏与 Home 指示条后垂直居中（底部面板从下方弹出，触发器在屏幕中部）
    return (
      <View testID={`site-${key}-sample`} class={`flex-1 items-center bg-background ${TOUCH ? 'justify-center px-6' : 'pt-12'}`} style={TOUCH ? { paddingTop: safeArea().top, paddingBottom: safeArea().bottom } : undefined}>
        <Sample />
      </View>
    )
  }
  return TOUCH ? <TouchGallery initialPage={start} onNavigate={navigate} /> : <Gallery initialPage={start} onNavigate={navigate} scheme={scheme} embedded autoFocus={params.autofocus === true} onOpenDoc={(page) => host.post('nacre.doc', page)} />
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
host.post('nacre.ready', params.doc ? key : start)
