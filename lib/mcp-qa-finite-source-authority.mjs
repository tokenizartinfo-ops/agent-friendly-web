import {FINITE_QA_CANDIDATE_SEED_PURPOSE} from './mcp-qa-finite-seed.mjs';
import {finiteInitialCustodyAt} from './mcp-qa-finite-initial-custody-profile.mjs';
import {qualifyFiniteSourcePackageProfiles,qualifyFiniteStagingPackageProfiles} from './mcp-qa-finite-profile.mjs';
import {createPrivateQaFiniteTrialNativePin} from './mcp-qa-finite-trial-control.mjs';
import {finiteHex as hex,finiteSame as same} from './mcp-finite-evidence.mjs';
export {qualifyFiniteSourcePackage,qualifyFiniteSourceRoleMetadata} from './mcp-qa-finite-profile.mjs';
const unavailable=()=>{throw Error('Finite source authority unavailable');};

// Source-approved expectation only. The bridge separately verifies the
// credential actually loaded by QA at the fixed account endpoint.
export function readFiniteNativeCustody(...args){
 if(args.length)unavailable();
 const at=Date.now(),profile=finiteInitialCustodyAt(at),{reader}=profile;
 if(!Number.isSafeInteger(reader.expiresAt)||reader.expiresAt<=at||profile.endAt>reader.expiresAt)unavailable();
 return Object.freeze({id:reader.id,tokenKind:'account',expiresAt:reader.expiresAt});
}

const compiledRevision=globalThis.__AFW_QA_SOURCE_REVISION__??'';
const compiledTree=globalThis.__AFW_FINITE_SOURCE_TREE__??'';

// The bridge still has to verify the loaded token and current provider
// deployment. The shared origin independently checks all five deployed roles.
export function qualifyFiniteNativeSourceContext({ctx,env,intentId,sourceRevision,seed}={}){
 if(!hex(compiledRevision,40)||!hex(compiledTree,40)||sourceRevision!==compiledRevision||!hex(intentId))unavailable();
 createPrivateQaFiniteTrialNativePin({ctx,env,sourceRevision});
 const receiver=env.AFW_FINITE_DOSSIER_REVIEW_RECEIVER;
 if(typeof receiver?.verifyChannel!=='function'||typeof receiver?.readReview!=='function')unavailable();
 if(seed===undefined)return;
 if(seed?.intentId!==intentId||seed.sourceRevision!==sourceRevision)unavailable();
 const qualify=seed.purpose===FINITE_QA_CANDIDATE_SEED_PURPOSE?qualifyFiniteStagingPackageProfiles:qualifyFiniteSourcePackageProfiles;
 const manifest=qualify({manifest:seed.manifest}),live=seed.qaPublication?.qaLive;
 if(manifest.sourceRevision!==sourceRevision||manifest.sourceTree!==compiledTree||!live||
    live.versionId!==env.AFW_QA_VERSION.id||!same(live.module,manifest.modules.qaLive.module)||
    !same(live.publicStatic,manifest.modules.qaLive.publicStatic))unavailable();
}
