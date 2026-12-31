import {archivedExchange265Anchor,archivedExchangeAnchor,exchangedRevocationAnchor} from './mcp-qa-finite-probe-anchor.mjs';
import {initialHash as hash} from './mcp-qa-finite-initial-material-records.mjs';
import {decodeFinitePreparationIssuerRecord as issuer,FINITE_PREPARATION_ISSUER_PREFIX as I} from './mcp-qa-finite-preparation-issuer-records.mjs';
import {decodeFiniteOwnerIssuerProvenanceRecord as sdk,FINITE_OWNER_ISSUER_PROVENANCE_PREFIX as S} from './mcp-qa-finite-owner-issuer-provenance-records.mjs';

// A single bounded diagnostic fits the existing 40-character observation.
// V is the strict comparison. Neither diagnostic authorizes an effect.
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

// The caller selects a pinned, expired predecessor. A completed exchange
// also requires its exact restoration receipt. Missing evidence stays E.
// The issuer ACK binds the exact SQL result and send. Both stamps must
// independently be inside that request, just as for the terminal fence.
// A later, separately sealed restoration must cover both timelines.
// C can qualify preservation only. It cannot supply a lost alarm receipt.
export function classifySpentRevocation(input,p,recovery){
 const result=compareGrantRevocation(input);
 if(result!=='E'||!recovery||!p)return result;
 const {reservation:{identity:i},row,revoke,revokeAck,C1,recoveredAt}=input;
 const {restoreSend:s,restoreAck:a}=recovery;
 const observed=revokeAck.observedAt,at=Date.parse(row.revoked_at),restored=Date.parse(recoveredAt);
 if(!s||!a||![p.alarmAt,p.fencedAt,s.issuedAt,s.deadline,a.acknowledgedAt].every(Number.isSafeInteger)||
    !p.capsuleHash||!p.planHash||!p.restoredId||!s.recordHash||
    i.I0!==p.I0||i.C0!==p.alarmAt||i.C1!==C1||i.capsuleHash!==p.capsuleHash||
    i.qaVersionId!==p.qaVersionId||i.sourceRevision!==p.sourceRevision||i.reservedAt!==p.reservedAt||
    row.exchanged_at!==(p.exchangedAt??'')||row.scopes_json!=='["afw:project:read"]'||row.created_at!==p.consumedAt||
    row.revoked_at!==p.revokedAt||p.recoveredAt!==recoveredAt||
    s.planHash!==p.planHash||a.planHash!==p.planHash||a.deploymentId!==p.restoredId||
    a.sendHash!==s.recordHash)return result;
 if(row.exchanged_at!==''){
  // The SQL result and the issuer ACK must both precede the restore send.
  // Their order relative to each other cannot be inferred across clocks.
  const r=recovery.restoration,exchange=Date.parse(row.exchanged_at);
  const exact=[exchangedRevocationAnchor(),archivedExchange265Anchor(),archivedExchangeAnchor()].find(o=>o.commandId===p.commandId);
  if(!r||!exact||Object.entries(exact).some(([k,v])=>p[k]!==v)||
     r.planHash!==p.planHash||r.capsuleHash!==p.capsuleHash||r.receiptHash!==p.receiptHash||
     r.deploymentId!==p.restoredId||r.observedAt!==p.observedAt||
     !(Date.parse(p.consumedAt)<exchange&&exchange<p.alarmAt&&at<=s.issuedAt&&
       a.acknowledgedAt<=r.observedAt&&r.observedAt<C1))return result;
 }
 // E already requires the request, send, exact row and applied outcome.
 // Do not add skew allowances, shift any deadline or rewrite either time.
 return p.alarmAt<=p.fencedAt&&p.fencedAt<=at&&p.alarmAt<=revoke.issuedAt&&
  revoke.issuedAt<=observed&&observed<at&&at<revoke.deadline&&
  observed<=s.issuedAt&&s.issuedAt<=restored&&at<=restored&&restored<C1&&
  s.issuedAt<=a.acknowledgedAt&&at<=a.acknowledgedAt&&
  a.acknowledgedAt<s.deadline&&s.deadline<=C1?'C':result;
}

// Use the same read-only transaction's existing Map. No extra request, write,
// alarm, grant lookup or export of the issuer/SDK rows. The reconstruction
// is a prediction only. It does not consult D1 or authorize an archive.
export function inspectRevocation({rows,id,entry,proof:p,recovery}){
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
   revoked_at:p.revokedAt,exchanged_at:p.exchangedAt??''};
  return classifySpentRevocation({reservation,send,ack,grant,row,revoke:read('revoke_grant:send','Send'),
   revokeAck:read('revoke_grant:ack','Ack'),C1:i.C1,recoveredAt:p.recoveredAt},p,recovery);
 }catch{return 'K';}
}
