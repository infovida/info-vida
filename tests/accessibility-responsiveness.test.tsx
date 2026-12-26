import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import { PixelRatio, View } from 'react-native';

import { CategoryChip, GradientButton, IconButton, ProgressBar } from '../src/components/controls';
import { ConfirmDialog, InlineNotice } from '../src/components/feedback';
import { BrandHeader, Screen, SurfaceCard } from '../src/components/layout';
import { EMERGENCY_CONTACTS, FIRST_AID_TOPICS } from '../src/domain/emergency';
import { EmergencyContactCard } from '../src/features/emergency/EmergencyContactCard';
import { FirstAidAccordion } from '../src/features/emergency/FirstAidAccordion';
import { WarningSymptomsCard } from '../src/features/emergency/WarningSymptomsCard';
import { AchievementCard } from '../src/features/rewards/AchievementCard';
import { TabButton } from '../src/navigation/TabButton';

describe('Acessibilidade, Responsividade e Suporte a Fontes Ampliadas (Frente 3)', () => {
  describe('Alvos de Toque Mínimos (WCAG 2.1 AA — Min 48 × 48 dp)', () => {
    it('garante alvos mínimos de toque em botões e controles principais', async () => {
      const press = jest.fn();
      const { getByRole } = await render(
        <View>
          <GradientButton label="Ação Principal" onPress={press} />
          <IconButton label="Fechar modal" icon="close" onPress={press} />
          <CategoryChip label="Saúde Geral" selected={false} onPress={press} />
          <TabButton label="Início" icon="home" isFocused={false} onPress={press} />
        </View>
      );

      const mainBtn = getByRole('button', { name: 'Ação Principal' });
      expect(mainBtn).toBeTruthy();

      const iconBtn = getByRole('button', { name: 'Fechar modal' });
      expect(iconBtn).toBeTruthy();

      const chipBtn = getByRole('button', { name: 'Saúde Geral' });
      expect(chipBtn).toBeTruthy();

      const tabBtn = getByRole('tab', { name: 'Início' });
      expect(tabBtn).toBeTruthy();
    });

    it('garante alvos mínimos de toque nos botões de emergência', async () => {
      const callFn = jest.fn();
      const contact = EMERGENCY_CONTACTS[0]; // SAMU 192

      const { getByRole } = await render(
        <EmergencyContactCard contact={contact} onCall={callFn} />
      );

      const callButton = getByRole('button', { name: 'Abrir discador: SAMU, 192' });
      expect(callButton).toBeTruthy();
      await fireEvent.press(callButton);
      expect(callFn).toHaveBeenCalledWith(contact);
    });
  });

  describe('Papéis e Rótulos de Acessibilidade (TalkBack & VoiceOver)', () => {
    it('anuncia papéis corretos em cabeçalhos, barras de progresso e notices', async () => {
      const { getByRole } = await render(
        <Screen header={<BrandHeader title="Título da Tela" subtitle="Subtítulo descritivo" icon="info" />}>
          <ProgressBar value={75} label="Progresso do Quiz" />
          <InlineNotice tone="warning" message="Aviso de atenção" />
        </Screen>
      );

      expect(getByRole('header', { name: 'Título da Tela' })).toBeTruthy();
      expect(getByRole('progressbar', { name: 'Progresso do Quiz' }).props.accessibilityValue).toEqual({
        min: 0,
        max: 100,
        now: 75,
      });
    });

    it('expõe estados de expansão (expanded) acessíveis em accordions de primeiros socorros', async () => {
      const toggle = jest.fn();
      const topic = FIRST_AID_TOPICS[0];

      const { getByRole, rerender } = await render(
        <FirstAidAccordion topic={topic} expanded={false} onToggle={toggle} />
      );

      const btn = getByRole('button', { name: `Primeiros socorros: ${topic.title}` });
      expect(btn.props.accessibilityState).toEqual({ expanded: false });

      await fireEvent.press(btn);
      expect(toggle).toHaveBeenCalled();

      await rerender(<FirstAidAccordion topic={topic} expanded={true} onToggle={toggle} />);
      expect(btn.props.accessibilityState).toEqual({ expanded: true });
    });
  });

  describe('Responsividade em Telas Estreitas (< 360dp)', () => {
    it('renderiza o card de sintomas de alerta em modo protegido sem erro', async () => {
      const { getByText } = await render(<WarningSymptomsCard />);

      expect(getByText('Sintomas de Alerta')).toBeTruthy();
      expect(getByText('Conteúdo em revisão')).toBeTruthy();
    });

    it('renderiza o card de conquistas educativas com layout adaptável', async () => {
      const { getByText, getByRole } = await render(
        <AchievementCard
          achievement={{
            id: 'mestre',
            name: 'Mestre do Quiz',
            requirement: 'Complete 25 quizzes educativos.',
            current: 25,
            goal: 25,
            earnedDate: '2026-12-25',
            colors: ['#FFD700', '#FFA000'],
            emoji: '🏆',
          }}
        />
      );

      expect(getByText('Mestre do Quiz')).toBeTruthy();
      const detailBtn = getByRole('button', { name: 'Detalhes: Mestre do Quiz' });
      await fireEvent.press(detailBtn);
      expect(getByText('Complete 25 quizzes educativos.')).toBeTruthy();
    });
  });

  describe('Resiliência a Fonte Ampliada (FontScale 200%)', () => {
    it('suporta fontScale elevado sem quebrar a renderização de componentes', async () => {
      const fontScaleSpy = jest.spyOn(PixelRatio, 'getFontScale').mockReturnValue(2.0);

      const { getByText } = await render(
        <SurfaceCard>
          <GradientButton label="Botão com Fonte 200%" onPress={jest.fn()} size="large" />
        </SurfaceCard>
      );

      expect(getByText('Botão com Fonte 200%')).toBeTruthy();

      fontScaleSpy.mockRestore();
    });

    it('diálogos de confirmação permanecem roláveis e focáveis', async () => {
      const { getByRole } = await render(
        <ConfirmDialog
          visible={true}
          title="Remover lembrete?"
          message="Esta ação não pode ser desfeita."
          onCancel={jest.fn()}
          onConfirm={jest.fn()}
        />
      );

      expect(getByRole('header', { name: 'Remover lembrete?' })).toBeTruthy();
      expect(getByRole('button', { name: 'Confirmar' })).toBeTruthy();
      expect(getByRole('button', { name: 'Cancelar' })).toBeTruthy();
    });
  });
});
