import { context } from 'nsh'

/**
 * 当前内容是否铺在卡片色（`bg-card`）的面上：Card（outline、tile）和触控的卡片色面板提供 true。
 * 手机多行输入框默认是一块卡片（无边、`bg-card`，放在 plane 上和分组同色），放到卡片上就看不见了，
 * 读到 true 时退成和单行框一样的浅灰实底。容器自己画卡片底、又不用 Card 的（画廊示例的白卡）可以自己提供。
 */
export const CardSurface = context(false)

/** 当前内容铺在哪个颜色 token 的面上 */
export type SurfaceTone = 'background' | 'card' | 'popover' | 'secondary' | 'muted' | 'fill-subtle' | 'primary'
/**
 * 当前内容铺在哪种颜色的面上：Card 与浮层（Popover、FloatingLayer、Drawer、FloatSurface）各自提供，默认窗口底 background。
 * 要垫一块与下面同色的实底时读它，例如 ListRow 悬停才显现的行尾操作浮在内容上、盖住下面的文字
 */
export const SurfaceToneContext = context<SurfaceTone>('background')
