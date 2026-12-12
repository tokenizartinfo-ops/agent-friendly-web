import {QA_CLOUD_CLOSED_PINS as historical} from './mcp-qa-cloud-closed-pins.mjs';

// R2 binds the original file by its exact Git blob. Restoring a version
// changes only the active deployment, never the archived version or bytes.
export const QA_CLOUD_CLOSED_PINS=Object.freeze({
 ...historical,
 canary:Object.freeze({...historical.canary,deploymentId:'b5bbfb1b-ea1e-40f5-a69e-38419aad0671'})
});
