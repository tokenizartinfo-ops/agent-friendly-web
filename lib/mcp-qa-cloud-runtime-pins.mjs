import {QA_CLOUD_CLOSED_PINS as historical} from './mcp-qa-cloud-closed-pins.mjs';

// Never rewrite the Git blob pinned by R2. Use the independently verified
// serving copies only for runtime checks and new rollback plans.
export const QA_CLOUD_CLOSED_PINS=Object.freeze({
 ...historical,
 // R2 keeps version 41. The current closed target 249 is the exact
 // copy of 148 served by deployment cec4e20e. Each admission must
 // verify its bytes, configuration and active pointer independently.
 qaClosed:Object.freeze({...historical.qaClosed,id:'8870c16a-af50-42ee-abab-e55d71450ba8'}),
 // Closed version 267 after the automatic return from 272. The earlier
 // deployment of the same bytes is retired. Keep the exact pointer check.
 canary:Object.freeze({...historical.canary,id:'1ee314af-f5f1-464b-8303-e1149c39e988',deploymentId:'1cb2f741-4021-4f6a-aa33-4164a19255e2'})
});
