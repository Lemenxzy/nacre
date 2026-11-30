import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'timeline',
  title: '时间轴 Timeline',
  summary: '一列按时间排的节点：工单处理记录、通话的各个阶段。只管圆点与连线（末项无连线、当前节点外加同色细环），正文由调用方给；顺序（最新在顶还是在底）由调用方排。',
  status: 'experimental',
  components: ['Timeline'],
  usage: {
    fn: 'TimelineUsage',
    title: '用法',
    description: '每项给 id、time（已格式化，在正文上一行）、content；最新一条用 marker="strong"，历史用 subtle。圆点停在首行的中线上，末项下面不画连线。',
  },
  examples: [
    {
      fn: 'TimelineCurrent',
      title: '阶段与当前节点',
      description: '通话这类有颜色语义的阶段用 marker 的状态色；进行中所处的阶段 current，圆点外加一圈同色细环、读屏报当前步骤。「当前」这类文字标记由调用方写在 content 里。md 用在详情面板，间距大一档。',
    },
    { fn: 'TimelineRich', title: '长正文', description: 'content 可以是多行与标签的组合；连线跟着正文拉长，圆点仍对齐首行。' },
  ],
  a11y: ['容器是 list，读屏按顺序读每项的时间与正文。', 'current 的节点报 current（step）；只靠颜色表达状态时，正文里写出状态文字。'],
  dos: ['正文首行用 text-small，和圆点对齐', '用状态色表达阶段的好坏时在正文里写出状态', '超过 5 条时由调用方折起，给「查看全部」'],
  donts: ['当步骤条 / 向导用', '每项都用强调色', '在 Timeline 里放可编辑的表单'],
  related: ['description-list', 'chat-timeline'],
  en: {
    title: 'Timeline',
    summary: 'A column of nodes in time order: ticket activity, the stages of a call. It only draws the dots and connectors (none after the last item, a ring around the current node); the caller supplies the content and the order (newest first or last).',
    examples: {
      TimelineUsage: {
        title: 'Usage',
        description: 'Give each item an id, a time (pre-formatted, on the line above the content) and content; mark the newest with marker="strong" and history with subtle. The dot sits on the middle of the first line, and no connector is drawn below the last item.',
      },
      TimelineCurrent: {
        title: 'Stages and the current node',
        description: 'Use marker’s status colors for stages that carry meaning, like a call’s; mark the stage in progress current, which adds a same-color ring around the dot and reports the current step. Text such as “Current” goes in content. md suits detail panels, with one step more spacing.',
      },
      TimelineRich: { title: 'Long content', description: 'content can combine several lines and tags; the connector stretches with it and the dot stays on the first line.' },
    },
    a11y: ['The container is a list; screen readers read each item’s time and content in order.', 'The current node reports current (step); when color alone conveys status, say it in the content too.'],
    dos: ['Use text-small for the first line of content so it lines up with the dot', 'Write the status in the content when status colors carry meaning', 'Collapse beyond 5 items in the caller and offer “View all”'],
    donts: ['Use it as a stepper or wizard', 'Give every item an accent color', 'Put editable forms in a Timeline'],
  },
}
