import type { ScrollbarTheme } from 'nsh/base'
import { TRANSITION } from './motionTokens'

/**
 * macOS 覆盖式滚动条（访达 / Safari）：滚动时出现、停下后淡出；平时无轨道、滑块 5pt；
 * 指针停在条上时滑块加粗到 7pt 并加深、出现浅轨道，拖动中保持
 */
const BAR = `group ${TRANSITION.color} hover:bg-scroll-track`
const THUMB = `rounded-full bg-scroll-thumb ${TRANSITION.color} group-hover:bg-scroll-thumb-hover group-active:bg-scroll-thumb-hover`

const theme: ScrollbarTheme = {
  mode: 'scrolling',
  motion: { idle: 1200, enter: 120, exit: 300 },
  minThumbLength: 36,
  vertical: {
    class: `absolute inset-y-0 right-0 w-[11px] py-[3px] pr-[2px] pl-[4px] hover:pl-[2px] ${BAR}`,
    thumbClass: THUMB,
  },
  horizontal: {
    class: `absolute inset-x-0 bottom-0 h-[11px] px-[3px] pb-[2px] pt-[4px] hover:pt-[2px] ${BAR}`,
    thumbClass: THUMB,
  },
}

export const scrollbarTheme = (): ScrollbarTheme => theme
