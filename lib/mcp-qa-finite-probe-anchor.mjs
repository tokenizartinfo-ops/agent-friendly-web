import {revokedRead247} from './mcp-qa-finite-independent-history.mjs';

// Keep the full predecessor list out of the closed reader. This projection
// contains no records, grant identifiers, issuer values or Access material.
export function revocationAnchor(){
 const {commandId,sourceRevision,qaVersionId,I0,entryHash,initialInstanceId,
  capsuleHash,reservedAt,alarmAt,consumedAt,revokedAt,recoveredAt,fencedAt,restoredId,planHash,stateHash}=revokedRead247;
 return {commandId,sourceRevision,qaVersionId,I0,entryHash,initialInstanceId,
  capsuleHash,reservedAt,alarmAt,consumedAt,revokedAt,recoveredAt,fencedAt,restoredId,planHash,stateHash};
}
