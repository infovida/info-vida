import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import policy from '../../../content/privacy/policy.json';
import { GradientButton } from '../../components/controls';
import { InlineNotice } from '../../components/feedback';
import { BrandHeader, Screen, SurfaceCard } from '../../components/layout';
import { colors, spacing, type } from '../../theme/tokens';

export function PrivacyPolicyScreen() {
  const privacy = Constants.expoConfig?.extra?.privacy as {
    policyUrl?: string; controller?: string; contactEmail?: string;
  } | undefined;
  const [error, setError] = useState<string>();
  const insets = useSafeAreaInsets();
  const openLink = async (url: string) => {
    setError(undefined);
    try {
      await Linking.openURL(url);
    } catch {
      setError('Não foi possível abrir o link. O texto da política continua disponível nesta tela.');
    }
  };

  return <Screen header={<BrandHeader title="Privacidade" subtitle="Seus dados no InfoVida" icon="info" />}>
    <GradientButton label="Voltar" variant="secondary" onPress={() => {
      if (router.canGoBack()) router.back();
      else router.replace('/');
    }} />
    <Text accessibilityRole="header" style={styles.title}>{policy.title}</Text>
    <Text style={styles.body}>Atualizada em {policy.updatedAt}</Text>
    {policy.sections.map(section => <SurfaceCard key={section.title}>
      <Text accessibilityRole="header" style={styles.title}>{section.title}</Text>
      {section.paragraphs.map(paragraph => <Text key={paragraph} style={styles.body}>{paragraph}</Text>)}
    </SurfaceCard>)}
    <SurfaceCard>
      <Text accessibilityRole="header" style={styles.title}>Responsável e contato</Text>
      <Text selectable style={styles.body}>{privacy?.controller || 'Equipe de desenvolvimento do InfoVida'}</Text>
      {privacy?.contactEmail ? <>
        <Text selectable style={styles.body}>{privacy.contactEmail}</Text>
        <GradientButton label="Contato de privacidade" variant="secondary"
          onPress={() => { void openLink(`mailto:${privacy.contactEmail}`); }} />
      </> : <Text style={styles.body}>O contato de privacidade será informado na versão publicada.</Text>}
      {privacy?.policyUrl && <GradientButton label="Abrir política no navegador" variant="secondary"
        onPress={() => { void openLink(privacy.policyUrl!); }} />}
      {error && <InlineNotice tone="error" message={error} />}
    </SurfaceCard>
    <View style={{ height: insets.bottom + spacing.md }} />
  </Screen>;
}

const styles = StyleSheet.create({
  title: { ...type.section, color: colors.title },
  body: { ...type.body, color: colors.body },
});
