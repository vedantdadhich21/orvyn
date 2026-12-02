import {concatHex, stringToHex, type Hex} from 'viem';

import {builderDataSuffix, parseBuilderCode, readAttribution} from './attribution';

export const ATTRIBUTION_MARKER = '0x80218021802180218021802180218021';

export function buildProofData(proof: string, builderCode: string): Hex {
  const code = parseBuilderCode(builderCode);
  if (!code) throw new Error('Invalid Base Builder Code.');
  return concatHex([stringToHex(proof), builderDataSuffix(code)]);
}

export function verifyProofData(data: Hex) {
  const attribution = readAttribution(data);
  const codes =
    attribution && 'codes' in attribution && attribution.codes
      ? [...attribution.codes]
      : attribution && 'appCode' in attribution && attribution.appCode
        ? [attribution.appCode]
        : [];
  return {
    marker: data.toLowerCase().endsWith(ATTRIBUTION_MARKER.slice(2)),
    codes,
  };
}
