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

// 测试入口读取与 ToastHost 相同的队列，便于在业务 harness 中断言通知。
export { toastItems } from './src/toastStore'
