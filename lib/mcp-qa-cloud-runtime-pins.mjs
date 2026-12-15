import {QA_CLOUD_CLOSED_PINS as historical} from './mcp-qa-cloud-closed-pins.mjs';

// R2 binds the original file by its exact Git blob. Restoring a version
// changes only the active deployment, never the archived version or bytes.
export const QA_CLOUD_CLOSED_PINS=Object.freeze({
 ...historical,
 // Version 41 stays pinned in R2. The closed target 148 is an exact
 // inactive copy of 49. Admission still requires the active pointer to
 // match before any upload. Never adopt a version by label or ordinal.
 // The initial alarm for 7746307911 restored version 166 at 19:13:14 UTC on Dec 15.
 // This pointer is for closed preflight. It cannot substitute for a journal receipt.
 qaClosed:Object.freeze({...historical.qaClosed,id:'1d9f5c04-f468-4455-9a5d-2659a5e68f9b'}),
 canary:Object.freeze({...historical.canary,deploymentId:'bdc220b5-e3d5-453c-8fca-e8fd6ac20877'})
});
