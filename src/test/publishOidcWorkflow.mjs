/*
 * Copyright (c) 2026, Salesforce, Inc.
 * All rights reserved.
 * SPDX-License-Identifier: BSD-3-Clause
 * For full license text, see the LICENSE file in the repo root or https://opensource.org/licenses/BSD-3-Clause
 */

/*
 * Locks npm Trusted Publishing (OIDC) in .github/workflows/publish.yml.
 * npm exchanges the job's short-lived OIDC identity for publish rights, so the
 * workflow must not carry a stored token, and an npm too old to speak OIDC
 * must fail loudly before the upload instead of mid-publish.
 *
 * Assertions are string-level, matching publishAutoTriggerWorkflow.mjs.
 */

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, resolve} from 'node:path';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const publishWorkflow = readFileSync(
  resolve(repoRoot, '.github', 'workflows', 'publish.yml'),
  'utf8',
);

test('publish.yml grants the publish job id-token: write', () => {
  assert.match(
    publishWorkflow,
    /permissions:\n\s+contents: read\n\s+id-token: write/,
    'npm Trusted Publishing authenticates with the job OIDC token, which needs id-token: write',
  );
});

test('publish.yml carries no stored npm token', () => {
  assert.doesNotMatch(
    publishWorkflow,
    /NODE_AUTH_TOKEN/,
    'a token env var overrides OIDC and keeps a long-lived secret in play',
  );
  assert.doesNotMatch(
    publishWorkflow,
    /secrets\.NPM_TOKEN/,
    'the long-lived NPM_TOKEN secret must not be referenced',
  );
});

test('publish.yml does not configure setup-node with a registry-url', () => {
  assert.doesNotMatch(
    publishWorkflow,
    /registry-url/,
    'registry-url makes setup-node write an .npmrc that expects NODE_AUTH_TOKEN',
  );
});

test('publish.yml checks the npm version immediately before publishing', () => {
  const steps = publishWorkflow.split(/\n {6}- /);
  const publishIndex = steps.findIndex((step) =>
    step.startsWith('run: npm publish'),
  );
  assert.ok(publishIndex > 0, 'npm publish step is missing');
  const stepBeforePublish = steps[publishIndex - 1];
  assert.match(
    stepBeforePublish,
    /^name: Verify npm supports trusted publishing/,
    'the npm version check must be the step directly before npm publish',
  );
  assert.match(
    stepBeforePublish,
    /printf '%s\\n' 11\.5\.1 "\$NPM_VERSION" \| sort -C -V/,
    'the check must fail the step when npm is older than 11.5.1, the first version with trusted publishing',
  );
});
