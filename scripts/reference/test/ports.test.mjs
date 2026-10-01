// @ts-check
// The ports of the Reference Comparison's local servers, configurable like E2E_PORT.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { serverPorts } from '../compare.mjs';

describe('serverPorts', () => {
  it('uses 4331 and 4332 by default', () => {
    assert.deepEqual(serverPorts({}), { docs: 4331, storybook: 4332 });
  });

  it('takes REFERENCE_DOCS_PORT and REFERENCE_STORYBOOK_PORT', () => {
    assert.deepEqual(
      serverPorts({ REFERENCE_DOCS_PORT: '4391', REFERENCE_STORYBOOK_PORT: '4392' }),
      { docs: 4391, storybook: 4392 },
    );
  });

  it('rejects a value that is not a port', () => {
    assert.throws(() => serverPorts({ REFERENCE_DOCS_PORT: 'abc' }), /REFERENCE_DOCS_PORT/);
    assert.throws(() => serverPorts({ REFERENCE_STORYBOOK_PORT: '70000' }), /1-65535/);
  });

  it('rejects the same port for both servers', () => {
    assert.throws(() => serverPorts({ REFERENCE_DOCS_PORT: '4332' }), /must differ/);
  });
});
