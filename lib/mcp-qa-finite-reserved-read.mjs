import {initialHash as hash} from './mcp-qa-finite-initial-material-records.mjs';
import {decodeFinitePreparationIssuerRecord as issuer,FINITE_PREPARATION_ISSUER_PREFIX as I} from './mcp-qa-finite-preparation-issuer-records.mjs';
import {decodeFiniteOwnerIssuerProvenanceRecord as sdk,FINITE_OWNER_ISSUER_PROVENANCE_PREFIX as S} from './mcp-qa-finite-owner-issuer-provenance-records.mjs';
import {requireFiniteCloseOnlyFence,requireInterruptedAuthorizationFence} from './mcp-qa-finite-terminal-fence.mjs';
import {reservedReadHistory,interruptedAuthorizationHistory} from './mcp-qa-finite-independent-history.mjs';

const fail=()=>{throw Error('Closed reservation history unavailable');};
// One primary snapshot before the storage transaction. Never expose its
// identifiers in the receipt, and never perform network calls inside tx.
export async function readSpentReservationBarrier(db,check,p=reservedReadHistory){
 if(p!==reservedReadHistory&&p!==interruptedAuthorizationHistory)fail();
 check();
 const session=db.withSession('first-primary');
 const query=`SELECT preconnection_id,authorization_hash,grant_id,enrollment_hash,identity_hash,
 reserved_at,forward_until,cleanup_until,fence_request_id,fenced_at,
 (SELECT COUNT(*) FROM delegated_consent_sessions WHERE handle_hash=f.authorization_hash) AS consents,
 (SELECT COUNT(*) FROM delegated_access_grants WHERE id=f.grant_id) AS grants,
 (SELECT COUNT(*) FROM dossier_monitoring_consent_events WHERE grant_id=f.grant_id) AS events,
 (SELECT COUNT(*) FROM dossier_monitoring_owner_tickets WHERE grant_id=f.grant_id) AS tickets
 FROM finite_preparation_issuer_fences f WHERE reserved_at BETWEEN ? AND ? LIMIT 2`;
 const r=await session.prepare(query).bind(p.I0,p.alarmAt).all();
 check();
 if(!r?.success||!Array.isArray(r.results)||r.results.length!==1)fail();
 const {consents,grants,events,tickets,...row}=r.results[0];
 if([consents,grants,events,tickets].some(n=>n!==0)||row.reserved_at!==p.reservedAt||
    row.fenced_at!==p.fencedAt||row.forward_until!==p.alarmAt||row.cleanup_until!==p.I0+1080000)fail();
 return Object.freeze(row);
}

export async function reservedReadCopies({proof:p=reservedReadHistory,scan,archive,capsule:c,actorId,enrollment,pre,material,activation,barrier}){
 const interrupted=p===interruptedAuthorizationHistory;
 if(!interrupted&&p!==reservedReadHistory)fail();
 if(!barrier||barrier.reserved_at!==p.reservedAt||barrier.fenced_at!==p.fencedAt||!enrollment||c.capsuleHash!==p.capsuleHash||
    (await scan('connection-authorization:',1)).size)fail();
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
 const [reservation,freeze,send,ack,open,opened,authorization]=await group(I,issuer,[['reservation','Reservation'],['freeze','Freeze'],['close_fence:send','Send'],['close_fence:ack','Ack'],...forward],'issuer');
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
 return copies;
}
