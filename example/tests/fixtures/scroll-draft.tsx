import { View, mount, signal } from 'nsh'
import { Button, ScrollArea, TextField } from 'nacre'

mount(() => {
  const fade = signal(false)
  return (
    <View>
      <ScrollArea fade={fade()} class="h-24">
        <TextField testID="draft" accessibilityLabel="草稿" />
      </ScrollArea>
      <Button testID="toggle-fade" onPress={() => fade.update((v) => !v)}>切换渐隐</Button>
    </View>
  )
})
