import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render } from '@testing-library/react-native';
import { Linking } from 'react-native';

import { EMERGENCY_CONTACTS, FIRST_AID_PENDING_MESSAGE, FIRST_AID_TOPICS, WARNING_REVIEW_NOTICE } from '../src/domain/emergency';
import { EmergencyContactCard } from '../src/features/emergency/EmergencyContactCard';
import { EmergencyScreen } from '../src/features/emergency/EmergencyScreen';
import { openEmergencyDialer } from '../src/services/emergencyDialer';

beforeEach(() => { jest.clearAllMocks(); });
afterEach(() => { jest.restoreAllMocks(); });

describe('Emergência — contatos e conteúdo editorial pendente', () => {
  it.each(EMERGENCY_CONTACTS)('abre somente o discador de $name com o número cadastrado', async contact => {
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    const canOpen = jest.spyOn(Linking, 'canOpenURL').mockResolvedValue(false);
    const screen = await render(<EmergencyScreen />);
    await fireEvent.press(screen.getByRole('button', { name: `Abrir discador: ${contact.name}, ${contact.number}` }));
    expect(open).toHaveBeenCalledTimes(1);
    expect(open).toHaveBeenCalledWith(`tel:${contact.number}`);
    // No package-visibility query is allowed to veto an otherwise capable dialer.
    expect(canOpen).not.toHaveBeenCalled();
  });

  it.each(['999', 'tel:192', '192#', ''])('recusa número fora do catálogo: %s', async number => {
    const open = jest.spyOn(Linking, 'openURL');
    expect((await openEmergencyDialer(number)).success).toBe(false);
    expect(open).not.toHaveBeenCalled();
  });

  it('mostra falha junto ao contato, mantém o número selecionável e permite tentar de novo', async () => {
    const open = jest.spyOn(Linking, 'openURL')
      .mockRejectedValueOnce(new Error('Sem aplicativo de telefone'))
      .mockResolvedValueOnce(undefined);
    const screen = await render(<EmergencyScreen />);
    const button = () => screen.getByRole('button', { name: 'Abrir discador: SAMU, 192' });
    await fireEvent.press(button());
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.getByText('192').props.selectable).toBe(true);
    expect(button().props.accessibilityState?.disabled).not.toBe(true);
    await fireEvent.press(button());
    expect(open).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('bloqueia toques repetidos enquanto o discador está abrindo', async () => {
    let resolve!: () => void;
    const pending = new Promise<void>(done => { resolve = done; });
    const open = jest.spyOn(Linking, 'openURL').mockReturnValueOnce(pending);
    const screen = await render(<EmergencyScreen />);
    const button = screen.getByRole('button', { name: 'Abrir discador: SAMU, 192' });
    try {
      await fireEvent.press(button);
      await fireEvent.press(button);
      expect(button.props.accessibilityState?.disabled).toBe(true);
      expect(open).toHaveBeenCalledTimes(1);
      await act(async () => resolve());
      expect(button.props.accessibilityState?.disabled).not.toBe(true);
    } finally { await act(async () => resolve()); }
  });

  it('mantém contato pendente indisponível e explica o motivo', async () => {
    const onCall = jest.fn();
    const screen = await render(<EmergencyContactCard contact={{ ...EMERGENCY_CONTACTS[0], status: 'pending' }} onCall={onCall} />);
    const button = screen.getByRole('button', { name: 'Abrir discador: SAMU, 192' });
    expect(button.props.accessibilityState?.disabled).toBe(true);
    await fireEvent.press(button);
    expect(onCall).not.toHaveBeenCalled();
    expect(screen.getByText('Contato em revisão. A abertura do discador ainda não está disponível.')).toBeTruthy();
  });

  it('preserva títulos e contatos offline sem publicar sintomas ou procedimentos ainda não revisados', async () => {
    const screen = await render(<EmergencyScreen />);
    expect(screen.getByRole('header', { name: 'Emergências' })).toBeTruthy();
    expect(screen.getByRole('header', { name: 'Contatos de Emergência' })).toBeTruthy();
    expect(screen.getByRole('header', { name: 'Mantenha a Calma' })).toBeTruthy();
    expect(screen.getByText(WARNING_REVIEW_NOTICE)).toBeTruthy();
    for (const topic of FIRST_AID_TOPICS) {
      expect(topic.status).toBe('under_review');
      expect(topic).not.toHaveProperty('steps');
      const button = screen.getByRole('button', { name: `Primeiros socorros: ${topic.title}` });
      await fireEvent.press(button);
      expect(button.props.accessibilityState.expanded).toBe(true);
      expect(screen.getByText(FIRST_AID_PENDING_MESSAGE)).toBeTruthy();
      expect(screen.queryByText(/Heimlich|RCP|30 cm|5 minutos|água corrente/i)).toBeNull();
    }
    expect(screen.queryByText('Dor intensa no peito')).toBeNull();
  });

  it('abre um tópico por vez e permite recolher com o mesmo controle', async () => {
    const screen = await render(<EmergencyScreen />);
    const first = screen.getByRole('button', { name: 'Primeiros socorros: Engasgo' });
    const second = screen.getByRole('button', { name: 'Primeiros socorros: Queimadura' });
    await fireEvent.press(first);
    await fireEvent.press(second);
    expect(first.props.accessibilityState.expanded).toBe(false);
    expect(second.props.accessibilityState.expanded).toBe(true);
    await fireEvent.press(second);
    expect(screen.queryByText(FIRST_AID_PENDING_MESSAGE)).toBeNull();
  });
});
