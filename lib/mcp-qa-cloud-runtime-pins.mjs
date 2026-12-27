import {QA_CLOUD_CLOSED_PINS as historical} from './mcp-qa-cloud-closed-pins.mjs';

// R2 binds the original file by its exact Git blob. Restoring a version
// changes only the active deployment, never the archived version or bytes.
export const QA_CLOUD_CLOSED_PINS=Object.freeze({
 ...historical,
 // R2 keeps version 41. The current closed target 249 is the exact
 // copy of 148 served by deployment cec4e20e. Each admission must
 // verify its bytes, configuration and active pointer independently.
 // Initial alarm after 8108299045 restored version 166 at 01:27:08 UTC on Dec 27.
 // This pointer is for closed preflight. It cannot substitute for a journal receipt.
 qaClosed:Object.freeze({...historical.qaClosed,id:'8870c16a-af50-42ee-abab-e55d71450ba8'}),
 canary:Object.freeze({...historical.canary,deploymentId:'e65ade49-363e-40d1-b872-b55b1377c44c'})
});
