import type { App } from 'nsh/test'

/** 真窗口（--target macos）下截主窗口；headless 下 screenshot 抛「needs a real platform」，跳过 */
export async function shotOf(app: App, path: string): Promise<void> {
  try {
    await app.window('main').screenshot(path)
  } catch (error) {
    if (error instanceof Error && error.message.includes('needs a real platform')) return
    throw error
  }
}
