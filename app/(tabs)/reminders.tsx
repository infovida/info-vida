import { useRouter } from 'expo-router';

import { RemindersScreen } from '../../src/features/reminders/RemindersScreen';

export default function RemindersRoute() {
  const router = useRouter();
  return (
    <RemindersScreen
      onOpenEditor={(id) => {
        if (id) {
          router.push({ pathname: '/reminders/editor', params: { id } });
        } else {
          router.push('/reminders/editor');
        }
      }}
    />
  );
}
