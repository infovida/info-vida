import Constants from 'expo-constants';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { Linking } from 'react-native';

import { appRoutes } from './helpers/appRoutes';

jest.mock('expo-constants', () => {
  const actual = jest.requireActual('expo-constants');
  return {
    ...actual,
    __esModule: true,
    default: {
      ...actual.default,
      expoConfig: { name: 'InfoVida', slug: 'infovida', extra: {} },
    },
  };
});

describe('política de privacidade', () => {
  it.each(['/', '/profile'])('abre offline a partir de %s e retorna à origem', async initialUrl => {
    await renderRouter(appRoutes, { initialUrl });
    const link = await screen.findByRole('button', { name: 'Política de privacidade' });
    await fireEvent.press(link);
    await screen.findByRole('header', { name: 'Política de Privacidade do InfoVida' });
    expect(screen.getByText(/sem criptografia adicional implementada pelo InfoVida/)).toBeTruthy();
    expect(screen.getByText(/Limpar dados/)).toBeTruthy();
    expect(screen.getByText(/endereço IP e metadados técnicos/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Voltar' }));
    await screen.findByRole('button', { name: 'Política de privacidade' });
    expect(screen.queryByRole('header', { name: 'Política de Privacidade do InfoVida' })).toBeNull();
  });

  it('abre por link direto e oferece saída mesmo sem histórico', async () => {
    await renderRouter(appRoutes, { initialUrl: '/privacy' });
    await screen.findByRole('header', { name: 'Política de Privacidade do InfoVida' });
    await fireEvent.press(screen.getByRole('button', { name: 'Voltar' }));
    await screen.findByRole('button', { name: 'Começar' });
  });

  it('exibe contato configurado e preserva política legível quando o link externo falha', async () => {
    jest.replaceProperty(Constants, 'expoConfig', {
      name: 'InfoVida', slug: 'infovida', extra: { privacy: {
        controller: 'Equipe InfoVida', contactEmail: 'privacidade@equipe.edu.br',
        policyUrl: 'https://infovida.github.io/info-vida/privacy/',
      } },
    });
    const open = jest.spyOn(Linking, 'openURL').mockRejectedValue(new Error('No browser'));
    await renderRouter(appRoutes, { initialUrl: '/privacy' });
    await screen.findByText('privacidade@equipe.edu.br');
    await fireEvent.press(screen.getByRole('button', { name: 'Abrir política no navegador' }));
    expect(open).toHaveBeenCalledWith('https://infovida.github.io/info-vida/privacy/');
    await screen.findByText(/Não foi possível abrir o link/);
    expect(screen.getByRole('header', { name: 'Política de Privacidade do InfoVida' })).toBeTruthy();
    open.mockResolvedValue(undefined);
    await fireEvent.press(screen.getByRole('button', { name: 'Contato de privacidade' }));
    expect(open).toHaveBeenCalledWith('mailto:privacidade@equipe.edu.br');
  });
});
