import type { JSX } from 'nsh'
import { ComposerFrame } from '../ComposerFrame'

export type ChatComposerFrameProps = {
  /** 编辑器或框里的按钮有焦点：描边换 ring 60% + 15% 光晕（常驻输入区比普通输入框轻一档） */
  focused: boolean
  /**
   * 收起态：一行（leading、编辑器、trailing 横排），没有 header 与 footer；
   * 展开态：header、编辑器、footer 竖排
   */
  collapsed?: boolean
  /** 输入区禁用外观（secondary 底、无描边），见 ComposerFrame；编辑器与发送要由应用自己禁用 */
  disabled?: boolean
  /** 叠在框上的浮层锚点（写作助手、快捷回复联想）；放在最前，不占排版 */
  overlay?: JSX.Element
  /** 展开态编辑器上方：引用条（ChatReplyReference variant="composer"）、待发附件 */
  header?: JSX.Element
  /** 收起态编辑器前（选图 +） */
  leading?: JSX.Element
  /** 收起态编辑器后（快捷键提示、发送） */
  trailing?: JSX.Element
  /** 展开态底部一行（工具栏、发送提示、发送） */
  footer?: JSX.Element
  /** 底部一行的宽（窄时应用可以藏掉发送提示） */
  onFooterWidth?: (width: number) => void
  /** 点框里的空白处：应用把焦点交给编辑器 */
  onPress?: () => void
  class?: string
  testID?: string
  /** 编辑器 */
  children: JSX.Element
}

/**
 * 会话输入区外壳（coss Composer 的框体部分）：在 ComposerFrame 上加收起 / 展开两种排布。
 * 不拥有草稿、发送、上传、快捷回复：这些由应用放进 slot
 */
export function ChatComposerFrame(props: ChatComposerFrameProps) {
  const collapsed = () => props.collapsed === true
  return (
    <ComposerFrame
      testID={props.testID}
      class={props.class}
      focused={props.focused}
      disabled={props.disabled}
      stacked={!collapsed()}
      align="center"
      overlay={props.overlay}
      header={collapsed() ? undefined : props.header}
      leading={props.leading}
      trailing={props.trailing}
      footer={props.footer}
      onFooterWidth={props.onFooterWidth}
      onPress={props.onPress}
    >
      {props.children}
    </ComposerFrame>
  )
}
