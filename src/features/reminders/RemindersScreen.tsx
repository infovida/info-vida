import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AppIcon } from '../../components/AppIcon';
import { ConfirmDialog, InlineNotice, Toast } from '../../components/feedback';
import { GradientSurface, Screen, SurfaceCard } from '../../components/layout';
import {
  WATER_REMINDER_PRESET,
  computeReminderStats,
  validateReminderDraft,
  type Reminder,
} from '../../domain/reminders';
import { colors, layout, radii, spacing, type } from '../../theme/tokens';
import { ReminderCard } from './ReminderCard';
import { useReminders } from './RemindersProvider';

export function RemindersScreen({ onOpenEditor }: { onOpenEditor?: (id?: string) => void }) {
  const {
    status,
    reminders,
    now,
    permission,
    notificationsEnabled,
    permissionBusy,
    unscheduledIds,
    busyIds,
    toastMessage,
    actionError,
    ensureLoaded,
    reload,
    dismissToast,
    clearActionError,
    activateNotifications,
    deactivateNotifications,
    openNotificationSettings,
    retrySchedules,
    saveReminder,
    toggleTakenToday,
    toggleReminderActive,
    removeReminder,
  } = useReminders();

  useEffect(() => {
    void ensureLoaded();
  }, [ensureLoaded]);

  const [refreshing, setRefreshing] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Reminder | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [quickAddBusy, setQuickAddBusy] = useState(false);

  const stats = useMemo(() => computeReminderStats(reminders, now), [now, reminders]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await reload();
    } finally {
      setRefreshing(false);
    }
  }, [reload]);

  const confirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    try {
      await removeReminder(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleteBusy(false);
    }
  }, [deleteTarget, removeReminder]);

  const handleQuickAddWater = useCallback(async () => {
    setQuickAddBusy(true);
    clearActionError();
    try {
      const validation = validateReminderDraft({
        id: 'water-preset',
        name: WATER_REMINDER_PRESET.name,
        dose: WATER_REMINDER_PRESET.dose,
        time: WATER_REMINDER_PRESET.time,
        days: WATER_REMINDER_PRESET.days,
        notes: WATER_REMINDER_PRESET.notes,
        active: WATER_REMINDER_PRESET.active,
      });
      if (validation.ok) {
        await saveReminder(validation.reminder, 'create');
      }
    } finally {
      setQuickAddBusy(false);
    }
  }, [clearActionError, saveReminder]);

  const isCorrupted = status === 'corrupted';
  const isError = status === 'error';
  const isLoading = status === 'loading' || status === 'idle';
  const actionsBlocked = isCorrupted || isError || isLoading;

  return (
    <Screen
      scroll={false}
      footer={
        <View style={styles.footerStickyContainer}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Adicionar lembrete"
            accessibilityState={{ disabled: actionsBlocked, busy: isLoading }}
            disabled={actionsBlocked}
            onPress={() => onOpenEditor?.()}
            style={({ pressed }) => [
              styles.fabButton,
              pressed && styles.pressed,
              actionsBlocked && styles.disabled,
            ]}
          >
            <GradientSurface tone="action" style={styles.fabGradient}>
              <View style={styles.fabContent}>
                <AppIcon name="plus" color={colors.surface} size={20} active />
                <Text style={styles.fabText}>Adicionar lembrete</Text>
              </View>
            </GradientSurface>
          </Pressable>
        </View>
      }
    >
      <FlatList
        testID="reminders-list"
        data={actionsBlocked ? [] : (reminders as Reminder[])}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { void handleRefresh(); }} />
        }
        contentContainerStyle={styles.scrollListContent}
        ListHeaderComponent={
          <View style={styles.headerSection}>
            <GradientSurface tone="reminders" readable style={styles.heroCard}>
              <View style={styles.heroInner}>
                <View style={styles.heroHeaderRow}>
                  <View style={styles.heroIconBox}>
                    <AppIcon name="pill" color={colors.surface} size={24} />
                  </View>
                  <View style={styles.flex}>
                    <Text accessibilityRole="header" style={styles.heroTitle}>
                      Lembretes de Medicamentos
                    </Text>
                    <Text style={styles.heroSubtitle}>
                      Acompanhe seus horários de forma simples
                    </Text>
                  </View>
                </View>

                <View style={styles.statsRow}>
                  <View
                    accessible
                    accessibilityLabel={`Total de lembretes: ${stats.total}`}
                    style={styles.statCard}
                  >
                    <Text style={styles.statValue}>{stats.total}</Text>
                    <Text style={styles.statLabel}>Total</Text>
                  </View>
                  <View
                    accessible
                    accessibilityLabel={`Lembretes ativos: ${stats.active}`}
                    style={styles.statCard}
                  >
                    <Text style={styles.statValue}>{stats.active}</Text>
                    <Text style={styles.statLabel}>Ativos</Text>
                  </View>
                  <View
                    accessible
                    accessibilityLabel={`Tomados hoje: ${stats.takenToday}`}
                    style={styles.statCard}
                  >
                    <Text style={styles.statValue}>{stats.takenToday}</Text>
                    <Text style={styles.statLabel}>Tomados hoje</Text>
                  </View>
                </View>
              </View>
            </GradientSurface>

            <View style={styles.bannersContainer}>
              {(permission === 'undetermined' || (permission === 'granted' && !notificationsEnabled)) && (
                <View style={[styles.bannerCard, styles.amberBanner]}>
                  <View style={styles.bannerRow}>
                    <AppIcon name="bellOff" color={colors.warning} size={22} />
                    <Text style={styles.amberBannerText}>
                      Ative as notificações para receber alertas no horário do seu remédio.
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Ativar notificações"
                      accessibilityState={{ disabled: permissionBusy, busy: permissionBusy }}
                      disabled={permissionBusy}
                      onPress={() => { void activateNotifications(); }}
                      style={({ pressed }) => [
                        styles.amberButton,
                        pressed && styles.pressed,
                        permissionBusy && styles.disabled,
                      ]}
                    >
                      <Text style={styles.amberButtonText}>{permissionBusy ? 'Ativando…' : 'Ativar'}</Text>
                    </Pressable>
                  </View>
                </View>
              )}

              {permission === 'denied' && (
                <View style={[styles.bannerCard, styles.amberBanner]}>
                  <View style={styles.bannerRow}>
                    <AppIcon name="bellOff" color={colors.warning} size={22} />
                    <Text style={styles.amberBannerText}>
                      Ative as notificações para receber alertas no horário do seu remédio.
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Ativar notificações"
                      onPress={() => { void openNotificationSettings(); }}
                      style={({ pressed }) => [styles.amberButton, pressed && styles.pressed]}
                    >
                      <Text style={styles.amberButtonText}>Ativar</Text>
                    </Pressable>
                  </View>
                </View>
              )}

              {permission === 'unavailable' && (
                <View style={[styles.bannerCard, styles.amberBanner]}>
                  <View style={styles.bannerRow}>
                    <AppIcon name="bellOff" color={colors.warning} size={22} />
                    <Text style={styles.amberBannerText}>
                      Alertas do sistema não estão disponíveis neste ambiente. Seus lembretes continuam salvos neste aparelho.
                    </Text>
                  </View>
                </View>
              )}

              {permission === 'granted' && notificationsEnabled && (
                <View style={[styles.bannerCard, styles.greenBanner]}>
                  <View style={styles.bannerRow}>
                    <AppIcon name="reminders" color={colors.success} size={20} active />
                    <Text style={styles.greenBannerText}>
                      Notificações ativas: alertas 30 minutos antes e no horário de cada lembrete ativo.
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Pausar todas as notificações"
                      accessibilityState={{ disabled: permissionBusy }}
                      disabled={permissionBusy}
                      onPress={() => { void deactivateNotifications(); }}
                      style={({ pressed }) => [styles.greenButton, pressed && styles.pressed]}
                    >
                      <Text style={styles.greenButtonText}>Pausar</Text>
                    </Pressable>
                  </View>
                </View>
              )}

              {permission === 'granted' && notificationsEnabled && unscheduledIds.length > 0 && (
                <View style={[styles.bannerCard, styles.amberBanner]}>
                  <View style={styles.bannerRow}>
                    <AppIcon name="warning" color={colors.warning} size={20} />
                    <Text style={styles.amberBannerText}>
                      Salvo neste aparelho; aviso não agendado para {unscheduledIds.length}{' '}
                      {unscheduledIds.length === 1 ? 'lembrete' : 'lembretes'}.
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Tentar agendar avisos novamente"
                      onPress={() => { void retrySchedules(); }}
                      style={({ pressed }) => [styles.amberButton, pressed && styles.pressed]}
                    >
                      <Text style={styles.amberButtonText}>Repetir</Text>
                    </Pressable>
                  </View>
                </View>
              )}

              {/* Banner de Ajuste de Permissões e Bateria no Aparelho */}
              <View style={[styles.bannerCard, styles.blueBanner]}>
                <View style={styles.blueBannerTopRow}>
                  <AppIcon name="info" color={colors.primary} size={20} />
                  <Text style={styles.blueBannerText}>
                    Para garantir que os alertas toquem pontualmente com a tela bloqueada, verifique as permissões e a economia de bateria do aparelho.
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Configurar permissões e bateria no aparelho"
                  onPress={() => { void openNotificationSettings(); }}
                  style={({ pressed }) => [styles.blueButton, pressed && styles.pressed]}
                >
                  <Text style={styles.blueButtonText}>Configurar no aparelho</Text>
                </Pressable>
              </View>

              <View accessible style={styles.attentionCard}>
                <AppIcon name="warning" color={colors.dangerText} size={22} />
                <Text style={styles.attentionText}>
                  <Text style={styles.bold}>Atenção:</Text> Não altere doses, não interrompa tratamentos e não combine medicamentos sem orientação do seu médico ou farmacêutico.
                </Text>
              </View>

              <View style={styles.quickAddSection}>
                <Text accessibilityRole="header" style={styles.quickAddHeading}>
                  Adicionar rápido
                </Text>
                <SurfaceCard style={styles.quickAddCard}>
                  <View style={styles.quickAddHeaderRow}>
                    <View style={styles.quickAddLeftGroup}>
                      <View style={styles.quickAddIconBox}>
                        <Text style={styles.quickAddEmoji}>💧</Text>
                      </View>
                      <View style={styles.quickAddTitleGroup}>
                        <Text style={styles.quickAddTitle}>Água 💧</Text>
                        <View style={styles.quickAddTimePill}>
                          <AppIcon name="clock" color={colors.primary} size={12} active />
                          <Text style={styles.quickAddTimeText}>08:00 • Todos os dias</Text>
                        </View>
                      </View>
                    </View>

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Adicionar lembrete de água"
                      accessibilityState={{ disabled: actionsBlocked || quickAddBusy }}
                      disabled={actionsBlocked || quickAddBusy}
                      onPress={() => { void handleQuickAddWater(); }}
                      style={({ pressed }) => [
                        styles.quickAddBtn,
                        pressed && styles.pressed,
                        (actionsBlocked || quickAddBusy) && styles.disabled,
                      ]}
                    >
                      <AppIcon name="plus" color={colors.surface} size={16} active />
                      <Text style={styles.quickAddBtnText}>
                        {quickAddBusy ? '…' : 'Adicionar'}
                      </Text>
                    </Pressable>
                  </View>

                  <View style={styles.quickAddDetails}>
                    <Text style={styles.quickAddDose}>1 a 2 copos de água</Text>
                    <Text style={styles.quickAddNotes} numberOfLines={1}>
                      Beber pelo menos 2 litros de água por dia
                    </Text>
                  </View>
                </SurfaceCard>
              </View>

              <View style={styles.howToCard}>
                <Text accessibilityRole="header" style={styles.howToTitle}>
                  Como usar esta tela:
                </Text>
                <Text style={styles.howToItem}>
                  {'• Toque em '}
                  <Text style={styles.howToTaken}>✓ Tomei</Text>
                  {' quando tomar o medicamento'}
                </Text>
                <Text style={styles.howToItem}>
                  • Toque no sino para ativar ou pausar um lembrete
                </Text>
                <Text style={styles.howToItem}>
                  • Toque no lápis para editar ou na lixeira para remover um lembrete
                </Text>
                <Text style={styles.howToItem}>
                  {'• Toque em '}
                  <Text style={styles.howToTaken}>+ Adicionar lembrete</Text>
                  {' para criar um novo'}
                </Text>
              </View>

              {actionError && (
                <InlineNotice tone="error" message={actionError} />
              )}

              {isCorrupted && (
                <InlineNotice
                  tone="error"
                  message="Dados locais precisam de atenção"
                />
              )}

              {isError && (
                <View style={styles.errorBannerContainer}>
                  <InlineNotice
                    tone="error"
                    message="Não foi possível carregar"
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Tentar novamente"
                    onPress={() => { void reload(); }}
                    style={({ pressed }) => [styles.amberButton, pressed && styles.pressed]}
                  >
                    <Text style={styles.amberButtonText}>Tentar novamente</Text>
                  </Pressable>
                </View>
              )}

              {isLoading && (
                <View style={styles.loadingBox}>
                  <ActivityIndicator color={colors.primary} size="large" />
                  <Text style={styles.loadingText}>Carregando seus lembretes…</Text>
                </View>
              )}

              {!actionsBlocked && reminders.length > 0 && (
                <Text accessibilityRole="header" style={styles.listSectionTitle}>
                  Seus lembretes
                </Text>
              )}
            </View>
          </View>
        }
        ListEmptyComponent={
          !actionsBlocked ? (
            <SurfaceCard style={styles.emptyCard}>
              <AppIcon name="pill" color={colors.muted} size={32} />
              <Text accessibilityRole="header" style={styles.emptyTitle}>
                Nenhum lembrete ainda
              </Text>
              <Text style={styles.emptyMessage}>
                Cadastre seus horários de medicamentos para acompanhar sua rotina diária no InfoVida.
              </Text>
            </SurfaceCard>
          ) : undefined
        }
        renderItem={({ item }) => (
          <ReminderCard
            reminder={item}
            now={now}
            busy={busyIds.includes(item.id)}
            scheduleWarning={unscheduledIds.includes(item.id)}
            onToggleTaken={() => { void toggleTakenToday(item.id); }}
            onToggleActive={() => { void toggleReminderActive(item.id); }}
            onEdit={() => onOpenEditor?.(item.id)}
            onDelete={() => setDeleteTarget(item)}
          />
        )}
      />

      {toastMessage && (
        <Toast message={toastMessage} onDismiss={dismissToast} />
      )}

      {deleteTarget && (
        <ConfirmDialog
          visible={!!deleteTarget}
          title="Remover lembrete?"
          message={`Tem certeza que deseja remover o lembrete "${deleteTarget.name}"? Esta ação removerá o registro e cancelará os alertas agendados neste aparelho.`}
          confirmLabel="Confirmar remoção"
          cancelLabel="Cancelar"
          destructive
          busy={deleteBusy}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => { void confirmDelete(); }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  headerSection: { gap: spacing.lg },
  heroCard: { borderRadius: radii.card, padding: spacing.xl, overflow: 'hidden' },
  heroInner: { width: '100%', maxWidth: layout.maxWidth - 48, alignSelf: 'center', gap: spacing.lg },
  heroHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  heroIconBox: {
    width: 48,
    height: 48,
    borderRadius: radii.field,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: { ...type.title, color: colors.surface },
  heroSubtitle: { ...type.small, color: colors.surface, marginTop: spacing.xs, opacity: 0.9 },
  statsRow: { flexDirection: 'row', gap: spacing.md },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: radii.base,
    padding: spacing.md,
    alignItems: 'center',
  },
  statValue: { ...type.title, color: colors.surface, fontWeight: '700' },
  statLabel: { ...type.caption, color: colors.surface, opacity: 0.9, marginTop: 2 },
  bannersContainer: { gap: spacing.md },
  bannerCard: {
    borderRadius: radii.base,
    padding: spacing.md,
    borderWidth: 1,
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  amberBanner: { backgroundColor: colors.warningSoft, borderColor: 'rgba(146,64,14,0.15)' },
  amberBannerText: { ...type.small, color: colors.warning, flex: 1 },
  amberButton: {
    backgroundColor: colors.warning,
    borderRadius: radii.field,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    minHeight: layout.minTouch,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  amberButtonText: { ...type.small, color: colors.surface, fontWeight: '700' },
  greenBanner: { backgroundColor: colors.successSoft, borderColor: 'rgba(21,128,61,0.15)' },
  greenBannerText: { ...type.small, color: colors.success, flex: 1 },
  greenButton: {
    backgroundColor: colors.success,
    borderRadius: radii.field,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    minHeight: layout.minTouch,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  greenButtonText: { ...type.small, color: colors.surface, fontWeight: '700' },
  blueBanner: {
    backgroundColor: colors.softBlue,
    borderColor: 'rgba(21,101,192,0.15)',
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: spacing.sm,
  },
  blueBannerTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  blueBannerText: { ...type.small, color: colors.primary, flex: 1, flexShrink: 1 },
  blueButton: {
    backgroundColor: colors.primary,
    borderRadius: radii.field,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    minHeight: layout.minTouch,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'stretch',
    marginTop: spacing.xs,
  },
  blueButtonText: { ...type.small, color: colors.surface, fontWeight: '700', textAlign: 'center' },
  errorBannerContainer: { gap: spacing.sm },
  attentionCard: {
    backgroundColor: colors.dangerSoft,
    borderColor: 'rgba(239,68,68,0.2)',
    borderWidth: 1,
    borderRadius: radii.base,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  attentionText: { ...type.small, color: colors.dangerText, flex: 1 },
  bold: { fontWeight: '700' },
  quickAddSection: { gap: spacing.sm },
  quickAddHeading: { ...type.label, color: colors.title },
  quickAddCard: { padding: spacing.md, gap: spacing.sm },
  quickAddHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  quickAddLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
    flexShrink: 1,
  },
  quickAddIconBox: {
    width: 44,
    height: 44,
    borderRadius: radii.field,
    backgroundColor: colors.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickAddEmoji: { fontSize: 22 },
  quickAddTitleGroup: { flex: 1, flexShrink: 1, gap: 2 },
  quickAddTitle: { ...type.label, color: colors.title, fontWeight: '700' },
  quickAddTimePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.softBlue,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radii.icon,
    alignSelf: 'flex-start',
  },
  quickAddTimeText: { ...type.caption, color: colors.primary, fontWeight: '600' },
  quickAddBtn: {
    backgroundColor: colors.primary,
    borderRadius: radii.field,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: layout.minTouch,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    flexShrink: 0,
  },
  quickAddBtnText: { ...type.small, color: colors.surface, fontWeight: '700' },
  quickAddDetails: { gap: 2 },
  quickAddDose: { ...type.small, color: colors.body },
  quickAddNotes: { ...type.caption, color: colors.muted },
  howToCard: {
    backgroundColor: colors.softBlue,
    borderRadius: radii.base,
    padding: spacing.md,
    gap: spacing.xs,
  },
  howToTitle: { ...type.label, color: colors.primary, fontWeight: '700' },
  howToItem: { ...type.small, color: colors.body },
  howToTaken: { fontWeight: '700', color: colors.primary },
  loadingBox: { padding: spacing.xxl, alignItems: 'center', gap: spacing.md },
  loadingText: { ...type.body, color: colors.muted },
  listSectionTitle: { ...type.section, color: colors.title, marginTop: spacing.md },
  emptyCard: { padding: spacing.xxl, alignItems: 'center', gap: spacing.md, marginTop: spacing.md },
  emptyTitle: { ...type.title, color: colors.title, textAlign: 'center' },
  emptyMessage: { ...type.body, color: colors.body, textAlign: 'center' },
  scrollListContent: { padding: spacing.lg, paddingBottom: 110, gap: spacing.md },
  footerStickyContainer: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  fabButton: { minHeight: 56, borderRadius: radii.button, overflow: 'hidden' },
  fabGradient: { borderRadius: radii.button, paddingVertical: spacing.md, alignItems: 'center' },
  fabContent: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  fabText: { ...type.label, color: colors.surface, fontWeight: '700' },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.5 },
});
