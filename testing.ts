import type { App } from 'nsh/test'

/**
 * 截图在真窗口或模拟器下有画面；headless 下 screenshot 会抛错，跳过它，其余断言照跑。
 * 测试引擎没有文件写权限，`.nsh/shots/` 要先建好（mkdir -p .nsh/shots）。
 */
export async function shot(app: App, path: string, appearance: 'filename' | 'current' = 'filename'): Promise<void> {
  // 系统外观是深色时，没先切外观的 -light 截图也是深色：按文件名后缀切到对应外观
  const scheme = path.endsWith('-light.png') ? 'light' : path.endsWith('-dark.png') ? 'dark' : null
  try {
    if (scheme && appearance === 'filename') await app.setColorScheme(scheme)
    await app.screenshot(path)
  } catch (error) {
    if (error instanceof Error && error.message.includes('needs a real platform')) return
    throw error
  }
}

// 应用截图可区分平台测试与 headless，用于依赖真实点按坐标（FINDINGS 83）或系统菜单（FINDINGS 100）的断言。
export async function realPlatform(app: App): Promise<boolean> {
  try {
    await app.screenshot()
    return true
  } catch (error) {
    if (error instanceof Error && error.message.includes('needs a real platform')) return false
    throw error
  }
}

export const onRealTarget = realPlatform

/** SeparatedText 渲染出的整串（`app.texts()`、`text:` 选择器读到的样子）：按文字断言用它拼，不手写占位符 */
export { separatedTextContent } from './src/SeparatorDot'

// 测试入口读取与 ToastHost 相同的队列，便于在业务 harness 中断言通知。
export { toastItems } from './src/toastStore'

/** 右键菜单（ContextMenu）里一项：和 nsh/test 的 `app.menu()` 同形，系统菜单换成库菜单后测试照旧断言 */
export type ContextMenuEntry = { label: string; disabled: boolean; checked?: boolean | null }

type MenuQueries = Pick<App, 'shows' | 'accessibility'>

/** 开着的右键菜单的项（不含分隔线、组标题），没开时 null；代替系统菜单的 `app.menu()` */
export function contextMenuEntries(app: MenuQueries): ContextMenuEntry[] | null {
  if (!app.shows('id:context-menu-item-0')) return null
  const out: ContextMenuEntry[] = []
  for (let i = 0; app.shows(`id:context-menu-item-${i}`); i++) {
    const node = app.accessibility(`id:context-menu-item-${i}`)
    out.push({ label: node?.name ?? '', disabled: node?.disabled === true, checked: node?.checked === 'true' ? true : node?.checked === 'false' ? false : null })
  }
  return out
}

/** 在开着的右键菜单里选一项（按文字），等菜单收起；代替系统菜单的 `app.chooseMenuItem(label)` */
export async function chooseContextMenuItem(app: Pick<App, 'shows' | 'accessibility' | 'press' | 'waitUntil'>, label: string): Promise<void> {
  await app.waitUntil(() => (contextMenuEntries(app) ?? []).some((entry) => entry.label === label))
  const index = (contextMenuEntries(app) ?? []).findIndex((entry) => entry.label === label)
  await app.press(`id:context-menu-item-${index}`)
  await app.waitUntil(() => !app.shows('id:context-menu-item-0'))
}

/**
 * 右键并等右键菜单出来（库菜单要排一帧版，不像系统菜单 rightClick 一返回就能读）；
 * 那处本来就不弹菜单时最多等 500ms，不报错，后面照样断言 `contextMenuEntries(app)` 为 null
 */
export async function rightClickMenu(app: Pick<App, 'rightClick' | 'shows' | 'wait'>, selector: string): Promise<void> {
  await app.rightClick(selector)
  for (let i = 0; i < 10 && !app.shows('id:context-menu-item-0'); i++) await app.wait(50)
}

/** 不选、收起开着的右键菜单（Esc），等它消失；代替系统菜单的 `app.closeMenu()` */
export async function closeContextMenu(app: Pick<App, 'keyboard' | 'shows' | 'waitUntil'>): Promise<void> {
  if (!app.shows('id:context-menu-item-0')) return
  await app.keyboard.press('escape')
  await app.waitUntil(() => !app.shows('id:context-menu-item-0'))
}
