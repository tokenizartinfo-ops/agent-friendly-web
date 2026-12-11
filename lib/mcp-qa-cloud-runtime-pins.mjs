import {QA_CLOUD_CLOSED_PINS as historical} from './mcp-qa-cloud-closed-pins.mjs';

// R2 binds the original file by its exact Git blob. Restoring a version
// changes only the active deployment, never the archived version or bytes.
export const QA_CLOUD_CLOSED_PINS=Object.freeze({
 ...historical,
 canary:Object.freeze({...historical.canary,deploymentId:'629798fd-8d1e-47b8-8940-445f162230b3'})
});
