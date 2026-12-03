import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'avatar',
  title: '头像 Avatar',
  summary: '代表一个人：有图显示图，没图显示名字首字，客户用人形兜底；右上、右下角可叠状态与角标。',
  status: 'stable',
  components: ['Avatar'],
  usage: { fn: 'AvatarUsage', title: '用法' },
  examples: [
    { fn: 'AvatarSizes', title: '尺寸', description: 'size 是边长，桌面默认 28、手机默认 40；会话列表 36、行内 24。32 以下首字用 body 字号，更大用 title。', touch: '手机上不传 size 时是 40（Ionic、antd-mobile 列表头像）；示例显式写了 24 / 28 / 36 三档。' },
    { fn: 'AvatarFallback', title: '兜底', description: '没图、加载中或加载失败时露出兜底：坐席显示首字；客户昵称常是系统生成的，传 person 显示实心人像剪影（头 + 肩贴底裁在圆里，macOS 通讯录的占位头像）。tone 按身份给底色与前景色，剪影用前景色。' },
    { fn: 'AvatarSelf', title: '自己的头像', description: 'self 用主色底（「我的」），和其他坐席的中性灰区分开。' },
    { fn: 'AvatarWithPresence', title: '叠状态', description: 'badge 放在右下角，topBadge 放在右上角。两个插槽可以同时显示，例如上方放带 ring 的 PresenceDot，下方放渠道或提醒。' },
    { fn: 'AvatarPressable', title: '可点头像', description: '给 onPress 就是按钮：点消息里的客户头像打开客户栏。按下降到 80% 透明度、不缩放（同媒体缩略图），Tab 可聚焦、画焦点环；label 是读屏名，打开的是可收起的面板时给 expanded。' },
  ],
  a11y: [
    '头像本身不是读屏节点：名字要在旁边以文字出现。',
    '叠的 PresenceDot 读它的 label（「在线」）。',
    '可点头像（给了 onPress）是按钮：读 label（不给读 name），Tab 可达，Enter / 空格触发；给了 expanded 读展开 / 收起。',
  ],
  dos: ['自己用 self 区分', '客户没有可信昵称时用 person', '状态用 badge 叠 PresenceDot', '可点头像用 onPress，不在外面自己包 role="button"'],
  donts: ['放 logo 或图标', '只放头像不写名字', '可点头像按下时缩放'],
  related: ['presence', 'list'],
  en: {
    title: 'Avatar',
    summary: 'Represents a person: shows the image when there is one, otherwise the first character of the name, with a person glyph as the customer fallback; the top-right and bottom-right corners can display status and badges.',
    examples: {
      AvatarUsage: { title: 'Usage' },
      AvatarSizes: { title: 'Sizes', description: 'size is the side length, 28 by default on desktop and 40 on phones; 36 in the chat list, 24 inline. Below 32 the initial uses the body size; larger avatars use title.', touch: 'On phones an avatar without size is 40 (the list avatar size in Ionic and antd-mobile); the example sets 24 / 28 / 36 explicitly.' },
      AvatarFallback: { title: 'Fallback', description: 'With no image, while loading, or when loading fails, the fallback shows: agents show their initial; customer nicknames are often system-generated, so pass person to show a solid head-and-shoulders silhouette cropped by the circle (the macOS Contacts placeholder). tone sets the fill and foreground colors by role; the silhouette uses the foreground.' },
      AvatarSelf: { title: 'Your own avatar', description: 'self uses the primary color fill (“mine”), setting it apart from the neutral gray of other agents.' },
      AvatarWithPresence: { title: 'With status', description: 'Use badge at the bottom right and topBadge at the top right. Both slots can be visible together, for example a ringed PresenceDot above and a channel or notification badge below.' },
      AvatarPressable: { title: 'Pressable avatar', description: 'Passing onPress makes it a button: clicking a customer’s avatar in a message opens the customer panel. Pressing drops it to 80% opacity without scaling (like media thumbnails); it takes Tab focus and draws a focus ring. label is the screen reader name; pass expanded when it opens a collapsible panel.' },
    },
    a11y: [
      'The avatar itself is not a screen reader node: the name must appear as text next to it.',
      'An overlaid PresenceDot reads its label (“Online”).',
      'A pressable avatar (with onPress) is a button: it reads label (name if not given), is reachable with Tab, and fires on Enter / Space; with expanded it reads expanded / collapsed.',
    ],
    dos: ['Use self to mark yourself', 'Use person when the customer has no reliable nickname', 'Show status by overlaying a PresenceDot via badge', 'Use onPress for a clickable avatar instead of wrapping it in your own role="button"'],
    donts: ['Put a logo or icon in it', 'Show an avatar without the name', 'Scale a pressable avatar on press'],
  },
}
