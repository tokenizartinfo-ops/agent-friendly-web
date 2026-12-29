import {QA_CLOUD_CLOSED_PINS as historical} from './mcp-qa-cloud-closed-pins.mjs';

// R2 binds the original file by its exact Git blob. Restoring a version
// changes only the active deployment, never the archived version or bytes.
export const QA_CLOUD_CLOSED_PINS=Object.freeze({
 ...historical,
 // R2 keeps version 41. The current closed target 249 is the exact
 // copy of 148 served by deployment cec4e20e. Each admission must
 // verify its bytes, configuration and active pointer independently.
 // Initial alarm after 8196975937 restored version 166 at 19:32:27 UTC on Dec 29.
 // This pointer is for closed preflight. It cannot substitute for a journal receipt.
 qaClosed:Object.freeze({...historical.qaClosed,id:'8870c16a-af50-42ee-abab-e55d71450ba8'}),
 canary:Object.freeze({...historical.canary,deploymentId:'1c8c5a92-a10b-4703-b49c-29d95b54fb37'})
});
