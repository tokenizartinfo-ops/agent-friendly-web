import {initialHash as hash} from './mcp-qa-finite-initial-material-records.mjs';
import {decodeFinitePreparationIssuerRecord as issuer,FINITE_PREPARATION_ISSUER_PREFIX as I} from './mcp-qa-finite-preparation-issuer-records.mjs';
import {decodeFiniteOwnerIssuerProvenanceRecord as sdk,FINITE_OWNER_ISSUER_PROVENANCE_PREFIX as S} from './mcp-qa-finite-owner-issuer-provenance-records.mjs';
import {requireFiniteCloseOnlyFence,requireInterruptedAuthorizationFence} from './mcp-qa-finite-terminal-fence.mjs';
import {decodeFinitePreparationRecord,hashFiniteOwnerEvidence} from './mcp-qa-finite-preparation-records.mjs';
import {consumedRead230,expiredRead226,isSealedConsent,reservedReadHistory,interruptedAuthorizationHistory} from './mcp-qa-finite-independent-history.mjs';

const fail=()=>{throw Error('Closed reservation history unavailable');};
// Keep the digest private to the frozen fence returned by this primary
// read. It must not become part of the original canonical fence hash.
const consentDigests=new WeakMap();
// One primary snapshot before the storage transaction. Never expose its
// identifiers in the receipt, and never perform network calls inside tx.
export async function readSpentReservationBarrier(db,check,p=reservedReadHistory){
 const withConsent=isSealedConsent(p);
 if(!withConsent&&p!==reservedReadHistory&&p!==interruptedAuthorizationHistory)fail();
 check();
 const session=db.withSession('first-primary');
 const extra=withConsent?',c.handle_hash,c.user_id,c.kind,c.project_id,c.client_id,c.resource,c.scopes_json,c.expires_at,c.consumed_at':'';
 const join=withConsent?' LEFT JOIN delegated_consent_sessions c ON c.handle_hash=f.authorization_hash':'';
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
 if(consents!==(withConsent?1:0)||[grants,events,tickets].some(n=>n!==0)||row.reserved_at!==p.reservedAt||
    row.fenced_at!==p.fencedAt||row.forward_until!==p.alarmAt||row.cleanup_until!==p.I0+1080000)fail();
 if(withConsent){
  const consent={};
  for(const k of ['handle_hash','user_id','kind','project_id','client_id','resource','scopes_json','expires_at','consumed_at']){
   if(typeof row[k]!=='string')fail();
   consent[k]=row[k];delete row[k];
  }
  if(consent.handle_hash!==row.authorization_hash||consent.consumed_at!==(p===consumedRead230?p.consumedAt:'')||consent.kind!=='authorize'||
     consent.expires_at!==new Date(p.alarmAt).toISOString()||
     consent.scopes_json!=='["afw:project:read","afw:evidence:read"]')fail();
  consentDigests.set(row,hash('afw.finite-preparation-issuer-row.v1',consent));
 }
 return Object.freeze(row);
}

