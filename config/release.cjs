const EXAMPLE_PACKAGE = 'com.example.infovida';

function getReleaseSettings(env = process.env, production = false) {
  const settings = {
    androidPackage: (env.INFOVIDA_ANDROID_PACKAGE || EXAMPLE_PACKAGE).trim(),
    policyUrl: (env.EXPO_PUBLIC_PRIVACY_POLICY_URL || '').trim(),
    controller: (env.EXPO_PUBLIC_PRIVACY_CONTROLLER || '').trim(),
    contactEmail: (env.EXPO_PUBLIC_PRIVACY_CONTACT_EMAIL || '').trim(),
  };
  const errors = [];
  if (!/^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*){2,}$/.test(settings.androidPackage)) {
    errors.push('INFOVIDA_ANDROID_PACKAGE deve ser um identificador Android válido');
  }
  if (production) {
    if (/^(com\.example|com\.test|org\.example)(\.|$)/.test(settings.androidPackage)) {
      errors.push('INFOVIDA_ANDROID_PACKAGE deve ser definido pela equipe; identificadores de exemplo não podem ser publicados');
    }
    try {
      const url = new URL(settings.policyUrl);
      if (url.protocol !== 'https:' || url.username || url.password ||
          !url.hostname.includes('.') || /^(localhost|127\.|0\.|10\.|192\.168\.)/.test(url.hostname) ||
          /(^|\.)example\.(com|org|net)$/.test(url.hostname)) throw new Error();
    } catch {
      errors.push('EXPO_PUBLIC_PRIVACY_POLICY_URL deve apontar para a política hospedada em HTTPS público');
    }
    if (settings.controller.length < 3) errors.push('EXPO_PUBLIC_PRIVACY_CONTROLLER deve identificar o responsável pelo app');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.contactEmail) || /@example\.(com|org|net)$/i.test(settings.contactEmail)) {
      errors.push('EXPO_PUBLIC_PRIVACY_CONTACT_EMAIL deve informar o e-mail real de atendimento');
    }
  }
  if (errors.length) throw new Error(`Configuração de publicação incompleta:\n- ${errors.join('\n- ')}`);
  return settings;
}

module.exports = { getReleaseSettings };
