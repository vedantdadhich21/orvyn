import {describe, expect, test} from 'bun:test';

import {ATTRIBUTION_MARKER, buildProofData, verifyProofData} from './proof';

describe('attribution proof payload', () => {
  test('appends the ERC-8021 marker and Builder Code', () => {
    const data = buildProofData('ORVYN_APP_PROOF_V1|test', 'bc_c4zqoeov');
    expect(data.endsWith(ATTRIBUTION_MARKER.slice(2))).toBe(true);
    expect(verifyProofData(data)).toEqual({marker: true, codes: ['bc_c4zqoeov']});
  });

  test('rejects an invalid Builder Code', () => {
    expect(() => buildProofData('proof', 'not-a-code')).toThrow('Invalid Base Builder Code.');
  });
});
