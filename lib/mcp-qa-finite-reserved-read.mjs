import {initialHash as hash} from './mcp-qa-finite-initial-material-records.mjs';
import {decodeFinitePreparationIssuerRecord as issuer,FINITE_PREPARATION_ISSUER_PREFIX as I} from './mcp-qa-finite-preparation-issuer-records.mjs';
import {decodeFiniteOwnerIssuerProvenanceRecord as sdk,FINITE_OWNER_ISSUER_PROVENANCE_PREFIX as S} from './mcp-qa-finite-owner-issuer-provenance-records.mjs';
import {requireFiniteCloseOnlyFence,requireInterruptedAuthorizationFence} from './mcp-qa-finite-terminal-fence.mjs';
import {decodeFinitePreparationRecord,hashFiniteOwnerEvidence} from './mcp-qa-finite-preparation-records.mjs';
import {expiredConsentHistory,reservedReadHistory,interruptedAuthorizationHistory} from './mcp-qa-finite-independent-history.mjs';

const fail=()=>{throw Error('Closed reservation history unavailable');};
// Keep the digest private to the frozen fence returned by this primary
// read. It must not become part of the original canonical fence hash.
const unusedDigests=new WeakMap();
// One primary snapshot before the storage transaction. Never expose its
// identifiers in the receipt, and never perform network calls inside tx.
export async function readSpentReservationBarrier(db,check,p=reservedReadHistory){
 const expired=p===expiredConsentHistory;
 if(!expired&&p!==reservedReadHistory&&p!==interruptedAuthorizationHistory)fail();
 check();
 const session=db.withSession('first-primary');
 const extra=expired?',c.handle_hash,c.user_id,c.kind,c.project_id,c.client_id,c.resource,c.scopes_json,c.expires_at,c.consumed_at':'';
 const join=expired?' LEFT JOIN delegated_consent_sessions c ON c.handle_hash=f.authorization_hash':'';
 const query=`SELECT preconnection_id,authorization_hash,grant_id,enrollment_hash,identity_hash,
 reserved_at,forward_until,cleanup_until,fence_request_id,fenced_at,
 (SELECT COUNT(*) FROM delegated_consent_sessions WHERE handle_hash=f.authorization_hash) AS consents,
 (SELECT COUNT(*) FROM delegated_access_grants WHERE id=f.grant_id) AS grants,
 (SELECT COUNT(*) FROM dossier_monitoring_consent_events WHERE grant_id=f.grant_id) AS events,
 (SELECT COUNT(*) FROM dossier_monitoring_owner_tickets WHERE grant_id=f.grant_id) AS tickets${extra}
 FROM finite_preparation_issuer_fences f${join} WHERE reserved_at BETWEEN ? AND ? LIMIT 2`;
 const r=await session.prepare(query).bind(p.I0,p.alarmAt).all();
 check();
 if(!r?.success||!Array.isArray(r.results)||r.results.length!==1)fail();
 const {consents,grants,events,tickets,...row}=r.results[0];
 if(consents!==(expired?1:0)||[grants,events,tickets].some(n=>n!==0)||row.reserved_at!==p.reservedAt||
    row.fenced_at!==p.fencedAt||row.forward_until!==p.alarmAt||row.cleanup_until!==p.I0+1080000)fail();
 if(expired){
  const consent={};
  for(const k of ['handle_hash','user_id','kind','project_id','client_id','resource','scopes_json','expires_at','consumed_at']){
   if(typeof row[k]!=='string')fail();
   consent[k]=row[k];delete row[k];
  }
  if(consent.handle_hash!==row.authorization_hash||consent.consumed_at!==''||consent.kind!=='authorize'||
     consent.expires_at!==new Date(p.alarmAt).toISOString()||
     consent.scopes_json!=='["afw:project:read","afw:evidence:read"]')fail();
  unusedDigests.set(row,hash('afw.finite-preparation-issuer-row.v1',consent));
 }
 return Object.freeze(row);
}

