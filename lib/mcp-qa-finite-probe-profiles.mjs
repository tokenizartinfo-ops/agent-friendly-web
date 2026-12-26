import {finitePublicProfileTemplate,finitePublicStaticExpectation} from './mcp-qa-finite-profile.mjs';

// The closed reader needs the complete canary shape, but only the exports
// and computed public commitment from the QA template. Live roles use the
// original in-memory expectations. Only the closed build folds these values.
export function bootstrapShape(){
 return {exports:finitePublicProfileTemplate('qaLive').exports,publicStatic:finitePublicStaticExpectation('qaLive')};
}
export function connectionShape(){return finitePublicProfileTemplate('canaryLive');}
