import {readFinitePrivateSetupPrearmScope} from './mcp-qa-finite-policy-prearm-source.mjs';
import {readPrivateQaFiniteOwnerSdkGrant} from './mcp-qa-finite-owner-cleanup.mjs';
import {finiteOwnerSdkCleanupCorrelation} from './mcp-qa-finite-owner-issuer-provenance-records.mjs';
import {finiteOwnerCleanupScopeText,finiteOwnerCleanupScopeTextHash,sealFiniteOwnerCleanupScope,readFiniteOwnerCleanupScope,appendFiniteOwnerCleanupScope} from './mcp-qa-finite-owner-cleanup-scope.mjs';
import {qualifyFinitePrearmConfiguration} from './mcp-qa-finite-prearm-profile.mjs';
import {continuePrivateQaFiniteOwnerChoice,consumeFiniteOwnerStageAdmission,readPrivateQaFiniteOwnerPreparationFacts} from './mcp-qa-finite-owner-preparation.mjs';
import {adoptFiniteOwnerRequestStageWork} from './mcp-qa-finite-stage-work.mjs';
import {createFiniteFixedPolicyEngine,settleFiniteInactiveMiss} from './mcp-qa-finite-fixed-policy-engine.mjs';
import {prepareFinitePreparationEnrollmentWrite} from './mcp-qa-finite-preparation-enrollment-writer.mjs';
import {encodeFinitePreparationCleanupRecord as enrollmentEncode} from './mcp-qa-finite-preparation-cleanup-records.mjs';
import {finiteNativeMetadata as connectionMetadata,qualifyFiniteOwnerChoiceRequest,finiteNativeOriginalUrl as connectionUrl,finiteNativeBytes as connectionBytes} from './mcp-qa-finite-owner-native-wire.mjs';
import {readFiniteOwnerNoticeConsentBody} from './mcp-qa-finite-owner-notice-consent-body.mjs';
import {readFiniteOwnerNoticeGetMetadata,qualifyFiniteOwnerNoticeGetRequest,readFiniteOwnerNoticeConsentMetadata,qualifyFiniteOwnerNoticeConsentRequest} from './mcp-qa-finite-owner-notice-get-wire.mjs';
import {sealFinitePreparationNoticeRecord as noticeSeal} from './mcp-qa-finite-preparation-notice-records.mjs';

import {createFinitePreparationNoticeJournal as noticeJournal} from './mcp-qa-finite-preparation-notice-journal.mjs';
import {FINITE_PREPARATION_MONITORING_SCHEMA} from './mcp-qa-finite-preparation-issuer-store.mjs';
import {randomBytes} from 'node:crypto';
import {captureFinitePreparationIssuerContext} from './mcp-qa-finite-preparation-issuer-journal.mjs';
import {createFinitePreparationIssuerStore} from './mcp-qa-finite-preparation-issuer-store.mjs';
import {sealFinitePreparationIssuerRecord as issuerSeal,issuerScopes} from './mcp-qa-finite-preparation-issuer-records.mjs';
import {encodeFiniteOwnerIssuerProvenanceRecord as sdkEncode,FINITE_OWNER_SDK_OPERATIONS as sdkOperations} from './mcp-qa-finite-owner-issuer-provenance-records.mjs';
import {decodeFinitePreparationRecord as prepDecode,encodeFinitePreparationRecord as prepEncode} from './mcp-qa-finite-preparation-records.mjs';
import {qualifyFiniteOwnerApprovedTicket,finiteOwnerAuthorizationLink,finiteOwnerGrantLink,finiteOwnerPreconnectionConnection,finiteOwnerConnectionRef,qualifyFiniteOwnerConnectionPair} from './mcp-qa-finite-owner-approved-ticket-facts.mjs';
import {qualifyFiniteOwnerSdkBindingFacts} from './mcp-qa-finite-owner-sdk-binding-facts.mjs';
import {createFiniteOwnerIssuerProvenanceJournal as sdkJournal} from './mcp-qa-finite-owner-issuer-provenance-journal.mjs';
import {sealFiniteOwnerIssuerProvenanceRecord as sdkSeal} from './mcp-qa-finite-owner-issuer-provenance-records.mjs';
import {OAuthAuthorizationServer} from '@cloudflare/workers-oauth-provider';
import {observeFiniteOwnerRequestWork} from './mcp-qa-finite-stage-work.mjs';
import {verifyCloudflareAccessJwtWithExpiry} from './cloudflare-access-identity.mjs';
import {readFiniteOwnerOAuthMetadata,qualifyFiniteOwnerOAuthRequest,finiteNativeOperation,finiteNativeBytes,finiteNativePending as pending} from './mcp-qa-finite-owner-oauth-wire.mjs';
import {FINITE_PREPARATION_ISSUER_SCHEMA} from './mcp-qa-finite-preparation-issuer-store.mjs';
import {readPrivateQaFiniteInitialAnchors} from './mcp-qa-finite-initial-anchors.mjs';
import {decodeFiniteInitialUploadRecord as uploadRecord} from './mcp-qa-finite-initial-upload-records.mjs';
import {initialOwn as own} from './mcp-qa-finite-initial-material-records.mjs';
import {createFiniteOwnerPreparationStore} from './mcp-qa-finite-preparation-store.mjs';
import {createFinitePolicyEffectJournal} from './mcp-qa-finite-policy-journal.mjs';
import {createFinitePreparationIssuerJournal} from './mcp-qa-finite-preparation-issuer-journal.mjs';
import {decodeFinitePreparationCleanupRecord as enrollmentRecord} from './mcp-qa-finite-preparation-cleanup-records.mjs';
import {hashFinitePreparationRecord as prepHash,hashFinitePolicyEffectIdentity as effectIdentity,hashFiniteOwnerEvidence as evidence,hashFiniteOwnerPreparationProject as projectHash} from './mcp-qa-finite-preparation-records.mjs';
import {qualifyFiniteOwnerInstalledStage} from './mcp-qa-finite-owner-stage-facts.mjs';
import {qualifyFinitePreparationEnrollmentFacts} from './mcp-qa-finite-preparation-enrollment-facts.mjs';
import {qualifyFiniteConnectionProfile} from './mcp-qa-finite-connection-profile.mjs';
import {createHash} from 'node:crypto';
import {readFiniteOwnerRequestDeadline,readFiniteOwnerRequestContext} from './mcp-qa-finite-owner-preparation.mjs';
import {observeFiniteFactualReadWork,continueFiniteOwnerStageWork,retainFiniteOwnerStagePromise as retain} from './mcp-qa-finite-stage-work.mjs';
import {createFiniteInitialLease} from './mcp-qa-finite-initial-lease.mjs';
import {finiteInitialCapsuleBindingsHash} from './mcp-qa-finite-initial-capsule-records.mjs';
import {initialFields as fields,initialCanonical as canonical,initialHash as digest,initialHex as hex} from './mcp-qa-finite-initial-material-records.mjs';
import {readFiniteQaBootstrapSourceExpectations} from './mcp-qa-finite-bootstrap-source.mjs';
import {readPrivateQaFiniteCandidate} from './mcp-qa-finite-candidate-residency.mjs';
import {finitePublicProfileTemplate,projectFinitePublicConfiguration} from './mcp-qa-finite-profile.mjs';
import {finiteQaPointer,readFiniteQaProviderConfiguration} from './mcp-qa-finite-publication.mjs';
import {finiteCfEnvelope} from './mcp-qa-finite-custody.mjs';
import {qualifyFiniteInitialUploadedVersion,readFiniteCanaryProviderConfiguration} from './mcp-qa-finite-initial-upload-wire.mjs';
import {restorationConfigurationHash} from './mcp-restoration-configuration.mjs';
import {finiteActivationConfigurationHash} from './mcp-activation-observer.mjs';
import {createDelegatedProjectRepository} from './delegated-project-repository.mjs';
import {createDelegatedOAuthStore} from './delegated-oauth-store.mjs';
import {finiteOwnerCommandBy,finiteOwnerWindowAvailable,validateFiniteOwnerSource} from './mcp-qa-finite-preparation-records.mjs';

const ownerStages=['connection','notices','finite'];
function ownerStageConfiguration(stage,original,approval,pre,rows,capsule){
 const configuration=structuredClone(original),text=(name,value)=>{const b=configuration.bindings.find(b=>b.name===name);if(!b)fail();b.text=value;};
 if(stage==='connection'){text('AFW_DELEGATED_OAUTH_ENABLED','true');qualifyFiniteConnectionProfile({phase:'read_consent',metadata:configuration});}
 else if(stage==='notices'){
  if(!rows?.grant||!rows.connection||!rows.consent||!pre)fail();
  const startAt=approval.approvedAt,expiresAt=Math.min(startAt+600000,Date.parse(rows.grant.expires_at),rows.connection.expiresAt,pre.expiresAt,pre.owner.accessExpiresAt,approval.expiresAt,capsule.C0,Date.parse(rows.consent.expires_at));
  if(startAt>=expiresAt)fail();
  text('AFW_DELEGATED_OAUTH_ENABLED','true');text('AFW_DOSSIER_MONITORING_OWNER_ENABLED','true');
  text('AFW_DOSSIER_MONITORING_OWNER_POLICY',JSON.stringify({grantId:rows.grant.id,projectId:rows.grant.project_id,clientId:rows.grant.client_id,startAt,expiresAt}));
  qualifyFiniteConnectionProfile({phase:'notice_consent',metadata:configuration});
 }else if(stage==='finite')qualifyFinitePrearmConfiguration({metadata:configuration,originalConfiguration:original});else fail();
 return configuration;
}
const CF='https://api.cloudflare.com/client/v4/accounts/85d0d5dadac3341a564f22ce885e9eec';
const SLOT='afw-own-successor-closure-v1',QA='agent-friendly-web-independent-closure-qa',CANARY='agent-friendly-web-delegated-canary';
const iso=x=>typeof x==='string'&&Number.isSafeInteger(Date.parse(x))&&new Date(Date.parse(x)).toISOString()===x;
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const fail=()=>{throw Error('Finite owner phase context unavailable');};
const current=l=>{l.assertCurrent();if(l.signal.aborted)fail();};

/** UNMOUNTED factual entry. A genuine original incoming request lease is
 * or internally registered descendant is required, never browser data.
 * Retention confers no owner admission and preserves the original request.
 */
