# 表单字段 Field

> 标签、必填星号、说明、错误文字的统一容器，全应用的表单只用它排。竖排用在对话框与右栏，横排用在设置页。

状态：stable · 组件：Field

## 引入

```tsx
import { Field } from 'nacre'
```

## 用法

```tsx
import { signal } from 'nsh'
import { Field, TextField } from 'nacre'

export function FieldUsage() {
  const name = signal('')
  return (
    <Field class="w-[260px] max-w-full" label="客户姓名" required>
      <TextField value={name()} onChange={(value) => name.set(value)} accessibilityLabel="客户姓名" />
    </Field>
  )
}
```

## 示例

### 竖排：说明与错误

标签在上；description 写在控件下方，有 error 时被替换成警示图标 + 红字。required 在标签前加红星。

```tsx
import { View, signal } from 'nsh'
import { Field, SelectTrigger, TextField } from 'nacre'

export function FieldVertical() {
  const reason = signal('')
  return (
    <View class="w-[260px] max-w-full gap-4">
      <Field label="分类" required description="选到最细一级">
        <SelectTrigger block placeholder="请选择" accessibilityLabel="分类" />
      </Field>
      <Field label="原因" required error={reason() ? null : '请填写转派原因'}>
        <TextField
          multiline
          rows={2}
          maxLength={200}
          counter
          value={reason()}
          onChange={(value) => reason.set(value)}
          invalid={!reason()}
          accessibilityLabel="原因"
        />
      </Field>
    </View>
  )
}
```

### 标签旁的操作

action 放字段级操作（「AI 填写」），只在竖排显示；size="sm" 用在右栏与浮层（标签 11pt）。

```tsx
import { Button, Field, SelectTrigger } from 'nacre'

export function FieldAction() {
  return (
    <Field
      class="w-[260px] max-w-full"
      label="状态"
      size="sm"
      action={
        <Button variant="secondary" size="xs" icon="sparkles">
          AI 填写
        </Button>
      }
    >
      <SelectTrigger block value="已解决" accessibilityLabel="状态" />
    </Field>
  )
}
```

### 横排

labelWidth="flex" 时长标签换行，开关贴右。默认标签在左定宽（默认 96），设置页一行一项；说明与错误落在控件列下方。

```tsx
import { View, signal } from 'nsh'
import { Field, Switch, TextField } from 'nacre'

export function FieldHorizontal() {
  const nickname = signal('Jiayi')
  const quiet = signal(true)
  return (
    <View testID="example-horizontal-fields" class="w-[420px] max-w-full gap-3">
      <Field orientation="horizontal" label="昵称">
        <TextField size="md" value={nickname()} onChange={(value) => nickname.set(value)} accessibilityLabel="昵称" />
      </Field>
      <Field orientation="horizontal" label="工号" error="工号已被占用">
        <TextField size="md" value="A1024" invalid accessibilityLabel="工号" />
      </Field>
      <Field orientation="horizontal" labelWidth="flex" label="免打扰">
        <Switch testID="example-field-trailing-switch" checked={quiet()} onChange={(checked) => quiet.set(checked)} accessibilityLabel="免打扰" />
      </Field>
    </View>
  )
}
```

## 无障碍

- NSH 没有 label-for：控件自己的 accessibilityLabel 要写成和标签同一句。
- 错误文字带警示图标，不只靠控件红边表示出错；控件同时传 invalid。

## 该用 / 不该用

**该用**

- 错误文字写怎么改（「请填写转派原因」）
- 必填用星号，不写「（必填）」
- 控件的 accessibilityLabel 与标签一致

**不该用**

- 把说明写进占位符
- 同一个表单里混用竖排与横排
- 在 Field 外面手写标签与错误文字

## API

### Field

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `string` | — | 可见标签；TextField 自动继承，其余控件的 accessibilityLabel 用同一句。 |
| `required` | `boolean` | — | 必填：标签前一个红星（与网页版一致） |
| `description` | `string` | — | 标签下的说明；有错误时被错误替换 |
| `error` | `string \| null` | — | 错误文字：警示图标 + 红字，不只靠控件的红边（HIG：不只靠颜色）；空串 / undefined 不显示 |
| `labelAccessory` | `JSX.Element` | — | 紧跟标签文字之后的小标记（「AI 已填」这类，不是操作） |
| `action` | `JSX.Element` | — | 标签行右侧的字段级操作（「AI 填写」、计数）；只在竖排时显示 |
| `orientation` | `'vertical' \| 'horizontal'` | — | vertical（默认）：标签在上，表单与右栏 horizontal：标签在左定宽（默认 96）。手机放不下 160pt 控件时标签移到上方 |
| `labelWidth` | `number \| 'flex'` | — | horizontal 时标签列宽；flex 让标签换行占用剩余宽度，控件贴右。 |
| `alignTop` | `boolean` | — | horizontal 时标签与控件首行对齐（多行控件），默认整行垂直居中 |
| `size` | `'sm' \| 'md'` | — | sm：右栏、浮层里（标签 11pt）；md（默认）：对话框、设置页（标签 12pt） |
| `errorTestID` | `string` | — | 错误文字的 testID（容器不挂 testID：和里面控件的 testID 撞名） |
| `class` | `string` | — |  |
| `children` | `JSX.Element` | — |  |

\* 必填

## 相关

- 输入框 TextField（text-field）
- 选择 Select（select）
- 开关 Switch（switch）
