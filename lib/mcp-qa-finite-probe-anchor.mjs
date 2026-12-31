import {exchangedRead272,exchangedRead265,exchangedRead262,revokedRead247} from './mcp-qa-finite-independent-history.mjs';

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
export function exchangedRevocationAnchor(){return projectExchange(exchangedRead272);}
// Only the existing historical verifier may compare a retired predecessor.
export function archivedExchange265Anchor(){return projectExchange(exchangedRead265);}
export function archivedExchangeAnchor(){return projectExchange(exchangedRead262);}
function projectExchange(proof){
 const {commandId,sourceRevision,qaVersionId,I0,entryHash,initialInstanceId,
  capsuleHash,reservedAt,alarmAt,consumedAt,exchangedAt,revokedAt,recoveredAt,fencedAt,restoredId,planHash,
  receiptHash,observedAt}=proof;
 return {commandId,sourceRevision,qaVersionId,I0,entryHash,initialInstanceId,
  capsuleHash,reservedAt,alarmAt,consumedAt,exchangedAt,revokedAt,recoveredAt,fencedAt,restoredId,planHash,
  receiptHash,observedAt};
}
