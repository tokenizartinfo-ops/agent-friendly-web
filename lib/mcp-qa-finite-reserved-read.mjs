import {interruptedAuthorizationCleanupCopies} from './mcp-qa-finite-retired-upload.mjs';
import {classifySpentRevocation} from './mcp-qa-finite-revocation-check.mjs';
import {qualifyFiniteOwnerConnectionPair} from './mcp-qa-finite-owner-approved-ticket-facts.mjs';
import {initialHash as hash} from './mcp-qa-finite-initial-material-records.mjs';
import {decodeFinitePreparationIssuerRecord as issuer,FINITE_PREPARATION_ISSUER_PREFIX as I} from './mcp-qa-finite-preparation-issuer-records.mjs';
import {finiteOwnerSdkCleanupCorrelation,decodeFiniteOwnerIssuerProvenanceRecord as sdk,FINITE_OWNER_ISSUER_PROVENANCE_PREFIX as S} from './mcp-qa-finite-owner-issuer-provenance-records.mjs';
import {requireFiniteCloseOnlyFence,requireInterruptedAuthorizationFence} from './mcp-qa-finite-terminal-fence.mjs';
import {decodeFinitePreparationRecord,hashFiniteOwnerEvidence} from './mcp-qa-finite-preparation-records.mjs';
import {exchangedRead262,unacknowledgedConsent260,revokedRead254,revokedRead247,consumedRead230,expiredRead226,isSealedConsent,reservedReadHistory,interruptedAuthorizationHistory} from './mcp-qa-finite-independent-history.mjs';

const fail=()=>{throw Error('Closed reservation history unavailable');};
// Keep the digest private to the frozen fence returned by this primary
// read. It must not become part of the original canonical fence hash.
const consentDigests=new WeakMap();
// Bind the primary grant to this exact frozen barrier. Keep the row out
// of the historical fence digest, diagnostics and all external receipts.
const revokedGrants=new WeakMap();
const grantColumns=['id','user_id','client_id','project_id','resource','scopes_json','created_at','expires_at','revoked_at','exchanged_at'];
// KV may scan expired entries without returning live keys. Request a
// bounded batch per page, keeping the four-call cap per prefix and the
// original lease. Only keys.length is needed, never names or metadata.
const ownerKeyPageSize=100;
async function confirmEmptyOwnerKeys(env,subject,check,mark){
 if(typeof subject!=='string'||!subject||subject.length>254||subject.includes(':')||subject.trim()!==subject)fail();
 const kv=env?.AFW_FINITE_OWNER_OAUTH_KV,list=kv?.list;
 if(typeof list!=='function')fail();
 for(const kind of ['grant','token']){
  const phase=kind==='grant'?'actor_previous_grant':'actor_previous_token';
  const prefix=kind+':'+subject+':',seen=new Set();
  const bound=()=>{
   if(env.AFW_FINITE_OWNER_OAUTH_KV!==kv||kv.list!==list){mark(phase+'_binding');fail();}
  };
  // Expired or deleted keys may leave a nonterminal page empty.
  // Only continue an empty page on this exact binding and prefix. Never
  // retry a request or emit a cursor, a subject or a key in diagnostics.
  let cursor;
  for(let page=1;;page++){
   mark(phase+'_list');
   bound();check();
   const query={prefix,limit:ownerKeyPageSize};
   if(cursor!==undefined)query.cursor=cursor;
   const result=await Reflect.apply(list,kv,[query]);
   bound();check();
   mark(phase+'_page');
   const keys=result?.keys,complete=result?.list_complete;
   if(!Array.isArray(keys))fail();
   if(keys.length){mark(phase+'_present');fail();}
   const next=result.cursor;
   if(complete===true){
    mark(phase+'_cursor');
    if(next!==undefined&&next!=='')fail();
    break;
   }
   if(complete!==false||typeof next!=='string'||!next||next.length>1024||/[\s\x00-\x1f\x7f]/.test(next))fail();
   if(seen.has(next)){mark(phase+'_cursor');fail();}
   if(page>=4){mark(phase+'_budget');fail();}
   seen.add(next);cursor=next;
  }
 }
}

