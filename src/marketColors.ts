import { signal } from 'nsh'

/**
 * 涨跌配色：red-up 红涨绿跌（港股、A 股的默认），green-up 绿涨红跌（欧美习惯）。
 * 全局一份，应用启动时按用户的设置调一次 setMarketColors；StatCard 的 rise / fall 环比按它上色。
 * 红绿取功能色 destructive / success，各主题同值，换肤不变
 */
export type MarketColors = 'red-up' | 'green-up'

const current = signal<MarketColors>('red-up')

export const marketColors = (): MarketColors => current()

export function setMarketColors(value: MarketColors): void {
  current.set(value)
}
