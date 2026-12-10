import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'media-button',
  title: '媒体按钮 MediaButton',
  summary: '图片与视频的可点表面：消息里的图片、相册缩略图、视频封面、查看器缩略图条。按下降到 80% 透明度不缩放，焦点环画在图片里面（双色，任何图上都看得见），选中有描边并读 selected。',
  status: 'experimental',
  components: ['MediaButton'],
  usage: { fn: 'MediaButtonUsage', title: '用法', description: '媒体（Image / Video）作为 children 撑满表面，尺寸由布局用 width / height 给；视频封面给 play，正中叠一枚播放标记；其他居中装饰（过期、重试说明）放 overlay。整张卡才是按钮。label 写文件名，没有就写类型。第一张和焦点环同色，Tab 到它看环仍分得出来。' },
  examples: [
    { fn: 'MediaButtonRetry', title: '上传失败重试', description: 'overlay 放两行提示，label 为重试；整张图可点。' },
    { fn: 'MediaButtonStrip', title: '缩略图条（选中）', description: '在一组里切当前项时给 selected（boolean）：当前项 2pt 前景色内描边、读屏读 selected，其余压到 50%、悬停恢复。', touch: '一组里切当前项时给 selected：当前项 2pt 前景色内描边、读屏读 selected，其余压到 50%。' },
    { fn: 'MediaButtonStates', title: '描边与禁用', description: 'framed 给浅色图片加 1pt 描边，图不会被挤小；disabled 不响应按下、不进 Tab 顺序，压到 50%。', touch: 'framed 给浅色图片加 1pt 描边，图不会被挤小；disabled 不响应点按，压到 50%。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '每张是一个停点；聚焦时图片内侧出现焦点环' },
    { keys: 'Space / Return', action: '按下：打开预览（onPress）' },
  ],
  a11y: [
    '读作按钮，读屏名是 label；媒体、播放标记与 overlay 都是装饰，不单独读。',
    '焦点环画在图片里面：外 2pt ring 色、内 1pt 底色。环在外面会被气泡、滚动区裁掉；单色环落在同色图片上看不见，中间那圈底色保证和任何图片都有对比。',
    '选中不只靠透明度：当前项有 2pt 前景色描边，读屏读 selected；不在选择组里（不传 selected）时不报选中状态。',
  ],
  dos: ['label 写文件名，没有就写「图片」「视频」', '缩略图条里给每项 selected（boolean）', '浅色图片放在浅底上时给 framed'],
  donts: ['当图标按钮或文字按钮用（用 IconButton / Button）', '在 overlay 里再放可点的控件（整张卡已是按钮，嵌套按钮读屏和键盘都走不到）', '给媒体加按下缩放'],
  related: ['icon-button', 'motion'],
  en: {
    title: 'MediaButton',
    summary: 'The pressable surface for images and videos: images in messages, album thumbnails, video covers and the viewer’s filmstrip. Pressing drops it to 80% opacity without scaling, the focus ring is drawn inside the image (two-tone, visible on any picture), and the selected item is outlined and read as selected.',
    examples: {
      MediaButtonRetry: { title: 'Retry failed upload', description: 'Two lines in overlay; label names the retry action. The whole image is pressable.' },
      MediaButtonUsage: { title: 'Usage', description: 'The media (Image / Video) fills the surface as children; the layout gives the size with width / height. A video cover takes play for a play mark in the middle; other centered decorations (expired, retry notes) go in overlay. The whole card is the button. label is the file name, or the type when there is none. The first one is the focus ring’s color: Tab to it and the ring still stands out.' },
      MediaButtonStrip: { title: 'Filmstrip (selection)', description: 'Pass selected (a boolean) when switching the current item in a set: the current one gets a 2pt foreground outline and is read as selected; the others drop to 50% and come back on hover.', touch: 'Give selected to switch the current item in a strip: it gets a 2 pt foreground inner outline and is announced as selected; the others drop to 50%.' },
      MediaButtonStates: { title: 'Framed and disabled', description: 'framed adds a 1pt border around light images without shrinking them; disabled ignores presses, leaves the Tab order and drops to 50%.', touch: 'framed adds a 1 pt outline for light images without shrinking them; disabled ignores taps and drops to 50%.' },
    },
    keyboard: [
      'Each item is one stop; the focus ring appears inside the image',
      'Press: open the preview (onPress)',
    ],
    a11y: [
      'Read as a button named by label; the media, the play mark and the overlay are decorative and not read separately.',
      'The focus ring is drawn inside the image: 2pt in the ring color with a 1pt line of the background color inside it. A ring outside would be clipped by bubbles and scroll areas; a one-color ring vanishes on an image of the same color, and the line in between keeps contrast with any picture.',
      'Selection doesn’t rely on opacity alone: the current item has a 2pt foreground outline and is read as selected; outside a set (no selected) no selection state is reported.',
    ],
    dos: ['Use the file name as label, or “Image” / “Video” when there is none', 'Pass selected (a boolean) to every item of a filmstrip', 'Pass framed for light images on light backgrounds'],
    donts: ['Use it as an icon or text button (use IconButton / Button)', 'Put pressable controls in overlay (the whole card is the button; nested buttons are unreachable by keyboard and screen readers)', 'Add a press scale to media'],
  },
}
