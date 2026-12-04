import test from 'node:test';
import assert from 'node:assert/strict';
import {runOperationsClient} from '../scripts/afw-operations-client.mjs';
import {signFiniteReviewPreparation} from '../lib/mcp-finite-review-preparation.mjs';
import {finiteFixture} from './fixtures/qa-finite-trial.mjs';
import {stageAlarmFixture,useNativeAlarmIntent} from './fixtures/finite-alarm-handoff.mjs';
import * as controls from '../lib/mcp-qa-finite-trial-control.mjs';
import {sealFiniteInitialCleanupRecord as seal,encodeFiniteInitialCleanupRecord as encode} from '../lib/mcp-qa-finite-initial-cleanup-records.mjs';
import {finiteDossierChannelTag} from '../lib/mcp-qa-finite-dossier-channel.mjs';
import {signMcpVerification} from '../lib/mcp-signed-envelope.mjs';
import {readFileSync} from 'node:fs';
import {createHash,randomUUID} from 'node:crypto';
import {generateKeyPair,exportJWK,SignJWT} from 'jose';
import {build} from 'esbuild';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import {syntheticSaveFixture} from './fixtures/mcp-own-synthetic-save.mjs';
import {saveOwnSyntheticGoal} from '../lib/mcp-own-synthetic-save.mjs';
import {projectDossierEvent} from '../lib/dossier-supervision.mjs';
import {ownSubscriptionReceiptFields} from '../lib/mcp-own-subscription-receipt.mjs';
import {createPrivateQaFiniteCoupledRestorer} from '../lib/mcp-qa-finite-coupled-restorer.mjs';
import {verifyFiniteCoupledQaTrialResult} from '../scripts/run-qa-finite-coupled-restore.mjs';
import {finiteCoupledRestoreFixture} from './fixtures/mcp-qa-finite-coupled-restorer.mjs';

const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');

