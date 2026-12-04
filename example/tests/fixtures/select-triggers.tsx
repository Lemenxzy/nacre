import { Text, View, mount } from 'nsh'
import { SelectMenu, SelectTrigger } from 'nacre'

const options = [{ value: 'a', label: 'A' }]

mount(() => (
  <View class="flex-1 p-4 gap-3">
    <SelectMenu testID="custom" accessibilityLabel="Custom" options={options} value="a" onChange={() => {}}
      trigger={(open) => <View testID="custom-state"><Text>{open() ? 'open' : 'closed'}</Text></View>} />
    <SelectMenu testID="override" accessibilityLabel="Override" options={options} value="a" onChange={() => {}}
      trigger={<SelectTrigger testID="override-field" variant="ghost" value="A" expanded={false} />} />
  </View>
))
