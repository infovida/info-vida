import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import { Linking } from 'react-native';

import {
  EMERGENCY_CONTACTS,
  EMERGENCY_EDUCATIONAL_DISCLAIMER,
  FIRST_AID_TOPICS,
  formatDialerAccessibilityLabel,
  openEmergencyDialer,
  WARNING_SYMPTOMS,
} from '../src/domain/emergency';
import { EmergencyScreen } from '../src/features/emergency/EmergencyScreen';

describe('Emergência e Acesso a Contatos (PRD-012)', () => {
  describe('Domínio de Emergência', () => {
    it('disponibiliza a lista oficial de contatos de emergência (EM01)', () => {
      expect(EMERGENCY_CONTACTS).toHaveLength(4);
      expect(EMERGENCY_CONTACTS.map((c) => c.number)).toEqual(['192', '193', '190', '188']);
      expect(EMERGENCY_CONTACTS.map((c) => c.name)).toEqual(['SAMU', 'Bombeiros', 'Polícia', 'CVV']);
    });

    it('formata adequadamente o rótulo de acessibilidade do discador', () => {
      const label = formatDialerAccessibilityLabel('SAMU', '192');
      expect(label).toBe('Abrir discador: SAMU, 192');
    });

    it('abre o discador do sistema chamando Linking.openURL sem discagem direta (EM02)', async () => {
      const canOpenSpy = jest.spyOn(Linking, 'canOpenURL').mockResolvedValue(true as never);
      const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(true as never);

      const result = await openEmergencyDialer('192');

      expect(canOpenSpy).toHaveBeenCalledWith('tel:192');
      expect(openSpy).toHaveBeenCalledWith('tel:192');
      expect(result).toEqual({ success: true });

      canOpenSpy.mockRestore();
      openSpy.mockRestore();
    });

    it('trata falha graciosa caso o aparelho não possua aplicativo de telefone (EM03)', async () => {
      const canOpenSpy = jest.spyOn(Linking, 'canOpenURL').mockResolvedValue(false as never);

      const result = await openEmergencyDialer('192');

      expect(result.success).toBe(false);
      expect(result.error).toContain('Não foi possível abrir o discador neste aparelho');

      canOpenSpy.mockRestore();
    });

    it('mantém os tópicos de primeiros socorros marcados com status under_review (EM04)', () => {
      expect(FIRST_AID_TOPICS).toHaveLength(4);
      FIRST_AID_TOPICS.forEach((topic) => {
        expect(topic.status).toBe('under_review');
      });
    });

    it('contém orientações detalhadas de engasgo (Heimlich e RCP), queimadura, desmaio e convulsão', () => {
      const engasgo = FIRST_AID_TOPICS.find((t) => t.id === 'engasgo');
      expect(engasgo?.steps.some((s) => s.includes('Manobra de Heimlich'))).toBe(true);
      expect(engasgo?.steps.some((s) => s.includes('RCP'))).toBe(true);

      const queimadura = FIRST_AID_TOPICS.find((t) => t.id === 'queimadura');
      expect(queimadura?.steps.some((s) => s.includes('água corrente limpa e fria'))).toBe(true);

      const desmaio = FIRST_AID_TOPICS.find((t) => t.id === 'desmaio');
      expect(desmaio?.steps.some((s) => s.includes('30 cm do chão'))).toBe(true);

      const convulsao = FIRST_AID_TOPICS.find((t) => t.id === 'convulsao');
      expect(convulsao?.steps.some((s) => s.includes('NUNCA tente imobilizar'))).toBe(true);
    });

    it('disponibiliza os 6 sintomas de alerta conforme protótipo visual', () => {
      expect(WARNING_SYMPTOMS).toHaveLength(6);
      expect(WARNING_SYMPTOMS.map((s) => s.label)).toContain('Dor intensa no peito');
      expect(WARNING_SYMPTOMS.map((s) => s.label)).toContain('Dificuldade para respirar');
    });
  });

  describe('Apresentação de Emergência (EmergencyScreen)', () => {
    it('exibe todos os contatos aprovados, card Mantenha a Calma e aviso educativo sem exigir login/rede (EM01 & EM06)', async () => {
      const { getByText } = await render(<EmergencyScreen />);

      expect(getByText('Emergências')).toBeTruthy();
      expect(getByText('Ajuda rápida quando você precisa')).toBeTruthy();
      expect(getByText('Em caso de emergência grave, ligue imediatamente para o SAMU (192)')).toBeTruthy();

      expect(getByText('SAMU')).toBeTruthy();
      expect(getByText('Bombeiros')).toBeTruthy();
      expect(getByText('Polícia')).toBeTruthy();
      expect(getByText('CVV')).toBeTruthy();

      expect(getByText('Sintomas de Alerta')).toBeTruthy();
      expect(getByText('Dor intensa no peito')).toBeTruthy();

      expect(getByText('Mantenha a Calma')).toBeTruthy();
      expect(getByText(EMERGENCY_EDUCATIONAL_DISCLAIMER)).toBeTruthy();
    });

    it('aciona o discador ao tocar no botão do contato (EM02)', async () => {
      const canOpenSpy = jest.spyOn(Linking, 'canOpenURL').mockResolvedValue(true as never);
      const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(true as never);

      const { getByRole } = await render(<EmergencyScreen />);

      const samuButton = getByRole('button', { name: 'Abrir discador: SAMU, 192' });
      await fireEvent.press(samuButton);

      expect(canOpenSpy).toHaveBeenCalledWith('tel:192');
      expect(openSpy).toHaveBeenCalledWith('tel:192');

      canOpenSpy.mockRestore();
      openSpy.mockRestore();
    });

    it('exibe mensagem de aviso caso a abertura do discador falhe (EM03)', async () => {
      const canOpenSpy = jest.spyOn(Linking, 'canOpenURL').mockResolvedValue(false as never);

      const { getByRole, findByText } = await render(<EmergencyScreen />);

      const samuButton = getByRole('button', { name: 'Abrir discador: SAMU, 192' });
      await fireEvent.press(samuButton);

      expect(await findByText(/Não foi possível abrir o discador/i)).toBeTruthy();

      canOpenSpy.mockRestore();
    });

    it('expande e recolhe accordions de primeiros socorros exibindo aviso de conteúdo em revisão (EM04 & EM05)', async () => {
      const { getByRole, queryByText, getByText, getAllByText } = await render(<EmergencyScreen />);

      const accordionButton = getByRole('button', { name: 'Primeiros socorros: Engasgo' });
      expect(accordionButton.props.accessibilityState).toEqual({ expanded: false });

      expect(queryByText('Conteúdo em revisão')).toBeNull();

      await fireEvent.press(accordionButton);
      expect(accordionButton.props.accessibilityState).toEqual({ expanded: true });
      expect(getByText('Conteúdo em revisão')).toBeTruthy();
      expect(getAllByText(/Manobra de Heimlich/i).length).toBeGreaterThan(0);

      await fireEvent.press(accordionButton);
      expect(accordionButton.props.accessibilityState).toEqual({ expanded: false });
      expect(queryByText('Conteúdo em revisão')).toBeNull();
    });
  });
});