for(const preparedMode of [false,true])test((preparedMode?'prepared recipient':'static recipient')+' reviews and withdraws one notice before verifying simulated restoration',async()=>{
 const {privateKey,publicKey}=await generateKeyPair('RS256'),kid='finite-review-workerd-test';
 const jwk={...await exportJWK(publicKey),kid,alg:'RS256'};
 const access={team:'afw-review-fixture.cloudflareaccess.com',audience:'synthetic-finite-review',client:'synthetic-review.access'};
 const jwt=await new SignJWT({type:'app',common_name:access.client}).setProtectedHeader({alg:'RS256',kid})
  .setIssuer('https://'+access.team).setAudience(access.audience).setSubject('').setExpirationTime('5m').sign(privateKey);
 const actorHash=createHash('sha256').update(JSON.stringify(['afw.finite-dossier-review-actor.v1',access.team,access.audience,access.client])).digest('hex');
 const startAt=Date.now()-2000,projectId='oauth-canary-owner',idempotencyKey='11111111-1111-4111-8111-111111111111';
 const savedId=digest(['afw.own-synthetic-save.v1','owner',projectId,idempotencyKey]);
 const signal=await projectDossierEvent({id:savedId,projectId,type:'project_updated',revision:2,
  createdAt:new Date(startAt).toISOString()},'z'.repeat(32));
 const callbackKey='whsec_'+Buffer.alloc(32,7).toString('base64');
 const f=useNativeAlarmIntent(finiteFixture({at:startAt})),p=f.plan;
 const optsControl=f.options(controls),handoff=await stageAlarmFixture(f,optsControl);
 const {control,source:original}=handoff;
 const state=JSON.parse(f.rows.get('afw.finite-initial-cleanup.v1:state'));
 const arm=seal('ArmAck',{planHash:original.initialPlanHash,stateHash:state.recordHash,alarmAt:original.initialC0,acknowledgedAt:startAt});
 f.rows.set('afw.finite-initial-cleanup.v1:arm-ack',encode('ArmAck',arm));
 const policy={purpose:'afw.finite-dossier-review-policy.v1',projectRef:signal.projectRef,eventId:signal.eventId,
  controlHash:control.controlHash,actorHash,executionHash:'5'.repeat(64),revision:2,startAt,
  reviewBefore:p.C0,readBefore:p.R1};
 const context={purpose:'afw.finite-dossier-review-preparation.v1',recipient:'agent-friendly-web-finite-review-qa',sourceRevision:p.source.revision,
  qaActorId:p.resources.actorId,canaryActorId:p.resources.containerId,qaVersionId:p.deployments.qaLive.versionId,
  canaryVersionId:p.deployments.canaryLive.versionId,intentId:p.intentId,planHash:control.planHash,initialPlanHash:original.initialPlanHash,
  initialStateHash:state.recordHash,initialArmHash:arm.recordHash,controlHash:policy.controlHash,
  actorHash,eventId:policy.eventId,projectRef:policy.projectRef,revision:policy.revision,
  startAt,prepareBefore:p.launchPolicy.armAckBy,reviewBefore:policy.reviewBefore,readBefore:policy.readBefore,originalAlarmAt:original.initialC0};
 const anchors={plan:JSON.parse(f.rows.get('afw.finite-initial-cleanup.v1:plan')),state,zero:state,
  records:{'arm-ack':arm},anchors:[...f.rows],alarm:original.initialC0};
 const configuredPolicy=preparedMode?{purpose:'afw.finite-dossier-review-admission.v1',sourceRevision:context.sourceRevision,
  qaActorId:context.qaActorId,canaryActorId:context.canaryActorId}:policy;
 const resultHash='6'.repeat(64);
 const buildOptions={bundle:true,write:false,format:'esm',platform:'neutral',external:['node:*','cloudflare:*']};
 const [qa,receiver]=await Promise.all([
  build({...buildOptions,stdin:{resolveDir:process.cwd(),contents:`
   import {DurableObject} from 'cloudflare:workers';
   import {observePrivateQaFiniteDossierReview} from './lib/mcp-qa-finite-dossier-review.mjs';
   import {preparePrivateQaFiniteReview,readPrivateQaFiniteReviewAuthorization,verifyPrivateQaFiniteReviewAck} from './lib/mcp-qa-finite-review-preparation.mjs';
   import {signFiniteOwnTrialReview} from './lib/mcp-own-finite-prelaunch.mjs';
   import {stagePrivateQaFiniteOriginalAlarmHandoff,persistPrivateQaFiniteOriginalAlarmHandoff} from './lib/mcp-qa-finite-alarm-handoff.mjs';
   const control=${JSON.stringify(control)},p=control.plan,initialAnchors=${JSON.stringify(anchors)},original=${JSON.stringify(original)};
   const id=value=>({toString:()=>value});
   const qaId=id(p.resources.actorId),nodeId=id(p.resources.containerId);
   const named=(namespace,name,value)=>({
    idFromName:requested=>{if(requested!==name)throw Error('Unexpected fixture actor');return value;},
    get:selected=>{if(selected!==value)throw Error('Foreign fixture actor');return namespace.get(namespace.idFromName(name));},
   });
   const qa=env=>named(env.QA,'afw-own-successor-closure-v1',qaId);
   const node=env=>named(env.NODE,'afw-own-event-first-successor-v1',nodeId);
   export class Canary extends DurableObject {
    signFiniteTrialReview(refs){
     const env={...this.env,AFW_FINITE_TRIAL_CONTROL:qa(this.env),AFW_DOSSIER_EVENTS_NODE:node(this.env),
      AFW_FINITE_TRIAL_VERSION:{id:p.deployments.canaryLive.versionId},AFW_DOSSIER_OWN_SAVE_ENABLED:'false',
      AFW_DOSSIER_EVENTS_SCHEDULE_ENABLED:'false'};
     return signFiniteOwnTrialReview({ctx:{id:nodeId,container:{running:false}},env,sourceRevision:p.source.revision,refs});
    }
   }
   export class QA extends DurableObject {
    alarm(){throw Error("Unexpected fixture delivery");}
    readFiniteReviewAuthorization(refs){
     return readPrivateQaFiniteReviewAuthorization({ctx:{id:qaId,storage:this.ctx.storage},
      env:{AFW_INDEPENDENT_CLOSURE:qa(this.env),AFW_QA_VERSION:{id:p.deployments.qaLive.versionId}},refs});
    }
    async prepare(scope){
     const storage=this.ctx.storage,receiver=this.env.AFW_FINITE_DOSSIER_REVIEW_RECEIVER;
     await storage.put(Object.fromEntries(initialAnchors.anchors));await storage.setAlarm(original.initialC0);await storage.sync();
     const result=await preparePrivateQaFiniteReview({storage,receiver,canary:node(this.env).get(nodeId),
      control,scope,initialAnchors,readyHash:'1'.repeat(64),check:Date.now,deadline:Date.now()+4800});
     const token=await stagePrivateQaFiniteOriginalAlarmHandoff({storage,control,source:original,check:Date.now});
     await storage.transaction(async tx=>{
      await persistPrivateQaFiniteOriginalAlarmHandoff({token,storage,control,tx,check:Date.now});
      await tx.put('afw.qa-finite-trial.v1:head',{purpose:'afw.qa-finite-trial.v1:head',intentId:p.intentId,controlHash:control.controlHash,planHash:control.planHash});
      await tx.setAlarm(p.C0);
     });
     return result;
    }
    async read(notice){
     return observePrivateQaFiniteDossierReview({env:this.env,control,completion:{notice},storage:this.ctx.storage,check:Date.now});
    }
    async checkAck(mode){
     const storage=this.ctx.storage;
     const env=mode==='foreign'?{AFW_FINITE_DOSSIER_REVIEW_RECEIVER:{readPreparationAck:async refs=>{
      const actual=await this.env.AFW_FINITE_DOSSIER_REVIEW_RECEIVER.readPreparationAck(refs);
      return {...actual,executionHash:'0'.repeat(64)};
     }}}:this.env;
     try{
      return await verifyPrivateQaFiniteReviewAck({storage,env,control,check:mode==='expired'?()=>p.C0:Date.now});
     }catch{return null;}
    }
    async removeAck(){await this.ctx.storage.delete('afw.qa-finite-review-preparation.v1:'+p.intentId+':ack');}

   }
   export default {async fetch(request,env){
    const path=new URL(request.url).pathname,actor=qa(env).get(qaId),input=await request.json();
    if(path==='/prepare')return Response.json(await env.AFW_FINITE_DOSSIER_REVIEW_RECEIVER.prepareReview(input));
    if(path==='/native-prepare')return Response.json(await actor.prepare(input));
    if(path==='/check-ack')return Response.json(await actor.checkAck(input));
    if(path==='/remove-ack'){await actor.removeAck();return Response.json(null);}
    if(path==='/closed-ack')return Response.json(await env.CLOSED.readPreparationAck(input));
    if(path==='/channel')return Response.json(await env.AFW_FINITE_DOSSIER_REVIEW_RECEIVER.verifyChannel(input));
    const receipt=${preparedMode}?await actor.read(input):
     await observePrivateQaFiniteDossierReview({env,control,completion:{notice:input},check:Date.now});
    return Response.json({receipt});
   }};`}}),
  build({...buildOptions,mainFields:['module','main'],entryPoints:['worker/operations-manager/index.mjs']}),
 ]);
 const opts={modules:true,compatibilityDate:'2026-09-07',compatibilityFlags:['nodejs_compat']};
 let keyReads=0;
 const runtime=new Miniflare(convertV4MiniflareOptions({workers:[
  {...opts,name:'qa',script:qa.outputFiles[0].text,durableObjects:{QA:{className:'QA',useSQLite:true},NODE:{className:'Canary',useSQLite:true}},
   bindings:{AFW_DOSSIER_FINITE_CALLBACK_SECRET:callbackKey},serviceBindings:{
    AFW_FINITE_DOSSIER_REVIEW_RECEIVER:{name:'receiver',entrypoint:'FiniteDossierReviews'},
    CLOSED:{name:'closed',entrypoint:'FiniteDossierReviews'},
   }},
  {...opts,name:'closed',script:receiver.outputFiles[0].text,d1Databases:{OPERATIONS_DB:'finite-review-ledger'},
   bindings:{AFW_OPERATIONS_CONSUMER_ENABLED:'false',AFW_DOSSIER_SUPERVISION_ENABLED:'false',
    AFW_DOSSIER_FINITE_REVIEW_ENABLED:'false',AFW_DOSSIER_FINITE_CALLBACK_ENABLED:'false',
    AFW_DOSSIER_FINITE_REVIEW_POLICY:''}},
  {...opts,name:'receiver',script:receiver.outputFiles[0].text,d1Databases:{OPERATIONS_DB:'finite-review-ledger'},
   outboundService:async request=>{
    assert.equal(request.method,'GET');
    assert.equal(request.url,'https://'+access.team+'/cdn-cgi/access/certs');
    keyReads++;return Response.json({keys:[jwk]});
   },
   ratelimits:{OPERATIONS_RATE_LIMITER:{namespace_id:'finite-review-workerd-test',simple:{limit:10,period:60}}},
   bindings:{AFW_OPERATIONS_CONSUMER_ENABLED:'true',AFW_OPERATIONS_ACCESS_TEAM_DOMAIN:access.team,
    AFW_OPERATIONS_CONSUMER_AUDIENCE:access.audience,AFW_OPERATIONS_CONSUMER_CLIENT_ID:access.client,
    AFW_DOSSIER_FINITE_REVIEW_ENABLED:'true',AFW_DOSSIER_FINITE_REVIEW_ISOLATED:'true',AFW_DOSSIER_SUPERVISION_ENABLED:'true',
    AFW_DOSSIER_FINITE_CALLBACK_ENABLED:'true',AFW_DOSSIER_FINITE_CALLBACK_SECRET:callbackKey,
    AFW_OPERATIONS_WINDOW_EXPIRES_AT:new Date(policy.reviewBefore).toISOString(),AFW_DOSSIER_PROJECT_REFS:JSON.stringify([policy.projectRef]),
    AFW_DOSSIER_FINITE_REVIEW_POLICY:JSON.stringify(configuredPolicy)}},
 ]}));
 let source;
 const callbacks=[];
 try{
  const db=await runtime.getD1Database('OPERATIONS_DB','receiver');
  const schema=readFileSync('worker/operations/dossier-supervision.sql','utf8').replace(/--[^\n]*/g,'');
  for(const sql of schema.split(';').map(x=>x.trim()).filter(Boolean))await db.prepare(sql).run();
  const schemas=['dossier-supervision-finite-reviews',...(preparedMode?['dossier-supervision-finite-preparation']:[])];
  for(const name of schemas){
   const receiptSchema=readFileSync('worker/operations/'+name+'.sql','utf8').replace(/--[^\n]*/g,'');
   for(const statement of receiptSchema.split(/(?=^CREATE TRIGGER)/m))await db.prepare(statement.trim()).run();
  }
  const handler=await runtime.getWorker('receiver'),origin='https://finite-review-qa.agentfriendlyweb.dev';
  const endpoint=origin+'/mcp/finite-dossier-callback';

  const nonce=Buffer.alloc(32,9).toString('base64url');
  const channel=async (key,eventId=policy.eventId,wrongTag=false)=>{
   const refs={challenge:nonce,projectRef:policy.projectRef,eventId,controlHash:policy.controlHash,revision:policy.revision};
   const tag=wrongTag?'7'.repeat(64):finiteDossierChannelTag(refs);
   const envelope=signMcpVerification(nonce,'verify_'+tag,'sub_'+tag,key,Date.now());
   const response=await runtime.dispatchFetch('https://qa-receiver.invalid/channel',{method:'POST',
    body:JSON.stringify({...refs,envelope})});
   assert.equal(response.status,200);return response.json();
  };
  const qaRpc=async(path,value)=>{
   const response=await runtime.dispatchFetch('https://qa-receiver.invalid/'+path,{method:'POST',body:JSON.stringify(value)});
   assert.equal(response.status,200);return response.json();
  };
  let preparation;
  if(preparedMode){
   assert.deepEqual(await channel(callbackKey),{verified:false});
   const prepare=async body=>(await runtime.dispatchFetch('https://qa-receiver.invalid/prepare',{method:'POST',body:JSON.stringify(body)})).json();
   const envelope=signFiniteReviewPreparation(context,callbackKey,Date.now());
   assert.equal(await prepare({...envelope,body:envelope.body.replace(context.initialArmHash,'8'.repeat(64))}),null);
   const prepared=await runtime.dispatchFetch('https://qa-receiver.invalid/native-prepare',{method:'POST',headers:{'MF-Disable-Pretty-Error':'true'},
    body:JSON.stringify({eventId:signal.eventId,projectRef:signal.projectRef})});
   const body=await prepared.text();
   assert.equal(prepared.status,200,body);
   preparation=JSON.parse(body);
   assert.equal(preparation.eventId,policy.eventId);
   assert.deepEqual(await qaRpc('check-ack',null),preparation);
   assert.equal(await qaRpc('check-ack','expired'),null);
   assert.equal(await qaRpc('check-ack','foreign'),null);
   assert.deepEqual(await prepare(envelope),preparation);
   assert.equal((await db.prepare('SELECT count(*) AS n FROM dossier_supervision_finite_preparations').first()).n,1);
   const noSignal=await handler.fetch(origin+'/dossiers',{headers:{'Cf-Access-Jwt-Assertion':jwt}});
   assert.deepEqual(await noSignal.json(),{signals:[]});
  }
  assert.deepEqual(await channel(callbackKey),{verified:true,challenge:nonce,...(preparation?{
   executionHash:preparation.executionHash,preparedAt:preparation.preparedAt
  }:{})});
  assert.deepEqual(await channel('whsec_'+Buffer.alloc(32,8).toString('base64')),{verified:false});
  assert.deepEqual(await channel(callbackKey,'f'.repeat(64)),{verified:false});
  assert.deepEqual(await channel(callbackKey,policy.eventId,true),{verified:false});
  const before=await db.prepare('SELECT count(*) AS n FROM dossier_supervision_events').first();
  assert.equal(before.n,0);
  source=await syntheticSaveFixture({projectId,windowMs:90000,
   delivery:{mode:'webhook',url:endpoint,secret:callbackKey},
   async sendCallback(url,envelope){
    assert.equal(url,endpoint);
    const reply=await handler.fetch(url,{method:'POST',headers:envelope.headers,body:envelope.body});
    callbacks.push(reply.status);
    return {status:reply.status,body:await reply.text()};
   },
  });
  assert.equal(source.boots(),1);
  assert.deepEqual(callbacks,[200]);
  assert.equal(source.config.ctx.container.running,true);
  source.config.db.withSession=name=>{assert.equal(name,'first-primary');return source.config.db;};
  const saved=await saveOwnSyntheticGoal(source.options,{expectedRevision:1,idempotencyKey,goal:'discovery'});
  assert.equal(saved.status,200);
  assert.equal(saved.eventId,savedId);
  const subscription=source.db.prepare('SELECT * FROM dossier_event_subscription_receipts').get();
  const receiptHash=digest(Object.fromEntries(ownSubscriptionReceiptFields.map(key=>[key,subscription[key]])));
  const fingerprint=digest(['afw.own-synthetic-save.v1','g',1,'discovery']);
  const boundary=new AbortController();
  const assertCurrent=()=>assert.equal(boundary.signal.aborted,false);
  const input={notice:{eventId:saved.eventId,revision:saved.revision,fingerprint,
   subscriptionReceiptHash:receiptHash,processReceiptHash:null},assertCurrent,recheck:async()=>{},
   deliveryDeadline:source.config.window.expiresAt-1};
  const sent=await source.host.deliverFiniteOwnSaved(input);
  assert.equal(sent.eventId,policy.eventId);
  assert.deepEqual(callbacks,[200,202]);
  const auth={'Cf-Access-Jwt-Assertion':jwt};
  const cli=args=>runOperationsClient(args,{AFW_OPERATIONS_ACCESS_CLIENT_ID:'synthetic-proxy-id',
   AFW_OPERATIONS_ACCESS_CLIENT_SECRET:'synthetic-proxy-secret'},{fetchImpl:async request=>{
   assert.equal(new URL(request.url).origin,origin);
   assert.equal(request.headers.get('CF-Access-Client-Id'),'synthetic-proxy-id');
   assert.equal(request.headers.get('CF-Access-Client-Secret'),'synthetic-proxy-secret');
   const response=await handler.fetch(request.url,{method:request.method,headers:{...auth,...(request.method==='POST'?{'content-type':'application/json'}:{})},
    ...(request.method==='POST'?{body:await request.text()}:{})});
   // Bridge the local Workerd response back into the Node CLI transport.
   return new Response(await response.text(),{status:response.status,headers:{'content-type':response.headers.get('content-type')}});

  }});
  const post=(path,value,headers=auth)=>handler.fetch(origin+path,{
   method:'POST',headers:{...headers,'content-type':'application/json'},body:JSON.stringify(value),
  });
  const list=await handler.fetch(origin+'/dossiers',{headers:auth});
  assert.equal(list.status,200);
  const listed=await list.json();
  assert.deepEqual(listed.signals.map(signal=>signal.eventId),[policy.eventId]);
  const executionHash=preparedMode?listed.review.executionHash:policy.executionHash;
  if(preparedMode){
   assert.deepEqual(listed.review,{eventId:policy.eventId,executionHash:preparation.executionHash});
   assert.deepEqual(await cli(['dossier-review-list']),{signals:[{...listed.signals[0],executionHash}]});
   const unauthenticated=await handler.fetch(origin+'/dossiers');
   assert.equal(unauthenticated.status,401);await unauthenticated.body.cancel();
   const ordinaryHost=await handler.fetch('https://operations-manager.agentfriendlyweb.dev/dossiers',{headers:auth});
   assert.equal(ordinaryHost.status,404);await ordinaryHost.body.cancel();
  }
  const claimBody={eventId:policy.eventId,requestId:randomUUID()};
  const unsigned=await post('/dossiers/claim',claimBody,{});
  assert.equal(unsigned.status,401);await unsigned.body.cancel();
  let claim;
  if(preparedMode)claim=await cli(['dossier-review-claim',claimBody.eventId,claimBody.requestId]);
  else{
   const claimed=await post('/dossiers/claim',claimBody);
   assert.equal(claimed.status,200);claim=await claimed.json();
  }
  const {reservation:{runId}}=claim;
  const complete={runId,outcome:'reviewed',review:{eventId:policy.eventId,executionHash,resultHash}};
  const substituted=await post('/dossiers/finish',{...complete,review:{...complete.review,eventId:'f'.repeat(64)}});
  assert.equal(substituted.status,409);await substituted.body.cancel();
  let receipt;
  if(preparedMode)({receipt}=await cli(['dossier-prepared-review-finish',runId,policy.eventId,executionHash,resultHash]));
  else{
   const finished=await post('/dossiers/finish',complete);
   assert.equal(finished.status,200);
   const result=await finished.json();assert.equal(result.outcome,'reviewed');receipt=result.receipt;
  }
  assert.equal(receipt.resultHash,resultHash);
  assert.equal(receipt.runId,runId);
  const row=await db.prepare('SELECT received_at AS receivedAt FROM dossier_supervision_events WHERE event_id=?').bind(policy.eventId).first();
  assert.equal(receipt.receivedAt,row.receivedAt);
  assert.equal(keyReads,1);
  const {receivedAt,reviewedAt}=receipt;
  const read=async notice=>{
   const response=await runtime.dispatchFetch('https://qa-receiver.invalid/read',{
    method:'POST',body:JSON.stringify(notice),
   });
   assert.equal(response.status,200);return (await response.json()).receipt;
  };
  source.db.prepare('UPDATE delegated_access_grants SET revoked_at=? WHERE id=?')
   .run(new Date().toISOString(),'g');
  const withdrawn=await source.host.withdrawFiniteSubscription({
   signal:boundary.signal,assertCurrent,expiresAt:Date.now()+5000,
  },{id:saved.eventId,revision:saved.revision});
  assert.equal(withdrawn.eventId,sent.eventId);
  assert.equal(withdrawn.subscriptionHash,createHash('sha256').update(subscription.subscription_id).digest('hex'));
  assert.equal(withdrawn.withdrawn,true);
  assert.deepEqual(withdrawn.httpReceipt,{status:202,httpReceivedAt:sent.httpReceivedAt});
  assert.equal(await read({...withdrawn,eventId:'e'.repeat(64)}),null);
  assert.equal(await read({...withdrawn,withdrawn:false}),null);
  const review=await read(withdrawn);
  assert.deepEqual(review,{purpose:'afw.finite-dossier-review.v1',eventId:policy.eventId,controlHash:policy.controlHash,
   actorHash:policy.actorHash,executionHash,resultHash,runId,revision:policy.revision,receivedAt,reviewedAt});
  await source.host.close();
  assert.equal(source.config.ctx.container.running,false);
  assert.ok(source.db.prepare('SELECT 1 FROM dossier_node_process_closures WHERE grant_id=?').get('g'));
  await assert.rejects(source.host.deliverFiniteOwnSaved(input));
  assert.equal(source.boots(),1);
  assert.deepEqual(callbacks,[200,202]);

  const noticeEvidence={purpose:'afw.finite-coupled-notice-evidence.v1',completionHash:digest({withdrawn,review}),
   startAt,closeAt:startAt+240000,notice:withdrawn,review};
  // Advance only the simulated provider clock. Workerd supplied the actual
  // review and withdrawal from this occurrence. No provider call is made.
  const restore=finiteCoupledRestoreFixture({at:startAt+600000,controlHash:policy.controlHash,noticeEvidence});
  const result=await createPrivateQaFiniteCoupledRestorer(restore.deps).run();
  const accepted=verifyFiniteCoupledQaTrialResult(result,restore.intent);
  assert.equal(accepted.sameNoticeReviewed,true);
  assert.equal(accepted.subscriptionWithdrawn,true);
  assert.equal(accepted.qaRestored,true);
  assert.equal(accepted.operationalReadiness,false);
  assert.deepEqual(result.noticeEvidence,noticeEvidence);
  assert.equal(restore.claims,1);assert.equal(restore.writes,1);assert.equal(restore.readback,1);
  if(preparedMode){
   const closed=await runtime.getWorker('closed');
   assert.equal(await qaRpc('closed-ack',{eventId:signal.eventId,controlHash:control.controlHash}),null);
   const response=await closed.fetch(origin+'/dossiers',{headers:auth});
   assert.equal(response.status,404);await response.body.cancel();
   const handshake=signMcpVerification(nonce,'verify_'+'4'.repeat(64),'sub_'+'7'.repeat(64),callbackKey,Date.now());
   const closedCallback=await closed.fetch(endpoint,{method:'POST',headers:handshake.headers,body:handshake.body});
   assert.equal(closedCallback.status,404);await closedCallback.body.cancel();
   assert.equal((await db.prepare('SELECT count(*) AS n FROM dossier_supervision_finite_preparations').first()).n,1);
   await qaRpc('remove-ack',null);
   assert.equal(await qaRpc('check-ack',null),null);
   assert.equal(await read(withdrawn),null);
   const protective=finiteCoupledRestoreFixture({at:startAt+600000,controlHash:policy.controlHash});
   const restored=await createPrivateQaFiniteCoupledRestorer(protective.deps).run();
   assert.equal(restored.status,'restored_observed');
   assert.equal(Object.hasOwn(restored,'noticeEvidence'),false);
   assert.throws(()=>verifyFiniteCoupledQaTrialResult(restored,protective.intent));
   assert.equal(protective.writes,1);assert.equal(protective.readback,1);
  }
 }finally{
  try{if(source?.config.ctx.container.running)await source.host.close();}
  finally{source?.close();await runtime.dispose();}
 }
});
