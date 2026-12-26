import {initialHash as hash} from './mcp-qa-finite-initial-material-records.mjs';
import {decodeFinitePreparationIssuerRecord as issuer,FINITE_PREPARATION_ISSUER_PREFIX as I} from './mcp-qa-finite-preparation-issuer-records.mjs';
import {decodeFiniteOwnerIssuerProvenanceRecord as sdk,FINITE_OWNER_ISSUER_PROVENANCE_PREFIX as S} from './mcp-qa-finite-owner-issuer-provenance-records.mjs';

// A single bounded diagnostic fits the existing 40-character observation.
// V means these comparisons matched. It is never a revocation or an admission.
// The writer must always provide its own freshly validated primary row.
export function compareGrantRevocation({reservation,send,ack,grant,row,revoke,revokeAck,C1,recoveredAt}){
 const i=reservation.identity,at=Date.parse(row.revoked_at),restored=Date.parse(recoveredAt);
 if(revoke.operation!=='revoke_grant'||revoke.requestId===send.requestId||
    revoke.reservationHash!==reservation.recordHash||revoke.identityHash!==i.identityHash)return 'B';
 const expectedGrant={scopes:grant.scopes,createdAt:grant.createdAt,expiresAt:grant.expiresAt};
 const request=hash('afw.finite-owner-cleanup-grant-request.v1',{
  identityHash:i.identityHash,barrierHash:ack.rowHash,expectedGrant});
 if(revoke.requestHash!==request)return 'Q';
 if(![at,restored,C1,ack.observedAt,revoke.issuedAt,revoke.deadline,revokeAck.observedAt].every(Number.isSafeInteger))return 'T';
 if(revoke.issuedAt<ack.observedAt)return 'F';
 if(revoke.issuedAt>at)return 'L';
 if(!(at<revoke.deadline&&revoke.deadline<=C1))return 'D';
 if(revokeAck.sendHash!==revoke.recordHash)return 'S';
 if(revokeAck.rowHash!==hash('afw.finite-preparation-issuer-row.v1',row))return 'H';
 if(revokeAck.outcome!=='applied')return 'A';
 if(revokeAck.observedAt<at)return 'E';
 if(revokeAck.observedAt>=revoke.deadline)return 'X';
 if(revokeAck.observedAt>restored)return 'R';
 return 'V';
}

// Use the same read-only transaction's existing Map. No extra request, write,
// alarm, grant lookup or export of the issuer/SDK rows. The reconstruction
// is only a prediction for the pinned, unexchanged predecessor.
export function inspectRevocation({rows,id,entry,proof:p}){
 if(!entry||!p||['commandId','sourceRevision','qaVersionId','I0','entryHash','initialInstanceId']
    .some(k=>entry[k]!==p[k]))return 'P';
 try{
  const read=(suffix,kind)=>issuer(kind,rows.get(I+id+':'+suffix));
  const reservation=read('reservation','Reservation'),i=reservation.identity;
  const grant=sdk('ExpectedGrant',rows.get(S+id+':grant'));
  const send=read('close_fence:send','Send'),ack=read('close_fence:ack','Ack');
  if(i.preconnectionId!==id||i.I0!==p.I0||i.sourceRevision!==p.sourceRevision||i.qaVersionId!==p.qaVersionId||
     i.capsuleHash!==p.capsuleHash||i.reservedAt!==p.reservedAt||i.C0!==p.alarmAt||
     grant.grantId!==i.grantId||grant.identityHash!==i.identityHash||grant.reservationHash!==reservation.recordHash||
     grant.authorizationHash!==i.authorizationHash||grant.createdAt!==p.consumedAt||
     grant.expiresAt!==new Date(i.C0).toISOString()||JSON.stringify(grant.scopes)!=='["afw:project:read"]'||
     send.operation!=='close_fence'||send.identityHash!==i.identityHash||send.reservationHash!==reservation.recordHash||
     ack.sendHash!==send.recordHash||ack.outcome!=='applied')return 'P';
  const row={id:i.grantId,user_id:i.subject,client_id:i.clientId,project_id:i.projectId,resource:i.resource,
   scopes_json:JSON.stringify(grant.scopes),created_at:grant.createdAt,expires_at:grant.expiresAt,
   revoked_at:p.revokedAt,exchanged_at:''};
  return compareGrantRevocation({reservation,send,ack,grant,row,revoke:read('revoke_grant:send','Send'),
   revokeAck:read('revoke_grant:ack','Ack'),C1:i.C1,recoveredAt:p.recoveredAt});
 }catch{return 'K';}
}