// One primary snapshot before the storage transaction. Never expose its
// identifiers in the receipt, and never perform network calls inside tx.
export async function readSpentReservationBarrier(db,check,p=reservedReadHistory,env,mark=()=>{}){
 const withConsent=isSealedConsent(p);
 if(!withConsent&&p!==reservedReadHistory&&p!==interruptedAuthorizationHistory)fail();
 check();
 const session=db.withSession('first-primary');
 const issued=p===exchangedRead262||p===revokedRead247||p===revokedRead254;
 const columns=issued?grantColumns.map(k=>',g.'+k+' AS issued_'+k).join(''):'';
 const grantJoin=issued?' LEFT JOIN delegated_access_grants g ON g.id=f.grant_id':'';
 const extra=withConsent?',c.handle_hash,c.user_id,c.kind,c.project_id,c.client_id,c.resource,c.scopes_json,c.expires_at,c.consumed_at':'';
 const join=withConsent?' LEFT JOIN delegated_consent_sessions c ON c.handle_hash=f.authorization_hash':'';
 const query=`SELECT preconnection_id,authorization_hash,grant_id,enrollment_hash,identity_hash,
 reserved_at,forward_until,cleanup_until,fence_request_id,fenced_at,
 (SELECT COUNT(*) FROM delegated_consent_sessions WHERE handle_hash=f.authorization_hash) AS consents,
 (SELECT COUNT(*) FROM delegated_access_grants WHERE id=f.grant_id) AS grants,
 (SELECT COUNT(*) FROM dossier_monitoring_consent_events WHERE grant_id=f.grant_id) AS events,
 (SELECT COUNT(*) FROM dossier_monitoring_owner_tickets WHERE grant_id=f.grant_id) AS tickets${extra}${columns}
 FROM finite_preparation_issuer_fences f${join}${grantJoin} WHERE f.reserved_at BETWEEN ? AND ? LIMIT 2`;
 const r=await session.prepare(query).bind(p.I0,p.alarmAt).all();
 check();
 if(!r?.success||!Array.isArray(r.results)||r.results.length!==1)fail();
 const {consents,grants,events,tickets,...row}=r.results[0];
 if(consents!==(withConsent?1:0)||grants!==(issued?1:0)||events!==0||tickets!==0||row.reserved_at!==p.reservedAt||
    row.fenced_at!==p.fencedAt||row.forward_until!==p.alarmAt||row.cleanup_until!==p.I0+1080000)fail();
 if(withConsent){
  const consent={};
  for(const k of ['handle_hash','user_id','kind','project_id','client_id','resource','scopes_json','expires_at','consumed_at']){
   if(typeof row[k]!=='string')fail();
   consent[k]=row[k];delete row[k];
  }
  if(consent.handle_hash!==row.authorization_hash||consent.consumed_at!==(issued||p===consumedRead230?p.consumedAt:'')||consent.kind!=='authorize'||
     consent.expires_at!==new Date(p.alarmAt).toISOString()||
     consent.scopes_json!=='["afw:project:read","afw:evidence:read"]')fail();
  if(issued){
   const grant={};
   for(const key of grantColumns){
    const alias='issued_'+key;
    if(typeof row[alias]!=='string')fail();
    grant[key]=row[alias];delete row[alias];
   }
   if(grant.id!==row.grant_id||grant.user_id!==consent.user_id||grant.project_id!==consent.project_id||
      grant.client_id!==consent.client_id||grant.resource!==consent.resource||
      grant.scopes_json!=='["afw:project:read"]'||grant.created_at!==consent.consumed_at||
      grant.expires_at!==consent.expires_at||grant.exchanged_at!==(p===exchangedRead262?p.exchangedAt:'')||grant.revoked_at!==p.revokedAt||
      !(row.fenced_at<=Date.parse(grant.revoked_at)&&Date.parse(grant.revoked_at)<row.cleanup_until))fail();
   if(Date.now()<=p.I0+1080000)fail();
   await confirmEmptyOwnerKeys(env,grant.user_id,check,mark);
   mark('actor_previous_barrier');
   revokedGrants.set(row,Object.freeze(grant));
  }
  consentDigests.set(row,hash('afw.finite-preparation-issuer-row.v1',consent));
 }
 return Object.freeze(row);
}

