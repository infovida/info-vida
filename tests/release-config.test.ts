import type { ExpoConfig } from 'expo/config';

type Settings = { androidPackage: string; policyUrl: string; controller: string; contactEmail: string };
const { getReleaseSettings } = jest.requireActual<{
  getReleaseSettings: (env: Record<string, string>, production?: boolean) => Settings;
}>('../config/release.cjs');
const configure = jest.requireActual<(context: { config: ExpoConfig }) => ExpoConfig>('../app.config.js');
const valid = {
  INFOVIDA_ANDROID_PACKAGE: 'br.edu.equipe.infovida',
  EXPO_PUBLIC_PRIVACY_POLICY_URL: 'https://infovida.github.io/info-vida/privacy/',
  EXPO_PUBLIC_PRIVACY_CONTROLLER: 'Equipe responsável <InfoVida>',
  EXPO_PUBLIC_PRIVACY_CONTACT_EMAIL: 'privacidade@equipe.edu.br',
};

describe('configuração de publicação', () => {
  it('mantém desenvolvimento acessível e bloqueia produção sem dados definidos', () => {
    expect(getReleaseSettings({}).androidPackage).toBe('com.example.infovida');
    expect(() => getReleaseSettings({}, true)).toThrow('Configuração de publicação incompleta');
    for (const key of Object.keys(valid)) {
      const env = { ...valid, [key]: '' };
      expect(() => getReleaseSettings(env, true)).toThrow(key);
    }
  });

  it.each(['http://infovida.github.io/privacy', 'https://localhost/privacy', 'https://example.com/privacy', 'https://user:password@infovida.github.io/privacy'])('rejeita URL inadequada: %s', url => {
    expect(() => getReleaseSettings({ ...valid, EXPO_PUBLIC_PRIVACY_POLICY_URL: url }, true)).toThrow('EXPO_PUBLIC_PRIVACY_POLICY_URL');
  });

  it('propaga identidade e privacidade sem perder o projeto EAS e desabilita backup Android', () => {
    const previous = process.env;
    process.env = { ...previous, ...valid, INFOVIDA_RELEASE_CHECK: '1' };
    try {
      const result = configure({ config: {
        name: 'InfoVida', slug: 'infovida', extra: { eas: { projectId: 'existing-project' } },
      } });
      expect(result.android).toMatchObject({ package: valid.INFOVIDA_ANDROID_PACKAGE, allowBackup: false });
      expect(result.extra).toEqual({
        eas: { projectId: 'existing-project' },
        privacy: { policyUrl: valid.EXPO_PUBLIC_PRIVACY_POLICY_URL, controller: valid.EXPO_PUBLIC_PRIVACY_CONTROLLER, contactEmail: valid.EXPO_PUBLIC_PRIVACY_CONTACT_EMAIL },
      });
    } finally {
      process.env = previous;
    }
  });
});
