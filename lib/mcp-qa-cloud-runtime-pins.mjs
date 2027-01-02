import {QA_CLOUD_CLOSED_PINS as historical} from './mcp-qa-cloud-closed-pins.mjs';

// Never rewrite the Git blob pinned by R2. Use the independently verified
// serving copies only for runtime checks and new rollback plans.
export const QA_CLOUD_CLOSED_PINS=Object.freeze({
 ...historical,
 // R2 keeps version 41. Use the verified closed copy 348 of QA 249.
 // The earlier upload lacked explicit exports. Each admission must
 // verify its bytes, configuration and active pointer independently.
 qaClosed:Object.freeze({...historical.qaClosed,id:'4ec90347-6836-4467-ad62-53a4ed2eab38'}),
 // Closed version 267 after the automatic return from 276. The earlier
 // deployment of the same bytes is retired. Keep the exact pointer check.
 canary:Object.freeze({...historical.canary,id:'1ee314af-f5f1-464b-8303-e1149c39e988',deploymentId:'06c02625-8c27-4076-9d14-f17a1492c18e'})
});
