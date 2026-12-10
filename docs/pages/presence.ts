import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'presence',
  title: '在线状态',
  summary: '坐席的在线 / 小休 / 离线：PresenceDot 是 8pt 圆点（可叠在头像上），Pill 是圆点 + 文字的胶囊；不带状态的 Pill 是纯文字的分组、技能标签。',
  status: 'stable',
  components: ['PresenceDot', 'Pill'],
  usage: { fn: 'PresenceUsage', title: '用法' },
  examples: [
    { fn: 'PresenceDots', title: '圆点', description: 'online / break / offline / neutral / error 五种；离线是空心圈，不只靠颜色区分；error 是在线但接不到分配（未接后的暂停派单），红实点，不要拿离线的空心圈代替。圆点没有文字，label 必填。' },
    { fn: 'PresencePills', title: '胶囊', description: 'Pill 有 kind 时是状态圆点 + 文字；不给 kind 是纯文字胶囊，放坐席的分组与技能。文字超过 160 截断。' },
    { fn: 'PresenceInverse', title: '反色表面', description: 'Pill 放在主色实底上时用 surface="inverse"，标签使用该表面的前景色和淡底。' },
    { fn: 'PresenceOnAvatar', title: '叠在头像上', description: 'ring 让圆点放大到 12 并加一圈底色描边，作为 Avatar 的 badge 叠在右下角。' },
  ],
  a11y: [
    'PresenceDot 是独立的读屏节点，读 label（「在线」）；旁边已有同样的文字时也照样给 label。',
    'Pill 读它的文字，状态圆点不单独念。',
  ],
  dos: ['颜色之外圆点形状也区分（离线是空心）', '叠在头像上时加 ring', '人、技能、分组用 Pill'],
  donts: ['用来表示业务状态（用 Tag）', '不给 label 的孤立圆点'],
  related: ['avatar', 'tag'],
  en: {
    title: 'Presence',
    summary: 'An agent’s Online / Break / Offline status: PresenceDot is an 8pt dot (it can sit on an avatar), and Pill is a capsule with a dot and text; a Pill without a status is a plain-text group or skill tag.',
    examples: {
      PresenceUsage: { title: 'Usage' },
      PresenceDots: { title: 'Dots', description: 'Five kinds: online / break / offline / neutral / error; offline is a hollow ring, so color isn’t the only cue; error means signed in but not receiving routed work (dispatch paused after a missed call), a solid red dot, not the hollow offline ring. A dot has no text, so label is required.' },
      PresencePills: { title: 'Pills', description: 'With kind, a Pill is a status dot plus text; without kind, it’s a plain-text capsule for an agent’s groups and skills. Text longer than 160 truncates.' },
      PresenceInverse: { title: 'Inverse surface', description: 'On a solid primary surface, use surface="inverse" to give the pill foreground text and a subtle foreground tint.' },
      PresenceOnAvatar: { title: 'On an avatar', description: 'ring enlarges the dot to 12 and adds a background-colored outline, so it sits at the bottom right as the Avatar’s badge.' },
    },
    a11y: [
      'PresenceDot is its own screen reader node and reads its label (“Online”); give it a label even when the same text is next to it.',
      'A Pill reads its text; the status dot isn’t read separately.',
    ],
    dos: ['Distinguish dots by shape as well as color (offline is hollow)', 'Add ring when it sits on an avatar', 'Use Pill for people, skills and groups'],
    donts: ['Use it for business status (use Tag)', 'Leave a standalone dot without a label'],
  },
}
