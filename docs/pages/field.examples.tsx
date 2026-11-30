import { View, signal } from 'nsh'
import { Button, Field, SelectTrigger, Switch, TextField } from 'nacre'
import { tx } from '../i18n'

export function FieldUsage() {
  const name = signal('')
  return (
    <Field class="w-[260px] max-w-full" label={tx('客户姓名', 'Customer name', '顧客名', '客戶姓名')} required>
      <TextField value={name()} onChange={(value) => name.set(value)} accessibilityLabel={tx('客户姓名', 'Customer name', '顧客名', '客戶姓名')} />
    </Field>
  )
}

export function FieldVertical() {
  const reason = signal('')
  return (
    <View class="w-[260px] max-w-full gap-4">
      <Field label={tx('分类', 'Category', 'カテゴリ', '分類')} required description={tx('选到最细一级', 'Choose the most specific level', '最も細かい階層まで選択', '選到最細一級')}>
        <SelectTrigger block placeholder={tx('请选择', 'Choose…', '選択してください', '請選擇')} accessibilityLabel={tx('分类', 'Category', 'カテゴリ', '分類')} />
      </Field>
      <Field label={tx('原因', 'Reason', '理由', '原因')} required error={reason() ? null : tx('请填写转派原因', 'Enter a reason for reassigning', '転送理由を入力してください', '請填寫轉派原因')}>
        <TextField
          multiline
          rows={2}
          maxLength={200}
          counter
          value={reason()}
          onChange={(value) => reason.set(value)}
          invalid={!reason()}
          accessibilityLabel={tx('原因', 'Reason', '理由', '原因')}
        />
      </Field>
    </View>
  )
}

export function FieldAction() {
  return (
    <Field
      class="w-[260px] max-w-full"
      label={tx('状态', 'Status', 'ステータス', '狀態')}
      size="sm"
      action={
        <Button variant="secondary" size="xs" icon="sparkles">
          {tx('AI 填写', 'Fill with AI', 'AI で入力', 'AI 填寫')}
        </Button>
      }
    >
      <SelectTrigger block value={tx('已解决', 'Resolved', '解決済み', '已解決')} accessibilityLabel={tx('状态', 'Status', 'ステータス', '狀態')} />
    </Field>
  )
}

export function FieldHorizontal() {
  const nickname = signal('Jiayi')
  const quiet = signal(true)
  return (
    <View testID="example-horizontal-fields" class="w-[420px] max-w-full gap-3">
      <Field orientation="horizontal" label={tx('昵称', 'Nickname', 'ニックネーム', '暱稱')}>
        <TextField size="md" value={nickname()} onChange={(value) => nickname.set(value)} accessibilityLabel={tx('昵称', 'Nickname', 'ニックネーム', '暱稱')} />
      </Field>
      <Field orientation="horizontal" label={tx('工号', 'Employee ID', '社員番号', '工號')} error={tx('工号已被占用', 'This employee ID is already taken', 'この社員番号は使用されています', '工號已被佔用')}>
        <TextField size="md" value="A1024" invalid accessibilityLabel={tx('工号', 'Employee ID', '社員番号', '工號')} />
      </Field>
      <Field orientation="horizontal" labelWidth="flex" label={tx('免打扰', 'Do not disturb', 'おやすみモード', '免打擾')}>
        <Switch testID="example-field-trailing-switch" checked={quiet()} onChange={(checked) => quiet.set(checked)} accessibilityLabel={tx('免打扰', 'Do not disturb', 'おやすみモード', '免打擾')} />
      </Field>
    </View>
  )
}