export async function reservedReadCopies({proof:p=reservedReadHistory,scan,archive,capsule:c,actorId,enrollment,pre,ticket,material,activation,barrier,recovery,retirement,mark=()=>{}}){
 mark('actor_archive_barrier');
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
 const withoutAck=p===unacknowledgedConsent260;
 if(withConsent&&!withoutAck)forward.push(['authorization:ack','Ack']);
 const exchanged=p===exchangedRead262,revoked=p===revokedRead247||exchanged,missingAck=p===revokedRead254;
 const consumed=revoked||missingAck||p===consumedRead230;
 // This predecessor must have the entire observed prefix, never a subset.
 if(consumed)forward.push(['consume:send','Send'],['consume:ack','Ack'],['grant:send','Send']);
 if(revoked)forward.push(['grant:ack','Ack']);
 if(revoked||missingAck)forward.push(['revoke_grant:send','Send'],['revoke_grant:ack','Ack']);
 const attempted=p===expiredRead226;
 mark('actor_archive_issuer');
 const [reservation,freeze,send,ack,open,opened,authorization,received,consume,consumedAck,grantSend,...tail]=await group(I,issuer,[['reservation','Reservation'],['freeze','Freeze'],['close_fence:send','Send'],['close_fence:ack','Ack'],...forward],'issuer',attempted?[['consume:send','Send']]:[]);
 // Require the exact key set, including both revocation records.
 const [grantAck,revoke,revokeAck]=missingAck?[null,...tail]:tail;
 const beforeApproval=[['root','Root'],['sdk_begin:send','SdkSend'],['sdk_begin:observed','SdkObserved']];
 const approval=[['sdk_approve:send','SdkSend'],['sdk_approve:observed','SdkObserved'],['grant','ExpectedGrant']];
 if(revoked)approval.push(['sdk_complete:send','SdkSend'],['sdk_complete:observed','SdkObserved']);
 if(exchanged)approval.push(['reference','SdkGrantReference']);
 mark('actor_archive_sdk');
 const [root,begin,observed,approve,approved,expectedGrant,complete,completed,reference]=await group(S,sdk,
  consumed?[...beforeApproval,...approval]:beforeApproval,'sdk',attempted?approval:[]);
 mark('actor_archive_identity');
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
 mark('actor_archive_fence');
 if(interrupted){
  requireInterruptedAuthorizationFence({reservation,freeze,send,ack,open,opened,authorization},barrier);
 }else requireFiniteCloseOnlyFence({reservation,freeze,operations:{close_fence:{send,ack}}},barrier);
 if(withConsent){
  mark('actor_archive_consent');
  const expected={handle_hash:i.authorizationHash,user_id:i.subject,kind:'authorize',project_id:i.projectId,
   client_id:i.clientId,resource:i.resource,scopes_json:JSON.stringify(i.requestedScopes),
   expires_at:i.consentExpiresAt,consumed_at:''};
  const digest=hash('afw.finite-preparation-issuer-row.v1',expected);
  // Compare the actual primary row with the exact reserved request.
  const current=consumed?hash('afw.finite-preparation-issuer-row.v1',{...expected,consumed_at:p.consumedAt}):digest;
  if(current!==consentDigests.get(barrier))fail();
  if(withoutAck){
   // Both exact journal prefixes and the closed fence were checked above.
   // Never reconstruct a missing ACK, create a link, or replay the POST.
   if(received||consumed||approve||(await scan('connection-authorization:',1)).size)fail();
   return copies;
  }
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
  mark('actor_archive_approval');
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
  mark('actor_archive_consumption');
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
  if(revoked||missingAck){
   mark('actor_archive_grant');
   const row=revokedGrants.get(barrier),g=expectedGrant;
   if(!row||g.grantId!==row.id||row.created_at!==g.createdAt||row.expires_at!==g.expiresAt||
      row.user_id!==i.subject||row.client_id!==i.clientId||row.project_id!==i.projectId||
      row.resource!==i.resource||row.scopes_json!==JSON.stringify(g.scopes))fail();
   const issued=hash('afw.finite-preparation-issuer-row.v1',{...row,revoked_at:'',exchanged_at:''});
   if(!missingAck&&(grantAck.sendHash!==grantSend.recordHash||grantAck.rowHash!==issued||grantAck.outcome!=='applied'||
      grantAck.observedAt<grantSend.issuedAt||grantAck.observedAt>=grantSend.deadline))fail();
   mark('actor_archive_revocation');
   // Issued grants require the first-primary
   // barrier, an empty owner KV and the original verified restore pair.
   const checked=classifySpentRevocation({reservation,send,ack,grant:g,row,revoke,revokeAck,
      C1:c.C1,recoveredAt:p.recoveredAt},p,exchanged?retirement:recovery);
   if(checked!=='V'&&checked!=='C')fail();
  }
  if(revoked){
   const g=expectedGrant;
   // The first and only connection belongs to this expired preconnection.
   // Validate both halves before archiving anything. A grant ID is not an SDK reference.
   mark('actor_archive_connection');
   const prefix='connection-preparation:'+id+':';
   const found=await scan(prefix,6);
   const take=(key,kind,label)=>{
    if(found.size!==5||!found.has(key))fail();
    const raw=found.get(key);
    copies.push([key,archive+'spent-'+label,raw]);
    return decodeFinitePreparationRecord(kind,raw);
   };
   const grant=take(prefix+'grant','GrantLink','grant-link');
   const relation=take(prefix+'connection','PreconnectionConnection','connection-link');
   const refs=await scan('owner-connection-ref:',2),refKey='owner-connection-ref:'+relation.connectionRef;
   if(refs.size!==1||!refs.has(refKey))fail();
   const connection=decodeFinitePreparationRecord('ConnectionRef',refs.get(refKey));
   copies.push([refKey,archive+'spent-connection-reference',refs.get(refKey)]);
   if(grant.preconnectionId!==id||grant.grantId!==i.grantId||grant.authorizationHash!==i.authorizationHash||
      grant.acceptedAt<grantAck.observedAt||relation.linkedAt>complete.issuedAt)fail();
   qualifyFiniteOwnerConnectionPair({source:{clientId:i.clientId,resource:i.resource,project:{projectId:i.projectId}},
    identity:i,pre,link:grant,grant:g,relation,connection,observedAt:complete.issuedAt});
   mark('actor_archive_completion');
   const correlationHash=finiteOwnerSdkCleanupCorrelation({root,expectedGrant:g,completeSend:complete,identity:i});
   if([begin.originalRequestId,approve.originalRequestId].includes(complete.originalRequestId)||completed.sendHash!==complete.recordHash||
      completed.observedAt<complete.issuedAt||completed.observedAt>=complete.deadline||
      completed.observedAt>=freeze.frozenAt||complete.deadline>c.C0)fail();
   if(exchanged){
    // Use the private reference only inside this proof. Never re-resolve a
    // selector or carry any authority from a historical SDK operation.
    const row=revokedGrants.get(barrier);
    if(reference.rootHash!==root.recordHash||reference.expectedGrantHash!==g.recordHash||
     reference.completeSendHash!==complete.recordHash||reference.completeObservedHash!==completed.recordHash||
     reference.correlationHash!==correlationHash||reference.createdAt<Math.floor(complete.issuedAt/1000)||
     reference.createdAt*1000>=complete.deadline||reference.observedAt<completed.observedAt||
     reference.observedAt>=complete.deadline||reference.observedAt>Date.parse(p.exchangedAt)||
     row.exchanged_at!==p.exchangedAt||row.revoked_at!==p.revokedAt||
     retirement?.plan?.recordHash!==p.planHash||retirement.restoreAck.deploymentId!==p.restoredId||
     retirement.restoration.receiptHash!==p.receiptHash||retirement.restoration.observedAt!==p.observedAt)fail();
    const requestHash=hash('afw.finite-owner-cleanup-sdk-request.v1',{
     identityHash:i.identityHash,selector:reference.sdkGrantId,subject:i.subject,correlationHash});
    // SDK cleanup must start after BOTH original facts. Never restamp the ACK.
    const after=Math.max(revokeAck.observedAt,Date.parse(row.revoked_at));
    copies.push(...interruptedAuthorizationCleanupCopies({...retirement,archive,capsule:c,actorId,enrollment,barrier},
     {status:'revoked',row},{requestHash,after}));
   }
  }
  copies.push([key,archive+'spent-authorization-link',raw]);
 }
 return copies;
}

// Preserve the exact fact used by the original cleanup. The primary row
// stays private, keyed by the same frozen barrier used for the issuer proof.
export function sealedConsentCleanupCopies(options){
 const row=revokedGrants.get(options.barrier);
 if(options.proof!==revokedRead254){
  if(row)fail();
  return interruptedAuthorizationCleanupCopies(options);
 }
 if(!row||row.revoked_at!==revokedRead254.revokedAt||row.exchanged_at!=='')fail();
 return interruptedAuthorizationCleanupCopies(options,{status:'revoked',row});
}
