const { getReleaseSettings } = require('./config/release.cjs');

module.exports = ({ config }) => {
  const production = process.env.EAS_BUILD_PROFILE === 'production' || process.env.INFOVIDA_RELEASE_CHECK === '1';
  const settings = getReleaseSettings(process.env, production);
  return {
    ...config,
    android: { ...config.android, package: settings.androidPackage, allowBackup: false },
    extra: {
      ...config.extra,
      privacy: {
        policyUrl: settings.policyUrl,
        controller: settings.controller,
        contactEmail: settings.contactEmail,
      },
    },
  };
};
