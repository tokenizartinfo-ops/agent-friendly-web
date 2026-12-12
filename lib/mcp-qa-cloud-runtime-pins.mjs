import {QA_CLOUD_CLOSED_PINS as historical} from './mcp-qa-cloud-closed-pins.mjs';

// R2 binds the original file by its exact Git blob. Restoring a version
// changes only the active deployment, never the archived version or bytes.
export const QA_CLOUD_CLOSED_PINS=Object.freeze({
 ...historical,
 // Worker version 41 remains the immutable R2 source. The deployment
 // target is its exact closed clone 49 (run 41278724095), checked after
 // recovery 9cdbfacc. Never pick the latest version by label.
 qaClosed:Object.freeze({...historical.qaClosed,id:'eb3e7c6b-374a-4567-af5c-ffe0fe656702'}),
 canary:Object.freeze({...historical.canary,deploymentId:'e31e83e6-193c-4b77-a2a7-ae975c4e91e7'})
});
