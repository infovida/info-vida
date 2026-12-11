import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { QuizSessionProvider } from '../src/features/quiz/QuizSessionProvider';
import { RemindersProvider } from '../src/features/reminders/RemindersProvider';
import { NewsProvider } from '../src/features/news/NewsProvider';
import { ProfileProvider } from '../src/features/profile/ProfileProvider';
import { colors } from '../src/theme/tokens';
import { NotificationsProvider } from '../src/features/notifications/NotificationsProvider';

export default function RootLayout() {
  return <SafeAreaProvider><ProfileProvider><NotificationsProvider><NewsProvider><QuizSessionProvider><RemindersProvider>
    <StatusBar style="dark" />
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="reminders/editor" options={{ presentation: 'modal' }} />
      <Stack.Screen name="notifications" options={{ presentation: 'modal' }} />
    </Stack>
  </RemindersProvider></QuizSessionProvider></NewsProvider></NotificationsProvider></ProfileProvider></SafeAreaProvider>;
}
