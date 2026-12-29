import {exchangedRead262,revokedRead247} from './mcp-qa-finite-independent-history.mjs';

// Keep the full predecessor list out of the closed reader. This projection
// contains no records, grant identifiers, issuer values or Access material.
export function revocationAnchor(){
 const {commandId,sourceRevision,qaVersionId,I0,entryHash,initialInstanceId,
  capsuleHash,reservedAt,alarmAt,consumedAt,revokedAt,recoveredAt,fencedAt,restoredId,planHash,stateHash}=revokedRead247;
 return {commandId,sourceRevision,qaVersionId,I0,entryHash,initialInstanceId,
  capsuleHash,reservedAt,alarmAt,consumedAt,revokedAt,recoveredAt,fencedAt,restoredId,planHash,stateHash};
}

// The reader gets only the public pin for the restored, exchanged grant.
// The writer independently selects the canonical object and primary row.
export function exchangedRevocationAnchor(){
 const {commandId,sourceRevision,qaVersionId,I0,entryHash,initialInstanceId,
  capsuleHash,reservedAt,alarmAt,consumedAt,exchangedAt,revokedAt,recoveredAt,fencedAt,restoredId,planHash,
  receiptHash,observedAt}=exchangedRead262;
 return {commandId,sourceRevision,qaVersionId,I0,entryHash,initialInstanceId,
  capsuleHash,reservedAt,alarmAt,consumedAt,exchangedAt,revokedAt,recoveredAt,fencedAt,restoredId,planHash,
  receiptHash,observedAt};
}
