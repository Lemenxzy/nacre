// 头像形状（库内部用，不从入口导出）：Avatar 与 AvatarCropper 的遮罩、预览同一个形状

/** 头像形状：circle 正圆（默认，业务里的头像都用它）；rounded 圆角方形（Slack、微信式），库保留给需要的场景 */
export type AvatarShape = 'circle' | 'rounded'

/**
 * 圆角方形的圆角随边长分档，约为边长的五分之一（Slack 36 的头像 8 圆角），只取圆角 token。
 * 图片、兜底、照片描边、可点头像的焦点环同一个圆角
 */
const AVATAR_RADII: ReadonlyArray<readonly [number, number, string]> = [
  [20, 4, 'rounded-xs'],
  [28, 6, 'rounded-sm'],
  [40, 8, 'rounded-md'],
  [56, 10, 'rounded-lg'],
]
export function avatarRadius(size: number, shape: AvatarShape = 'circle'): { px: number; class: string } {
  if (shape === 'circle') return { px: size / 2, class: 'rounded-full' }
  const hit = AVATAR_RADII.find(([max]) => size <= max)
  return hit ? { px: hit[1], class: hit[2] } : { px: 14, class: 'rounded-xl' }
}

/**
 * 圆头像上角标锚点离外框右边（与上 / 下边）的距离：圆周上 45° 那一点（右下、右上），取整到整点。
 * 角标的中心落在这一点上：一半压在圆里、一半露在外面，贴着圆边，不悬在外框角上，也不往脸上压。
 * 28 及以下的小头像首字几乎占满圆心，锚点沿 45° 线再往外推 2pt（每个轴约 1.4），点不压首字（图标栏自己的头像是 28）
 */
export function avatarBadgeInset(size: number): number {
  const push = size <= 28 ? 2 * Math.SQRT1_2 : 0
  return Math.round((size / 2) * (1 - Math.SQRT1_2) - push)
}
