import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '../../components/AppIcon';
import { GradientButton, IconButton } from '../../components/controls';
import { EmptyState, InlineNotice } from '../../components/feedback';
import { GradientSurface } from '../../components/layout';
import type { AppNotification } from '../../services/contracts';
import { colors, layout, spacing, type } from '../../theme/tokens';
import { useNotifications } from './NotificationsProvider';

export default function NotificationsScreen() {
  const notifications = useNotifications();
  const alive = useRef(true);
  const [targetError, setTargetError] = useState<string>();
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const open = async (item: AppNotification) => {
    if (item.target?.kind !== 'quiz') { setTargetError('Este aviso não tem um resultado disponível.'); return; }
    const saved = await notifications.markRead([item.id]);
    if (saved && alive.current) router.dismissTo({ pathname: '/quiz/result/[attemptId]', params: { attemptId: item.target.id } });
  };
  return <SafeAreaView style={styles.safe}>
    <View style={styles.panel}>
      <GradientSurface tone="brand" readable style={styles.header}>
        <AppIcon name="reminders" size={32} color={colors.surface} />
        <View style={styles.flex}><Text accessibilityRole="header" style={styles.heading}>Notificações</Text>
          <Text style={styles.subtitle}>{notifications.status === 'ready' ? `${notifications.unread} não lidas` : 'Avisos das suas atividades'}</Text></View>
        <View style={styles.close}><IconButton icon="close" label="Fechar notificações" onPress={() => router.canGoBack() ? router.back() : router.replace('/home')} /></View>
      </GradientSurface>
      <FlatList data={notifications.status === 'ready' ? notifications.items : []} keyExtractor={item => item.id} contentContainerStyle={styles.list}
        ListHeaderComponent={<>{notifications.actionError && <InlineNotice tone="error" message={notifications.actionError} />}{targetError && <InlineNotice tone="error" message={targetError} />}</>}
        ListEmptyComponent={notifications.status === 'loading' ? <ActivityIndicator accessibilityLabel="Carregando notificações" />
          : notifications.status === 'error' ? <EmptyState title="Não foi possível carregar" message={notifications.error ?? 'Tente novamente.'} action={{ label: 'Tentar novamente', onPress: () => { void notifications.reload(); } }} />
          : <EmptyState title="Nenhuma notificação por enquanto" message="Conclua um quiz para encontrar seu resultado aqui." />}
        renderItem={({ item }) => <Pressable accessibilityRole="button" accessibilityLabel={`Quiz concluído. ${item.message} ${item.readAt ? 'Lida' : 'Não lida'}`}
          accessibilityState={{ disabled: notifications.busy }} disabled={notifications.busy} onPress={() => { void open(item); }}
          style={({ pressed }) => [styles.item, !item.readAt && styles.unread, pressed && { opacity: 0.7 }]}>
          <AppIcon name="trophy" size={28} />
          <View style={styles.flex}><Text style={styles.title}>{item.title}</Text><Text style={styles.body}>{item.message}</Text>
            <Text style={styles.date}>{new Date(item.createdAt).toLocaleString('pt-BR')}</Text>
            {!item.readAt && <Text style={styles.unreadLabel}>Não lida</Text>}</View>
          <AppIcon name="forward" size={20} />
        </Pressable>} />
      <View style={styles.footer}><GradientButton label="Marcar todas como lidas" loading={notifications.busy}
        disabled={notifications.status !== 'ready' || !notifications.unread} onPress={() => {
          const ids = notifications.items.filter(item => !item.readAt).map(item => item.id);
          void notifications.markRead(ids);
        }} /></View>
    </View>
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  panel: { flex: 1, width: '100%', maxWidth: layout.maxWidth, alignSelf: 'center', borderRadius: 32, overflow: 'hidden', backgroundColor: colors.surface },
  header: { padding: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 }, heading: { ...type.title, color: colors.surface }, subtitle: { ...type.small, color: colors.surface },
  close: { backgroundColor: colors.surface, borderRadius: 12 }, list: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, borderRadius: 16, borderWidth: 1, borderColor: colors.border },
  unread: { backgroundColor: colors.softBlue }, title: { ...type.label, color: colors.title }, body: { ...type.body, color: colors.body },
  date: { ...type.caption, color: colors.muted, marginTop: spacing.sm }, unreadLabel: { ...type.caption, color: colors.primary },
  footer: { padding: spacing.lg, borderTopWidth: 1, borderColor: colors.border },
});