async function observeOwnerPhasePair(options,flow='owner-request',proofs=null,oauthRead=null,mark=null){
 let clock,onAbort,parentSignal;
 try{
  if(!['owner-request','native-setup'].includes(flow))fail();
  fields(options,['ctx','env','parent',...Object.hasOwn(options,'preconnectionId')?['preconnectionId']:[]]);
  const {ctx,env,parent}=options,requested=options.preconnectionId??null;
  fields(parent,['signal','assertCurrent']);
  const native=flow==='native-setup';
  const readBoundary=()=>native?readFinitePrivateSetupPrearmScope({ctx,env,parent}):readFiniteOwnerRequestContext(parent);
  const {root,deadline}=readBoundary();
  if(requested!==null&&!hex(requested))fail();
  const signal=parent.signal,assertCurrent=parent.assertCurrent;
  const storage=ctx?.storage,get=storage?.get,list=storage?.list,getAlarm=storage?.getAlarm,transaction=storage?.transaction,sync=storage?.sync;
  const actor=ctx?.id,toString=actor?.toString,self=env?.AFW_INDEPENDENT_CLOSURE,idFromName=self?.idFromName,namespaceGet=self?.get;
  const db=env?.RELEASE_DB,prepare=db?.prepare,withSession=db?.withSession,node=env?.AFW_RELEASE_EVENTS_NODE,nodeName=node?.idFromName,nodeString=node?.idFromString,nodeGet=node?.get;
  const metadata=env?.AFW_QA_VERSION,qaVersionId=metadata?.id,reader=env?.AFW_MCP_CLOSURE_READ_TOKEN,publisher=env?.AFW_MCP_CLOSURE_PUBLISH_TOKEN,fetcher=globalThis.fetch;
  if(!(signal instanceof AbortSignal)||[assertCurrent,get,list,getAlarm,transaction,sync,toString,idFromName,namespaceGet,prepare,withSession,nodeName,nodeString,nodeGet,fetcher].some(v=>typeof v!=='function')||db===env.DB||[reader,publisher].some(v=>typeof v!=='string'||!/^[-A-Za-z0-9_]{16,4096}$/.test(v)))fail();
  const alias=env?.AFW_FINITE_OWNER_OAUTH_KV,aliasGet=alias?.get,aliasPut=alias?.put,aliasDelete=alias?.delete,aliasList=alias?.list;
  if([aliasGet,aliasPut,aliasDelete,aliasList].some(v=>typeof v!=='function'))fail();
  const actorId=Reflect.apply(toString,actor,[]),expected=readFiniteQaBootstrapSourceExpectations(),resident=readPrivateQaFiniteCandidate();
  const qaNamespaceId=finitePublicProfileTemplate('qaLive').bindings.find(b=>b.name==='AFW_INDEPENDENT_CLOSURE').namespace_id;
  if(!hex(actorId)||Reflect.apply(idFromName,self,[SLOT]).toString()!==actorId||resident.sourceRevision!==expected.sourceRevision||resident.sourceTree!==expected.sourceTree)fail();
  const holders=()=>{
   const boundary=readBoundary();
   if(options.ctx!==ctx||options.env!==env||options.parent!==parent||(options.preconnectionId??null)!==requested||parent.signal!==signal||parent.assertCurrent!==assertCurrent||boundary.deadline!==deadline||boundary.root!==root||
    ctx.storage!==storage||storage.get!==get||storage.list!==list||storage.getAlarm!==getAlarm||storage.transaction!==transaction||storage.sync!==sync||ctx.id!==actor||actor.toString!==toString||Reflect.apply(toString,actor,[])!==actorId||
    env.AFW_FINITE_OWNER_OAUTH_KV!==alias||alias.get!==aliasGet||alias.put!==aliasPut||alias.delete!==aliasDelete||alias.list!==aliasList||env.AFW_INDEPENDENT_CLOSURE!==self||self.idFromName!==idFromName||self.get!==namespaceGet||Reflect.apply(idFromName,self,[SLOT]).toString()!==actorId||env.RELEASE_DB!==db||db.prepare!==prepare||db.withSession!==withSession||
    env.AFW_RELEASE_EVENTS_NODE!==node||node.idFromName!==nodeName||node.idFromString!==nodeString||node.get!==nodeGet||env.AFW_QA_VERSION!==metadata||metadata.id!==qaVersionId||
    env.AFW_MCP_CLOSURE_READ_TOKEN!==reader||env.AFW_MCP_CLOSURE_PUBLISH_TOKEN!==publisher||globalThis.fetch!==fetcher)fail();
  };
  // Narrow the original request deadline; do not reuse B1/A's expired technical
  // authority or manufacture a new incoming request window from this call.
  clock=createFiniteInitialLease(deadline,deadline,holders,fail);
  parentSignal=signal;onAbort=()=>clock.close();signal.addEventListener('abort',onAbort,{once:true});current(clock.lease);
  const collect=async()=>{
   const child=(work,version=false)=>(version?clock.readVersion:clock.child)(l=>retain(Promise.resolve().then(()=>{current(l);return work(l);})));
   const read=key=>child(()=>Reflect.apply(get,storage,[key]));
   const rows=(prefix,limit)=>child(()=>Reflect.apply(list,storage,[{prefix,limit}]));
   const request=(path,cap=65536,token=reader,freshId)=>child(async l=>{
    let response,stream;
    try{
     // Keep the actual fetch and body/cancellation lifecycle retained even if a
     // timeout wins. An aborted signal is never physical-settlement evidence.
     const issue=async()=>{response=await retain(fetcher(CF+path,{method:'GET',redirect:'manual',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',headers:{Authorization:'Bearer '+token,Accept:'application/json','Cache-Control':'no-cache'}}));current(l);};
     await issue();
     if(freshId!==undefined&&freshId===proofs?.inactiveAck&&token===reader&&cap===4500000&&
        path==='/workers/workers/'+CANARY+'/versions/'+freshId+'?include=modules'&&await settleFiniteInactiveMiss(response,l)){
      current(l);await issue();
     }
     const date=Date.parse(response?.headers?.get('date')??''),length=response?.headers?.get('content-length');
     if(!(response instanceof Response)||response.status!==200||response.redirected||!response.body||!Number.isSafeInteger(date)||Math.abs(Date.now()-date)>5000||
      !/^application\/json(?:\s*;|$)/i.test(response.headers.get('content-type')??'')||response.headers.has('age')&&response.headers.get('age')!=='0'||response.headers.has('retry-after')||response.headers.has('link')||
      ['HIT','STALE','REVALIDATED','UPDATING'].includes(response.headers.get('cf-cache-status')?.toUpperCase())||length!==null&&(!/^\d+$/.test(length)||Number(length)>cap))fail();
     l.headersReady?.();
     stream=response.body.getReader();const chunks=[];let size=0;
     for(;;){const part=await retain(stream.read());current(l);if(part.done)break;if(!(part.value instanceof Uint8Array)||(size+=part.value.length)>cap)fail();chunks.push(part.value);}
     if(length!==null&&Number(length)!==size)fail();
     return {value:JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks,size))),date};
    }finally{if(stream)await retain(stream.cancel()).catch(()=>{});else if(response?.body&&!response.body.locked)await retain(response.body.cancel()).catch(()=>{});}
   },openingGet&&token===reader&&cap===4500000&&(
    path==='/workers/workers/'+QA+'/versions/'+qaVersionId+'?include=modules'||
    path.startsWith('/workers/workers/'+CANARY+'/versions/')&&/^[0-9a-f-]{36}\?include=modules$/.test(path.split('/').at(-1))
   ));
   const select=(sql,args=[])=>child(async l=>{
    const session=Reflect.apply(withSession,db,['first-primary']),method=session?.prepare;
    if(typeof method!=='function'||!sql.startsWith('SELECT '))fail();
    const statement=Reflect.apply(method,session,[sql]),bind=statement?.bind;if(typeof bind!=='function')fail();
    const bound=Reflect.apply(bind,statement,args),first=bound?.first;if(typeof first!=='function')fail();
    const result=await retain(Reflect.apply(first,bound,[]));current(l);if(session.prepare!==method)fail();return result;
   });
   // Each factual ALL is the first statement of its own primary session.
   const selectAll=(sql,args,cap)=>child(async l=>{
    const session=Reflect.apply(withSession,db,['first-primary']),method=session?.prepare;
    if(typeof method!=='function')fail();
    const statement=Reflect.apply(method,session,[sql]),bind=statement?.bind;if(typeof bind!=='function')fail();
    const bound=Reflect.apply(bind,statement,args),all=bound?.all;if(typeof all!=='function')fail();
    const actual=retain(Reflect.apply(all,bound,[])),result=await actual;current(l);
    if(session.prepare!==method||statement.bind!==bind||bound.all!==all||result?.success!==true||!Array.isArray(result.results)||result.results.length>cap)fail();
    return result.results.map(row=>own(row));
   });
   const facts=async()=>{
    const a=await child(l=>readPrivateQaFiniteInitialAnchors({ctx,env},l)),{capsule,material,plan}=a;
    if(capsule.sourceRevision!==expected.sourceRevision||capsule.sourceTree!==expected.sourceTree||capsule.qaVersionId!==qaVersionId||capsule.moduleHash!==resident.module.sha256||requested!==null&&requested!==capsule.preconnectionId)fail();
    clock.narrow(Math.min(capsule.C0,plan.readerExpiresAt,plan.publisherExpiresAt));
    if(Date.now()<capsule.I0||Date.now()>=capsule.C0||capsule.recordedAt>Date.now()||a.alarm!==capsule.C0||canonical(a.state)!==canonical(a.zero)||Object.keys(a.records).length!==6)fail();
    for(const prefix of ['afw.qa-finite-trial.v1:'])if((await rows(prefix,1)).size)fail();
    const selected=await child(l=>createFiniteOwnerPreparationStore({storage,now:Date.now}).readSelected({sourceRevision:capsule.sourceRevision},l));
    const selectionRows=await rows('source-selection:'+capsule.sourceRevision+':',3);
    if(!selected&&selectionRows.size||selected&&(selectionRows.size!==2||selected.binding!==null))fail();
    const backupRaw=[],backupRead=async(key,kind)=>{const raw=await read(key);backupRaw.push([key,raw]);return uploadRecord(kind,raw);};
    const up='afw.finite-initial-upload.v1:'+plan.entryHash+':',backup=await backupRead(up+'backup','Backup'),receipt=await backupRead(up+'receipt','Receipt');
    for(const k of ['entryHash','materialHash','sourceRevision','sourceTree','qaVersionId','initialInstanceId','baselineVersionId','baselineDeploymentId'])if(receipt[k]!==plan[k]||backup[k]!==plan[k])fail();
    if(backup.recordHash!==plan.manifestHash||receipt.manifestHash!==plan.manifestHash||receipt.uploadedVersionId!==capsule.activatedVersionId||receipt.moduleHash!==plan.moduleHash||receipt.configurationHash!==plan.configurationHash||backup.retainedIds.preconnectionId!==capsule.preconnectionId||canonical(backup.retainedIds)!==canonical({preconnectionId:capsule.preconnectionId,trialId:material.originalContext.trialId,activationKey:material.originalContext.publication.activationKey,withdrawalRequestId:material.originalContext.withdrawalRequestId,saveIdempotencyKey:material.originalContext.saveIdempotencyKey})||receipt.recordedAt>capsule.recordedAt)fail();
    const chunks=[];let bytes=0;
    // The validated manifest caps the chunk count at 64. Keep one native read
    // under the original lease and validate every returned chunk in order.
    const keys=backup.chunks.map(c=>up+'chunk:'+String(c.index).padStart(3,'0'));
    const storedChunks=await child(()=>Reflect.apply(get,storage,[keys]));
    if(!(storedChunks instanceof Map)||storedChunks.size!==keys.length)fail();
    // Both opening observations decode and hash every chunk independently.
    // On later reads of this exact request, compare all the original wire
    // strings directly. A different byte, key, order or length is a failure.
    // OAuth owns a distinct, request-local seal. Never accept it across
    // roots, actors, versions, preparations, or a new browser request.
    const prior=oauthRead?.sealed;
    if(prior&&(proofs||flow!=='owner-request'||oauthRead.root!==root||
       prior.anchor!==capsule.capsuleHash||prior.qaId!==qaVersionId||
       prior.id!==capsule.preconnectionId||requested!==prior.id||
       !Array.isArray(prior.backupRaw)))fail();
    const original=prior?.backupRaw??proofs?.backupRaw;
    if(original){
     if(!prior&&(proofs.root!==root||flow!=='owner-request'||proofs.key!==capsule.capsuleHash))fail();
     if(original.length!==keys.length+2)fail();
     for(const key of keys)backupRaw.push([key,storedChunks.get(key)]);
     for(const [i,[key,raw]]of backupRaw.entries()){
      if(key!==original[i][0]||raw!==original[i][1])fail();
     }
    }else{
     for(const [i,c] of backup.chunks.entries()){
      const key=keys[i],raw=storedChunks.get(key),chunk=uploadRecord('Chunk',raw);
      if(chunk.manifestHash!==backup.recordHash||chunk.index!==c.index||chunk.bytes!==c.bytes||chunk.sha256!==c.sha256)fail();
      const part=Buffer.from(chunk.content,'base64');bytes+=part.length;if(bytes>2097152)fail();
      chunks.push(part);backupRaw.push([key,raw]);
     }
     if(bytes!==backup.moduleBytes||sha(Buffer.concat(chunks,bytes))!==backup.moduleHash)fail();
    }
    const prefix='connection-preparation:'+capsule.preconnectionId+':',inventory=await rows(prefix,9),effects=await rows('afw.finite-policy-effect.v1:',17),enrollment=await rows('afw.finite-preparation-cleanup.v1:',3);
    if(inventory.size>8||effects.size>16||enrollment.size>2)fail();
    for(const k of inventory.keys())if(!['record','source','connection:approval','notices:approval','finite:approval','grant','connection','notice'].some(s=>k===prefix+s))fail();
    for(const k of enrollment.keys())if(!['enrollment','ack'].some(s=>k==='afw.finite-preparation-cleanup.v1:'+s))fail();
    const issuer=await child(l=>createFinitePreparationIssuerJournal({ctx,env}).read({preconnectionId:capsule.preconnectionId},l));
    const sdk=await child(l=>sdkJournal({ctx,env}).read({preconnectionId:capsule.preconnectionId},l));
    const notice=await child(l=>noticeJournal({ctx,env}).read({preconnectionId:capsule.preconnectionId},l));
    const ownerFacts={tickets:[...await rows('owner-ticket:',7)],projects:[...await rows('owner-project-ref:',2)],approvals:[...await rows('connection-approval:',4)],preparations:[...await rows('preparation:',3)],selections:[...await rows('afw.finite-owner-selection.v1:',2)]};
    const cleanupScope=await child(l=>readFiniteOwnerCleanupScope({storage,preconnectionId:capsule.preconnectionId},l));
    return {capsule,material,plan,a,inventory,effects,enrollment,issuer,sdk,notice,ownerFacts,cleanupScope,selected,selectionRows,anchor:{anchors:a,backupRaw,inventory:[...inventory],effects:[...effects],enrollment:[...enrollment],issuer,sdk:sdk.entries,notice,ownerFacts,cleanupScope,selected,selectionRows:[...selectionRows]}};
   };
   const first=await facts(),{capsule,material,plan}=first,p=material.ownerSelection;
   if(plan.moduleBytes!==resident.bytes.length||sha(resident.bytes)!==capsule.moduleHash||material.originalContext.original.containerId!==Reflect.apply(nodeName,node,['afw-own-event-one-occurrence-v1']).toString())fail();
   const owned=()=>child(async l=>{
    const session=Reflect.apply(withSession,db,['first-primary']),sessionPrepare=session?.prepare;
    if(typeof sessionPrepare!=='function')fail();
    const value=await retain(createDelegatedProjectRepository({db:session,grantStore:createDelegatedOAuthStore(session)}).getOwnedProject(p.project.projectId,p.subject));current(l);
    if(session.prepare!==sessionPrepare||!value||value.id!==p.project.projectId||value.userId!==p.subject||value.revision!==p.project.revision)fail();
    return {projectId:value.id,revision:value.revision,synthetic:true};
   });
   const verifyCredential=async(token,id,expiresAt)=>{
    const v=finiteCfEnvelope((await request('/tokens/verify',8192,token)).value);fields(v,['id','status','expires_on',...Object.hasOwn(v,'not_before')?['not_before']:[]]);
    if(v.id!==id||v.status!=='active'||Date.parse(v.expires_on)!==expiresAt||Date.parse(v.expires_on)<=Date.now()||v.not_before!=null&&(!Number.isSafeInteger(Date.parse(v.not_before))||Date.parse(v.not_before)>Date.now()))fail();
   };
   const credentials=async()=>{
    const readerWork=retain(Promise.resolve().then(()=>verifyCredential(reader,plan.readerId,plan.readerExpiresAt)));
    const publisherWork=retain(Promise.resolve().then(()=>verifyCredential(publisher,plan.publisherId,plan.publisherExpiresAt)));
    const joined=await retain(Promise.allSettled([readerWork,publisherWork]));
    current(clock.lease);if(joined.some(result=>result.status!=='fulfilled'))fail();
   };
   // Each version proof belongs to one original request and its lease.
   // Do two independent full reads before admitting any reuse. Credential
   // validity, both deployments, D1, alarms and journals are always read live.
   const versionAnchor=capsule.capsuleHash;
   if(proofs&&(proofs.root!==root||flow!=='owner-request'||proofs.key&&proofs.key!==versionAnchor))fail();
   // Only this consent request may reuse immutable projections checked by both
   // opening observations. Re-read both live deployments, credentials, owner,
   // journals and D1 on every observation. SDK resolution and form release
   // deliberately pass no seal and verify all three modules twice again.
   const sealed=oauthRead?.sealed;
   if(oauthRead&&(proofs||oauthRead.root!==root||flow!=='owner-request'||sealed&&(
     sealed.anchor!==versionAnchor||sealed.qaId!==qaVersionId||
     sealed.initialId!==capsule.activatedVersionId||sealed.id!==capsule.preconnectionId||
     requested!==sealed.id)))fail();
   let checkedQa=null;
   const readQaPrimary=async()=>{
    const qaPointer=finiteQaPointer(await request('/workers/scripts/'+QA+'/deployments?per_page=1'));
    if(canonical(qaPointer)!==canonical(material.qaBootstrap.currentPointer))fail();
    if(sealed)return {qaMetadata:sealed.qa};
    if(proofs?.key===versionAnchor)return {qaMetadata:proofs.qa};
    const q=finiteCfEnvelope((await request('/workers/workers/'+QA+'/versions/'+qaVersionId+'?include=modules',4500000)).value);
    if(q.id!==qaVersionId||!Array.isArray(q.urls)||q.urls.length||!Array.isArray(q.modules)||q.modules.length!==1)fail();
    const qaModule=fields(q.modules[0],['name','content_type','content_base64']),expectedModule=material.qaBootstrap.record.qaLive.module;
    if(qaModule.name!==expectedModule.name||qaModule.content_type!=='application/javascript+module'||typeof qaModule.content_base64!=='string'||qaModule.content_base64.length>Math.ceil(expectedModule.bytes/3)*4)fail();
    const bytes=Buffer.from(qaModule.content_base64,'base64');
    if(bytes.toString('base64')!==qaModule.content_base64||bytes.length!==expectedModule.bytes||sha(bytes)!==expectedModule.sha256)fail();
    const qaConfiguration=readFiniteQaProviderConfiguration(q,expectedModule.exports);
    const projected=projectFinitePublicConfiguration({role:'qaLive',metadata:qaConfiguration});
    if(checkedQa&&canonical(checkedQa)!==canonical(projected))fail();
    checkedQa=projected;
    return {qaMetadata:projected};
   };
   // Only a durable activation ACK from this request can name the pinned
   // upload. The two live snapshots may compare that immutable configuration
   // while a separate GET verifies the active bytes. No snapshot is released
   // until both live observations and that GET agree. The independent
   // engine still verifies its own pointer and bytes before the next fence.
   const pin=proofs?.key===versionAnchor&&proofs.connectionAck;
   if(pin&&(sealed||first.issuer.reservation||first.notice.reservation||
     !Object.hasOwn(proofs.versions,pin.versionId)||pin.versionId===proofs.pointer.versionId))fail();
   const readActiveConfiguration=async pointer=>{
     const raw=finiteCfEnvelope((await request('/workers/workers/'+CANARY+'/versions/'+pointer.versionId+'?include=modules',4500000)).value);
     if(raw.id!==pointer.versionId||!Array.isArray(raw.modules)||raw.modules.length!==1)fail();
     const cfg=readFiniteCanaryProviderConfiguration(raw,plan.configuration.bindings);
     const enabled=name=>cfg.bindings.find(b=>b.name===name)?.text;
     const phase=enabled('AFW_DELEGATED_OAUTH_ENABLED')==='true'?(enabled('AFW_DOSSIER_MONITORING_OWNER_ENABLED')==='true'?'notice_consent':'read_consent'):'closed_ui';
     qualifyFiniteConnectionProfile({phase,metadata:cfg});
     const currentModule=fields(raw.modules[0],['name','content_type','content_base64']);if(currentModule.name!=='index.mjs'||currentModule.content_type!=='application/javascript+module'||typeof currentModule.content_base64!=='string'||currentModule.content_base64!==Buffer.from(resident.bytes).toString('base64'))fail();
     return cfg;
   };
   // A completed installation allows concurrent reads only. The normal
   // qualification below still verifies the full live effect and ticket history.
   const openingGet=oauthRead?.openingGet===true&&!sealed&&!proofs&&
    first.effects.size===6&&!first.issuer.reservation&&!first.notice.reservation&&
    first.sdk.entries.length===0;
   const readMPrimary=async()=>{
    const readPointer=async()=>finiteQaPointer(await request('/workers/scripts/'+CANARY+'/deployments?per_page=1'));
    // Only after this request verified the immutable baseline and the credentials.
    // Before the first upload the project and pointer are already independent.
    // Keep the two opening observations and all post-reservation reads ordered.
    // Both observations still require a new deployment and a first-primary
    // owner read. Neither result can advance the journal on its own.
    const paired=!!sealed||(proofs?.key===versionAnchor&&
     !first.issuer.reservation&&!first.notice.reservation);
    let pointer,project,noticeRows=null;
    if(paired){
     const ownerLane=async()=>{
      const project=await owned();
      if(!postIdentity)return {project};
      const notice=await noticeSchema();
      if(!notice.length)return {project,noticeRows:{notice}};
      verifyNoticeSchema(notice);
      const tickets=await readTickets(postIdentity);
      const events=await readEvents(postIdentity);
      return {project,noticeRows:{notice,tickets,events}};
     };
     const joined=await retain(Promise.allSettled([retain(readPointer()),retain(ownerLane())]));
     current(clock.lease);
     if(joined.some(r=>r.status!=='fulfilled'))fail();
     pointer=joined[0].value;({project,noticeRows}=joined[1].value);
     if(pin&&(proofs.connectionAck!==pin||canonical(pointer)!==canonical(pin)))fail();
    }else pointer=await readPointer();
    // A subsequent form must keep the very same deployment through its
    // final readback, even if another deployment points to identical bytes.
    if(proofs?.formPointer&&canonical(pointer)!==canonical(proofs.formPointer))fail();
    // Rendering the first form can never move the canary. Reject a different
    // deployment even if it happens to serve the same immutable version.
    if(proofs?.firstForm&&(pointer.versionId!==capsule.activatedVersionId||
      pointer.deploymentId!==capsule.activatedDeploymentId))fail();

    const configuration=sealed?sealed.initial:proofs?.key===versionAnchor?proofs.initial:qualifyFiniteInitialUploadedVersion(
     finiteCfEnvelope((await request('/workers/workers/'+CANARY+'/versions/'+capsule.activatedVersionId+'?include=modules',4500000)).value),
     capsule.activatedVersionId,plan.configuration,resident.bytes);
    if(restorationConfigurationHash(configuration)!==capsule.configurationHash||finiteInitialCapsuleBindingsHash(configuration.bindings)!==capsule.bindingsHash)fail();
    const binding=name=>configuration.bindings.find(b=>b.name===name),text=name=>binding(name)?.text;
    if(text('AFW_OAUTH_PILOT_CLIENT_ID')!==p.clientId||text('AFW_OAUTH_PILOT_PROJECT_ID')!==p.project.projectId||text('AFW_OAUTH_RESOURCE')!==p.resource||text('ACCESS_TEAM_DOMAIN')!==p.access.teamDomain||text('ACCESS_AUD')!==p.access.audience||text('AFW_OAUTH_PILOT_EXPIRES_AT')!==new Date(capsule.C0).toISOString()||canonical(binding('DELEGATED_RATE_LIMITER'))!==canonical(p.limiter))fail();
    if(!paired)project=await owned();
    let currentConfiguration=configuration,openingFacts=null;
    if(sealed){
     // Refuse drift even if a different deployment points to identical bytes.
     if(canonical(pointer)!==canonical(sealed.pointer))fail();
     currentConfiguration=sealed.current;
    }else if(proofs?.key===versionAnchor&&canonical(proofs.pointer)===canonical(pointer)){
     currentConfiguration=proofs.current;
    }else if(pin){
     currentConfiguration=proofs.versions[pin.versionId];
    }else if(pointer.versionId!==capsule.activatedVersionId||pointer.deploymentId!==capsule.activatedDeploymentId){
     if(openingGet){
      // Only after both credentials, the initial module and the owner project.
      // Match the immutable receipt with this observation's actual deployment.
      const receipts=[...first.effects].filter(([k])=>k.endsWith(':receipt'));
      if(receipts.length!==1)fail();
      const r=prepDecode('ConnectionReceipt',receipts[0][1]);
      if(r.stage!=='connection'||r.preconnectionId!==capsule.preconnectionId||r.sourceRevision!==capsule.sourceRevision||
         r.baselineVersionId!==capsule.activatedVersionId||r.baselineDeploymentId!==capsule.activatedDeploymentId||
         r.versionId!==pointer.versionId||r.deploymentId!==pointer.deploymentId||r.moduleHash!==capsule.moduleHash)fail();
      const [active,[issuer,notice]]=await readPair(()=>readActiveConfiguration(pointer),()=>readPair(readUnreservedIssuer,noticeSchema));
      currentConfiguration=active;openingFacts={...issuer,notice};
     }else currentConfiguration=await readActiveConfiguration(pointer);
    }
    const versionRows=await rows('afw.finite-policy-effect.v1:',17),versions={};
    for(const [key,raw]of versionRows){if(!key.endsWith(':ack'))continue;const ack=prepDecode('ConnectionAck',raw);
     const match=[...versionRows].find(([k,v])=>k.endsWith(':send')&&prepHash('ConnectionSend',prepDecode('ConnectionSend',v))===ack.sendHash&&prepDecode('ConnectionSend',v).effect==='upload');if(!match||ack.resourceId===pointer.versionId)continue;
     if(proofs?.key===versionAnchor&&Object.hasOwn(proofs.versions,ack.resourceId)){
      versions[ack.resourceId]=proofs.versions[ack.resourceId];continue;
     }
     const value=finiteCfEnvelope((await request('/workers/workers/'+CANARY+'/versions/'+ack.resourceId+'?include=modules',4500000,reader,proofs?.inactiveAck===ack.resourceId?ack.resourceId:undefined)).value);
     if(proofs?.inactiveAck===ack.resourceId)delete proofs.inactiveAck;
     if(value.id!==ack.resourceId||!Array.isArray(value.modules)||value.modules.length!==1)fail();
     const m=fields(value.modules[0],['name','content_type','content_base64']);if(m.name!=='index.mjs'||m.content_type!=='application/javascript+module'||m.content_base64!==Buffer.from(resident.bytes).toString('base64'))fail();
     versions[ack.resourceId]=readFiniteCanaryProviderConfiguration(value,plan.configuration.bindings);
    }
    versions[capsule.activatedVersionId]=configuration;versions[pointer.versionId]=currentConfiguration;
    return {versions,project,pointer,currentConfiguration,configuration,openingFacts,noticeRows,initialBaseline:{versionId:capsule.activatedVersionId,deploymentId:capsule.activatedDeploymentId,moduleHash:sha(resident.bytes),configurationHash:finiteActivationConfigurationHash(plan.configuration),bindingsHash:finiteInitialCapsuleBindingsHash(configuration.bindings)}};
   };
   const issuerSchema=()=>select('SELECT type,name,sql FROM sqlite_schema WHERE name=?',['finite_preparation_issuer_fences']);
   const noticeSchema=()=>selectAll("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE tbl_name IN ('dossier_monitoring_consent_events','dossier_monitoring_owner_tickets') AND sql IS NOT NULL ORDER BY name LIMIT 8",[],8);
   const readFence=id=>select('SELECT preconnection_id,authorization_hash,grant_id,enrollment_hash,identity_hash,reserved_at,forward_until,cleanup_until,fence_request_id,fenced_at FROM finite_preparation_issuer_fences WHERE preconnection_id=?',[id]);
   const readConsent=i=>select('SELECT handle_hash,user_id,kind,project_id,client_id,resource,scopes_json,expires_at,consumed_at FROM delegated_consent_sessions WHERE handle_hash=?',[i.authorizationHash]);
   const readGrant=i=>select('SELECT id,user_id,client_id,project_id,resource,scopes_json,created_at,expires_at,revoked_at,exchanged_at FROM delegated_access_grants WHERE id=?',[i.grantId]);
   const readTickets=i=>selectAll('SELECT handle_hash,request_id,user_id,grant_id,project_id,client_id,resource,purpose,action,revision,expected_sequence,issued_at,expires_at,permission_expires_at FROM dossier_monitoring_owner_tickets WHERE grant_id=? ORDER BY handle_hash LIMIT 2',[i.grantId],2);
   const readEvents=i=>selectAll('SELECT sequence,grant_id,project_id,user_id,client_id,resource,revision,action,purpose,request_id,issued_at,expires_at FROM dossier_monitoring_consent_events WHERE grant_id=? ORDER BY sequence LIMIT 3',[i.grantId],3);
   const verifyNoticeSchema=objects=>{
    if(objects.length!==7)fail();
    const normalize=x=>x.replace(/\s+/g,' ').trim().replace(/;$/,'').replace(/^CREATE (TABLE|INDEX|TRIGGER) IF NOT EXISTS /,'CREATE $1 ');
    for(const row of objects)fields(row,['type','name','tbl_name','sql']);
    for(const def of FINITE_PREPARATION_MONITORING_SCHEMA){
     const [,kind,name]=def.match(/^CREATE (TABLE|INDEX|TRIGGER) IF NOT EXISTS (\w+)/),table=kind==='TABLE'?name:def.match(/(?: ON | ON)(\w+)/)?.[1];
     if(!objects.some(row=>row.type===kind.toLowerCase()&&row.name===name&&row.tbl_name===table&&typeof row.sql==='string'&&normalize(row.sql)===normalize(def)))fail();
    }
   };
   // In a sealed POST, overlap two ordered D1 lanes with the two deployment
   // and two credential reads. Each SELECT has its own first-primary session.
   // Both observations still read every row. No write occurs in these lanes.
   const sealedOAuth=!!sealed&&first.effects.size===6&&!first.notice.reservation;
   const postIdentity=sealedOAuth&&oauthRead.openingGet===false?sealed.postIdentity:null;
   if(postIdentity){
    if(!first.issuer.reservation||canonical(postIdentity)!==canonical(first.issuer.reservation.identity)||
       postIdentity.preconnectionId!==capsule.preconnectionId||postIdentity.capsuleHash!==capsule.capsuleHash)fail();
    clock.narrow(Date.parse(postIdentity.consentExpiresAt));
   }
   const readOAuthFacts=async()=>{
    const issuer=await issuerSchema();
    if(postIdentity)verifyIssuerSchema(issuer);
    const fence=issuer?await readFence(capsule.preconnectionId):null;
    if(postIdentity){
     const consent=await readConsent(postIdentity);
     const grant=await readGrant(postIdentity);
     return {issuer,fence,consent,grant};
    }
    const notice=await noticeSchema();
    return {issuer,fence,notice};
   };
   const readPair=async(left,right)=>{
    const values=await retain(Promise.allSettled([
     retain(Promise.resolve().then(left)),retain(Promise.resolve().then(right))
    ]));
    current(clock.lease);
    if(values.some(v=>v.status!=='fulfilled'))fail();
    return values.map(v=>v.value);
   };
   // Schema reads alone never qualify a receipt.
   // Each primary observation owns its two schema reads. Never put the
   // promises or results on the snapshot, the request proof or storage.
   const canOverlapSchemas=[0,2,3,4,5,6].includes(first.effects.size)&&
    !first.issuer.reservation&&!first.notice.reservation;
   const schemasByPrimary=new WeakMap();
   const verifyIssuerSchema=schema=>{
    fields(schema,['type','name','sql']);const normalized=x=>typeof x==='string'?x.replace(/\s+/g,' ').trim().replace(/;$/,''):null;
    if(schema.type!=='table'||schema.name!=='finite_preparation_issuer_fences'||normalized(schema.sql)!==normalized(FINITE_PREPARATION_ISSUER_SCHEMA[0]))fail();
   };
   // Keep a fresh, ordered schema and fence check per primary, concurrent
   // with independent network reads. There is no cache between snapshots.
   const readUnreservedIssuer=async()=>{
    const issuer=await issuerSchema();
    if(!issuer)return {issuer,fence:null};
    verifyIssuerSchema(issuer);
    return {issuer,fence:await readFence(capsule.preconnectionId)};
   };
   const primary=async()=>{
    // Both opening observations run in full. Only a sealed OAuth request or a proven
    // pre-reservation request may overlap fresh, mandatory credential reads.
    const rechecking=!!sealed||(proofs?.key===versionAnchor&&!first.issuer.reservation&&!first.notice.reservation);
    if(openingGet)mark?.('R2');
    if(!rechecking)await credentials();
    const qaWork=retain(Promise.resolve().then(readQaPrimary)),mWork=retain(Promise.resolve().then(readMPrimary));
    // The pre-upload checks use the same bounded fanout as activation.
    // A send can add a writer head, so a single row is never admissible.
    const overlap=canOverlapSchemas&&proofs?.key===versionAnchor;
    const work=[qaWork,mWork];
    if(overlap)work.push(retain(Promise.resolve().then(readUnreservedIssuer)),retain(Promise.resolve().then(noticeSchema)));
    // Leave the QA, canary and optional schema result positions unchanged.
    // Drain every branch on rejection before checking holders or proceeding.
    if(rechecking)work.push(retain(Promise.resolve().then(credentials)));
    if(sealedOAuth)work.push(retain(Promise.resolve().then(readOAuthFacts)));
    const joined=await retain(Promise.allSettled(work));
    current(clock.lease);
    if(openingGet)mark?.(joined[0].status==='rejected'?'R3':joined[1].status==='rejected'?'R4':'R5');
    if(joined.some(result=>result.status!=='fulfilled'))fail();
    const {qaMetadata}=joined[0].value,{versions,project,pointer,currentConfiguration,configuration,initialBaseline}=joined[1].value;
    const qaSdkBindingFacts=qualifyFiniteOwnerSdkBindingFacts({qaMetadata,mMetadata:currentConfiguration});
    qualifyFiniteOwnerSdkBindingFacts({qaMetadata,mMetadata:configuration});
    const primaryResult={versions,project,pointer,currentConfiguration,qaSdkBindingFacts,initialBaseline};
    if(openingGet){
     if(!joined[1].value.openingFacts)fail();
     schemasByPrimary.set(primaryResult,joined[1].value.openingFacts);
    }
    if(sealedOAuth){
     const facts=joined.at(-1).value;
     if(postIdentity&&!joined[1].value.noticeRows)fail();
     schemasByPrimary.set(primaryResult,postIdentity?{...facts,...joined[1].value.noticeRows}:facts);
    }
    if(overlap)schemasByPrimary.set(primaryResult,{...joined[2].value,notice:joined[3].value});
    return primaryResult;
   };
   const observeSnapshots=async()=>{
   const observed=await primary();
   const source=validateFiniteOwnerSource({sourceRevision:capsule.sourceRevision,actorId,qaNamespaceId,qaVersionId,origin:'https://delegated-canary.agentfriendlyweb.dev',phase:'closed_ui',access:p.access,clientId:p.clientId,resource:p.resource,project:observed.project,goal:p.goal,
    programContext:{programHash:material.originalContext.original.programHash,sourceRevision:material.originalContext.original.sourceRevision,originalContextHash:digest('afw.finite-original-context.v1',material.originalContext)},
    initialBaseline:observed.initialBaseline,currentPublication:{stage:null,versionId:capsule.activatedVersionId,deploymentId:capsule.activatedDeploymentId,receiptHash:null},window:{startedAt:capsule.I0,expiresAt:capsule.C0}});
   const issuerPrimary=async(f,data,enrollment,ack,receipt,getRecord,schemas=null)=>{
    const id=capsule.preconnectionId,issuer=f.issuer,i=issuer.reservation?.identity;
    const schema=schemas?schemas.issuer:await issuerSchema();
    const grantLink=await getRecord('readLink',{kind:'grant',preconnectionId:id},false),relation=await getRecord('readPreconnectionConnection',{preconnectionId:id},false);
    if(!schema){if(i||grantLink||relation)fail();return {schema:null};}
    verifyIssuerSchema(schema);
    const fence=schemas?schemas.fence:await readFence(id);
    if(!i){if(fence||grantLink||relation)fail();return {schema,fence,grantLink,relation};}
    if(!receipt||!enrollment||!ack||issuer.freeze||i.preconnectionId!==id||i.enrollmentHash!==enrollment.recordHash||i.capsuleHash!==capsule.capsuleHash||i.sourceRevision!==capsule.sourceRevision||i.qaVersionId!==qaVersionId||i.actorId!==actorId||i.subject!==p.subject||i.accessRealmHash!==data.preconnection.owner.accessRealmHash||i.projectId!==p.project.projectId||i.projectRevision!==p.project.revision||i.clientId!==p.clientId||i.resource!==p.resource||i.I0!==capsule.I0||i.C0!==capsule.C0||i.C1!==capsule.C1||i.reservedAt<ack.acknowledgedAt||i.reservedAt>Date.now()||issuer.reservation.issuedAt>Date.now()||Date.parse(i.consentExpiresAt)>data.preconnection.expiresAt)fail();
    clock.narrow(Date.parse(i.consentExpiresAt));
    for(const [op,v]of Object.entries(issuer.operations)){
     if(v.ack&&!v.send||['close_fence','revoke_grant'].includes(op)&&(v.send||v.ack)||v.ack?.observedAt>Date.now())fail();
    }
    const ops=issuer.operations,expectedFence={preconnection_id:id,authorization_hash:i.authorizationHash,grant_id:i.grantId,enrollment_hash:i.enrollmentHash,identity_hash:i.identityHash,reserved_at:i.reservedAt,forward_until:i.C0,cleanup_until:i.C1,fence_request_id:null,fenced_at:null};
    if(fence&&canonical(fence)!==canonical(expectedFence))fail();
    const [consent,grant]=postIdentity&&schemas?[schemas.consent,schemas.grant]:
     sealedOAuth&&schemas?await readPair(()=>readConsent(i),()=>readGrant(i)):[await readConsent(i),await readGrant(i)];
    const authorization=await getRecord('readAuthorizationLink',{authorizationHash:i.authorizationHash},false);
    const rowAck=(op,row)=>{const v=ops[op];if(!v.send){if(row)fail();return;}if(!v.ack)return;if(v.ack.outcome==='no_mutation'){if(v.ack.rowHash!==null||row)fail();return;}if(!row||v.ack.rowHash!==digest('afw.finite-preparation-issuer-row.v1',row))fail();};
    rowAck('open_fence',fence);
    if(!fence&&(consent||grant||authorization||grantLink||relation||ops.authorization.send||ops.consume.send||ops.grant.send))fail();
    if(consent){
     const expected={handle_hash:i.authorizationHash,user_id:i.subject,kind:'authorize',project_id:i.projectId,client_id:i.clientId,resource:i.resource,scopes_json:JSON.stringify(i.requestedScopes),expires_at:i.consentExpiresAt,consumed_at:consent.consumed_at};
     if(canonical(consent)!==canonical(expected)||consent.consumed_at!==''&&(!iso(consent.consumed_at)||Date.parse(consent.consumed_at)<i.reservedAt||Date.parse(consent.consumed_at)>Date.now()||Date.parse(consent.consumed_at)>=Date.parse(consent.expires_at)))fail();
    }
    rowAck('authorization',consent?{...consent,consumed_at:''}:null);
    rowAck('consume',consent?.consumed_at?consent:null);
    if(authorization){
     if(!consent||authorization.preconnectionId!==id||authorization.authorizationHash!==i.authorizationHash||authorization.subjectHash!==data.ticket.subjectHash||authorization.sourceRevision!==source.sourceRevision||authorization.projectRef!==data.ticket.projectRef||authorization.clientId!==i.clientId||authorization.resource!==i.resource||authorization.issuedAt<i.reservedAt||authorization.issuedAt>Date.now()||authorization.expiresAt>Math.min(data.preconnection.expiresAt,Date.parse(consent.expires_at))||Date.now()>=authorization.expiresAt)fail();
    }
    if(grant){
     let scopes;try{scopes=JSON.parse(grant.scopes_json);}catch{fail();}
     if(!consent?.consumed_at||!authorization||grant.id!==i.grantId||grant.user_id!==i.subject||grant.client_id!==i.clientId||grant.project_id!==i.projectId||grant.resource!==i.resource||!Array.isArray(scopes)||scopes[0]!=='afw:project:read'||new Set(scopes).size!==scopes.length||scopes.some(s=>!i.requestedScopes.includes(s))||JSON.stringify(scopes)!==grant.scopes_json||grant.revoked_at!==''||!iso(grant.created_at)||!iso(grant.expires_at)||grant.exchanged_at!==''&&(!iso(grant.exchanged_at)||Date.parse(grant.exchanged_at)>Date.now()||Date.parse(grant.exchanged_at)<Date.parse(grant.created_at)||Date.parse(grant.exchanged_at)>=Date.parse(grant.expires_at))||Date.parse(grant.created_at)<Date.parse(consent.consumed_at)||Date.parse(grant.created_at)>Date.now()||Date.parse(grant.expires_at)>Math.min(i.C0,Date.parse(consent.expires_at),data.preconnection.expiresAt))fail();
     clock.narrow(Date.parse(grant.expires_at));
    }
    rowAck('grant',grant?{...grant,exchanged_at:''}:grant);
    if(grantLink){
     if(!grant||!authorization||grantLink.preconnectionId!==id||grantLink.authorizationHash!==i.authorizationHash||grantLink.grantId!==i.grantId||grantLink.grantHash!==sha(i.grantId)||grantLink.acceptedAt<Date.parse(grant.created_at)||grantLink.acceptedAt>Date.now())fail();
    }
    let connection=null;
    if(relation){
     if(!grantLink||relation.preconnectionId!==id||relation.grantHash!==grantLink.grantHash||relation.linkedAt<grantLink.acceptedAt||relation.linkedAt>Date.now())fail();
     connection=await getRecord('readConnectionRef',{connectionRef:relation.connectionRef});
     if(connection.connectionRef!==relation.connectionRef||connection.subject!==i.subject||connection.grantId!==i.grantId||connection.clientId!==i.clientId||connection.projectId!==i.projectId||connection.resource!==i.resource||connection.issuedAt!==relation.linkedAt||connection.expiresAt>Math.min(data.preconnection.expiresAt,data.preconnection.owner.accessExpiresAt,Date.parse(grant.expires_at))||Date.now()>=connection.expiresAt)fail();
    }
    return {schema,fence,consent,grant,authorization,grantLink,relation,connection};
   };
   const noticePrimary=async(f,data,issuerFacts,schemas=null)=>{
    const n=f.notice,r=n.reservation,i=f.issuer.reservation?.identity;
    if(n.freeze)fail();
    const objects=schemas?schemas.notice:await noticeSchema();
    if(objects.length!==0&&objects.length!==7)fail();
    const empty={schema:null,tickets:[],events:[]};
    if(!objects.length){if(r)fail();return empty;}
    verifyNoticeSchema(objects);
    const schema={objects};
    if(!i){if(r)fail();return {...empty,schema};}
    const [tickets,events]=postIdentity&&schemas?[schemas.tickets,schemas.events]:
     sealedOAuth&&schemas?await readPair(()=>readTickets(i),()=>readEvents(i)):[await readTickets(i),await readEvents(i)];
    if(tickets.length>=2||events.length>1)fail();
    if(!r){if(tickets.length||events.length)fail();return {schema,tickets,events};}
    const grant=issuerFacts.grant,ops=f.issuer.operations,sdk=f.sdk;
    if(!grant||!issuerFacts.authorization||!issuerFacts.grantLink||!issuerFacts.relation||!issuerFacts.connection||!data.preconnection||!data.approval||!sdk.root||!sdk.grant||!['sdk_begin','sdk_approve','sdk_complete'].every(op=>sdk.operations[op].send&&sdk.operations[op].observed)||!ops.grant.ack||ops.grant.ack.outcome!=='applied')fail();
    for(const op of Object.values(ops))if(op.send&&!op.ack||op.ack&&!op.send)fail();
    const expectedGrant={scopes:JSON.parse(grant.scopes_json),createdAt:grant.created_at,expiresAt:grant.expires_at};
    const stage=data.noticesStage;if(!stage?.receipt)fail();
    const policy=JSON.parse(ownerStageConfiguration('notices',plan.configuration,stage.approval,data.preconnection,issuerFacts,capsule).bindings.find(b=>b.name==='AFW_DOSSIER_MONITORING_OWNER_POLICY').text);
    const t=r.ticket,ceil=Math.min(policy.expiresAt,stage.approval.expiresAt,r.accessExpiresAt,r.preconnectionExpiresAt,data.approval.expiresAt,issuerFacts.connection.expiresAt,i.C0,Date.parse(i.consentExpiresAt),Date.parse(grant.expires_at));
    if(canonical(r.identity)!==canonical(i)||r.issuerReservationHash!==f.issuer.reservation.recordHash||r.originalGrantAckHash!==ops.grant.ack.recordHash||r.grantLinkHash!==prepHash('GrantLink',issuerFacts.grantLink)||r.connectionHash!==prepHash('ConnectionRef',issuerFacts.connection)||canonical(r.expectedGrant)!==canonical(expectedGrant)||r.consumedAt!==issuerFacts.consent.consumed_at||r.preconnectionExpiresAt!==data.preconnection.expiresAt||r.accessExpiresAt>Math.min(data.preconnection.owner.accessExpiresAt,i.C0)||r.accessExpiresAt<=r.issuedAt||r.issuedAt<policy.startAt||r.issuedAt>Date.now()||t.issuedAt<policy.startAt||t.expiresAt>ceil||t.permissionExpiresAt>ceil||Date.now()>=t.permissionExpiresAt)fail();
    clock.narrow(ceil);
    const {send,ack}=n.operations.ticket;
    if(send?.issuedAt>Date.now()||ack?.observedAt>Date.now())fail();
    const row=expectedNoticeTicket(i,t);
    if(tickets.some(v=>canonical(v)!==canonical(row)))fail();
    if(!send&&tickets.length)fail();
    if(ack?.outcome==='applied'&&(tickets.length!==1||ack.sequence!==null||ack.rowHash!==digest('afw.finite-preparation-notice-row.v1',tickets[0])))fail();
    if(ack?.outcome==='no_mutation'&&(tickets.length||ack.rowHash!==null||ack.sequence!==null))fail();
    const consent=n.operations.consent;
    if(!consent.send){if(consent.ack||events.length)fail();}
    else{
     if(ack?.outcome!=='applied'||tickets.length!==1||consent.send.issuedAt>Date.now()||consent.ack?.observedAt>Date.now())fail();
     for(const event of events)qualifyNoticeConsentEvent(event,i,t,consent.send);
     if(consent.ack?.outcome==='applied'&&(events.length!==1||consent.ack.rowHash!==digest('afw.finite-preparation-notice-row.v1',events[0])||consent.ack.sequence!==events[0].sequence||events[0].issued_at>consent.ack.observedAt))fail();
     if(consent.ack?.outcome==='no_mutation'&&(events.length||consent.ack.rowHash!==null||consent.ack.sequence!==null))fail();
    }
    return {schema,tickets,events};
   };
   const qualify=async(f,actual)=>{
    const store=createFiniteOwnerPreparationStore({storage,now:Date.now}),id=capsule.preconnectionId,prefix='connection-preparation:'+id+':';
    const getRecord=async(method,arg,required=true)=>{const v=await child(l=>store[method](arg,l));if(v.status==='absent'&&!required)return null;if(v.status!=='observed')fail();return v.record;};
    const data={};
    if(f.inventory.size){
     data.sourceSnapshot=await getRecord('readOwnerSourceSnapshot',{preconnectionId:id});
     if(data.sourceSnapshot.preconnectionId!==id||canonical(data.sourceSnapshot.source)!==canonical(source))fail();
     data.ticket=await getRecord('readTicket',{ticketHash:data.sourceSnapshot.initialTicketHash},false);
     if(!data.ticket){
      data.ticketUse=await getRecord('readTicketUse',{ticketHash:data.sourceSnapshot.initialTicketHash},false);
      data.preconnection=await getRecord('readPreconnection',{preconnectionId:id},false);
      if(data.ticketUse||data.preconnection||f.inventory.size!==1||!f.inventory.has(prefix+'source')||f.enrollment.size||f.effects.size||f.issuer.reservation)fail();
     }else{
     data.projectRef=await getRecord('readProjectRef',{projectRef:data.ticket.projectRef});
     const t=data.ticket,map=data.projectRef,realm=evidence('realm',{...source.access,origin:source.origin}),subject=evidence('subject',{accessRealmHash:realm,subject:p.subject});
     if(t.ticketHash!==data.sourceSnapshot.initialTicketHash||t.preconnectionId!==id||t.sourceRevision!==source.sourceRevision||t.action!=='connection'||t.connectionRef!==null||t.subjectHash!==subject||map.preconnectionId!==id||map.projectRef!==t.projectRef||map.sourceRevision!==source.sourceRevision||map.projectId!==source.project.projectId||map.revision!==source.project.revision||map.subjectHash!==subject||t.expiresAt>map.expiresAt||t.createdAt<source.window.startedAt||t.createdAt>Date.now()||map.issuedAt<source.window.startedAt||map.issuedAt>t.createdAt||map.expiresAt>capsule.C0||t.expiresAt>capsule.C0||Date.now()>=Math.min(t.expiresAt,map.expiresAt))fail();
     data.ticketUse=await getRecord('readTicketUse',{ticketHash:t.ticketHash},false);
     data.preconnection=await getRecord('readPreconnection',{preconnectionId:id},false);
     if(data.preconnection){
      data.stageApproval=await getRecord('readStageApproval',{preconnectionId:id,stage:'connection'},false);
      data.approval=await getRecord('readConfigurationApproval',{approvalHash:data.preconnection.approvalHash});
      data.ticketUse=await getRecord('readTicketUse',{ticketHash:t.ticketHash});
      const pre=data.preconnection,sa=data.stageApproval,a=data.approval,use=data.ticketUse;
      if(!use)fail();
      const decision=evidence('decision',{ticket:t,decision:'approve',projectHash:a.projectHash,goal:source.goal,clientId:source.clientId,approvedAt:a.approvedAt,expiresAt:a.expiresAt});
      if(pre.preconnectionId!==id||pre.sourceRevision!==source.sourceRevision||pre.actorId!==actorId||pre.owner.subject!==p.subject||pre.owner.accessRealmHash!==realm||pre.clientId!==source.clientId||pre.resource!==source.resource||canonical(pre.project)!==canonical(source.project)||pre.baselineHash!==evidence('baseline',source.initialBaseline)||pre.startedAt<capsule.I0||pre.expiresAt>capsule.C0||(sa&&(sa.preconnectionId!==id||sa.sourceRevision!==source.sourceRevision||sa.stage!=='connection'||sa.ticketHash!==t.ticketHash||sa.approvalHash!==pre.approvalHash))||pre.approvalHash!==prepHash('ConfigurationApproval',a)||a.subjectHash!==subject||a.sourceRevision!==source.sourceRevision||a.clientId!==source.clientId||a.projectHash!==projectHash(source.project)||a.csrfReceiptHash!==decision||use.ticketHash!==t.ticketHash||use.recordHash!==decision||use.consumedAt<a.approvedAt||use.consumedAt>Date.now()||a.approvedAt<pre.startedAt||a.approvedAt<t.createdAt||a.expiresAt>Math.min(pre.expiresAt,pre.owner.accessExpiresAt,t.expiresAt,capsule.C0))fail();
      clock.narrow(Math.min(pre.expiresAt,pre.owner.accessExpiresAt,a.expiresAt));
     }else if(f.inventory.size!==1||!f.inventory.has(prefix+'source')||f.enrollment.size||f.effects.size||f.issuer.reservation)fail();
     }
    }else if(f.enrollment.size||f.effects.size||f.issuer.reservation)fail();
    let enrollment=null,ack=null;
    if(f.enrollment.size){
     enrollment=enrollmentRecord('Enrollment',f.enrollment.get('afw.finite-preparation-cleanup.v1:enrollment'));
     ack=f.enrollment.has('afw.finite-preparation-cleanup.v1:ack')?enrollmentRecord('Ack',f.enrollment.get('afw.finite-preparation-cleanup.v1:ack')):null;
     qualifyFinitePreparationEnrollmentFacts({anchors:f.a,enrollment,ack,...data});
    }
    data.noticeLink=await getRecord('readLink',{kind:'notice',preconnectionId:id},false);
    if(data.noticeLink?(f.inventory.get(prefix+'notice')!==prepEncode('NoticeLink',data.noticeLink)):f.inventory.has(prefix+'notice'))fail();
    let receipt=null,issuerFacts=null;const receipts=[],stages=[],expectedKeys=[];
    let predecessor=source.initialBaseline,lastJournal=null,lastIdentity=null;
    for(let i=0;i<ownerStages.length;i++){
     const stage=ownerStages[i],sa=i===0?data.stageApproval:await getRecord('readStageApproval',{preconnectionId:id,stage},false);
     if(!sa){if(i&&f.inventory.has(prefix+stage+':approval'))fail();continue;}
     if(i&&receipts.length!==i)fail();
     const approval=i===0?data.approval:await getRecord('readConfigurationApproval',{approvalHash:sa.approvalHash});
     const ticket=i===0?data.ticket:await getRecord('readTicket',{ticketHash:sa.ticketHash}),use=i===0?data.ticketUse:await getRecord('readTicketUse',{ticketHash:sa.ticketHash});
     if(sa.preconnectionId!==id||sa.stage!==stage||sa.sourceRevision!==source.sourceRevision||ticket.action!==stage||ticket.preconnectionId!==id||ticket.projectRef!==data.ticket.projectRef||ticket.sourceRevision!==source.sourceRevision||ticket.subjectHash!==data.ticket.subjectHash||ticket.ticketHash!==sa.ticketHash||prepHash('ConfigurationApproval',approval)!==sa.approvalHash||approval.csrfReceiptHash!==use.recordHash||use.ticketHash!==ticket.ticketHash||approval.subjectHash!==data.ticket.subjectHash||approval.sourceRevision!==source.sourceRevision||approval.projectHash!==projectHash(source.project)||approval.clientId!==source.clientId||approval.approvedAt<ticket.createdAt||use.consumedAt<approval.approvedAt||use.consumedAt>Date.now()||approval.expiresAt>Math.min(ticket.expiresAt,data.preconnection.expiresAt,data.preconnection.owner.accessExpiresAt,capsule.C0)||Date.now()>=approval.expiresAt)fail();
     const decision=evidence('decision',{ticket,decision:'approve',projectHash:projectHash(source.project),goal:source.goal,clientId:source.clientId,approvedAt:approval.approvedAt,expiresAt:approval.expiresAt});if(use.recordHash!==decision)fail();
     clock.narrow(approval.expiresAt);
     if(i&&!issuerFacts)issuerFacts=await issuerPrimary(f,data,enrollment,ack,receipt,getRecord);
     const identity={kind:'connection',preconnectionId:id,sourceRevision:source.sourceRevision,stage};
     const identityFor=effect=>effectIdentity({...identity,effect});
     const journal=effect=>createFinitePolicyEffectJournal({storage,identity:{...identity,effect},now:Date.now});
     const upload=await child(l=>journal('upload').read(l)),activation=await child(l=>journal('activation').read(l));
     const contextHash=digest('afw.finite-connection-context.v1',{preconnection:data.preconnection,stageApproval:sa,predecessors:receipts,grant:i?issuerFacts.grantLink:null,notice:i===2?data.noticeLink:null});
     const record={stage,stageApproval:sa,approval,ticket,ticketUse:use,upload,activation,receipt:null};
     stages.push(record);
     if(upload.state==='absent'&&activation.state==='absent')continue;
     if(!enrollment||!ack||!upload.send||upload.receipt)fail();
     const history=(j,effect)=>{
      if(!['absent','issued','acknowledged','installed'].includes(j.state)||j.receipt&&effect!=='activation')fail();
      if(!j.send){if(j.ack||j.receipt||j.state!=='absent')fail();return;}
      const v=j.send,a=j.ack;
      if(v.preconnectionId!==id||v.sourceRevision!==source.sourceRevision||v.stage!==stage||v.effect!==effect||v.contextHash!==contextHash||v.baselineVersionId!==predecessor.versionId||v.baselineDeploymentId!==predecessor.deploymentId||v.issuedAt<Math.max(ack.acknowledgedAt,approval.approvedAt,use.consumedAt)||v.issuedAt>Date.now()||v.deadline>Math.min(data.preconnection.expiresAt,data.preconnection.owner.accessExpiresAt,approval.expiresAt,capsule.C0)||v.deadline-v.issuedAt>5000||a&&(a.sendHash!==prepHash('ConnectionSend',v)||a.acknowledgedAt<v.issuedAt||a.acknowledgedAt>=v.deadline||a.acknowledgedAt>Date.now()))fail();
      const p='afw.finite-policy-effect.v1:'+identityFor(effect)+':';
      expectedKeys.push(p+'send');if(a)expectedKeys.push(p+'ack');if(j.receipt)expectedKeys.push(p+'receipt');
      lastJournal=v;lastIdentity=identityFor(effect);
     };
     history(upload,'upload');history(activation,'activation');
     if(activation.send&&(!upload.ack||activation.send.issuedAt<upload.ack.acknowledgedAt)||activation.ack&&!activation.send)fail();
     const configuration=ownerStageConfiguration(stage,plan.configuration,approval,data.preconnection,issuerFacts,capsule);
     if(upload.ack){
      const seen=actual.versions[upload.ack.resourceId];if(!seen||canonical(seen)!==canonical(configuration)||[capsule.activatedVersionId,capsule.qaVersionId,...receipts.map(r=>r.versionId)].includes(upload.ack.resourceId))fail();
     }
     if(activation.ack&&[capsule.activatedDeploymentId,...receipts.map(r=>r.deploymentId)].includes(activation.ack.resourceId))fail();
     if(activation.receipt){
      const installed=qualifyFiniteOwnerInstalledStage({source,preconnection:data.preconnection,sourceSnapshot:data.sourceSnapshot,initialTicket:data.ticket,connection:i?issuerFacts.connection:null,stage,stageApproval:sa,approval,ticket,ticketUse:use,upload,activation,predecessors:receipts,grantLink:i?issuerFacts.grantLink:null,noticeLink:i===2?data.noticeLink:null,observedAt:Date.now()});
      if(installed.moduleHash!==capsule.moduleHash||installed.configurationHash!==finiteActivationConfigurationHash(configuration))fail();
      record.receipt=installed;receipts.push(installed);if(i===0)receipt=installed;predecessor=installed;
     }else if(i<2&&stages.length!==i+1)fail();
    }
    if(f.effects.size){
     if(!lastJournal)fail();expectedKeys.push('afw.finite-policy-effect.v1:writer-head');
     if(f.effects.size!==expectedKeys.length||[...f.effects.keys()].some(key=>!expectedKeys.includes(key))||f.effects.get('afw.finite-policy-effect.v1:writer-head')!==JSON.stringify({identityHash:lastIdentity,sendHash:prepHash('ConnectionSend',lastJournal)}))fail();
    }
    const last=stages.at(-1),currentAck=last?.activation.ack;
    const pointer=currentAck?{versionId:last.upload.ack.resourceId,deploymentId:currentAck.resourceId}:receipts.at(-1)??source.initialBaseline;
    const config=currentAck?ownerStageConfiguration(last.stage,plan.configuration,last.approval,data.preconnection,issuerFacts,capsule):receipts.length?actual.versions[receipts.at(-1).versionId]:plan.configuration;
    if(actual.pointer.versionId!==pointer.versionId||actual.pointer.deploymentId!==pointer.deploymentId||canonical(actual.currentConfiguration)!==canonical(config))fail();
    // During a sealed OAuth request without any notice reservation the only admissible
    // notice state is empty. Check that independently of issuer evidence.
    // Every schema result belongs to this observation. No write is overlapped.
    const schemas=schemasByPrimary.get(actual);
    if(schemas){
     schemasByPrimary.delete(actual);
     if(f.effects.size!==first.effects.size||issuerFacts||f.notice.reservation)fail();
     if(openingGet&&(f.issuer.reservation||f.sdk.entries.length))fail();
     if(postIdentity&&(!f.issuer.reservation||canonical(postIdentity)!==canonical(f.issuer.reservation.identity)))fail();
     if(!openingGet&&!sealedOAuth&&(!canOverlapSchemas||proofs?.key!==versionAnchor||f.issuer.reservation))fail();
    }
    let earlyNotice=null;
    // An enrollment with no SEND rows already read both schemas in primary().
    // Validate those exact results, including the first pair after enrollment.
    // A later read must never mask a malformed result from this observation.
    if(((openingGet||sealedOAuth)&&schemas)||(proofs&&(schemas||f.effects.size)&&!issuerFacts&&!f.issuer.reservation&&!f.notice.reservation)){
     const pair=await retain(Promise.allSettled([
      retain(issuerPrimary(f,data,enrollment,ack,receipt,getRecord,schemas)),
      retain(noticePrimary(f,data,null,schemas))
     ]));
     current(clock.lease);
     if(pair.some(v=>v.status!=='fulfilled'))fail();
     issuerFacts=pair[0].value;earlyNotice=pair[1].value;
    }else if(!issuerFacts)issuerFacts=await issuerPrimary(f,data,enrollment,ack,receipt,getRecord);
    const terminal=stages.find(v=>v.stage==='finite');
    if(f.cleanupScope){
     const c=f.cleanupScope,i=f.issuer.reservation,g=f.sdk.grant;
     if(!terminal||!issuerFacts.grantLink||!data.noticeLink||!i||!f.sdk.root||!g||c.prepId!==id||c.sourceRevision!==source.sourceRevision||c.stageApprovalHash!==prepHash('StageApproval',terminal.stageApproval)||c.approvedAt!==terminal.approval.approvedAt||c.issuerReservationHash!==i.recordHash||c.issuerFenceIdentityHash!==i.identity.identityHash||c.sdkRootHash!==f.sdk.root.recordHash||c.sdkGrantHash!==g.recordHash||c.grantLinkHash!==prepHash('GrantLink',issuerFacts.grantLink)||c.noticeLinkHash!==prepHash('NoticeLink',data.noticeLink))fail();
    }else if(terminal?.upload.send||terminal?.activation.send||f.selected)fail();
    if(f.selected){
     if(receipts.length!==3||!f.cleanupScope||f.selected.binding!==null||f.selected.preparation.prepId!==id||f.selected.preparation.sourceRevision!==source.sourceRevision||f.selected.selection.sequence!==1||f.selected.selection.previousSelectionHash!==null||f.selected.preparation.selectedAt<receipts[2].completedAt||f.selected.selection.preparationHash!==f.selected.preparation.preparationHash)fail();
     const witness=await child(l=>store.readSelectionPublication({sourceRevision:source.sourceRevision,selectionHash:f.selected.selection.selectionHash},l));
     if(!witness||witness.publishedAt<f.selected.selection.selectedAt||witness.publishedAt>=f.selected.preparation.commandBy||f.selectionRows.get('source-selection:'+source.sourceRevision+':head')!==f.selected.selection.selectionHash||!f.selectionRows.has('source-selection:'+source.sourceRevision+':publication:'+f.selected.selection.selectionHash))fail();
    }
    if(f.sdk.root){const r=f.sdk.root;if(!receipt||!enrollment||!ack||r.preconnectionId!==id||r.capsuleHash!==capsule.capsuleHash||r.enrollmentHash!==enrollment.recordHash||r.originalConnectionReceiptHash!==receipt.receiptHash||r.sourceRevision!==capsule.sourceRevision||r.actorId!==actorId||r.qaVersionId!==qaVersionId||r.mVersionId!==receipt.versionId||r.I0!==capsule.I0||r.C0!==capsule.C0||r.C1!==capsule.C1||r.createdAt>Date.now())fail();for(const v of Object.values(f.sdk.operations))if(v.observed?.observedAt>Date.now())fail();}

    if(f.sdk.root){
     const b=f.sdk.operations.sdk_begin,a=f.sdk.operations.sdk_approve,c=f.sdk.operations.sdk_complete,i=f.issuer.reservation?.identity,g=f.sdk.grant;
     if(b.send&&b.send.bindingHash!==b.send.originalRequestHash||a.send&&(!i||a.send.bindingHash!==i.authorizationHash)||c.send&&(!issuerFacts.grant||!issuerFacts.grantLink||!issuerFacts.relation))fail();
     if(i&&(!b.observed||b.observed.resultHash!==digest('afw.finite-owner-sdk-begin-result.v1',{authorizationHash:i.authorizationHash,requestHash:b.send.originalRequestHash})))fail();
     if(g&&(!i||g.rootHash!==f.sdk.root.recordHash||g.identityHash!==i.identityHash||g.reservationHash!==f.issuer.reservation.recordHash||g.authorizationHash!==i.authorizationHash||g.grantId!==i.grantId||g.approvedRequestHash!==a.observed?.resultHash||Date.parse(g.createdAt)>Date.now()||Date.now()>=Date.parse(g.expiresAt)||Date.parse(g.expiresAt)>Math.min(i.C0,Date.parse(i.consentExpiresAt),data.preconnection.expiresAt)||g.scopes.some(s=>!i.requestedScopes.includes(s))))fail();
     if(f.sdk.reference&&(!i||f.sdk.reference.correlationHash!==finiteOwnerSdkCleanupCorrelation({root:f.sdk.root,expectedGrant:g,completeSend:c.send,identity:i})||f.sdk.reference.observedAt>Date.now()))fail();
     if(issuerFacts.grant&&g&&(canonical(JSON.parse(issuerFacts.grant.scopes_json))!==canonical(g.scopes)||issuerFacts.grant.created_at!==g.createdAt||issuerFacts.grant.expires_at!==g.expiresAt))fail();
    }
    data.noticesStage=stages.find(v=>v.stage==='notices')??null;
    const allTickets=[],uses=new Map(),owner=f.ownerFacts;
    if(owner.tickets.length>6||owner.projects.length>1||owner.approvals.length>3||owner.preparations.length>1||owner.selections.length>1)fail();
    for(const [key,raw]of owner.tickets){
     const use=key.endsWith(':use'),r=prepDecode(use?'TicketUse':'Ticket',raw);
     if(key!=='owner-ticket:'+r.ticketHash+(use?':use':''))fail();
     if(use){if(uses.has(r.ticketHash))fail();uses.set(r.ticketHash,r);}else allTickets.push(r);
    }
    if(new Set(allTickets.map(t=>t.action)).size!==allTickets.length)fail();
    const expectedMap=data.projectRef??(owner.projects.length?prepDecode('ProjectRef',owner.projects[0][1]):null);
    if(owner.projects.length&&(owner.projects[0][0]!=='owner-project-ref:'+expectedMap.projectRef||expectedMap.preconnectionId!==id||expectedMap.sourceRevision!==source.sourceRevision||expectedMap.projectId!==source.project.projectId||expectedMap.revision!==source.project.revision||expectedMap.subjectHash!==evidence('subject',{accessRealmHash:evidence('realm',{...source.access,origin:source.origin}),subject:p.subject})))fail();
    let pendingUsed=false;
    for(const ticket of allTickets){
     const n=ownerStages.indexOf(ticket.action),known=stages.find(s=>s.stage===ticket.action);
     if(n<0||n>receipts.length||ticket.preconnectionId!==id||ticket.sourceRevision!==source.sourceRevision||!expectedMap||ticket.projectRef!==expectedMap.projectRef||ticket.subjectHash!==expectedMap.subjectHash||ticket.expiresAt>expectedMap.expiresAt||ticket.createdAt<source.window.startedAt||ticket.createdAt>Date.now()||ticket.action==='connection'&&(ticket.ticketHash!==data.sourceSnapshot?.initialTicketHash||ticket.connectionRef!==null)||ticket.action!=='connection'&&ticket.connectionRef!==issuerFacts.connection?.connectionRef||known&&ticket.ticketHash!==known.ticket.ticketHash)fail();
     const use=uses.get(ticket.ticketHash);if(use&&(use.consumedAt<ticket.createdAt||use.consumedAt>=ticket.expiresAt||use.consumedAt>Date.now()))fail();
     if(use&&!known)pendingUsed=true;
    }
    for(const ticketHash of uses.keys())if(!allTickets.some(t=>t.ticketHash===ticketHash))fail();
    for(const [key,raw]of owner.approvals){
     const a=prepDecode('ConfigurationApproval',raw),approvalHash=prepHash('ConfigurationApproval',a);
     if(key!=='connection-approval:'+approvalHash||!allTickets.some(ticket=>{const use=uses.get(ticket.ticketHash);return use&&use.recordHash===a.csrfReceiptHash&&use.recordHash===evidence('decision',{ticket,decision:'approve',projectHash:projectHash(source.project),goal:source.goal,clientId:source.clientId,approvedAt:a.approvedAt,expiresAt:a.expiresAt});}))fail();
    }
    if(f.selected){
     if(owner.preparations.length!==1||owner.selections.length!==1||owner.preparations[0][0]!=='preparation:'+id+':record'||owner.preparations[0][1]!==prepEncode('OwnerPreparation',f.selected.preparation)||owner.selections[0][0]!=='afw.finite-owner-selection.v1:'+f.selected.selection.selectionHash||owner.selections[0][1]!==prepEncode('Selection',f.selected.selection))fail();
    }else if(owner.preparations.length||owner.selections.length)fail();
    const noticeFacts=earlyNotice??await noticePrimary(f,data,issuerFacts);
    qualifyNoticeLink(f,data,issuerFacts,noticeFacts);
    return {receipt:receipts.at(-1)??null,receipts,stages,pendingUsed,data,enrollment,ack,issuerFacts,noticeFacts};
   };
   const qualified=await qualify(first,observed),again=await primary(),second=await facts(),secondQualified=await qualify(second,again);
   const snapshot=(f,physical,q)=>({
    sourceBase:source,preconnectionId:capsule.preconnectionId,capsuleHash:capsule.capsuleHash,
    anchor:f.anchor,physical,
    preparation:Object.fromEntries(['sourceSnapshot','ticket','ticketUse','projectRef','preconnection','stageApproval','approval','noticeLink'].map(k=>[k,q.data[k]??null])),
    records:{inventory:[...f.inventory],effects:[...f.effects],enrollment:[...f.enrollment],issuer:f.issuer,sdk:f.sdk.entries,notice:f.notice},
    installed:{receipt:q.receipt,receipts:q.receipts,stages:q.stages,enrollment:q.enrollment,ack:q.ack},
    ownerFacts:f.ownerFacts,pendingUsed:q.pendingUsed,cleanupScope:f.cleanupScope,selected:f.selected,
    noticeRows:q.noticeFacts,
    issuerRows:{schema:null,fence:null,consent:null,grant:null,authorization:null,grantLink:null,relation:null,connection:null,...q.issuerFacts}
   });
   const pair={first:snapshot(first,observed,qualified),second:snapshot(second,again,secondQualified)};
   if(!sameOwnerSnapshot(pair.first,pair.second))fail();
   current(clock.lease);
   return pair;
   };
   let pair;
   if(pin){
    const [snapshots,active]=await retain(Promise.allSettled([
     retain(observeSnapshots()),retain(readActiveConfiguration(pin))
    ]));
    current(clock.lease);
    if(snapshots.status!=='fulfilled'||active.status!=='fulfilled'||proofs.connectionAck!==pin||
       canonical(active.value)!==canonical(proofs.versions[pin.versionId]))fail();
    pair=snapshots.value;
   }else pair=await observeSnapshots();
   const frozen=freezeOwnerPhaseData(pair);
   if(oauthRead&&!sealed){
    const {versions,pointer,currentConfiguration}=frozen.second.physical,initial=versions[capsule.activatedVersionId];
    if(requested!==null||!checkedQa||!initial||!currentConfiguration||!pointer||
       !Object.hasOwn(versions,pointer.versionId)||canonical(versions[pointer.versionId])!==canonical(currentConfiguration))fail();
    oauthRead.sealed=Object.freeze({anchor:versionAnchor,id:capsule.preconnectionId,
     qaId:qaVersionId,initialId:capsule.activatedVersionId,qa:freezeOwnerPhaseData(checkedQa),initial,pointer,current:currentConfiguration,
     // Only the issuer identity from the two fully checked opening reads may
     // select the keys for a later POST. This is not evidence of any D1 row.
     postIdentity:oauthRead.openingGet?null:frozen.second.records.issuer.reservation?.identity??null,
     backupRaw:frozen.second.anchor.backupRaw});
    Object.freeze(oauthRead);
   }
   if(proofs){
    const v=frozen.second.physical;
    if(!proofs.key){
     if(!checkedQa)fail();
     proofs.backupRaw=frozen.second.anchor.backupRaw;
     proofs.key=versionAnchor;proofs.qa=freezeOwnerPhaseData(checkedQa);proofs.initial=v.versions[capsule.activatedVersionId];
     if(!proofs.initial)fail();
    }
    proofs.pointer=v.pointer;proofs.current=v.currentConfiguration;proofs.versions=v.versions;
   }
   return frozen;
  };
  return await (native?continueFiniteOwnerStageWork({ctx,env,originalLease:parent},collect):
   observeFiniteFactualReadWork({ctx,env,originalLease:clock.lease,requestLease:parent},collect));
 }finally{if(parentSignal&&onAbort)parentSignal.removeEventListener('abort',onAbort);clock?.close();}
}


// Existing consumer projection of the ORIGINAL SQL row, never an ACK row hash.
function noticeEventHash(row){
 return evidence('event',{grantId:row.grant_id,projectId:row.project_id,subject:row.user_id,clientId:row.client_id,resource:row.resource,revision:row.revision,action:row.action,purpose:row.purpose,requestId:row.request_id,sequence:row.sequence,issuedAt:row.issued_at,expiresAt:row.expires_at});
}
function qualifyNoticeLink(f,data,rows,notice){
 const link=data.noticeLink;if(!link)return;
 const n=f.notice,r=n.reservation,i=f.issuer.reservation?.identity,send=n.operations.consent.send,ack=n.operations.consent.ack;
 if(!i||!r||n.freeze||!data.preconnection||!data.approval||!rows.grant||!rows.authorization||!rows.grantLink||!rows.relation||!rows.connection||!f.sdk.root||!f.sdk.grant||!notice.schema||notice.tickets.length!==1||notice.events.length!==1||n.operations.ticket.ack?.outcome!=='applied'||!n.operations.ticket.send||!send||ack?.outcome!=='applied')fail();
 const row=notice.events[0],ceiling=Math.min(send.accessExpiresAt,r.accessExpiresAt,data.preconnection.owner.accessExpiresAt,data.preconnection.expiresAt,data.approval.expiresAt,rows.connection.expiresAt,Date.parse(i.consentExpiresAt),Date.parse(rows.grant.expires_at),r.ticket.permissionExpiresAt,i.C0);
 qualifyNoticeConsentEvent(row,i,r.ticket,send);
 if(link.preconnectionId!==i.preconnectionId||link.grantHash!==rows.grantLink.grantHash||link.grantHash!==sha(i.grantId)||link.sequence!==row.sequence||link.sequence!==ack.sequence||link.eventHash!==noticeEventHash(row)||link.acceptedAt<Math.max(ack.observedAt,row.issued_at,rows.grantLink.acceptedAt)||link.acceptedAt>=send.window.deadline||link.acceptedAt>=Math.min(ceiling,r.ticket.expiresAt)||link.acceptedAt>Date.now()||Date.now()>=ceiling)fail();
}
function qualifyNoticeConsentEvent(row,i,t,send){
 fields(row,['sequence','grant_id','project_id','user_id','client_id','resource','revision','action','purpose','request_id','issued_at','expires_at']);
 if(!Number.isSafeInteger(row.sequence)||row.sequence<=0||!Number.isSafeInteger(row.issued_at)||row.issued_at<Math.max(send.window.startedAt,t.issuedAt,send.issuedAt)||row.issued_at>=Math.min(send.window.deadline,t.permissionExpiresAt)||row.issued_at>Date.now())fail();
 const expected={sequence:row.sequence,grant_id:i.grantId,project_id:i.projectId,user_id:i.subject,client_id:i.clientId,resource:i.resource,revision:i.projectRevision,action:'grant',purpose:'afw.dossier-monitoring.v1',request_id:t.requestId,issued_at:row.issued_at,expires_at:t.permissionExpiresAt};
 if(canonical(row)!==canonical(expected))fail();
}
function qualifyNoticeConsentBaseline(pair){
 for(const s of [pair.first,pair.second]){
  const n=s.records.notice,issuer=s.records.issuer,rows=s.issuerRows;
  if(s.preparation.noticeLink||!s.installed.receipt||!s.noticeRows.schema||!n.reservation||n.freeze||n.operations.ticket.ack?.outcome!=='applied'||!n.operations.ticket.send||n.operations.consent.send||n.operations.consent.ack||s.noticeRows.tickets.length!==1||s.noticeRows.events.length)fail();
  if(!issuer.reservation||issuer.operations.grant.ack?.outcome!=='applied'||!rows.grant||!rows.authorization||!rows.grantLink||!rows.relation||!rows.connection)fail();
  for(const v of Object.values(issuer.operations))if(v.send&&!v.ack||v.ack&&!v.send)fail();
  const names=new Set(s.records.sdk.map(([key])=>key)),prefix='afw.finite-owner-issuer-provenance.v1:'+s.preconnectionId+':';
  if(!['root','grant','sdk_begin:send','sdk_begin:observed','sdk_approve:send','sdk_approve:observed','sdk_complete:send','sdk_complete:observed'].every(key=>names.has(prefix+key)))fail();
  for(const [key]of s.records.sdk)if(key.endsWith(':send')&&!names.has(key.slice(0,-4)+'observed'))fail();
 }
 const {sourceBase,installed,preconnectionId,capsuleHash}=pair.second,r=installed.receipt;
 if(installed.receipts.length!==2||r.stage!=='notices')fail();
 const source=validateFiniteOwnerSource({...sourceBase,phase:'notice_consent',currentPublication:{stage:'notices',versionId:r.versionId,deploymentId:r.deploymentId,receiptHash:r.receiptHash}});
 return Object.freeze({source,preconnectionId,capsuleHash});
}
function expectedNoticeTicket(i,t){return {handle_hash:t.handleHash,request_id:t.requestId,user_id:i.subject,grant_id:i.grantId,project_id:i.projectId,client_id:i.clientId,resource:i.resource,purpose:'afw.dossier-monitoring-owner.v1',action:'grant',revision:i.projectRevision,expected_sequence:t.expectedSequence,issued_at:t.issuedAt,expires_at:t.expiresAt,permission_expires_at:t.permissionExpiresAt};}
function requireEmptyNotice(s){
 const n=s.records.notice;
 if(s.preparation.noticeLink||n.reservation||n.freeze||Object.values(n.operations).some(v=>v.send||v.ack)||s.noticeRows.tickets.length||s.noticeRows.events.length)fail();
}
function sameOwnerSnapshot(left,right){
 // Each snapshot reads its own ordered, canonical wire strings. Compare
 // the backup directly instead of serializing megabytes of base64 again.
 const a=left.anchor.backupRaw,b=right.anchor.backupRaw;
 if(a.length!==b.length)return false;
 for(let i=0;i<a.length;i++){
  if(a[i].length!==2||b[i].length!==2||typeof a[i][1]!=='string'||
     a[i][0]!==b[i][0]||a[i][1]!==b[i][1])return false;
 }
 const rest=s=>({...s,anchor:{...s.anchor,backupRaw:null}});
 return canonical(rest(left))===canonical(rest(right));
}
function freezeOwnerPhaseData(value){
 if(value&&typeof value==='object'){for(const v of Object.values(value))freezeOwnerPhaseData(v);Object.freeze(value);}return value;
}
function qualifySettledOwnerPair(pair){
 for(const s of [pair.first,pair.second]){
  if(s.records.effects.length&&!s.installed.receipt||s.preparation.ticketUse&&!s.preparation.stageApproval)fail();
  if(s.installed.stages.some(v=>v.upload.state!=='absent'&&!v.receipt||v.activation.state!=='absent'&&!v.receipt))fail();
  if(s.installed.receipts.length<2)requireEmptyNotice(s);
  for(const operation of [...Object.values(s.records.issuer.operations),...Object.values(s.records.notice.operations)]){
   if(Boolean(operation.send)!==Boolean(operation.ack))fail();
  }
  if(s.records.notice.operations.consent.ack?.outcome==='applied'&&!s.preparation.noticeLink)fail();
  const names=new Set(s.records.sdk.map(([key])=>key));
  for(const [key]of s.records.sdk)if(key.endsWith(':send')&&!names.has(key.slice(0,-4)+'observed'))fail();
 }
 const {sourceBase,installed,preconnectionId,capsuleHash}=pair.second,r=installed.receipt;
 const phase={connection:'read_consent',notices:'notice_consent',finite:'finite_prearm'}[r?.stage]??'closed_ui';
 const source=r?validateFiniteOwnerSource({...sourceBase,phase,currentPublication:{stage:r.stage,versionId:r.versionId,deploymentId:r.deploymentId,receiptHash:r.receiptHash}}):sourceBase;
 return Object.freeze({source,preconnectionId,capsuleHash});
}
async function readOwnerTimeline({ctx,env},lease,preconnectionId=null,proofs=null){
 const pair=await observeOwnerPhasePair({ctx,env,parent:lease,...preconnectionId?{preconnectionId}:{}},'owner-request',proofs);
 return pair;
}
function chooseOwnerStage(timeline){
 const context=qualifySettledOwnerPair(timeline),s=timeline.second,n=s.installed.receipts.length;
 if(s.selected||s.pendingUsed||n===3)fail();
 if(n===0){if(s.installed.enrollment||s.records.sdk.length||s.records.issuer.reservation||s.preparation.preconnection||s.preparation.ticketUse)fail();return {stage:'connection',context};}
 const issuer=s.records.issuer,rows=s.issuerRows;
 if(!issuer.reservation||!rows.grant||!rows.authorization||!rows.grantLink||!rows.relation||!rows.connection||issuer.operations.grant.ack?.outcome!=='applied'||!s.records.sdk.some(([key])=>key.endsWith(':sdk_complete:observed')))fail();
 if(n===1){requireEmptyNotice(s);return {stage:'notices',context};}
 if(n===2&&s.preparation.noticeLink&&s.records.notice.operations.consent.ack?.outcome==='applied'&&s.noticeRows.events.length===1)return {stage:'finite',context};
 fail();
}
// Only the exact, frozen options object created during a completed POST
// can borrow its immutable byte projections. Never cache by subject, grant,
// id, parent, worker or deployment. A separate call always starts fresh.
const grantLookups=new WeakMap();
export async function readPrivateQaFiniteOwnerContext(options){
 if(arguments.length!==1)fail();
 const seal=grantLookups.get(options);
 return qualifySettledOwnerPair(await observeOwnerPhasePair(options,'owner-request',null,seal??null));
}

/** Data only for the fixed setup producer. This route is never an owner HTTP
 * request and cannot be entered with a fresh synthetic Request. */
export async function readPrivateQaFiniteSetupPrearmContext({ctx,env,parent}){
 const pair=await observeOwnerPhasePair({ctx,env,parent},'native-setup');
 const owner=qualifySettledOwnerPair(pair),snapshot=pair.second;
 if(owner.source.phase!=='finite_prearm'||snapshot.installed.receipts.length!==3||!snapshot.cleanupScope||
    !snapshot.selected||snapshot.selected.binding!==null||snapshot.pendingUsed||!snapshot.preparation.noticeLink||
    snapshot.noticeRows.events.length!==1)fail();
 return {ownerSource:owner.source,snapshot};
}


/** Fixed native connection producer. One original human continuation owns every
 * native result; journal DATA is observed but never resumes this stack. */
// Only applied to new owner interactions. Never shorten the original alarm,
// the cleanup lease or any recovery records already committed.
function ownerWindowAvailable(source){
 return finiteOwnerWindowAvailable(source.window.expiresAt,Date.now());
}
function ownerWindowSummary(source){
 if(source.project.synthetic!==true)fail();
 const id=String(source.project.projectId).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const limit=finiteOwnerCommandBy(source.window.expiresAt);
 const iso=new Date(limit).toISOString();
 const local=new Intl.DateTimeFormat('es-AR',{timeZone:'America/Argentina/Buenos_Aires',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(limit);
 return '<p>Expediente de prueba de AFW · <bdi>'+id+'</bdi> · revisión '+source.project.revision+'</p>'+
  '<p>Confirmá el inicio antes de las <time datetime="'+iso+'">'+local+' de Argentina ('+iso.slice(11,19)+' UTC)</time>. Un permiso puede vencer antes. Si ya pasó la hora, cerrá esta pestaña.</p>';
}
export async function handlePrivateQaFiniteOwnerConnection(options,originalLease){return handlePrivateQaFiniteOwnerChoice(options,originalLease);}
export async function handlePrivateQaFiniteOwnerChoice({request,env,ctx},originalLease){
 let clock,onAbort,failed=false,position='entry';
 try{
  if(readFiniteOwnerRequestContext(originalLease).root!==originalLease)fail();
  return await observeFiniteOwnerRequestWork({ctx,env,originalLease},()=>finiteNativeOperation(originalLease,ctx,async firstFailure=>{
   const received=connectionMetadata(request.headers),storage=ctx.storage,db=env.RELEASE_DB,fetcher=globalThis.fetch;
   const metadata=env.AFW_QA_VERSION,reader=env.AFW_MCP_CLOSURE_READ_TOKEN,publisher=env.AFW_MCP_CLOSURE_PUBLISH_TOKEN;
   const native={get:storage.get,list:storage.list,transaction:storage.transaction,sync:storage.sync,getAlarm:storage.getAlarm},headers=request.headers,signal=request.signal,url=request.url,headerBytes=canonical([...headers]);
   // Capture native objects/methods ONCE for the whole original continuation.
   // New first-primary sessions/statements are still captured per operation.
   const actor=ctx.id,toString=actor?.toString,self=env.AFW_INDEPENDENT_CLOSURE,node=env.AFW_RELEASE_EVENTS_NODE,alias=env.AFW_FINITE_OWNER_OAUTH_KV,qaVersionId=metadata?.id;
   const dbMethods={prepare:db?.prepare,withSession:db?.withSession},selfMethods={idFromName:self?.idFromName,get:self?.get},nodeMethods={idFromName:node?.idFromName,idFromString:node?.idFromString,get:node?.get},aliasMethods={get:alias?.get,put:alias?.put,delete:alias?.delete,list:alias?.list};
   if([toString,...Object.values(native),...Object.values(dbMethods),...Object.values(selfMethods),...Object.values(nodeMethods),...Object.values(aliasMethods)].some(value=>typeof value!=='function'))fail();
   const actorId=Reflect.apply(toString,actor,[]);if(!hex(actorId))fail();
   let activeChild=null,admission=null;
   const holders=()=>{
    current(originalLease);
    if(failed||ctx.storage!==storage||ctx.id!==actor||actor.toString!==toString||Reflect.apply(toString,actor,[])!==actorId||env.RELEASE_DB!==db||Object.keys(dbMethods).some(key=>db[key]!==dbMethods[key])||env.AFW_INDEPENDENT_CLOSURE!==self||Object.keys(selfMethods).some(key=>self[key]!==selfMethods[key])||env.AFW_RELEASE_EVENTS_NODE!==node||Object.keys(nodeMethods).some(key=>node[key]!==nodeMethods[key])||env.AFW_FINITE_OWNER_OAUTH_KV!==alias||Object.keys(aliasMethods).some(key=>alias[key]!==aliasMethods[key])||globalThis.fetch!==fetcher||env.AFW_QA_VERSION!==metadata||metadata.id!==qaVersionId||env.AFW_MCP_CLOSURE_READ_TOKEN!==reader||env.AFW_MCP_CLOSURE_PUBLISH_TOKEN!==publisher||Object.keys(native).some(k=>storage[k]!==native[k])||request.headers!==headers||request.signal!==signal||request.url!==url||request.method!=='POST'||canonical([...headers])!==headerBytes)fail();
    if(admission)current(admission.lease);
   };
   clock=createFiniteInitialLease(readFiniteOwnerRequestDeadline(originalLease),readFiniteOwnerRequestDeadline(originalLease),holders,fail);
   onAbort=()=>{clock.close();};originalLease.signal.addEventListener('abort',onAbort,{once:true});
   const check=()=>{current(clock.lease);if(activeChild)current(activeChild);};
   const wait=async work=>{check();const promise=work();const value=await clock.wait(retain(promise),activeChild??clock.lease);check();return value;};
   const first=error=>{failed=true;firstFailure(error);};
   const bytes=await wait(()=>received.method==='POST'?readFiniteOwnerNoticeConsentBody(request,check,first):connectionBytes(request,check,first));
   const original=new Request(connectionUrl,{method:received.method,headers,body:bytes.length?bytes:undefined,signal:originalLease.signal});
   const grammar=qualifyFiniteOwnerChoiceRequest(original,bytes);
   // Start every request with two full independent observations. A GET after
   // OAuth may reuse only its own verified immutable versions. Never carry
   // an OAuth request's proof forward, or cache identity, D1 or live heads.
   const firstForm=grammar.method==='GET'&&!(headers.get('Cookie')??'').includes('__Host-afw-finite-prepare=');
   const opening={root:originalLease,firstForm};
   const initial=await wait(()=>observeOwnerPhasePair({ctx,env,parent:originalLease},'owner-request',opening)),initialState=initial.second;
   const {stage,context:initialContext}=chooseOwnerStage(initial);
   const nextForm=grammar.method==='GET'&&!firstForm&&stage!=='connection';
   const proofs=grammar.method==='POST'||firstForm||nextForm?opening:null;
   if(nextForm)proofs.formPointer=initialState.physical.pointer;
   if(firstForm&&(stage!=='connection'||initialState.preparation.sourceSnapshot))fail();
   if(headers.get('x-afw-finite-version')!==initialContext.source.currentPublication.versionId)fail();
   if(!ownerWindowAvailable(initialContext.source))return pending(403);
   const id=initialState.preconnectionId,stageIndex=ownerStages.indexOf(stage);
   let initialContextAvailable=true;
   const readChoice=async(parent,requested)=>{
    check();current(parent);
    if(readFiniteOwnerRequestContext(parent).root!==originalLease||requested!==null&&requested!==id)fail();
    if(initialContextAvailable){
     // The first source read uses the pair just qualified by this same native
     // request. Each subsequent check rereads current source and owner facts.
     initialContextAvailable=false;
     return initialContext;
    }
    const pair=await wait(()=>readOwnerTimeline({ctx,env},parent,requested,proofs));
    for(const state of [pair.first,pair.second]){
     if(state.preconnectionId!==id||state.capsuleHash!==initialState.capsuleHash||canonical(state.sourceBase)!==canonical(initialState.sourceBase)||state.installed.receipts.length!==stageIndex||canonical(state.records.effects)!==canonical(initialState.records.effects)||canonical(state.records.sdk)!==canonical(initialState.records.sdk)||canonical(state.records.issuer)!==canonical(initialState.records.issuer)||state.cleanupScope||state.selected)fail();
     if(stageIndex<2)requireEmptyNotice(state);
     else if(canonical(state.records.notice)!==canonical(initialState.records.notice)||canonical(state.noticeRows)!==canonical(initialState.noticeRows))fail();
    }
    const source=stageIndex===0?pair.second.sourceBase:qualifySettledOwnerPair(pair).source;
    if(canonical(source)!==canonical(initialContext.source))fail();
    return Object.freeze({source,preconnectionId:id,capsuleHash:pair.second.capsuleHash});
   };
   const choice=await wait(()=>continuePrivateQaFiniteOwnerChoice({ctx,env,request:original},originalLease,readChoice));
   if(grammar.method==='GET'){
    if(choice.status!==200||choice.stage!==stage||!hex(choice.handle)||!hex(choice.projectRef)||choice.goal!==initialState.sourceBase.goal||!Number.isSafeInteger(choice.expiresAt)||choice.expiresAt<=Date.now())fail();
    const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const title={connection:'Preparar configuración de lectura',notices:'Preparar configuración de avisos',finite:'Preparar único ensayo finito'}[stage];
    const detail=stage==='finite'?finiteOwnerCleanupScopeText:stage==='notices'?'Preparar avisos no concede el permiso: lo decidirás en un formulario separado.':'La lectura y los avisos requieren decisiones separadas.';
    // The tab stays identifiable after navigation. Only the POST receipt can say it succeeded.
    const label=stage==='finite'?'Autorizar este único ensayo y su cierre':stage==='notices'?'Preparar avisos':'Preparar lectura';
    const hint=stage==='connection'?'<p>Pulsá una sola vez y esperá la confirmación antes de reconectar al asistente.</p><p>Tené abierta la ficha de AFW en ChatGPT. Si hay dos cuentas, ubicá «AFW · QA principal» antes de empezar.</p>':'';
    const html='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>AFW · '+title+'</title></head><body><main>'+
     '<h1>'+title+'</h1>'+ownerWindowSummary(initialContext.source)+'<p>'+escape(choice.goal)+'</p><p>'+detail+'</p>'+hint+
     '<form method="post" action="/connections/finite-prepare"><input type="hidden" name="handle" value="'+choice.handle+'"><input type="hidden" name="projectRef" value="'+choice.projectRef+'">'+
     '<button type="submit" name="decision" value="approve">'+label+'</button></form></main></body></html>';
    check();return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Set-Cookie':'__Host-afw-finite-prepare='+choice.handle+'; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age='+Math.max(0,Math.floor((choice.expiresAt-Date.now())/1000))}});
   }
   if(choice.status!==202||choice.stage!==stage||choice.preconnectionId!==id)fail();
   admission=consumeFiniteOwnerStageAdmission({ctx,env,preconnectionId:id,stage},originalLease);
   position='approved';
   return await publishApprovedStage({ctx,env},originalLease,admission,initial);
   async function publishApprovedStage(options,parent,stageAdmission,approvedTimeline){
    if(options.ctx!==ctx||options.env!==env||parent!==originalLease||stageAdmission!==admission||approvedTimeline!==initial)fail();
    return adoptFiniteOwnerRequestStageWork({ctx,env,admission,originalLease},async()=>{
    const approved=await wait(()=>readOwnerTimeline({ctx,env},originalLease,id,proofs)),expected=structuredClone(approved.second),stageFacts=expected.installed.stages.find(v=>v.stage===stage),prep={...expected.preparation,...stageFacts},capsule=expected.anchor.anchors.capsule,plan=expected.anchor.anchors.plan,resident=readPrivateQaFiniteCandidate();
    if(!stageFacts||expected.installed.receipts.length!==stageIndex||expected.selected||expected.cleanupScope||stageFacts.upload.state!=='absent'||stageFacts.activation.state!=='absent')fail();
    if(!prep.preconnection||!prep.stageApproval||!prep.ticketUse||stage==='connection'&&(prep.noticeLink||expected.records.effects.length||expected.installed.enrollment||expected.installed.receipt)||stage!=='connection'&&(!expected.installed.enrollment||!expected.installed.ack)||prep.ticket.ticketHash!==sha(grammar.handle)||prep.ticket.projectRef!==grammar.projectRef||prepHash('StageApproval',prep.stageApproval)!==admission.stageApprovalHash||canonical(admission.ownerSource)!==canonical(initialContext.source))fail();
    clock.narrow(Math.min(capsule.C0,prep.preconnection.expiresAt,prep.preconnection.owner.accessExpiresAt,prep.approval.expiresAt,plan.readerExpiresAt,plan.publisherExpiresAt));
    if(stageIndex)clock.narrow(Math.min(Date.parse(expected.issuerRows.grant.expires_at),Date.parse(expected.issuerRows.consent.expires_at),expected.issuerRows.connection.expiresAt,...stageIndex===2?[expected.noticeRows.events[0]?.expires_at??0,expected.records.notice.reservation?.ticket.permissionExpiresAt??0]:[]));
    const prior=expected.installed.receipts.at(-1)??{versionId:capsule.activatedVersionId,deploymentId:capsule.activatedDeploymentId};
    const baseline={versionId:prior.versionId,deploymentId:prior.deploymentId,module:resident.module,configuration:expected.physical.currentConfiguration};
    const configuration=ownerStageConfiguration(stage,plan.configuration,prep.approval,prep.preconnection,expected.issuerRows,capsule);
    const candidate={module:resident.module,configuration},candidateBytes=Uint8Array.from(resident.bytes);
    if(sha(candidateBytes)!==capsule.moduleHash||candidateBytes.length!==plan.moduleBytes||resident.sourceRevision!==capsule.sourceRevision||resident.sourceTree!==capsule.sourceTree)fail();
    const backupEntry=expected.anchor.backupRaw.find(([key])=>key.endsWith(':backup'));if(!backupEntry)fail();
    const backup=uploadRecord('Backup',backupEntry[1]),rollbackBytes=Buffer.concat(expected.anchor.backupRaw.filter(([key])=>key.includes(':chunk:')).map(([,raw])=>Buffer.from(uploadRecord('Chunk',raw).content,'base64')));
    if(rollbackBytes.length!==backup.moduleBytes||sha(rollbackBytes)!==backup.moduleHash||restorationConfigurationHash(backup.rawConfiguration)!==backup.rawConfigurationHash)fail();
    const rollback={versionId:backup.baselineVersionId,module:{name:'index.mjs',bytes:backup.moduleBytes,sha256:backup.moduleHash},configuration:backup.rawConfiguration};
    let ownEnrollment=null,ownEnrollmentAck=null,writer=null,enrollmentResult=null,enrollmentAckResult=null;
    let ownUploadSend=null,actualUploadPromise=null,actualUploadResult=null,uploadSettled=false,ownUploadAck=null;
    let ownActivationSend=null,actualActivationPromise=null,actualActivationResult=null,activationSettled=false,ownActivationAck=null;
    let ownReceipt=null,receiptWrite=null,receiptReadback=null;
    const states=['approved','enrollment-recorded','enrollment-ack-recorded','upload-send-recorded','upload-native-pending','upload-ack-recorded','upload-observed','activation-send-recorded','activation-native-pending','activation-ack-recorded','activation-observed','receipt-recorded','complete'];
    const engine=createFiniteFixedPolicyEngine({ctx,env},check);
    const identity=effect=>({kind:'connection',preconnectionId:id,sourceRevision:capsule.sourceRevision,stage,effect});
    const journal=effect=>createFinitePolicyEffectJournal({storage,identity:identity(effect),now:Date.now}),upload=journal('upload'),activation=journal('activation');
    const contextHash=digest('afw.finite-connection-context.v1',{preconnection:prep.preconnection,stageApproval:prep.stageApproval,predecessors:expected.installed.receipts,grant:stageIndex?expected.issuerRows.grantLink:null,notice:stageIndex===2?prep.noticeLink:null});
    const updateAnchor=()=>{expected.anchor.enrollment=structuredClone(expected.records.enrollment);expected.anchor.effects=structuredClone(expected.records.effects);};
    const ordered=rows=>rows.sort(([a],[b])=>a<b?-1:a>b?1:0);
    async function recheckOwned(){
     check();if(!states.includes(position)||['upload-native-pending','activation-native-pending'].includes(position))fail();
     if(actualUploadPromise&&!uploadSettled||actualActivationPromise&&!activationSettled)fail();
     if(stage==='connection'&&states.indexOf(position)>=states.indexOf('enrollment-recorded')&&(!writer||!enrollmentResult||enrollmentResult.enrollment!==ownEnrollment))fail();
     if(stage==='connection'&&states.indexOf(position)>=states.indexOf('enrollment-ack-recorded')&&(!enrollmentAckResult||enrollmentAckResult.ack!==ownEnrollmentAck))fail();
     if(states.indexOf(position)>=states.indexOf('upload-send-recorded')&&!ownUploadSend)fail();
     if(states.indexOf(position)>=states.indexOf('upload-ack-recorded')&&(!actualUploadPromise||!uploadSettled||!actualUploadResult||ownUploadAck?.resourceId!==actualUploadResult.id))fail();
     if(states.indexOf(position)>=states.indexOf('activation-send-recorded')&&!ownActivationSend)fail();
     if(states.indexOf(position)>=states.indexOf('activation-ack-recorded')&&(!actualActivationPromise||!activationSettled||!actualActivationResult||ownActivationAck?.resourceId!==actualActivationResult.id))fail();
     if(states.indexOf(position)>=states.indexOf('receipt-recorded')&&(!ownReceipt||!receiptWrite||!receiptReadback))fail();
     const pair=await wait(()=>observeOwnerPhasePair({ctx,env,parent:originalLease,preconnectionId:id},'owner-request',proofs));
     if(!sameOwnerSnapshot(pair.first,expected)||!sameOwnerSnapshot(pair.second,expected))fail();check();
    }
    const withChild=action=>clock.child(async(l,end)=>{activeChild=l;try{check();return await action(l,end);}finally{activeChild=null;}});
    const sync=()=>wait(()=>Reflect.apply(native.sync,storage,[]));
    const setEnrollment=(kind,record)=>{
     expected.records.enrollment.push(['afw.finite-preparation-cleanup.v1:'+(kind==='Enrollment'?'enrollment':'ack'),enrollmentEncode(kind,record)]);ordered(expected.records.enrollment);
     expected.installed[kind==='Enrollment'?'enrollment':'ack']=structuredClone(record);updateAnchor();
    };
    const setEffect=(kind,record,effect)=>{
     const prefix='afw.finite-policy-effect.v1:',key=prefix+effectIdentity(identity(effect))+':'+({ConnectionSend:'send',ConnectionAck:'ack',ConnectionReceipt:'receipt'})[kind];
     if(expected.records.effects.some(([k])=>k===key))fail();
     expected.records.effects.push([key,prepEncode(kind,record)]);
     if(kind==='ConnectionSend'){
      const head=prefix+'writer-head',raw=JSON.stringify({identityHash:effectIdentity(identity(effect)),sendHash:prepHash(kind,record)}),prior=expected.records.effects.find(row=>row[0]===head);
      if(prior)prior[1]=raw;else expected.records.effects.push([head,raw]);
     }
     ordered(expected.records.effects);updateAnchor();
     const target=expected.installed.stages.find(v=>v.stage===stage),j=target[effect];
     if(kind==='ConnectionSend'){j.state='issued';j.send=structuredClone(record);}
     if(kind==='ConnectionAck'){j.state='acknowledged';j.ack=structuredClone(record);if(effect==='upload')expected.physical.versions[record.resourceId]=structuredClone(configuration);}
     if(kind==='ConnectionReceipt'){j.state='installed';j.receipt=structuredClone(record);target.receipt=structuredClone(record);expected.installed.receipts.push(structuredClone(record));}
    };
    const record=async(j,kind,value,method,l,state)=>{
     check();const result=await wait(()=>j[method](value,l));if(result.status!=='recorded'||result.recordHash!==prepHash(kind,value))fail();
     await sync();const read=await wait(()=>j.read(l));if(read.state!==state||prepEncode(kind,read[method==='issue'?'send':method==='acknowledge'?'ack':'receipt'])!==prepEncode(kind,value))fail();
     return {result,read};
    };
    await recheckOwned();
    await withChild(async l=>{
     await engine.readPointer(baseline,l);
     // Both version IDs are fixed. Keep both complete reads and the fresh
     // owner check within this same lease, before enrollment or any SEND.
     if(stage==='connection'){
      if(baseline.versionId===rollback.versionId)fail();
      const reads=await retain(Promise.allSettled([engine.readVersion(baseline,l),engine.readVersion(rollback,l,true)]));
      check();l.assertCurrent();if(reads.some(result=>result.status!=='fulfilled'))fail();
     }else{
      await engine.readVersion(baseline,l);
      await engine.readVersion(rollback,l,true);
     }
     await recheckOwned();
    });
    if(stage==='connection')await withChild(async(l,end)=>{
     await recheckOwned();
     writer=await wait(()=>prepareFinitePreparationEnrollmentWrite({ctx,env,preconnectionId:id,stageApprovalHash:admission.stageApprovalHash,ownerSource:admission.ownerSource,baseline,baselineBytes:Uint8Array.from(resident.bytes)},l,end));
     await recheckOwned();enrollmentResult=await wait(()=>writer.recordEnrollment());ownEnrollment=enrollmentResult.enrollment;
     setEnrollment('Enrollment',ownEnrollment);position='enrollment-recorded';await recheckOwned();
     enrollmentAckResult=await wait(()=>writer.recordAck());ownEnrollmentAck=enrollmentAckResult.ack;
     setEnrollment('Ack',ownEnrollmentAck);position='enrollment-ack-recorded';await recheckOwned();
    });
    if(stage==='finite'){
     const reservation=expected.records.issuer.reservation,rootRow=expected.records.sdk.find(([key])=>key.endsWith(':root')),grantRow=expected.records.sdk.find(([key])=>key.endsWith(':grant'));
     if(!reservation||!rootRow||!grantRow||!prep.noticeLink||!expected.issuerRows.grantLink)fail();
     const rootRecord=JSON.parse(rootRow[1]),grantRecord=JSON.parse(grantRow[1]);
     const scope=sealFiniteOwnerCleanupScope({purpose:'afw.finite-preparation-cleanup-scope.v1',textVersion:1,textHash:finiteOwnerCleanupScopeTextHash,approvedButton:grammar.decision??'approve',stageApprovalHash:admission.stageApprovalHash,prepId:id,sourceRevision:capsule.sourceRevision,issuerReservationHash:reservation.recordHash,issuerFenceIdentityHash:reservation.identity.identityHash,sdkRootHash:rootRecord.recordHash,sdkGrantHash:grantRecord.recordHash,grantLinkHash:prepHash('GrantLink',expected.issuerRows.grantLink),noticeLinkHash:prepHash('NoticeLink',prep.noticeLink),startAfterMs:240000,endAfterMs:420000,approvedAt:prep.approval.approvedAt});
     const scopePromise=retain(appendFiniteOwnerCleanupScope({storage,record:scope},clock.lease)),scopeResult=await wait(()=>scopePromise);
     if(scopeResult.result.status!=='recorded'||canonical(scopeResult.record)!==canonical(scope))fail();
     expected.cleanupScope=structuredClone(scope);expected.anchor.cleanupScope=structuredClone(scope);await recheckOwned();
    }
    const uploadInput={configuration,baselineVersionId:baseline.versionId,bytes:candidateBytes};
    const sendFor=(effect,description,end)=>({purpose:'afw.finite-connection-send.v1',preconnectionId:id,sourceRevision:capsule.sourceRevision,stage,effect,contextHash,requestHash:digest('afw.finite-policy-request.v1',{method:description.method,path:description.path,body:description.body,baselineVersionId:baseline.versionId,baselineDeploymentId:baseline.deploymentId}),baselineVersionId:baseline.versionId,baselineDeploymentId:baseline.deploymentId,issuedAt:Date.now(),deadline:end});
    await recheckOwned();
    await withChild(async(l,end)=>{
     await engine.readPointer(baseline,l);
     ownUploadSend=sendFor('upload',engine.describeUpload(uploadInput),end);
     await record(upload,'ConnectionSend',ownUploadSend,'issue',l,'issued');setEffect('ConnectionSend',ownUploadSend,'upload');position='upload-send-recorded';await recheckOwned();check();
     position='upload-native-pending';actualUploadPromise=retain(Promise.resolve().then(()=>{check();return engine.upload(uploadInput,l);}));
     actualUploadResult=await wait(()=>actualUploadPromise);uploadSettled=true;
     if([baseline.versionId,rollback.versionId,capsule.qaVersionId,...expected.installed.receipts.map(r=>r.versionId)].includes(actualUploadResult.id))fail();
     ownUploadAck={purpose:'afw.finite-connection-ack.v1',sendHash:prepHash('ConnectionSend',ownUploadSend),resourceId:actualUploadResult.id,acknowledgedAt:Date.now()};
     await record(upload,'ConnectionAck',ownUploadAck,'acknowledge',l,'acknowledged');setEffect('ConnectionAck',ownUploadAck,'upload');position='upload-ack-recorded';
    });
    // The send, the provider write and its durable ACK must all finish
    // under the same short lease. Readback cannot repeat the write. Keep
    // each independent observation inside the original request deadline.
    // The inactive version is immutable once its ACK is durable. Read it
    // through both paths without sharing response bytes. The live pointer must
    // still be checked afterwards and again immediately before activation.
    if(stage!=='connection')await recheckOwned();
    await withChild(async l=>{
     const readCandidate=freshId=>engine.readVersion({versionId:actualUploadResult.id,...candidate},l,false,{requireNamedContainer:true,freshId});
     if(stage==='connection'){
      check();l.assertCurrent();
      if(position!=='upload-ack-recorded'||ownUploadAck?.resourceId!==actualUploadResult.id||proofs.inactiveAck!==undefined)fail();
      proofs.inactiveAck=ownUploadAck.resourceId;
      try{
       const reads=await retain(Promise.allSettled([recheckOwned(),readCandidate(ownUploadAck.resourceId)]));
       check();l.assertCurrent();if(reads.some(r=>r.status!=='fulfilled'))fail();
      }finally{delete proofs.inactiveAck;}
     }else await readCandidate();
     await engine.readPointer(baseline,l);position='upload-observed';
    });
    // One pair already checks both observations against the owned timeline.
    // Keep the independent pointer preflight outside the activation SEND budget.
    await recheckOwned();
    await withChild(l=>engine.readPointer(baseline,l));
    await withChild(async(l,end)=>{
     const input={versionId:actualUploadResult.id},description=engine.describeActivation(input);
     ownActivationSend=sendFor('activation',description,end);
     await record(activation,'ConnectionSend',ownActivationSend,'issue',l,'issued');setEffect('ConnectionSend',ownActivationSend,'activation');position='activation-send-recorded';await recheckOwned();check();
     position='activation-native-pending';actualActivationPromise=retain(Promise.resolve().then(()=>{check();return engine.activate(input,l);}));
     actualActivationResult=await wait(()=>actualActivationPromise);activationSettled=true;
     if(actualActivationResult.id===baseline.deploymentId||actualActivationResult.strategy!=='percentage'||canonical(actualActivationResult.versions)!==canonical(description.body.versions))fail();
     ownActivationAck={purpose:'afw.finite-connection-ack.v1',sendHash:prepHash('ConnectionSend',ownActivationSend),resourceId:actualActivationResult.id,acknowledgedAt:Date.now()};
     await record(activation,'ConnectionAck',ownActivationAck,'acknowledge',l,'acknowledged');setEffect('ConnectionAck',ownActivationAck,'activation');
     expected.physical.pointer={versionId:actualUploadResult.id,deploymentId:actualActivationResult.id};expected.physical.currentConfiguration=structuredClone(configuration);
     expected.physical.qaSdkBindingFacts=qualifyFiniteOwnerSdkBindingFacts({qaMetadata:finitePublicProfileTemplate('qaLive'),mMetadata:configuration});
     position='activation-ack-recorded';
     // All three reads refer to the same immutable ACK. Join even on failure
     // before advancing. The second owner pair still fences the receipt.
     const activePin={versionId:actualUploadResult.id,deploymentId:actualActivationResult.id};
     if(stage==='connection')proofs.connectionAck=Object.freeze(activePin);
     let observations;
     try{
      observations=await retain(Promise.allSettled([
       recheckOwned(),
       engine.readPointer(activePin,l),
       engine.readVersion({versionId:actualUploadResult.id,...candidate},l,false,{requireNamedContainer:true})
      ]));
     }finally{delete proofs.connectionAck;}
     check();l.assertCurrent();if(observations.some(r=>r.status!=='fulfilled'))fail();
     position='activation-observed';await recheckOwned();
     const raw={purpose:'afw.finite-connection-installed.v1',preconnectionId:id,sourceRevision:capsule.sourceRevision,stage,baselineVersionId:baseline.versionId,baselineDeploymentId:baseline.deploymentId,versionId:actualUploadResult.id,deploymentId:actualActivationResult.id,moduleHash:candidate.module.sha256,configurationHash:finiteActivationConfigurationHash(configuration),completedAt:Date.now()};
     ownReceipt={...raw,receiptHash:prepHash('ConnectionReceipt',raw)};
     receiptWrite=await record(activation,'ConnectionReceipt',ownReceipt,'finish',l,'installed');receiptReadback=receiptWrite.read;
     setEffect('ConnectionReceipt',ownReceipt,'activation');expected.installed.receipt=structuredClone(ownReceipt);position='receipt-recorded';
    });
    // The activation receipt stays inside its SEND deadline, including the
    // independent native readback. These final checks can only reject it.
    await recheckOwned();position='complete';await recheckOwned();
    if(stage==='finite'){
     if(!actualUploadPromise||!uploadSettled||!actualUploadResult||!actualActivationPromise||!activationSettled||!actualActivationResult||!ownReceipt||!receiptWrite||!receiptReadback||!expected.cleanupScope)fail();
     const readPreparationSource=async(parent,requested)=>{
      check();if(requested!==id)fail();const pair=await readOwnerTimeline({ctx,env},parent,id);
      if(canonical(pair.first)!==canonical(expected)||canonical(pair.second)!==canonical(expected)||pair.second.installed.receipts.length!==3||!pair.second.cleanupScope)fail();
      return qualifySettledOwnerPair(pair);
     };
     const facts=await wait(()=>readPrivateQaFiniteOwnerPreparationFacts({ctx,env,preconnectionId:id},originalLease,readPreparationSource));
     if(facts.stageApprovalHash!==admission.stageApprovalHash||facts.receipt.receiptHash!==ownReceipt.receiptHash)fail();
     const selectedAt=Date.now(),body={...facts.value,selectedAt},preparation={...body,preparationHash:prepHash('OwnerPreparation',body)};
     const selectionBody={purpose:'afw.finite-owner-selection.v1',sourceRevision:capsule.sourceRevision,sequence:1,previousSelectionHash:null,prepId:id,preparationHash:preparation.preparationHash,selectedAt},selection={...selectionBody,selectionHash:prepHash('Selection',selectionBody)};
     const store=createFiniteOwnerPreparationStore({storage,now:Date.now}),publicationPromise=retain(store.publishSelection({preparation,selection,expectedHeadHash:null},clock.lease));
     const result=await wait(()=>publicationPromise);
     if(result.status!=='recorded'||result.recordHash!==selection.selectionHash)fail();
     await sync();
     const selected=await wait(()=>store.readSelected({sourceRevision:capsule.sourceRevision},clock.lease)),witness=await wait(()=>store.readSelectionPublication({sourceRevision:capsule.sourceRevision,selectionHash:selection.selectionHash},clock.lease));
     if(!selected||selected.binding!==null||canonical(selected.preparation)!==canonical(preparation)||canonical(selected.selection)!==canonical(selection)||!witness||witness.publishedAt<selectedAt||witness.publishedAt>=preparation.commandBy)fail();
     expected.selected=structuredClone(selected);expected.anchor.selected=structuredClone(selected);
     expected.ownerFacts.preparations=[['preparation:'+id+':record',prepEncode('OwnerPreparation',preparation)]];expected.ownerFacts.selections=[['afw.finite-owner-selection.v1:'+selection.selectionHash,prepEncode('Selection',selection)]];expected.anchor.ownerFacts=structuredClone(expected.ownerFacts);
     expected.anchor.selectionRows=[['source-selection:'+capsule.sourceRevision+':head',selection.selectionHash],['source-selection:'+capsule.sourceRevision+':publication:'+selection.selectionHash,JSON.stringify({publishedAt:witness.publishedAt,selectionHash:selection.selectionHash})]];
     await recheckOwned();
    }
    const confirmed={connection:'Configuración de lectura preparada',notices:'Configuración de avisos preparada',finite:'Ensayo finito preparado'}[stage];
    check();return new Response('<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>AFW · '+confirmed+'</title></head>'+
     '<body><main><h1>'+confirmed+'</h1>'+ownerWindowSummary(initialContext.source)+'<p>'+({
      connection:'La lectura todavía requiere tu permiso. Dejá esta pestaña abierta.</p><ol><li>En ChatGPT, abrí los tres puntos de <strong>AFW · QA principal</strong> y elegí Reconectar. Si ves otra cuenta, evitá su botón «Volver a conectar».</li><li>Verificá el expediente de prueba y elegí Permitir lectura sin marcar las observaciones.</li><li>Cuando ChatGPT diga «Conectado», volvé a esta pestaña.</li></ol><p>Si no encontrás la cuenta indicada o el plazo terminó, detenete.</p><p><a href="/connections/finite-prepare" rel="nofollow">Ya conecté la cuenta, continuar con los avisos</a>',
      notices:'Los avisos todavía requieren tu permiso. <a href="/monitoring" rel="nofollow">Revisar el permiso de avisos temporales</a>',
      finite:'La preparación quedó registrada. La revisión del aviso y la baja todavía deben comprobarse.'
     })[stage]+'</p></main></body></html>',{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
   });
   }
  }));
 }catch(error){failed=true;position='failed';return pending([400,401,403,404,405,413,429].includes(error?.status)?error.status:503);}
 finally{if(onAbort)originalLease.signal.removeEventListener('abort',onAbort);clock?.close();}
}

/** Fixed unmounted QA implementation. All continuations and witnesses live only
 * in this invocation's stack; persisted DATA never recreates them. */
export async function handlePrivateQaFiniteOwnerOAuth({request,env,ctx},originalLease){
 let clock,onAbort;
 try{
  if(readFiniteOwnerRequestContext(originalLease).root!==originalLease)fail();
  return await observeFiniteOwnerRequestWork({ctx,env,originalLease},()=>finiteNativeOperation(originalLease,ctx,async firstFailure=>{
   const received=readFiniteOwnerOAuthMetadata(request.headers);
   const issuerCapture=captureFinitePreparationIssuerContext({ctx,env});
   const alias=env.AFW_FINITE_OWNER_OAUTH_KV,methods={get:alias?.get,put:alias?.put,delete:alias?.delete,list:alias?.list};
   const db=env.RELEASE_DB,dbPrepare=db?.prepare,node=env.AFW_RELEASE_EVENTS_NODE,nodeMethods={idFromName:node?.idFromName,idFromString:node?.idFromString,get:node?.get};
   const self=env.AFW_INDEPENDENT_CLOSURE,selfGet=self?.get,metadata=env.AFW_QA_VERSION,reader=env.AFW_MCP_CLOSURE_READ_TOKEN,publisher=env.AFW_MCP_CLOSURE_PUBLISH_TOKEN,fetcher=globalThis.fetch;
   const headers=request.headers,signal=request.signal,url=request.url,method=request.method,headerBytes=canonical([...headers]);
   if([...Object.values(methods),...Object.values(nodeMethods),dbPrepare,selfGet].some(v=>typeof v!=='function'))fail();
   let identity=null,activeChild=null;
   const holders=()=>{
    current(originalLease);issuerCapture.holders();
    if(env.AFW_FINITE_OWNER_OAUTH_KV!==alias||Object.keys(methods).some(k=>alias[k]!==methods[k])||env.RELEASE_DB!==db||db.prepare!==dbPrepare||env.AFW_RELEASE_EVENTS_NODE!==node||Object.keys(nodeMethods).some(k=>node[k]!==nodeMethods[k])||env.AFW_INDEPENDENT_CLOSURE!==self||self.get!==selfGet||env.AFW_QA_VERSION!==metadata||env.AFW_MCP_CLOSURE_READ_TOKEN!==reader||env.AFW_MCP_CLOSURE_PUBLISH_TOKEN!==publisher||globalThis.fetch!==fetcher||request.headers!==headers||request.signal!==signal||request.url!==url||request.method!==method||canonical([...headers])!==headerBytes)fail();
    if(identity&&Date.now()>=identity.expiresAt)fail();
   };
   clock=createFiniteInitialLease(readFiniteOwnerRequestDeadline(originalLease),readFiniteOwnerRequestDeadline(originalLease),holders,fail);
   onAbort=()=>clock.close();originalLease.signal.addEventListener('abort',onAbort,{once:true});
   const check=()=>{current(clock.lease);if(activeChild)current(activeChild);};
   const wait=async promise=>{check();const result=await clock.wait(retain(promise),activeChild??clock.lease);check();return result;};
   const bytes=await wait(finiteNativeBytes(request,check,firstFailure));check();
   const original=new Request(received.url,{method:received.method,headers,body:bytes.length?bytes:undefined,signal:originalLease.signal});
   const grammar=qualifyFiniteOwnerOAuthRequest(original,bytes);
   // Never borrow a GET seal when processing POST. Each HTTP request starts
   // with two complete source observations and owns its immutable projections.
   const oauthRead={root:originalLease,openingGet:grammar.method==='GET'},posting=grammar.method==='POST';
   // Ephemeral, fixed browser references: local admission, credentials,
   // QA observation, canary observation or reconciliation. Never relay raw faults.
   let baseline,context,openingReference='R1';
   try{
    baseline=await wait(observeOwnerPhasePair({ctx,env,parent:originalLease},'owner-request',null,oauthRead,posting?null:code=>{openingReference=code;}));
    context=qualifySettledOwnerPair(baseline);
   }catch(error){
    if(posting)throw error;
    const blocked=pending();blocked.headers.set('x-afw-read-check',openingReference);return blocked;
   }
   if(context.source.phase!=='read_consent'||received.mVersionId!==context.source.currentPublication.versionId||!baseline.second.issuerRows.schema)fail();
   const expected=structuredClone(baseline.second),source=context.source,id=context.preconnectionId;
   if(!ownerWindowAvailable(source))return pending(403);
   const capsule=expected.anchor.anchors.capsule,prep=expected.preparation;
   clock.narrow(Math.min(posting?finiteOwnerCommandBy(source.window.expiresAt):capsule.C0,capsule.C0,prep.preconnection.expiresAt,prep.preconnection.owner.accessExpiresAt,prep.approval.expiresAt));
   const verified=await wait(verifyCloudflareAccessJwtWithExpiry({token:original.headers.get('Cf-Access-Jwt-Assertion'),teamDomain:source.access.teamDomain,audience:source.access.audience}));
   if(!verified.ok)fail();identity=verified.identity;clock.narrow(identity.expiresAt);
   const rawCookies=(original.headers.get('Cookie')??'').split(';').map(s=>s.trim()),cookie=rawCookies.filter(s=>s.startsWith('__Host-afw-finite-prepare='));
   if(cookie.length!==1||!/^__Host-afw-finite-prepare=[a-f0-9]{64}$/.test(cookie[0])||sha(cookie[0].slice('__Host-afw-finite-prepare='.length))!==prep.ticket.ticketHash)fail();
   const realm=evidence('realm',{...source.access,origin:source.origin}),subjectHash=evidence('subject',{accessRealmHash:realm,subject:identity.subject});
   qualifyFiniteOwnerApprovedTicket({source,identity,currentTicket:prep.ticket,ticket:prep.ticket,use:prep.ticketUse,pre:prep.preconnection,approval:prep.approval,snapshot:prep.sourceSnapshot,realm,subjectHash,observedAt:Date.now()});
   if(identity.subject!==expected.anchor.anchors.material.ownerSelection.subject)fail();
   const sdk=sdkJournal({ctx,env}),issuer=createFinitePreparationIssuerJournal({ctx,env}),store=createFinitePreparationIssuerStore({ctx,env}),preparation=createFiniteOwnerPreparationStore({storage:ctx.storage,now:Date.now});
   const sdkPrefix='afw.finite-owner-issuer-provenance.v1:'+id+':',inventoryPrefix='connection-preparation:'+id+':';
   let position='baseline',operation=null,actualPromise=null,actualResult=null,settled=false;
   // These are lexical objects, never fields in a frame/journal/response.
   let consumption=null,consumptionChild=null,consumptionStore=null;
   const readSdk=(suffix)=>{const row=expected.records.sdk.find(([key])=>key===sdkPrefix+suffix);return row?JSON.parse(row[1]):null;};
   function updateAnchor(){
    expected.anchor.inventory=structuredClone(expected.records.inventory);
    expected.anchor.issuer=structuredClone(expected.records.issuer);
    expected.anchor.sdk=structuredClone(expected.records.sdk);
   }
   async function recheckOwned({beforeResponse=false}={}){
    check();requireEmptyNotice(expected);
    if(actualPromise&&!settled)fail();
    const pendingIssuer=Object.entries(expected.records.issuer.operations).filter(([,v])=>v.send&&!v.ack).map(([k])=>k);
    const pendingSdk=sdkOperations.filter(op=>readSdk(op+':send')&&!readSdk(op+':observed'));
    if(pendingIssuer.length+pendingSdk.length>1)fail();
    if(pendingIssuer.length&&(pendingIssuer[0]!==operation||!['issuer-send','issuer-resolved'].includes(position)))fail();
    if(pendingSdk.length&&(pendingSdk[0]!==operation||!['sdk-send','sdk-resolved'].includes(position)))fail();
    if(position.endsWith('-resolved')&&(!actualPromise||!settled||!actualResult))fail();
    // Re-read both modules after the SDK returns, before recording its ACK,
    // and again before handing the form or redirect to the browser.
    const reuse=position==='sdk-resolved'||beforeResponse?null:oauthRead;
    const pair=await wait(observeOwnerPhasePair({ctx,env,parent:originalLease,preconnectionId:id},'owner-request',null,reuse));
    if(!sameOwnerSnapshot(pair.first,expected)||!sameOwnerSnapshot(pair.second,expected))fail();
    check();
   }
   const fresh=async(promise,record)=>{const result=await wait(promise);if(result?.status!=='recorded'||result.recordHash!==record.recordHash)fail();return result;};
   const sdkAppend=async(kind,record,op=null)=>{
    check();
    const suffix=kind==='Root'?'root':kind==='ExpectedGrant'?'grant':kind==='SdkGrantReference'?'reference':op+(kind==='SdkSend'?':send':':observed');
    if(readSdk(suffix))fail();
    const call=kind==='SdkGrantReference'?sdk.appendSdkReference({preconnectionId:id,record},activeChild):kind==='Root'?sdk.appendRoot(record,clock.lease):kind==='ExpectedGrant'?sdk.appendExpectedGrant({preconnectionId:id,record},clock.lease):kind==='SdkSend'?sdk.appendSend({preconnectionId:id,record},activeChild??clock.lease):sdk.appendObserved({preconnectionId:id,operation:op,record},activeChild??clock.lease);
    await fresh(call,record);expected.records.sdk.push([sdkPrefix+suffix,sdkEncode(kind,record)]);expected.records.sdk.sort(([a],[b])=>a.localeCompare(b));updateAnchor();
   };
   const api=new OAuthAuthorizationServer({issuer:source.origin,resources:[source.resource],scopesSupported:['afw:project:read','afw:evidence:read'],accessTokenTTL:300,clientIdMetadataDocumentEnabled:false}).getOAuthApi(Object.freeze({OAUTH_KV:alias}));
   const authData=value=>{
    const v=own(value);fields(v,['responseType','clientId','redirectUri','scope','state','codeChallenge','codeChallengeMethod','resource','issuer']);
    if(v.responseType!=='code'||v.clientId!==source.clientId||v.resource!==source.resource||v.issuer!==source.origin||v.codeChallengeMethod!=='S256'||!/^[-_A-Za-z0-9]{43}$/.test(v.codeChallenge)||!issuerScopes(v.scope)||typeof v.state!=='string'||!v.state||v.state.length>4096||typeof v.redirectUri!=='string'||v.redirectUri.length>4096)fail();
    const redirect=new URL(v.redirectUri);if(redirect.protocol!=='https:'||redirect.username||redirect.password||redirect.hash)fail();return v;
   };
   const authHash=v=>digest('afw.finite-owner-sdk-request.v1',authData(v));
   async function sdkCall(op,bindingHash,requestHash,call,resultHash){
    await recheckOwned();if(readSdk(op+':send'))fail();
    operation=op;actualPromise=null;actualResult=null;settled=false;position='sdk-send';
    // Extra form processing time never belongs to a single SDK operation.
    // The final reference and redirect must also fit the completion deadline.
    const issuedAt=Date.now(),deadline=Math.min(clock.end(),issuedAt+30000);
    if(op==='sdk_complete')clock.narrow(deadline);
    if(activeChild)fail();
    const sdkClock=createFiniteInitialLease(deadline,deadline,()=>current(clock.lease),fail);
    const stopSdk=()=>sdkClock.close();
    clock.lease.signal.addEventListener('abort',stopSdk,{once:true});
    activeChild=sdkClock.lease;
    try{
     const send=sdkSeal('SdkSend',{purpose:'afw.finite-owner-sdk-send.v1',rootHash:readSdk('root').recordHash,operation:op,originalRequestId:crypto.randomUUID(),originalRequestHash:requestHash,issuedAt,deadline,bindingHash});
     await sdkAppend('SdkSend',send,op);await recheckOwned();check();
     actualPromise=retain(Promise.resolve().then(()=>{check();return call(send);}));position='sdk-pending';
     actualResult=await wait(actualPromise);settled=true;position='sdk-resolved';await recheckOwned();
     const observed=sdkSeal('SdkObserved',{purpose:'afw.finite-owner-sdk-observed.v1',sendHash:send.recordHash,resultHash:resultHash(actualResult),observedAt:Date.now(),outcome:'resolved'});
     await sdkAppend('SdkObserved',observed,op);position='sdk-observed';await recheckOwned();
     const result=actualResult;if(op!=='sdk_complete'){actualPromise=null;actualResult=null;settled=false;}operation=null;position='settled';return result;
    }finally{
     activeChild=null;clock.lease.signal.removeEventListener('abort',stopSdk);sdkClock.close();
    }
   }
   const issuerAppend=async(kind,record,op=null)=>{
    check();const call=kind==='Reservation'?issuer.appendReservation(record,activeChild):kind==='Send'?issuer.appendSend({preconnectionId:id,record},activeChild):issuer.appendAck({preconnectionId:id,operation:op,record},activeChild);
    await fresh(call,record);
    if(kind==='Reservation')expected.records.issuer.reservation=record;
    else expected.records.issuer.operations[op][kind==='Send'?'send':'ack']=record;
    updateAnchor();
   };
   async function issuerCall(op,window,call){
    // The immediately preceding parent pair already covers consume.
    // Only grant needs an intervening pair, after the durable consume ACK.
    if(op==='grant')await recheckOwned();
    check();operation=op;position='issuer-send';actualPromise=null;actualResult=null;settled=false;
    const reservation=expected.records.issuer.reservation,i=reservation.identity;
    if(expected.records.issuer.operations[op].send)fail();
    const send=issuerSeal('Send',{purpose:'afw.finite-preparation-issuer-send.v1',identityHash:i.identityHash,reservationHash:reservation.recordHash,operation:op,requestId:null,requestHash:digest('afw.finite-owner-issuer-request.v1',{identityHash:i.identityHash,operation:op}),issuedAt:Date.now(),deadline:window.deadline});
    await issuerAppend('Send',send,op);await recheckOwned();check();
    actualPromise=retain(Promise.resolve().then(()=>{check();return call();}));position='issuer-pending';
    actualResult=await wait(actualPromise);settled=true;
    const row=op==='consume'?actualResult:actualResult?.status==='applied'?actualResult.row:null;
    if(!row)fail();
    const rowName=({open_fence:'fence',authorization:'consent',consume:'consent',grant:'grant'})[op];if(!rowName)fail();
    expected.issuerRows[rowName]=structuredClone(row);position='issuer-resolved';await recheckOwned();
    const ack=issuerSeal('Ack',{purpose:'afw.finite-preparation-issuer-ack.v1',sendHash:send.recordHash,rowHash:digest('afw.finite-preparation-issuer-row.v1',row),outcome:'applied',observedAt:Date.now()});
    await issuerAppend('Ack',ack,op);position='issuer-ack';
    // The caller observes the final ACK on the original parent lease.
    // Both writes and their journal readbacks still share one SQL deadline.
    const result=op==='consume'?actualResult:row;actualPromise=null;actualResult=null;settled=false;operation=null;position='settled';return result;
   }
   async function localPreparation(kind,record,call,readBack,rowName,inventorySuffix=null){
    check();const result=await wait(call());
    if(result?.status!=='recorded'||result.recordHash!==prepHash(kind,record))fail();
    const read=await wait(readBack());if(read?.status!=='observed'||prepEncode(kind,read.record)!==prepEncode(kind,record))fail();
    expected.issuerRows[rowName]=structuredClone(record);
    if(inventorySuffix){expected.records.inventory.push([inventoryPrefix+inventorySuffix,prepEncode(kind,record)]);expected.records.inventory.sort(([a],[b])=>a.localeCompare(b));}
    updateAnchor();if(posting)await recheckOwned();return result;
   }
   const withChild=async action=>clock.child(async(l,until)=>{activeChild=l;try{check();return await action(l,{startedAt:Date.now(),deadline:until});}finally{activeChild=null;}});
   await recheckOwned();
   if(grammar.method==='GET'){
    if(readSdk('root')||expected.records.issuer.reservation)fail();
    const parsed=authData(await wait(api.parseAuthRequest(original))),description=await wait(api.describeConsent(parsed));
    await recheckOwned();
    const root=sdkSeal('Root',{purpose:'afw.finite-owner-issuer-root.v1',preconnectionId:id,capsuleHash:capsule.capsuleHash,enrollmentHash:expected.installed.enrollment.recordHash,sourceRevision:source.sourceRevision,actorId:source.actorId,qaVersionId:source.qaVersionId,mVersionId:received.mVersionId,originalConnectionReceiptHash:expected.installed.receipt.receiptHash,I0:capsule.I0,C0:capsule.C0,C1:capsule.C1,createdAt:Date.now()});
    await sdkAppend('Root',root);await recheckOwned();
    const requestHash=authHash(parsed),transaction=await sdkCall('sdk_begin',requestHash,requestHash,()=>api.beginConsent(parsed),result=>{
     if(typeof result?.handle!=='string'||!/^[-_A-Za-z0-9]{43}$/.test(result.handle)||!(result.headers instanceof Headers))fail();
     return digest('afw.finite-owner-sdk-begin-result.v1',{authorizationHash:sha(result.handle),requestHash});
    });
    const authorizationHash=sha(transaction.handle),at=Date.now();
    // Consent remains original C0/owner expiry; request lifetime controls mutations,
    // not a new duration for the user's independently submitted POST.
    const consentExpiry=new Date(Math.min(capsule.C0,prep.preconnection.expiresAt,identity.expiresAt,prep.preconnection.owner.accessExpiresAt)).toISOString();
    const i=issuerSeal('Identity',{preconnectionId:id,enrollmentHash:expected.installed.enrollment.recordHash,capsuleHash:capsule.capsuleHash,sourceRevision:source.sourceRevision,qaVersionId:source.qaVersionId,actorId:source.actorId,subject:identity.subject,accessRealmHash:realm,projectId:source.project.projectId,projectRevision:source.project.revision,clientId:source.clientId,resource:source.resource,authorizationHash,grantId:crypto.randomUUID(),requestedScopes:parsed.scope,consentExpiresAt:consentExpiry,I0:capsule.I0,C0:capsule.C0,C1:capsule.C1,reservedAt:at});
    await withChild(async(_l,w)=>{const r=issuerSeal('Reservation',{purpose:'afw.finite-preparation-issuer-reservation.v1',identity:i,requestHash,issuedAt:Date.now(),deadline:w.deadline});await issuerAppend('Reservation',r);});
    // On GET a single fresh pair separates adjacent writes. The pair
    // belongs to the original request, before allocating the next SQL
    // window. Send, primary effect, observation and ACK still share 5 s.
    await recheckOwned();
    await withChild((l,w)=>issuerCall('open_fence',w,()=>store.openFence({identity:i,window:w},l)));
    await recheckOwned();
    await withChild((l,w)=>issuerCall('authorization',w,()=>store.insertAuthorization({identity:i,window:w},l)));
    await recheckOwned();
    const link=finiteOwnerAuthorizationLink({preconnectionId:id,authorizationHash,subjectHash,sourceRevision:source.sourceRevision,projectRef:prep.ticket.projectRef,clientId:source.clientId,resource:source.resource,issuedAt:Date.now(),expiresAt:Math.min(prep.preconnection.expiresAt,Date.parse(consentExpiry))});
    await withChild(l=>localPreparation('AuthorizationLink',link,()=>preparation.putAuthorizationLink(link,l),()=>preparation.readAuthorizationLink({authorizationHash},l),'authorization'));
    await recheckOwned({beforeResponse:true});
    const escape=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    if(typeof description.clientName!=='string'||description.clientName.length>1024)fail();
    const html='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>AFW · Permitir lectura</title></head><body><main>'+
     '<h1>Permitir lectura</h1><p>'+escape(description.clientName)+'</p>'+ownerWindowSummary(source)+
     '<p>El asistente podrá consultar el resumen de este expediente. No podrá editar ni publicar. Las observaciones son opcionales.</p><form method="post" action="/authorize"><input type="hidden" name="handle" value="'+escape(transaction.handle)+'"><input type="hidden" name="project" value="'+escape(source.project.projectId)+'"><input type="hidden" name="scope" value="afw:project:read">'+(parsed.scope.includes('afw:evidence:read')?'<label><input type="checkbox" name="scope" value="afw:evidence:read"> Compartir observaciones</label>':'')+'<button name="decision" value="approve">Permitir lectura</button></form></main></body></html>';
    const out=new Headers(transaction.headers);out.set('Content-Type','text/html; charset=utf-8');out.set('Cache-Control','no-store');
    if(Buffer.byteLength(html)>16384||[...out].some(([,v])=>v.length>8192))fail();check();return new Response(html,{headers:out});
   }
   const form=grammar.form,i=expected.records.issuer.reservation?.identity,root=readSdk('root');
   if(!i||!root||!readSdk('sdk_begin:observed')||readSdk('sdk_approve:send')||!expected.issuerRows.authorization||!expected.issuerRows.consent||expected.issuerRows.consent.consumed_at!==''||expected.issuerRows.grant||sha(form.get('handle'))!==i.authorizationHash||form.has('project')&&form.get('project')!==i.projectId||form.getAll('scope').some(s=>!i.requestedScopes.includes(s)))fail();
   clock.narrow(Date.parse(i.consentExpiresAt));
   const scopes=form.getAll('scope');
   const approved=await sdkCall('sdk_approve',i.authorizationHash,digest('afw.finite-owner-approved-form.v1',{authorizationHash:i.authorizationHash,scopes}),()=>api.approveConsent(original,form.get('handle'),{scope:scopes}),result=>{
    const actual=authData(result.request);
    if(canonical(actual.scope)!==canonical(scopes)||authHash({...actual,scope:i.requestedScopes})!==readSdk('sdk_begin:send').originalRequestHash||!(result.headers instanceof Headers))fail();
    return authHash(actual);
   });
   const createdAt=new Date().toISOString(),expiresAt=new Date(Math.min(i.C0,Date.parse(i.consentExpiresAt),prep.preconnection.expiresAt,identity.expiresAt)).toISOString();
   const grant=sdkSeal('ExpectedGrant',{purpose:'afw.finite-owner-expected-grant.v1',rootHash:root.recordHash,identityHash:i.identityHash,reservationHash:expected.records.issuer.reservation.recordHash,authorizationHash:i.authorizationHash,grantId:i.grantId,approvedRequestHash:authHash(approved.request),scopes,createdAt,expiresAt});
   await sdkAppend('ExpectedGrant',grant);
   // Qualify ExpectedGrant immediately before starting the single child.
   // No intervening await or effect before the first issuer SEND.
   await recheckOwned();
   await withChild(async(l,w)=>{
    consumptionChild=l;consumptionStore=store;
    consumption=await issuerCall('consume',w,()=>store.consumeAuthorization({identity:i,window:w,consumedAt:createdAt},l));
    if(consumptionChild!==l||consumptionStore!==store||!consumption)fail();
    await issuerCall('grant',w,()=>store.insertReadGrant({identity:i,window:w,consumption,grant:{scopes,createdAt,expiresAt}},l));
    consumption=null;consumptionChild=null;consumptionStore=null;
   });
   // Fresh full pair after grant ACK and before grant link. Nothing
   // durable runs between this check and the synchronous child entry.
   await recheckOwned();
   const grantLink=finiteOwnerGrantLink({preconnectionId:id,authorizationHash:i.authorizationHash,grantId:i.grantId,grantHash:sha(i.grantId),acceptedAt:Date.now()});
   await withChild(async l=>{
    const linked=await localPreparation('GrantLink',grantLink,()=>preparation.putLink({kind:'grant',record:grantLink},l),()=>preparation.readLink({kind:'grant',preconnectionId:id},l),'grantLink','grant');
    // Only this stack's genuinely new link ACK permits pair allocation.
    if(linked.status!=='recorded'||expected.issuerRows.relation)fail();
    const connectionRef=randomBytes(32).toString('hex'),linkedAt=Date.now();
    const relation=finiteOwnerPreconnectionConnection({preconnectionId:id,connectionRef,grantHash:grantLink.grantHash,linkedAt});
    const connection=finiteOwnerConnectionRef({connectionRef,subject:identity.subject,grantId:i.grantId,clientId:source.clientId,projectId:source.project.projectId,resource:source.resource,issuedAt:linkedAt,expiresAt:Math.min(prep.preconnection.expiresAt,prep.preconnection.owner.accessExpiresAt,identity.expiresAt,Date.parse(expiresAt))});
    // localPreparation just checked both snapshots after GrantLink.
    // Only local data construction intervened before this paired write.
    check();
    const paired=await wait(preparation.putPreconnectionConnection({relation,connection},l));
    if(paired?.status!=='recorded'||paired.recordHash!==prepHash('PreconnectionConnection',relation))fail();
    const rr=await wait(preparation.readPreconnectionConnection({preconnectionId:id},l)),cr=await wait(preparation.readConnectionRef({connectionRef},l));
    if(rr.status!=='observed'||cr.status!=='observed'||prepEncode('PreconnectionConnection',rr.record)!==prepEncode('PreconnectionConnection',relation)||prepEncode('ConnectionRef',cr.record)!==prepEncode('ConnectionRef',connection))fail();
    qualifyFiniteOwnerConnectionPair({source,identity,pre:prep.preconnection,link:grantLink,grant:{grantId:i.grantId,expiresAt},relation:rr.record,connection:cr.record,observedAt:Date.now()});
    expected.issuerRows.relation=structuredClone(relation);expected.issuerRows.connection=structuredClone(connection);
    expected.records.inventory.push([inventoryPrefix+'connection',prepEncode('PreconnectionConnection',relation)]);expected.records.inventory.sort(([a],[b])=>a.localeCompare(b));updateAnchor();await recheckOwned();
   });
   const completed=await sdkCall('sdk_complete',grant.recordHash,grant.approvedRequestHash,send=>api.completeAuthorization({request:approved.request,userId:i.subject,scope:scopes,metadata:{afwFiniteCleanup:{purpose:'afw.finite-sdk-cleanup-correlation.v1',correlationHash:finiteOwnerSdkCleanupCorrelation({root,expectedGrant:grant,completeSend:send,identity:i})}},props:{applicationGrantId:i.grantId,userId:i.subject,projectId:i.projectId},revokeExistingGrants:false}),result=>{
    if(typeof result?.redirectTo!=='string'||result.redirectTo.length>8192)fail();
    const target=new URL(result.redirectTo),registered=new URL(approved.request.redirectUri);
    if(target.origin!==registered.origin||target.pathname!==registered.pathname||!target.searchParams.get('code'))fail();
    return digest('afw.finite-owner-sdk-complete-result.v1',{redirectHash:sha(result.redirectTo)});
   });
   if(!actualPromise||!settled||actualResult!==completed)fail();
   // Reuse the two byte-verified opening snapshots only inside this one
   // factual lookup. Mutable facts are still read twice on each side of KV.
   // SDK resolution above and the last redirect check both read full bytes.
   if(!posting||!oauthRead.sealed||oauthRead.openingGet||oauthRead.root!==originalLease)fail();
   const lookup=Object.freeze({ctx,env,preconnectionId:id,parent:originalLease});
   let summary;
   grantLookups.set(lookup,oauthRead);
   try{summary=await withChild(l=>readPrivateQaFiniteOwnerSdkGrant(lookup,l));}
   finally{grantLookups.delete(lookup);}
   // The pinned SDK returns a subject and grant id in its own code.
   // Compare in memory only. Never persist, log or recreate the code.
   const codes=new URL(completed.redirectTo).searchParams.getAll('code');
   if(codes.length!==1||!codes[0].startsWith(i.subject+':'+summary.sdkGrantId+':'))fail();
   await recheckOwned();check();
   const reference=sdkSeal('SdkGrantReference',{purpose:'afw.finite-owner-sdk-reference.v1',...summary,observedAt:Date.now()});
   await withChild(()=>sdkAppend('SdkGrantReference',reference));
   await recheckOwned({beforeResponse:true});if(!actualPromise||!settled||actualResult!==completed)fail();
   actualPromise=null;actualResult=null;settled=false;
   const out=new Headers(approved.headers);out.set('Location',completed.redirectTo);out.set('Cache-Control','no-store');
   if([...out].some(([,v])=>v.length>8192))fail();check();return new Response(null,{status:302,headers:out});
  }));
 }catch{return pending();}finally{if(onAbort)originalLease.signal.removeEventListener('abort',onAbort);clock?.close();}
}

/** UNMOUNTED fixed GET. Only this invocation can retain its own SQL result. */
export async function handlePrivateQaFiniteOwnerNoticeGet({request,env,ctx},originalLease){
 let clock,onAbort;
 try{
  if(arguments.length!==2)fail();fields(arguments[0],['request','env','ctx']);if(!(request instanceof Request))fail();
  if(readFiniteOwnerRequestContext(originalLease).root!==originalLease)fail();
  return await observeFiniteOwnerRequestWork({ctx,env,originalLease},()=>finiteNativeOperation(originalLease,ctx,async firstFailure=>{
   const received=readFiniteOwnerNoticeGetMetadata(request.headers);
   const issuerCapture=captureFinitePreparationIssuerContext({ctx,env});
   const alias=env.AFW_FINITE_OWNER_OAUTH_KV,methods={get:alias?.get,put:alias?.put,delete:alias?.delete,list:alias?.list};
   const db=env.RELEASE_DB,dbPrepare=db?.prepare,node=env.AFW_RELEASE_EVENTS_NODE,nodeMethods={idFromName:node?.idFromName,idFromString:node?.idFromString,get:node?.get};
   const self=env.AFW_INDEPENDENT_CLOSURE,selfGet=self?.get,metadata=env.AFW_QA_VERSION,reader=env.AFW_MCP_CLOSURE_READ_TOKEN,publisher=env.AFW_MCP_CLOSURE_PUBLISH_TOKEN,fetcher=globalThis.fetch;
   const headers=request.headers,signal=request.signal,url=request.url,method=request.method,headerBytes=canonical([...headers]);
   if([...Object.values(methods),...Object.values(nodeMethods),dbPrepare,selfGet].some(v=>typeof v!=='function'))fail();
   let identity=null,activeChild=null;
   const holders=()=>{
    current(originalLease);issuerCapture.holders();
    if(env.AFW_FINITE_OWNER_OAUTH_KV!==alias||Object.keys(methods).some(k=>alias[k]!==methods[k])||env.RELEASE_DB!==db||db.prepare!==dbPrepare||env.AFW_RELEASE_EVENTS_NODE!==node||Object.keys(nodeMethods).some(k=>node[k]!==nodeMethods[k])||env.AFW_INDEPENDENT_CLOSURE!==self||self.get!==selfGet||env.AFW_QA_VERSION!==metadata||env.AFW_MCP_CLOSURE_READ_TOKEN!==reader||env.AFW_MCP_CLOSURE_PUBLISH_TOKEN!==publisher||globalThis.fetch!==fetcher||request.headers!==headers||request.signal!==signal||request.url!==url||request.method!==method||canonical([...headers])!==headerBytes)fail();
    if(identity&&Date.now()>=identity.expiresAt)fail();
   };
   clock=createFiniteInitialLease(readFiniteOwnerRequestDeadline(originalLease),readFiniteOwnerRequestDeadline(originalLease),holders,fail);
   onAbort=()=>clock.close();originalLease.signal.addEventListener('abort',onAbort,{once:true});
   const check=()=>{current(clock.lease);if(activeChild)current(activeChild);};
   const wait=async promise=>{check();const result=await clock.wait(retain(promise),activeChild??clock.lease);check();return result;};
   const bytes=await wait(finiteNativeBytes(request,check,firstFailure));check();
   const original=new Request(received.url,{method:received.method,headers,body:bytes.length?bytes:undefined,signal:originalLease.signal});
   qualifyFiniteOwnerNoticeGetRequest(original,bytes);
   const baseline=await wait(observeOwnerPhasePair({ctx,env,parent:originalLease})),context=qualifySettledOwnerPair(baseline);
   if(context.source.phase!=='notice_consent'||received.mVersionId!==context.source.currentPublication.versionId||!baseline.second.noticeRows.schema)fail();
   const expected=structuredClone(baseline.second),source=context.source,id=context.preconnectionId;
   if(!ownerWindowAvailable(source))return pending(403);
   const capsule=expected.anchor.anchors.capsule,prep=expected.preparation,noticesStage=expected.installed.stages.find(v=>v.stage==='notices');
   if(!noticesStage?.receipt||expected.installed.receipts.length!==2)fail();
   const policy=JSON.parse(expected.physical.currentConfiguration.bindings.find(b=>b.name==='AFW_DOSSIER_MONITORING_OWNER_POLICY').text);
   if(policy.startAt>Date.now()||Date.now()>=policy.expiresAt)fail();
   clock.narrow(Math.min(capsule.C0,prep.preconnection.expiresAt,prep.preconnection.owner.accessExpiresAt,prep.approval.expiresAt));
   const verified=await wait(verifyCloudflareAccessJwtWithExpiry({token:original.headers.get('Cf-Access-Jwt-Assertion'),teamDomain:source.access.teamDomain,audience:source.access.audience}));
   if(!verified.ok)fail();identity=verified.identity;clock.narrow(identity.expiresAt);
   const rawCookies=(original.headers.get('Cookie')??'').split(';').map(s=>s.trim()),cookie=rawCookies.filter(s=>s.startsWith('__Host-afw-finite-prepare='));
   if(cookie.length!==1||!/^__Host-afw-finite-prepare=[a-f0-9]{64}$/.test(cookie[0])||sha(cookie[0].slice('__Host-afw-finite-prepare='.length))!==noticesStage.ticket.ticketHash)fail();
   const realm=evidence('realm',{...source.access,origin:source.origin}),subjectHash=evidence('subject',{accessRealmHash:realm,subject:identity.subject});
   qualifyFiniteOwnerApprovedTicket({source,identity,currentTicket:noticesStage.ticket,ticket:prep.ticket,use:prep.ticketUse,pre:prep.preconnection,approval:prep.approval,snapshot:prep.sourceSnapshot,realm,subjectHash,observedAt:Date.now()});
   if(identity.subject!==expected.anchor.anchors.material.ownerSelection.subject||identity.subject!==expected.records.issuer.reservation?.identity.subject)fail();
   const issuer=expected.records.issuer,rows=expected.issuerRows,i=issuer.reservation?.identity;
   if(!i||!rows.grant||!rows.authorization||!rows.grantLink||!rows.relation||!rows.connection||issuer.operations.grant.ack?.outcome!=='applied')fail();
   const sdkPrefix='afw.finite-owner-issuer-provenance.v1:'+id+':';
   const sdkNames=new Set(expected.records.sdk.map(([key])=>key));
   if(!['root','grant','sdk_begin:observed','sdk_approve:observed','sdk_complete:observed'].every(k=>sdkNames.has(sdkPrefix+k)))fail();
   if(rawCookies.some(v=>v.startsWith('__Host-afw-monitoring-owner=')))fail();
   const accessExpiresAt=Math.min(identity.expiresAt,prep.preconnection.owner.accessExpiresAt,i.C0),preconnectionExpiresAt=prep.preconnection.expiresAt;
   const permissionCeiling=Math.min(policy.expiresAt,noticesStage.approval.expiresAt,accessExpiresAt,preconnectionExpiresAt,prep.approval.expiresAt,rows.connection.expiresAt,i.C0,Date.parse(i.consentExpiresAt),Date.parse(rows.grant.expires_at));
   clock.narrow(permissionCeiling);
   const at=Date.now(),handle=randomBytes(32).toString('base64url'),expiresAt=Math.min(at+600000,permissionCeiling);
   if(expiresAt<=at)fail();
   const ticket={handleHash:sha(handle),requestId:crypto.randomUUID(),expectedSequence:0,issuedAt:at,expiresAt,permissionExpiresAt:expiresAt};
   const expectedGrant={scopes:JSON.parse(rows.grant.scopes_json),createdAt:rows.grant.created_at,expiresAt:rows.grant.expires_at},consumedAt=rows.consent.consumed_at;
   const journal=noticeJournal({ctx,env}),store=createFinitePreparationIssuerStore({ctx,env});
   let position='baseline',operation=null,actualPromise=null,actualResult=null,settled=false,ownedReservation=null,ownedSend=null;
   const anchor=()=>{expected.anchor.notice=structuredClone(expected.records.notice);};
   async function recheckNoticeGetOwned(){
    check();
    if(actualPromise&&!settled)fail();
    for(const v of Object.values(expected.records.issuer.operations))if(v.send&&!v.ack||v.ack&&!v.send)fail();
    const names=new Set(expected.records.sdk.map(([key])=>key));
    for(const [key]of expected.records.sdk)if(key.endsWith(':send')&&!names.has(key.slice(0,-4)+'observed'))fail();
    const n=expected.records.notice;
    if(n.freeze||n.operations.consent.send||n.operations.consent.ack)fail();
    if(position==='baseline'){requireEmptyNotice(expected);if(ownedReservation||ownedSend||operation)fail();}
    else{
     if(!ownedReservation||canonical(n.reservation)!==canonical(ownedReservation))fail();
     if(position!=='reservation-recorded'){
      if(operation!=='ticket'||!ownedSend||canonical(n.operations.ticket.send)!==canonical(ownedSend)||ownedSend.reservationHash!==ownedReservation.recordHash)fail();
      if(['ticket-sql-resolved','ticket-ack-recorded'].includes(position)&&(!actualPromise||!settled||actualResult?.status!=='applied'||canonical(actualResult.row)!==canonical(expectedNoticeTicket(i,ticket))))fail();
     }
    }
    const pair=await wait(observeOwnerPhasePair({ctx,env,parent:originalLease,preconnectionId:id}));
    if(canonical(pair.first)!==canonical(expected)||canonical(pair.second)!==canonical(expected))fail();
    check();
   }
   await recheckNoticeGetOwned();
   await clock.child((l)=>retain((async()=>{
    activeChild=l;check();
    const record=noticeSeal('Reservation',{purpose:'afw.finite-preparation-notice-reservation.v1',identity:i,issuerReservationHash:issuer.reservation.recordHash,originalGrantAckHash:issuer.operations.grant.ack.recordHash,grantLinkHash:prepHash('GrantLink',rows.grantLink),connectionHash:prepHash('ConnectionRef',rows.connection),expectedGrant,consumedAt,accessExpiresAt,preconnectionExpiresAt,ticket,issuedAt:Date.now()});
    const appendPromise=retain(journal.appendReservation(record,l)),appendResult=await wait(appendPromise);
    if(appendResult?.status!=='recorded'||appendResult.recordHash!==record.recordHash)fail();
    ownedReservation=record;expected.records.notice.reservation=structuredClone(record);anchor();position='reservation-recorded';
    await recheckNoticeGetOwned();activeChild=null;
   })()));
   await clock.child((l,deadline)=>retain((async()=>{
    activeChild=l;check();
    const window={startedAt:Date.now(),deadline:Math.min(deadline,permissionCeiling)};
    const common={identity:i,expectedGrant,consumedAt,accessExpiresAt,preconnectionExpiresAt,window};
    const send=noticeSeal('Send',{purpose:'afw.finite-preparation-notice-send.v1',identityHash:i.identityHash,reservationHash:ownedReservation.recordHash,operation:'ticket',requestHash:digest('afw.finite-preparation-notice-request.v1',{operation:'ticket',common,ticket,decisionHash:null}),accessExpiresAt,window,issuedAt:Date.now(),decisionHash:null});
    const appendSendPromise=retain(journal.appendSend({preconnectionId:id,record:send},l)),appendSendResult=await wait(appendSendPromise);
    if(appendSendResult?.status!=='recorded'||appendSendResult.recordHash!==send.recordHash)fail();
    ownedSend=send;operation='ticket';expected.records.notice.operations.ticket.send=structuredClone(send);anchor();position='ticket-send-recorded';await recheckNoticeGetOwned();check();
    position='ticket-sql-pending';settled=false;
    actualPromise=retain(store.insertMonitoringTicket({...common,ticket},l));
    actualResult=await wait(actualPromise);settled=true;
    if(actualResult?.status!=='applied'||canonical(actualResult.row)!==canonical(expectedNoticeTicket(i,ticket)))fail();
    expected.noticeRows.tickets=[structuredClone(actualResult.row)];position='ticket-sql-resolved';await recheckNoticeGetOwned();check();
    const ack=noticeSeal('Ack',{purpose:'afw.finite-preparation-notice-ack.v1',sendHash:ownedSend.recordHash,outcome:'applied',rowHash:digest('afw.finite-preparation-notice-row.v1',actualResult.row),sequence:null,observedAt:Date.now()});
    const appendAckPromise=retain(journal.appendAck({preconnectionId:id,operation:'ticket',record:ack},l)),appendAckResult=await wait(appendAckPromise);
    if(appendAckResult?.status!=='recorded'||appendAckResult.recordHash!==ack.recordHash)fail();
    expected.records.notice.operations.ticket.ack=structuredClone(ack);anchor();position='ticket-ack-recorded';await recheckNoticeGetOwned();activeChild=null;
   })()));
   check();
   const maxAge=Math.floor((ticket.expiresAt-Date.now())/1000);if(maxAge<1)fail();
   const escaped=handle.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),nonce=randomBytes(18).toString('base64url');
   const html='<!doctype html><html lang="es"><meta charset="utf-8"><title>Preparación de avisos</title><body><h1>Preparación de avisos</h1>'+ownerWindowSummary(source)+'<p>Podés registrar un permiso temporal para avisos sobre este expediente. No cambia datos ni publica. El permiso vence en la fecha indicada. Registrar el permiso no confirma una suscripción, entrega ni revisión del asistente.</p><p>El permiso vence: '+new Date(ticket.permissionExpiresAt).toISOString()+'</p><form method="post" action="/monitoring/grant"><input type="hidden" name="handle" value="'+escaped+'"><button type="submit">Permitir avisos temporales</button></form><a href="https://agentfriendlyweb.dev/expediente">Volver al expediente</a></body></html>';
   check();return new Response(html,{status:200,headers:{'Content-Type':'text/html; charset=UTF-8','Cache-Control':'no-store','Referrer-Policy':'same-origin','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; script-src 'nonce-"+nonce+"'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",'Set-Cookie':'__Host-afw-monitoring-owner='+handle+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+maxAge}});
  }));
 }catch{return pending();}finally{if(onAbort)originalLease.signal.removeEventListener('abort',onAbort);clock?.close();}
}

/** UNMOUNTED fixed human POST. Native SQL continuation never leaves this stack. */
export async function handlePrivateQaFiniteOwnerNoticeConsent({request,env,ctx},originalLease){
 let clock,onAbort;
 try{
  if(arguments.length!==2)fail();fields(arguments[0],['request','env','ctx']);if(!(request instanceof Request))fail();
  if(readFiniteOwnerRequestContext(originalLease).root!==originalLease)fail();
  return await observeFiniteOwnerRequestWork({ctx,env,originalLease},()=>finiteNativeOperation(originalLease,ctx,async signalFailure=>{
   let failed=false;const firstFailure=error=>{failed=true;signalFailure(error);};
   const received=readFiniteOwnerNoticeConsentMetadata(request.headers);
   const issuerCapture=captureFinitePreparationIssuerContext({ctx,env});
   const alias=env.AFW_FINITE_OWNER_OAUTH_KV,methods={get:alias?.get,put:alias?.put,delete:alias?.delete,list:alias?.list};
   const db=env.RELEASE_DB,dbPrepare=db?.prepare,node=env.AFW_RELEASE_EVENTS_NODE,nodeMethods={idFromName:node?.idFromName,idFromString:node?.idFromString,get:node?.get};
   const self=env.AFW_INDEPENDENT_CLOSURE,selfGet=self?.get,metadata=env.AFW_QA_VERSION,reader=env.AFW_MCP_CLOSURE_READ_TOKEN,publisher=env.AFW_MCP_CLOSURE_PUBLISH_TOKEN,fetcher=globalThis.fetch;
   const headers=request.headers,signal=request.signal,url=request.url,method=request.method,headerBytes=canonical([...headers]);
   if([...Object.values(methods),...Object.values(nodeMethods),dbPrepare,selfGet].some(v=>typeof v!=='function'))fail();
   let identity=null,activeChild=null;
   const holders=()=>{
    current(originalLease);issuerCapture.holders();
    if(env.AFW_FINITE_OWNER_OAUTH_KV!==alias||Object.keys(methods).some(k=>alias[k]!==methods[k])||env.RELEASE_DB!==db||db.prepare!==dbPrepare||env.AFW_RELEASE_EVENTS_NODE!==node||Object.keys(nodeMethods).some(k=>node[k]!==nodeMethods[k])||env.AFW_INDEPENDENT_CLOSURE!==self||self.get!==selfGet||env.AFW_QA_VERSION!==metadata||env.AFW_MCP_CLOSURE_READ_TOKEN!==reader||env.AFW_MCP_CLOSURE_PUBLISH_TOKEN!==publisher||globalThis.fetch!==fetcher||request.headers!==headers||request.signal!==signal||request.url!==url||request.method!==method||canonical([...headers])!==headerBytes)fail();
    if(identity&&Date.now()>=identity.expiresAt)fail();
   };
   clock=createFiniteInitialLease(readFiniteOwnerRequestDeadline(originalLease),readFiniteOwnerRequestDeadline(originalLease),holders,fail);
   onAbort=()=>clock.close();originalLease.signal.addEventListener('abort',onAbort,{once:true});
   const check=()=>{if(failed)fail();try{current(clock.lease);if(activeChild)current(activeChild);}catch(error){failed=true;throw error;}};
   const wait=async promise=>{try{check();const result=await clock.wait(retain(promise),activeChild??clock.lease);check();return result;}catch(error){failed=true;throw error;}};
   const bytes=await wait(readFiniteOwnerNoticeConsentBody(request,check,firstFailure));check();
   const original=new Request(received.url,{method:received.method,headers,body:bytes.length?bytes:undefined,signal:originalLease.signal});
   const input=qualifyFiniteOwnerNoticeConsentRequest(original,bytes);
   const baseline=await wait(observeOwnerPhasePair({ctx,env,parent:originalLease})),context=qualifyNoticeConsentBaseline(baseline);
   if(context.source.phase!=='notice_consent'||received.mVersionId!==context.source.currentPublication.versionId||!baseline.second.noticeRows.schema)fail();
   const expected=structuredClone(baseline.second),source=context.source,id=context.preconnectionId;
   if(!ownerWindowAvailable(source))return pending(403);
   const capsule=expected.anchor.anchors.capsule,prep=expected.preparation,noticesStage=expected.installed.stages.find(v=>v.stage==='notices');
   if(!noticesStage?.receipt||expected.installed.receipts.length!==2)fail();
   const policy=JSON.parse(expected.physical.currentConfiguration.bindings.find(b=>b.name==='AFW_DOSSIER_MONITORING_OWNER_POLICY').text);
   if(policy.startAt>Date.now()||Date.now()>=policy.expiresAt)fail();
   clock.narrow(Math.min(capsule.C0,prep.preconnection.expiresAt,prep.preconnection.owner.accessExpiresAt,prep.approval.expiresAt));
   const verified=await wait(verifyCloudflareAccessJwtWithExpiry({token:original.headers.get('Cf-Access-Jwt-Assertion'),teamDomain:source.access.teamDomain,audience:source.access.audience}));
   if(!verified.ok)fail();identity=verified.identity;clock.narrow(identity.expiresAt);
   const rawCookies=(original.headers.get('Cookie')??'').split(';').map(s=>s.trim()),cookie=rawCookies.filter(s=>s.startsWith('__Host-afw-finite-prepare='));
   if(cookie.length!==1||!/^__Host-afw-finite-prepare=[a-f0-9]{64}$/.test(cookie[0])||sha(cookie[0].slice('__Host-afw-finite-prepare='.length))!==noticesStage.ticket.ticketHash)fail();
   const realm=evidence('realm',{...source.access,origin:source.origin}),subjectHash=evidence('subject',{accessRealmHash:realm,subject:identity.subject});
   qualifyFiniteOwnerApprovedTicket({source,identity,currentTicket:noticesStage.ticket,ticket:prep.ticket,use:prep.ticketUse,pre:prep.preconnection,approval:prep.approval,snapshot:prep.sourceSnapshot,realm,subjectHash,observedAt:Date.now()});
   if(identity.subject!==expected.anchor.anchors.material.ownerSelection.subject||identity.subject!==expected.records.issuer.reservation?.identity.subject)fail();
   const issuer=expected.records.issuer,rows=expected.issuerRows,i=issuer.reservation?.identity;
   if(!i||!rows.grant||!rows.authorization||!rows.grantLink||!rows.relation||!rows.connection||issuer.operations.grant.ack?.outcome!=='applied')fail();
   const sdkPrefix='afw.finite-owner-issuer-provenance.v1:'+id+':';
   const sdkNames=new Set(expected.records.sdk.map(([key])=>key));
   if(!['root','grant','sdk_begin:observed','sdk_approve:observed','sdk_complete:observed'].every(k=>sdkNames.has(sdkPrefix+k)))fail();
   if(identity.subject!==rows.connection.subject)fail();
   const reservation=expected.records.notice.reservation,ticket=reservation.ticket;
   const monitoring=rawCookies.filter(v=>v.startsWith('__Host-afw-monitoring-owner='));
   if(monitoring.length!==1||!/^__Host-afw-monitoring-owner=[A-Za-z0-9_-]{43}$/.test(monitoring[0])||sha(monitoring[0].slice('__Host-afw-monitoring-owner='.length))!==ticket.handleHash||sha(input.handle)!==ticket.handleHash)fail();
   const accessExpiresAt=Math.min(reservation.accessExpiresAt,prep.preconnection.owner.accessExpiresAt,identity.expiresAt,i.C0);
   if(ticket.expiresAt>accessExpiresAt)fail();
   const permissionCeiling=Math.min(policy.expiresAt,noticesStage.approval.expiresAt,accessExpiresAt,reservation.preconnectionExpiresAt,prep.approval.expiresAt,rows.connection.expiresAt,i.C0,Date.parse(i.consentExpiresAt),Date.parse(rows.grant.expires_at),ticket.permissionExpiresAt);
   clock.narrow(permissionCeiling);
   const journal=noticeJournal({ctx,env}),store=createFinitePreparationIssuerStore({ctx,env}),preparationStore=createFiniteOwnerPreparationStore({storage:issuerCapture.storage,now:Date.now});
   let position='baseline',witness=null,ownSend=null,ownAck=null,actualSqlPromise=null,actualSqlResult=null,sqlSettled=false;
   let ownedNoticeLink=null,linkPromise=null,linkResult=null,linkSyncPromise=null,linkReadPromise=null,linkReadResult=null,linkSynced=false,linkSettled=false;
   const anchor=()=>{expected.anchor.notice=structuredClone(expected.records.notice);};
   async function recheckConsentOwned(){
    check();
    if(!['baseline','ticket-observed','consent-send-recorded','consent-sql-resolved','consent-ack-recorded','notice-link-recorded'].includes(position)||actualSqlPromise&&!sqlSettled)fail();
    for(const v of Object.values(expected.records.issuer.operations))if(v.send&&!v.ack||v.ack&&!v.send)fail();
    const names=new Set(expected.records.sdk.map(([key])=>key));
    for(const [key]of expected.records.sdk)if(key.endsWith(':send')&&!names.has(key.slice(0,-4)+'observed'))fail();
    const n=expected.records.notice;
    if(n.freeze||canonical(n.reservation)!==canonical(reservation)||n.operations.ticket.ack?.outcome!=='applied')fail();
    if(position==='baseline'||position==='ticket-observed'){
     if(ownSend||ownAck||actualSqlPromise||n.operations.consent.send||n.operations.consent.ack||expected.noticeRows.events.length||expected.preparation.noticeLink)fail();
    }else{
     if(!witness||!ownSend||canonical(n.operations.consent.send)!==canonical(ownSend))fail();
     if(position==='consent-send-recorded'&&(actualSqlPromise||expected.noticeRows.events.length||n.operations.consent.ack))fail();
     if(['consent-sql-resolved','consent-ack-recorded','notice-link-recorded'].includes(position)){
      if(!actualSqlPromise||!sqlSettled||actualSqlResult?.status!=='applied'||canonical(expected.noticeRows.events)!==canonical([actualSqlResult.row]))fail();
      qualifyNoticeConsentEvent(actualSqlResult.row,i,ticket,ownSend);
     }
     if(['consent-ack-recorded','notice-link-recorded'].includes(position)){
      if(!ownAck||ownAck.sendHash!==ownSend.recordHash||ownAck.rowHash!==digest('afw.finite-preparation-notice-row.v1',actualSqlResult.row)||ownAck.sequence!==actualSqlResult.row.sequence||canonical(ownAck)!==canonical(n.operations.consent.ack))fail();
     }else if(ownAck||n.operations.consent.ack)fail();
     if(position==='notice-link-recorded'){
      if(!ownedNoticeLink||!linkPromise||linkResult?.status!=='recorded'||linkResult.recordHash!==prepHash('NoticeLink',ownedNoticeLink)||!linkSyncPromise||!linkSynced||!linkReadPromise||linkReadResult?.status!=='observed'||!linkSettled||prepEncode('NoticeLink',linkReadResult.record)!==prepEncode('NoticeLink',ownedNoticeLink)||canonical(expected.preparation.noticeLink)!==canonical(ownedNoticeLink))fail();
     }else if(expected.preparation.noticeLink||ownedNoticeLink||linkPromise)fail();
    }
    const pair=await wait(observeOwnerPhasePair({ctx,env,parent:originalLease,preconnectionId:id}));
    if(canonical(pair.first)!==canonical(expected)||canonical(pair.second)!==canonical(expected))fail();
    check();
   }
   await recheckConsentOwned();
   await clock.child((l,deadline)=>retain((async()=>{
    activeChild=l;check();
    const window={startedAt:Date.now(),deadline:Math.min(deadline,permissionCeiling)};
    const common={identity:reservation.identity,expectedGrant:reservation.expectedGrant,consumedAt:reservation.consumedAt,accessExpiresAt,preconnectionExpiresAt:reservation.preconnectionExpiresAt,window};
    witness=await wait(store.observeMonitoringTicket({...common,ticket},l));
    if(witness?.status!=='observed'||canonical(witness.row)!==canonical(expected.noticeRows.tickets[0]))fail();
    position='ticket-observed';await recheckConsentOwned();check();
    const again=await wait(verifyCloudflareAccessJwtWithExpiry({token:original.headers.get('Cf-Access-Jwt-Assertion'),teamDomain:source.access.teamDomain,audience:source.access.audience}));
    if(!again.ok||again.identity.subject!==identity.subject||again.identity.expiresAt!==identity.expiresAt)fail();
    check();const issuedAt=Date.now(),decisionHash=digest('afw.finite-preparation-notice-decision.v1',{identityHash:i.identityHash,ticketRequestId:ticket.requestId,handleHash:ticket.handleHash,method:'POST',path:'/monitoring/grant',action:'grant',issuedAt});
    const send=noticeSeal('Send',{purpose:'afw.finite-preparation-notice-send.v1',identityHash:i.identityHash,reservationHash:reservation.recordHash,operation:'consent',requestHash:digest('afw.finite-preparation-notice-request.v1',{operation:'consent',common,ticket,decisionHash}),accessExpiresAt,window,issuedAt,decisionHash});
    const appendSendPromise=retain(journal.appendSend({preconnectionId:id,record:send},l)),appendSendResult=await wait(appendSendPromise);
    if(appendSendResult?.status!=='recorded'||appendSendResult.recordHash!==send.recordHash)fail();
    ownSend=send;expected.records.notice.operations.consent.send=structuredClone(send);anchor();position='consent-send-recorded';
    await recheckConsentOwned();check();
    position='consent-sql-pending';sqlSettled=false;
    actualSqlPromise=retain(store.insertMonitoringConsent({...common,ticketWitness:witness},l));
    actualSqlResult=await wait(actualSqlPromise);sqlSettled=true;
    if(actualSqlResult?.status!=='applied')fail();qualifyNoticeConsentEvent(actualSqlResult.row,i,ticket,ownSend);
    expected.noticeRows.events=[structuredClone(actualSqlResult.row)];position='consent-sql-resolved';await recheckConsentOwned();check();
    const ack=noticeSeal('Ack',{purpose:'afw.finite-preparation-notice-ack.v1',sendHash:ownSend.recordHash,outcome:'applied',rowHash:digest('afw.finite-preparation-notice-row.v1',actualSqlResult.row),sequence:actualSqlResult.row.sequence,observedAt:Date.now()});
    const appendAckPromise=retain(journal.appendAck({preconnectionId:id,operation:'consent',record:ack},l)),appendAckResult=await wait(appendAckPromise);
    if(appendAckResult?.status!=='recorded'||appendAckResult.recordHash!==ack.recordHash)fail();
    ownAck=ack;expected.records.notice.operations.consent.ack=structuredClone(ack);anchor();position='consent-ack-recorded';await recheckConsentOwned();
    check();
    if(!actualSqlPromise||!sqlSettled||actualSqlResult?.status!=='applied'||!ownSend||!ownAck||expected.preparation.noticeLink||expected.records.inventory.some(([key])=>key==='connection-preparation:'+id+':notice'))fail();
    const acceptedAt=Date.now();
    if(acceptedAt<Math.max(ownAck.observedAt,actualSqlResult.row.issued_at,rows.grantLink.acceptedAt)||acceptedAt>=Math.min(window.deadline,permissionCeiling,ticket.expiresAt))fail();
    ownedNoticeLink={preconnectionId:id,grantHash:rows.grantLink.grantHash,eventHash:noticeEventHash(actualSqlResult.row),sequence:actualSqlResult.row.sequence,acceptedAt};
    const linkRaw=prepEncode('NoticeLink',ownedNoticeLink),linkHash=prepHash('NoticeLink',ownedNoticeLink);
    position='notice-link-pending';linkSettled=false;
    linkPromise=retain(preparationStore.putLink({kind:'notice',record:ownedNoticeLink},l));linkResult=await wait(linkPromise);
    if(linkResult?.status!=='recorded'||linkResult.recordHash!==linkHash)fail();
    check();linkSyncPromise=retain(Reflect.apply(issuerCapture.sync,issuerCapture.storage,[]));await wait(linkSyncPromise);linkSynced=true;
    check();linkReadPromise=retain(preparationStore.readLink({kind:'notice',preconnectionId:id},l));linkReadResult=await wait(linkReadPromise);
    if(linkReadResult?.status!=='observed'||prepEncode('NoticeLink',linkReadResult.record)!==linkRaw||prepHash('NoticeLink',linkReadResult.record)!==linkHash)fail();
    check();linkSettled=true;
    expected.preparation.noticeLink=structuredClone(ownedNoticeLink);
    const key='connection-preparation:'+id+':notice',at=expected.records.inventory.findIndex(([entry])=>entry>key);
    expected.records.inventory.splice(at<0?expected.records.inventory.length:at,0,[key,linkRaw]);expected.anchor.inventory=structuredClone(expected.records.inventory);
    position='notice-link-recorded';await recheckConsentOwned();check();activeChild=null;
   })()));
   check();
   const html='<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>AFW · Decisión temporal</title><body><h1>Registré tu decisión temporal.</h1><p>Esto no confirma que exista una suscripción ni que el asistente haya revisado el expediente.</p><p>El permiso vence: '+new Date(ticket.permissionExpiresAt).toISOString()+'</p>'+ownerWindowSummary(source)+'<p><a href="/connections/finite-prepare" rel="nofollow">Ver el último paso antes de autorizar el ensayo</a></p><a href="https://agentfriendlyweb.dev/expediente">Volver al expediente</a></body></html>';
   check();return new Response(html,{status:200,headers:{'Content-Type':'text/html; charset=UTF-8','Cache-Control':'no-store','Referrer-Policy':'same-origin','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",'Set-Cookie':'__Host-afw-monitoring-owner=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0'}});
  }));
 }catch{return pending();}finally{if(onAbort)originalLease.signal.removeEventListener('abort',onAbort);clock?.close();}
}