export async function reservedReadCopies({proof:p=reservedReadHistory,scan,archive,capsule:c,actorId,enrollment,pre,ticket,material,activation,barrier}){
 const expired=p===expiredConsentHistory;
 const interrupted=expired||p===interruptedAuthorizationHistory;
 if(!interrupted&&p!==reservedReadHistory)fail();
 if(!barrier||unusedDigests.has(barrier)!==expired||barrier.reserved_at!==p.reservedAt||barrier.fenced_at!==p.fencedAt||!enrollment||c.capsuleHash!==p.capsuleHash||
    !expired&&(await scan('connection-authorization:',1)).size)fail();
 const id=c.preconnectionId,copies=[];
 async function group(prefix,decode,kinds,label){
  const rows=await scan(prefix,kinds.length+1);
  if(rows.size!==kinds.length)fail();
  return kinds.map(([suffix,kind])=>{
   const key=prefix+id+':'+suffix,raw=rows.get(key);
   if(typeof raw!=='string')fail();
   copies.push([key,archive+'spent-'+label+'-'+suffix,raw]);
   return decode(kind,raw);
  });
 }
 const forward=interrupted?[['open_fence:send','Send'],['open_fence:ack','Ack'],['authorization:send','Send']]:[];
 if(expired)forward.push(['authorization:ack','Ack']);
 const [reservation,freeze,send,ack,open,opened,authorization,received]=await group(I,issuer,[['reservation','Reservation'],['freeze','Freeze'],['close_fence:send','Send'],['close_fence:ack','Ack'],...forward],'issuer');
 const [root,begin,observed]=await group(S,sdk,[['root','Root'],['sdk_begin:send','SdkSend'],['sdk_begin:observed','SdkObserved']],'sdk');
 const i=reservation.identity,o=material.ownerSelection;
 for(const v of [i,root]){
  if(v.preconnectionId!==id||v.enrollmentHash!==enrollment.recordHash||
     v.capsuleHash!==p.capsuleHash||v.sourceRevision!==p.sourceRevision||v.actorId!==actorId||
     v.qaVersionId!==p.qaVersionId||v.I0!==p.I0||v.C0!==c.C0||v.C1!==c.C1)fail();
 }
 if(i.subject!==o.subject||i.projectId!==o.project.projectId||i.projectRevision!==o.project.revision||
    i.clientId!==o.clientId||i.resource!==o.resource||i.accessRealmHash!==pre.owner.accessRealmHash||
    Date.parse(i.consentExpiresAt)>pre.expiresAt||i.reservedAt!==p.reservedAt||reservation.issuedAt>=c.C0||
    root.mVersionId!==p.connectionVersionId||root.originalConnectionReceiptHash!==activation.receiptHash||
    root.createdAt<activation.completedAt||begin.operation!=='sdk_begin'||begin.rootHash!==root.recordHash||
    begin.originalRequestHash!==reservation.requestHash||begin.bindingHash!==reservation.requestHash||
    begin.issuedAt<root.createdAt||begin.deadline>c.C0||observed.sendHash!==begin.recordHash||
    observed.observedAt<begin.issuedAt||observed.observedAt>=begin.deadline||observed.observedAt>i.reservedAt||
    observed.resultHash!==hash('afw.finite-owner-sdk-begin-result.v1',{authorizationHash:i.authorizationHash,requestHash:reservation.requestHash})||
    freeze.frozenAt<c.C0||ack.observedAt>=c.C1)fail();
 if(interrupted){
  requireInterruptedAuthorizationFence({reservation,freeze,send,ack,open,opened,authorization},barrier);
 }else requireFiniteCloseOnlyFence({reservation,freeze,operations:{close_fence:{send,ack}}},barrier);
 if(expired){
  const expected={handle_hash:i.authorizationHash,user_id:i.subject,kind:'authorize',project_id:i.projectId,
   client_id:i.clientId,resource:i.resource,scopes_json:JSON.stringify(i.requestedScopes),
   expires_at:i.consentExpiresAt,consumed_at:''};
  const digest=hash('afw.finite-preparation-issuer-row.v1',expected);
  if(digest!==unusedDigests.get(barrier))fail();
  if(received.sendHash!==authorization.recordHash||received.rowHash!==digest||received.outcome!=='applied'||
     received.observedAt<authorization.issuedAt||received.observedAt>=authorization.deadline)fail();
  const links=await scan('connection-authorization:',2),key='connection-authorization:'+i.authorizationHash;
  if(links.size!==1||!links.has(key)||!ticket?.projectRef)fail();
  const raw=links.get(key),link=decodeFinitePreparationRecord('AuthorizationLink',raw);
  if(link.preconnectionId!==id||link.authorizationHash!==i.authorizationHash||
     link.subjectHash!==hashFiniteOwnerEvidence('subject',{accessRealmHash:i.accessRealmHash,subject:i.subject})||
     link.sourceRevision!==p.sourceRevision||link.projectRef!==ticket.projectRef||link.clientId!==i.clientId||
     link.resource!==i.resource||link.issuedAt<received.observedAt||link.expiresAt!==c.C0)fail();
  copies.push([key,archive+'spent-authorization-link',raw]);
 }
 return copies;
}
