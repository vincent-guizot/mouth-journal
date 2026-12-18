import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { resolveAppMode } from '../../src/config/env';

const root = path.resolve(__dirname, '../..');
const template = readFileSync(path.join(root, '.env.example'), 'utf8');

describe('Environment credential protection', () => {
  test('the committed template has no Google API key and requires local configuration', () => {
    assert.equal(/AIza[0-9A-Za-z_-]{35}/.test(template), false, 'Template must not contain a Google API key');
    const apiKey = template.match(/^EXPO_PUBLIC_FIREBASE_API_KEY=(.*)$/m)?.[1].trim();
    assert.equal(apiKey === '', true, 'Firebase API key must remain empty in the committed template');
    assert.equal(resolveAppMode({
      demoModeFlag: 'false',
      firebaseConfig: { apiKey, projectId: 'project', appId: 'app', storageBucket: 'bucket' },
    }), 'unconfigured');
  });

  test('Git ignores local environment files while keeping the example trackable', () => {
    const files = ['.env', '.env.local', '.env.production', '.env.production.local', '.env.test'];
    const ignored = execFileSync('git', ['check-ignore', '--no-index', '--stdin'], {
      cwd: root,
      input: [...files, '.env.example'].join('\n') + '\n',
      encoding: 'utf8',
    }).trim().split(/\r?\n/);
    assert.deepEqual(ignored, files);
  });
});
