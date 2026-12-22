# Contributing

## Quality rule

Every functional change needs a test. Use the smallest test level that proves the behavior:

- Pure functions: unit test.
- Components and screen states: React Native Testing Library test.
- Navigation, permissions, or native integration: Maestro flow in `.maestro/`.

Before opening a pull request, run:

```bash
npm run doctor
npm run validate
```

Expo Doctor is a separate compatibility check and may need network access; `validate` does not include it. CI runs quality and Expo compatibility in independent jobs and requires at least 70% global coverage. Increase this target over time; do not lower it to merge a change.

## Conventions

- Keep tests in `tests/` and use `.test.ts` or `.test.tsx` in the filename. Do not put test files in `app/`, because Expo Router treats that folder as application routes.
- Test observable behavior, accessibility, and user flows. Avoid testing internal implementation details.
- Use `testID` only when text, role, or accessibility label cannot identify an element in Maestro.
- Never commit `.env` files, credentials, signing certificates, or store keys.
- Keep pull requests small and focused. Explain the behavior change and the tests added.

## Project context

Before implementing, read [the continuity guide](docs/CONTINUIDADE.md) and [the PRD index](docs/prd/README.md). Update the relevant PRD and validation record with the delivered scope and remaining work.

## Manual Android validation during stabilization

E2E Android is manual. Before merging changes to navigation, permissions,
notifications, native integrations or native dependencies, run the workflow
on the PR branch and record the tested commit and result. Run it again on
the release commit before distribution. A passing quality job does not prove
that the Android app builds or that Maestro passes.

In GitHub: Actions → E2E Android → Run workflow → select the PR branch.
For Recompensas, select `feature/recompensas-revisadas-2026-12-21`. The workflow
checks out that selected ref; do not test main and report it as PR validation.
When using GitHub CLI:

```bash
gh workflow run e2e-android.yml --repo infovida/info-vida --ref feature/recompensas-revisadas-2026-12-21
```

See [the CI guide](docs/CI.md) for checks, pinned tools, and known limitations.
