import { platform } from 'nsh'

// 原生目标由宿主决定。独立的 Mac 手机预览入口在装载组件模块前选择触控样式和实现。
export let touchTarget = !platform.desktop
export function useTouchPreviewTarget() {
  touchTarget = true
}
