import { View, Text, mount, signal } from 'nsh'
import { Avatar } from 'nacre'

const src = signal('https://example.com/old.png')
mount(() => (
  <View class="p-4 gap-2 flex-1 bg-background">
    <Avatar testID="av" name="大黄" src={src()} size={28} self />
    <View testID="swap" role="button" onPress={() => src.set('https://example.com/new.png')}><Text>swap</Text></View>
  </View>
))
