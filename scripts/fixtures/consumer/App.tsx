import { Text, View, mount } from 'nsh'
import { Button, ICONS, Icon, getIconStyle, setIconStyle } from 'nacre'
import { ChatBubble } from 'nacre/chat'
import { CallStatusCard } from 'nacre/call'
import theme from 'nacre/theme.json'
import preset from 'nacre/tailwind.json'

mount(() => (
  <View class="flex-1 bg-background">
    <CallStatusCard phase="idle" hotline="Support" />
    <ChatBubble side="incoming"><Text>Message received</Text></ChatBubble>
    <Icon name="bell" accessibilityLabel="Notifications" />
    <Button testID="switch" onPress={() => setIconStyle('variable')}>Change icon style</Button>
    <Text>{getIconStyle()}</Text>
    <Text>{theme.cssVars.light.primary}</Text>
    <Text>{String(preset.radius.sm)}</Text>
    <Text>{ICONS.bell.size.width + ' × ' + ICONS.bell.size.height}</Text>
  </View>
))
