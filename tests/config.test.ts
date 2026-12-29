import { describe, expect, it } from 'vitest';
import { defineConfig } from '../src/config.js';

const base = {
  project: 'Console',
  baselineUrl: 'https://baseline.example.com',
  candidateUrl: 'https://candidate.example.com',
  stabilityRuns: 2,
  browser: [],
  api: [],
};

describe('defineConfig', () => {
  it('accepts a valid suite', () => {
    expect(defineConfig(base)).toEqual(base);
  });

  it('keeps artifacts and requests within the configured locations', () => {
    const check = {
      id: 'ledger', title: 'Ledger', description: 'Ledger', path: '/ledger',
      severity: 'high' as const, maxDiffPercent: 1,
    };
    expect(() => defineConfig({ ...base, browser: [{ ...check, id: '../ledger' }] })).toThrow('filename-safe');
    expect(() => defineConfig({ ...base, browser: [{ ...check, path: '//other.example' }] })).toThrow('origin');
    expect(() => defineConfig({ ...base, baselineUrl: 'https://user:pass@example.com' })).toThrow('credentials');
    expect(() => defineConfig({ ...base, stabilityRuns: 1.5 })).toThrow('stabilityRuns');
  });

  it('rejects duplicate ids across browser and API checks', () => {
    expect(() => defineConfig({
      ...base,
      browser: [{ id: 'shared', title: 'Browser', description: 'Browser', path: '/', severity: 'high', maxDiffPercent: 1 }],
      api: [{ id: 'shared', title: 'API', description: 'API', path: '/api', severity: 'high', expectedStatus: 200 }],
    })).toThrow('Check ids must be unique.');
  });

  it('rejects an invalid stability run count', () => {
    expect(() => defineConfig({ ...base, stabilityRuns: 0 })).toThrow('stabilityRuns must be at least 1.');
  });
});
