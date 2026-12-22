import type { RealNewsCategory } from '../../domain/news';
import { useRef, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { GradientButton } from '../../components/controls';
import { InlineNotice } from '../../components/feedback';
import { SurfaceCard } from '../../components/layout';
import { colors, type } from '../../theme/tokens';
import { useOptionalProfile } from '../profile/ProfileProvider';

export function ArticleReadAction({ articleId, verifyAvailable }: {
  articleId: string;
  verifyAvailable: () => Promise<RealNewsCategory>;
}) {
  const profile = useOptionalProfile();
  const pending = useRef(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();

  if (!profile) return null;
  if (profile.status === 'loading') return <InlineNotice message="Carregando seu registro de leituras…" />;
  if (profile.status === 'error') return <SurfaceCard>
    <InlineNotice tone="error" message="Não foi possível carregar seu registro de leituras. Os dados salvos foram preservados." />
    <GradientButton label="Tentar carregar leituras" variant="secondary" onPress={() => { void profile.reload(); }} />
  </SurfaceCard>;

  const recorded = profile.readArticleIds.includes(articleId);
  const mark = async () => {
    if (pending.current || recorded) return;
    pending.current = true;
    setSaving(true);
    setError(undefined);
    try {
      const categoryId = await verifyAvailable();
      await profile.markArticleRead(articleId, categoryId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível registrar esta leitura. Tente novamente.');
    } finally {
      pending.current = false;
      setSaving(false);
    }
  };

  return <SurfaceCard>
    <Text accessibilityRole="header" style={styles.title}>Sua leitura</Text>
    {recorded
      ? <InlineNotice tone="success" message="Notícia marcada como lida neste aparelho." />
      : <>
        <Text style={styles.body}>Leu a notícia na fonte? Marque como lida para acompanhar suas leituras no Perfil.</Text>
        {error && <InlineNotice tone="error" message={error} />}
        <GradientButton label="Marcar como lida" icon="check" loading={saving} onPress={() => { void mark(); }} />
      </>}
  </SurfaceCard>;
}

const styles = StyleSheet.create({
  title: { ...type.section, color: colors.title },
  body: { ...type.body, color: colors.body },
});
