import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { IconButton } from '../../components/controls';
import { colors } from '../../theme/tokens';
import { useOptionalNotifications } from './NotificationsProvider';

export function NotificationsButton() {
  const notifications = useOptionalNotifications();
  if (!notifications) return null;
  const count = notifications.status === 'ready' ? notifications.unread : undefined;
  return <View>
    <IconButton icon="reminders" label={count === undefined ? 'Abrir notificações' : `Abrir notificações, ${count} não lidas`}
      onPress={() => router.push('/notifications')} />
    {!!count && <View pointerEvents="none" accessible={false} style={{ position: 'absolute', right: 0, top: 0, borderRadius: 12, backgroundColor: colors.primary, paddingHorizontal: 5 }}>
      <Text accessible={false} style={{ color: colors.surface, fontSize: 12 }}>{count > 99 ? '99+' : count}</Text>
    </View>}
  </View>;
}