export async function reservedReadCopies({proof:p=reservedReadHistory,scan,archive,capsule:c,actorId,enrollment,pre,ticket,material,activation,barrier}){
 const withConsent=isSealedConsent(p);
 const interrupted=withConsent||p===interruptedAuthorizationHistory;
 if(!interrupted&&p!==reservedReadHistory)fail();
 if(!barrier||consentDigests.has(barrier)!==withConsent||barrier.reserved_at!==p.reservedAt||barrier.fenced_at!==p.fencedAt||!enrollment||c.capsuleHash!==p.capsuleHash||
    !withConsent&&(await scan('connection-authorization:',1)).size)fail();
 const id=c.preconnectionId,copies=[];
 async function group(prefix,decode,kinds,label,tail=[]){
  const rows=await scan(prefix,kinds.length+tail.length+1);
  // Only a contiguous prefix before consumption is eligible.
  if(rows.size>kinds.length)kinds=[...kinds,...tail.slice(0,rows.size-kinds.length)];
  if(rows.size!==kinds.length)fail();
  return kinds.map(([suffix,kind])=>{
   const key=prefix+id+':'+suffix,raw=rows.get(key);
   if(typeof raw!=='string')fail();
   copies.push([key,archive+'spent-'+label+'-'+suffix,raw]);
   return decode(kind,raw);
  });
 }
 const forward=interrupted?[['open_fence:send','Send'],['open_fence:ack','Ack'],['authorization:send','Send']]:[];
 if(withConsent)forward.push(['authorization:ack','Ack']);
 const consumed=p===consumedRead230;
 // This predecessor must have the entire observed prefix, never a subset.
 if(consumed)forward.push(['consume:send','Send'],['consume:ack','Ack'],['grant:send','Send']);
 const attempted=p===expiredRead226;
 const [reservation,freeze,send,ack,open,opened,authorization,received,consume,consumedAck,grantSend]=await group(I,issuer,[['reservation','Reservation'],['freeze','Freeze'],['close_fence:send','Send'],['close_fence:ack','Ack'],...forward],'issuer',attempted?[['consume:send','Send']]:[]);
 const beforeApproval=[['root','Root'],['sdk_begin:send','SdkSend'],['sdk_begin:observed','SdkObserved']];
 const approval=[['sdk_approve:send','SdkSend'],['sdk_approve:observed','SdkObserved'],['grant','ExpectedGrant']];
 const [root,begin,observed,approve,approved,expectedGrant]=await group(S,sdk,
  consumed?[...beforeApproval,...approval]:beforeApproval,'sdk',attempted?approval:[]);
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
 if(withConsent){
  const expected={handle_hash:i.authorizationHash,user_id:i.subject,kind:'authorize',project_id:i.projectId,
   client_id:i.clientId,resource:i.resource,scopes_json:JSON.stringify(i.requestedScopes),
   expires_at:i.consentExpiresAt,consumed_at:''};
  const digest=hash('afw.finite-preparation-issuer-row.v1',expected);
  // The authorization ACK was recorded before the single-use form was spent.
  const current=consumed?hash('afw.finite-preparation-issuer-row.v1',{...expected,consumed_at:p.consumedAt}):digest;
  if(current!==consentDigests.get(barrier))fail();
  if(received.sendHash!==authorization.recordHash||received.rowHash!==digest||received.outcome!=='applied'||
     received.observedAt<authorization.issuedAt||received.observedAt>=authorization.deadline)fail();
  const links=await scan('connection-authorization:',2),key='connection-authorization:'+i.authorizationHash;
  if(links.size!==1||!links.has(key)||!ticket?.projectRef)fail();
  const raw=links.get(key),link=decodeFinitePreparationRecord('AuthorizationLink',raw);
  if(link.preconnectionId!==id||link.authorizationHash!==i.authorizationHash||
     link.subjectHash!==hashFiniteOwnerEvidence('subject',{accessRealmHash:i.accessRealmHash,subject:i.subject})||
     link.sourceRevision!==p.sourceRevision||link.projectRef!==ticket.projectRef||link.clientId!==i.clientId||
     link.resource!==i.resource||link.issuedAt<received.observedAt||link.expiresAt!==c.C0)fail();
  // Never resume the interrupted POST. Archive only a project-read
  // prefix bound to the exact primary row and terminal fence.
  if(approve){
   const scopes=['afw:project:read'];
   if(approve.operation!=='sdk_approve'||approve.rootHash!==root.recordHash||
      approve.bindingHash!==i.authorizationHash||approve.originalRequestId===begin.originalRequestId||
      approve.originalRequestHash!==hash('afw.finite-owner-approved-form.v1',{authorizationHash:i.authorizationHash,scopes})||
      approve.issuedAt<link.issuedAt||approve.deadline>c.C0)fail();
   if(approved&&(approved.sendHash!==approve.recordHash||approved.observedAt<approve.issuedAt||
      approved.observedAt>=approve.deadline))fail();
   if(expectedGrant){
    const g=expectedGrant;
    if(!approved||g.rootHash!==root.recordHash||g.identityHash!==i.identityHash||
       g.reservationHash!==reservation.recordHash||g.authorizationHash!==i.authorizationHash||
       g.grantId!==i.grantId||g.approvedRequestHash!==approved.resultHash||
       JSON.stringify(g.scopes)!==JSON.stringify(scopes)||Date.parse(g.createdAt)<approved.observedAt||
       Date.parse(g.createdAt)>=approve.deadline||Date.parse(g.expiresAt)>Date.parse(i.consentExpiresAt))fail();
   }
  }
  if(consume&&(!expectedGrant||consume.operation!=='consume'||consume.identityHash!==i.identityHash||
     consume.reservationHash!==reservation.recordHash||consume.requestId!==null||
     consume.requestHash!==hash('afw.finite-owner-issuer-request.v1',{identityHash:i.identityHash,operation:'consume'})||
     consume.issuedAt<Date.parse(expectedGrant.createdAt)||consume.deadline>approve.deadline))fail();
  if(consumed){
   if(!expectedGrant||!consume||expectedGrant.createdAt!==p.consumedAt||
      consume.issuedAt>=Date.parse(expectedGrant.expiresAt))fail();
   if(consumedAck.sendHash!==consume.recordHash||consumedAck.outcome!=='applied'||consumedAck.rowHash!==current||
      consumedAck.observedAt<consume.issuedAt||consumedAck.observedAt>=consume.deadline)fail();
   if(grantSend.operation!=='grant'||grantSend.identityHash!==i.identityHash||grantSend.requestId!==null||
      grantSend.reservationHash!==reservation.recordHash||grantSend.issuedAt<consumedAck.observedAt||
      grantSend.deadline!==consume.deadline||
      grantSend.requestHash!==hash('afw.finite-owner-issuer-request.v1',{identityHash:i.identityHash,operation:'grant'}))fail();
  }
  copies.push([key,archive+'spent-authorization-link',raw]);
 }
 return copies;
}
