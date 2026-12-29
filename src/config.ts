import type { FaultlineConfig } from './types.js';

export function defineConfig(config: FaultlineConfig): FaultlineConfig {
  if (!config.project.trim()) throw new Error('Faultline requires a project name.');
  const bases = [config.baselineUrl, config.candidateUrl].map((value) => {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
      throw new Error('Use HTTP(S) base URLs without credentials, query strings or fragments.');
    }
    return url;
  });
  if (!Number.isSafeInteger(config.stabilityRuns) || config.stabilityRuns < 1) {
    throw new Error('stabilityRuns must be at least 1.');
  }

  const checks = [...config.browser, ...config.api];
  for (const check of checks) {
    if (!/^[a-zA-Z0-9_-][a-zA-Z0-9._-]{0,119}$/.test(check.id)) {
      throw new Error('Use short, filename-safe check ids.');
    }
    for (const base of bases) {
      const target = new URL(check.path, base);
      if (target.origin !== base.origin || target.username || target.password) {
        throw new Error('Check paths must stay on each configured origin.');
      }
    }
  }
  const ids = checks.map((check) => check.id);
  if (new Set(ids).size !== ids.length) throw new Error('Check ids must be unique.');

  return config;
}
