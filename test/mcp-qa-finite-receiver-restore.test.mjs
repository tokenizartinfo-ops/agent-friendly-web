import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import test from 'node:test';
import {build} from 'esbuild';
import {qaPublisherResourceWorld} from './fixtures/qa-publisher-resource-world.mjs';

const {pin,version}=qaPublisherResourceWorld();
const bundled=await build({
 entryPoints:['scripts/run-qa-finite-receiver-restore.mjs'],bundle:true,write:false,platform:'node',format:'esm',
 plugins:[{name:'synthetic-closed-receiver-pin',setup(api){
  api.onLoad({filter:/mcp-qa-first-publisher-resource-pins\.mjs$/},()=>({
   contents:'export const QA_PUBLISHER_RECEIVER_PIN='+JSON.stringify(pin),loader:'js',
  }));
  api.onResolve({filter:/read-finite-module-exports\.mjs$/},()=>({
   path:pathToFileURL(resolve('scripts/read-finite-module-exports.mjs')).href,external:true,
  }));
 }}],
});
const {runFiniteReceiverRestore}=await import('data:text/javascript;base64,'+Buffer.from(bundled.outputFiles[0].text).toString('base64'));

const repo='tokenizartinfo-ops/agent-friendly-web';
const sha='a'.repeat(40);
const appId='73631401-ed06-414f-a245-ea4478dc4269';
const tokenId='2dc3b22c-dca8-450c-b149-ff2fddd8d750';
const liveVersion='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',liveDeployment='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const policyId='cccccccc-cccc-4ccc-8ccc-cccccccccccc',restoredDeployment='dddddddd-dddd-4ddd-8ddd-dddddddddddd';
const dbId='eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
const gh='https://api.github.com/repos/'+repo+'/git/ref/heads/main';
const cf='https://api.cloudflare.com/client/v4/accounts/85d0d5dadac3341a564f22ce885e9eec';
const apps=cf+'/access/apps/'+appId,policies=apps+'/policies/'+policyId,service=cf+'/access/service_tokens/'+tokenId;
const deploymentPath=cf+'/workers/scripts/agent-friendly-web-finite-review-qa/deployments';
const versionPath=cf+'/workers/workers/agent-friendly-web-finite-review-qa/versions/';
const start=Date.parse('2026-12-04T12:00:00Z');
const expiry=start+360000,restoreAt=expiry+240000;
const client='synthetic-client.access',audience='1'.repeat(64);

function fixture(){
 const runtime={GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_REPOSITORY:repo,GITHUB_REPOSITORY_ID:'1347578006',
  GITHUB_REF:'refs/heads/main',GITHUB_WORKFLOW_REF:repo+'/.github/workflows/afw-finite-receiver-restore.yml@refs/heads/main',
  GITHUB_RUN_ATTEMPT:'1',GITHUB_RUN_ID:'1234',GITHUB_ACTOR:'tokenizartinfo-ops',GITHUB_ACTOR_ID:'290715446',
  GITHUB_TRIGGERING_ACTOR:'tokenizartinfo-ops',GITHUB_JOB:'restore',GITHUB_ACTION:'receiver_restore_once',
  GITHUB_SHA:sha,GITHUB_EVENT_PATH:'synthetic-event',AFW_FINITE_RECEIVER_RESTORE_TOKEN:'synthetic-cf',GITHUB_TOKEN:'synthetic-gh'};
 const event={ref:'main',repository:{id:1347578006,full_name:repo,private:false},
  sender:{id:290715446,login:'tokenizartinfo-ops',type:'User'},inputs:{source_revision:sha,live_version:liveVersion,
   live_deployment:liveDeployment,policy_id:policyId,expires_at:new Date(expiry).toISOString()}};
 const closed=structuredClone(version);
 closed.bindings.push({name:'OPERATIONS_DB',type:'d1',id:dbId});
 const live=structuredClone(closed);
 live.id=liveVersion;
 live.annotations={'workers/tag':sha};
 for(const binding of live.bindings.filter(binding=>binding.name.endsWith('_ENABLED')))binding.text='true';
 const bindingValues={
  AFW_DOSSIER_FINITE_REVIEW_ISOLATED:'true',AFW_OPERATIONS_WINDOW_EXPIRES_AT:event.inputs.expires_at,
  AFW_OPERATIONS_CONSUMER_AUDIENCE:audience,AFW_OPERATIONS_CONSUMER_CLIENT_ID:client,
  AFW_OPERATIONS_ACCESS_TEAM_DOMAIN:'synthetic.cloudflareaccess.com',
  AFW_DOSSIER_PROJECT_REFS:JSON.stringify(['2'.repeat(64)]),
  AFW_DOSSIER_FINITE_REVIEW_POLICY:JSON.stringify({purpose:'afw.finite-dossier-review-admission.v1',
   sourceRevision:sha,qaActorId:'3'.repeat(64),canaryActorId:'4'.repeat(64)}),
 };
 for(const [name,text] of Object.entries(bindingValues))live.bindings.push({name,type:'plain_text',text});
 live.bindings.push({name:'AFW_DOSSIER_FINITE_CALLBACK_SECRET',type:'secret_text'});

 const app={id:appId,type:'self_hosted',domain:'finite-review-qa.agentfriendlyweb.dev/dossiers',aud:audience};
 const policy={id:policyId,name:'AFW finite synthetic review '+sha.slice(0,12),decision:'non_identity',
  include:[{service_token:{token_id:tokenId}}],require:[],exclude:[]};
 const token={id:tokenId,client_id:client,expires_at:new Date(expiry+360000).toISOString()};
 const state={now:start,mono:0,version:liveVersion,deployment:liveDeployment,removed:false,restoreMessage:null,
  phase:'preflight',failure:null,whenWaiting:()=>{}};
 const ready=[],requests=[];
 const advance=ms=>{state.now+=ms;state.mono+=ms;};
 const sleep=async ms=>{
  if(state.phase==='restore'&&state.tail){
   const tail=state.tail;state.tail=null;
   assert.equal(requests.filter(x=>x.method!=='GET').length,0);
   assert(ms>0&&ms<=52);
   tail(ms);
   return;
  }
  if(state.phase==='restore'){
   if(!state.removed){
    assert.equal(state.version,pin.versionId);
    assert.equal(requests.filter(r=>r.method!=='GET').length,1);
   }
   assert(ms>0&&ms<=2000);
   advance(ms);
   return;
  }
  assert.equal(ms,restoreAt-start);
  assert.equal(ready.length,1);
  assert.equal(state.phase,'preflight');
  advance(ms);
  state.phase='restore';
  state.whenWaiting();
 };
 const response=(value,status=200)=>Response.json(value,{status,headers:{date:new Date(state.now).toUTCString()}});
 const cfResponse=result=>response({success:true,result,errors:[],messages:[]});
 const missing=()=>response({success:false,result:null,errors:[{code:12083}],messages:[]},404);
 const fetchImpl=async (url,init)=>{
  const {method,headers,redirect,cache}=init;
  requests.push({method,url,at:state.now,body:init.body&&JSON.parse(init.body)});
  assert.equal(redirect,'error');
  assert.equal(cache,'no-store');
  assert.equal(headers.Authorization,url===gh?'Bearer synthetic-gh':'Bearer synthetic-cf');
  if(state.intercept){const answer=await state.intercept(url,method);if(answer)return answer;}
  switch(method+' '+url){
  case 'GET '+gh:return response({ref:'refs/heads/main',object:{type:'commit',sha}});
  case 'GET '+apps:{
   if(state.appReply){const reply=state.appReply();if(reply)return reply;}
   return cfResponse({...app,policies:state.removed?[]:[{id:policyId}]});
  }
  case 'GET '+service:return cfResponse(token);
  case 'GET '+policies:
   if(state.failure==='forbidden')return response({},403);
   if(state.removed){
    if(state.failure==='delayed'&&state.now<restoreAt+1000)return cfResponse(policy);
    if(state.failure==='replaced')return cfResponse({...policy,updated_at:'replacement'});
    if(state.failure==='stuck')return cfResponse(policy);
    if(state.failure==='null_policy')return cfResponse(null);
    if(state.failure==='unreadable')return response({},403);
    return missing();
   }
   return cfResponse(policy);
  case 'GET '+versionPath+pin.versionId+'?include=modules':return cfResponse(closed);
  case 'GET '+versionPath+liveVersion+'?include=modules':return cfResponse(live);
  case 'GET '+deploymentPath+'?per_page=1':{
   const row={id:state.deployment,strategy:'percentage',versions:[{version_id:state.version,percentage:100}],
    annotations:{'workers/message':state.restoreMessage}};
   if(state.version===pin.versionId&&state.readRestored){
    state.pointerReads=(state.pointerReads??0)+1;
    const answer=state.readRestored(state.pointerReads,row);
    if(answer)return answer;
   }
   return cfResponse({deployments:[row]});
  }
  case 'POST '+deploymentPath:{
   const {annotations,strategy,versions}=JSON.parse(init.body);
   assert.equal(strategy,'percentage');
   assert.deepEqual(versions,[{version_id:pin.versionId,percentage:100}]);
   assert.equal(annotations['workers/message'],'afw-finite-receiver-restore-1234-'+sha);
   if(state.failure==='post_not_applied')throw Error('timeout');
   state.version=pin.versionId;
   state.deployment=restoredDeployment;
   state.restoreMessage=annotations['workers/message'];
   if(state.failure==='post_ack_lost')throw Error('timeout');
   return cfResponse({id:restoredDeployment});
  }
  case 'DELETE '+policies:
   assert.equal(init.body,undefined);
   if(state.failure==='denied')return response({},403);
   state.removed=true;
   if(state.failure==='wrong_ack')return response({success:true,result:{id:liveVersion},errors:[],messages:[]},202);
   if(['delayed','replaced','stuck','null_policy','unreadable'].includes(state.failure))
    return response({success:true,result:{id:policyId},errors:[],messages:[]},202);
   if(state.failure==='delete_ack_lost')throw Error('timeout');
   return cfResponse({id:policyId});
  default:throw Error('unexpected mock route');
  }
 };
 const run=()=>runFiniteReceiverRestore({runtime,read:async()=>JSON.stringify(event),fetchImpl,
  now:()=>state.now,mono:()=>state.mono,sleep,report:value=>ready.push(value)});
 return {run,runtime,event,app,policy,token,live,closed,state,ready,requests,advance,
  effects:()=>requests.filter(request=>request.method!=='GET')};
}

test('restores only the pinned receiver and exact Access rule after expiry and every admissible R1',async()=>{
 const f=fixture();
 const result=await f.run();
 assert.equal(result.status,'restored_observed');
 assert.deepEqual(f.ready,[{status:'READY',scopeHash:result.scopeHash,readyAt:start,restoreAt,
  restoreBefore:restoreAt+90000,authorizesTrial:false}]);
 assert.deepEqual(f.effects().map(({method,url,at})=>[method,url,at]),[
  ['POST',deploymentPath,restoreAt],['DELETE',policies,restoreAt],
 ]);
 const post=f.requests.findIndex(request=>request.method==='POST');
 assert.equal(f.requests[post-1].url,deploymentPath+'?per_page=1');
 assert.equal(f.requests[post-2].url,versionPath+liveVersion+'?include=modules');
 const deletion=f.requests.findIndex(request=>request.method==='DELETE');
 assert.equal(f.requests[deletion-1].url,policies);
 assert(f.requests.slice(deletion+1).some(request=>request.method==='GET'&&request.url===policies));
});

test('the authenticated preflight step completes at READY with reads only and without waiting',async()=>{
 const f=fixture();
 f.runtime.GITHUB_ACTION='receiver_restore_preflight';
 const result=await f.run();
 assert.deepEqual(f.ready,[result]);
 assert.equal(result.status,'READY');
 assert.equal(f.state.now,start);
 assert.equal(f.state.phase,'preflight');
 assert(f.requests.some(request=>request.url===policies));
 assert.deepEqual(f.effects(),[]);
});

test('the restore step runs its own preflight and stops if the deployment changed after READY',async()=>{
 const f=fixture();
 f.runtime.GITHUB_ACTION='receiver_restore_preflight';
 assert.equal((await f.run()).status,'READY');
 const firstStepRequests=f.requests.length;
 f.state.deployment=restoredDeployment;
 f.runtime.GITHUB_ACTION='receiver_restore_once';
 assert.equal((await f.run()).status,'admin_pending');
 assert.equal(f.ready.length,1);
 assert(f.requests.slice(firstStepRequests).some(request=>request.url===deploymentPath+'?per_page=1'));
 assert.deepEqual(f.effects(),[]);
});

for(const [name,alter] of Object.entries({
 'a second dispatch attempt':f=>{f.runtime.GITHUB_RUN_ATTEMPT='2';},
 'an unrecognized step':f=>{f.runtime.GITHUB_ACTION='__run';},
 'a foreign actor':f=>{f.runtime.GITHUB_TRIGGERING_ACTOR='other';},
 'a policy path injection':f=>{f.event.inputs.policy_id='../policies';},
 'an existing foreign deployment':f=>{f.state.deployment=restoredDeployment;},
 'a policy for another token':f=>{f.policy.include[0].service_token.token_id=policyId;},
 'a foreign application path':f=>{f.app.domain+='-other';},
 'a different service identity':f=>{f.token.client_id='foreign.access';},
 'a forbidden policy read':f=>{f.state.failure='forbidden';},
 'an unverified rollback version':f=>{f.closed.modules[0].content_base64=Buffer.from('different').toString('base64');},
 'a changed profile expiry':f=>{f.event.inputs.expires_at=new Date(expiry+1000).toISOString();},
 'an expired profile':f=>f.advance(expiry-start),
}))test('denies '+name+' before READY and before effects',async()=>{
 const f=fixture();alter(f);
 assert.equal((await f.run()).status,'admin_pending');
 assert.deepEqual(f.ready,[]);
 assert.deepEqual(f.effects(),[]);
});

for(const [name,alter] of Object.entries({
 'foreign deployment':f=>{f.state.deployment=restoredDeployment;},
 'foreign version tag':f=>{f.live.annotations['workers/tag']='foreign';},
 'changed policy':f=>{f.policy.updated_at='changed';},
 'backward elapsed clock':f=>{f.state.mono-=1000;},
 'expired recovery deadline':f=>f.advance(90000),
}))test('denies '+name+' after READY with zero effects',async()=>{
 const f=fixture();f.state.whenWaiting=()=>alter(f);
 assert.equal((await f.run()).status,'admin_pending');
 assert.equal(f.ready.length,1);
 assert.deepEqual(f.effects(),[]);
});

for(const failure of ['post_ack_lost','delete_ack_lost','post_not_applied'])test('reconciles '+failure+' without effect retries',async()=>{
 const f=fixture();f.state.failure=failure;
 const result=await f.run();
 assert.equal(result.mayRetry,false);
 if(failure==='post_not_applied'){
  assert.equal(result.status,'admin_pending');
  assert.deepEqual(f.effects().map(value=>value.method),['POST']);
 }else{
  assert.equal(result.status,'closed_observed_uncertain');
  assert.equal(result.workerClosed,true);
  assert.equal(result.policyRemoved,true);
  assert.equal(result[failure==='post_ack_lost'?'workerAck':'policyAck'],false);
  assert.deepEqual(f.effects().map(value=>value.method),['POST','DELETE']);
 }
});

test('202 for the exact policy requires observed absence after bounded readback',async()=>{
 const f=fixture();f.state.failure='delayed';
 const r=await f.run();
 assert.equal(r.status,'restored_observed');
 assert.equal(r.policyAck,true);
 assert.equal(r.policyRemoved,true);
 assert(f.state.now>=restoreAt+1000);
 assert.deepEqual(f.effects().map(v=>v.method),['POST','DELETE']);
});
for(const failure of ['stuck','replaced','denied','null_policy','unreadable','wrong_ack'])test('never repeats a write or infers success on '+failure,async()=>{
 const f=fixture();f.state.failure=failure;
 const r=await f.run();
 assert.equal(r.status,failure==='wrong_ack'?'closed_observed_uncertain':'admin_pending');
 assert.equal(r.workerClosed,true);
 assert.equal(r.policyRemoved,failure==='wrong_ack');
 assert.equal(r.policyAck,!['denied','wrong_ack'].includes(failure));
 assert.equal(r.policyFault,failure==='denied'?'http_403':failure==='wrong_ack'?'ack_mismatch':undefined);
 assert.equal(r.mayRetry,false);
 assert.deepEqual(f.effects().map(v=>v.method),['POST','DELETE']);
 const after=f.requests.slice(f.requests.findIndex(x=>x.method==='DELETE')+1);
 assert.equal(after.filter(x=>x.url===policies).length,failure==='stuck'?7:1);
 assert(!JSON.stringify(r).includes(tokenId));
});

for(const early of ['elapsed','wall','both'])test('finishes a sub-tick receiver wait without moving the window: '+early,async()=>{
 const f=fixture();
 f.state.whenWaiting=()=>{
  if(early!=='wall')f.state.mono-=0.25;
  if(early!=='elapsed')f.state.now-=1;
 };
 const pauses=[];
 f.state.tail=ms=>{pauses.push(ms);f.advance(ms);};
 const result=await f.run();
 assert.equal(result.status,'restored_observed');
 assert.deepEqual(pauses,[3]);
 assert.equal(f.ready[0].restoreBefore,restoreAt+90000);
 assert.deepEqual(f.effects().map(x=>x.method),['POST','DELETE']);
 assert(f.effects().every(x=>x.at>=restoreAt&&x.at<restoreAt+90000));
 assert(f.state.mono>=restoreAt-start);
});

for(const failure of ['frozen','late','changed','large'])test('residual receiver wait cannot bypass a guard: '+failure,async()=>{
 const f=fixture();
 f.state.whenWaiting=()=>{f.state.mono-=failure==='large'?51:0.5;};
 let tails=0;
 f.state.tail=ms=>{
  tails++;
  if(failure==='changed')f.state.deployment=restoredDeployment;
  if(failure!=='frozen')f.advance(failure==='late'?90000:ms);
 };
 const result=await f.run();
 assert.equal(result.status,'admin_pending');
 assert.equal(result.mayRetry,false);
 assert.equal(tails,failure==='large'?0:1);
 assert.deepEqual(f.effects(),[]);
});

for(const fault of ['timeout','503','old-live','cached','old-date'])test('receiver rechecks closure after transient second GET: '+fault,async()=>{
 const f=fixture();
 f.state.readRestored=(n,row)=>{
  if(n!==2)return;
  if(fault==='timeout')throw new TypeError('private transport detail');
  if(fault==='503')return new Response(null,{status:503});
  if(fault==='old-live'){
   row.id=liveDeployment;row.versions[0].version_id=liveVersion;row.annotations={};
   return;
  }
  return Response.json({success:true,result:{deployments:[row]},errors:[],messages:[]},
   {headers:{date:new Date(f.state.now-(fault==='old-date'?15000:0)).toUTCString(),
    'cf-cache-status':fault==='cached'?'HIT':'DYNAMIC'}});
 };
 const r=await f.run();
 assert.equal(r.status,'restored_observed');
 assert.equal(r.pointerRetries,1);
 assert(!JSON.stringify(r).includes('private transport detail'));
 assert.deepEqual(f.effects().map(x=>x.method),['POST','DELETE']);
 const before=f.requests.slice(f.requests.findIndex(x=>x.method==='POST')+1,f.requests.findIndex(x=>x.method==='DELETE'));
 assert.equal(before.filter(x=>x.url===deploymentPath+'?per_page=1').length,4);
 assert.deepEqual(before.slice(-3).map(x=>x.url),[apps,service,policies]);
});
for(const fault of ['foreign','other-closed','wrong-label','split','denied','malformed','expired','stuck','policy-drift'])test('never deletes on unsafe closure evidence: '+fault,async()=>{
 const f=fixture();
 f.state.readRestored=(n,row)=>{
  if(n===1)return;
  if(fault==='foreign')row.id=policyId;
  if(fault==='other-closed')row.versions[0].version_id=policyId;
  if(fault==='wrong-label')row.annotations={};
  if(fault==='split')row.versions[0].percentage=50;
  if(fault==='denied')return new Response(null,{status:403});
  if(fault==='malformed')return new Response('bad',{headers:{date:new Date(f.state.now).toUTCString(),'content-type':'application/json'}});
  if(fault==='expired')f.advance(89999);
  if(fault==='policy-drift'&&n===2)f.policy.updated_at='replaced';
  if(fault==='stuck'||fault==='expired'||fault==='policy-drift'&&n===2)return new Response(null,{status:502});
 };
 const r=await f.run();
 assert.equal(r.status,'admin_pending');
 assert.equal(r.workerAck,true);
 assert.equal(r.policyRemoved,false);
 assert.deepEqual(f.effects().map(x=>x.method),['POST']);
 assert.equal(f.state.pointerReads,fault==='stuck'?5:fault==='policy-drift'?4:2);
 assert.equal(r.stage,fault==='policy-drift'?'policy_identity':'policy_pointer');
 assert.equal(r.mayRetry,false);
});
test('a failed read never hides an intervening change, even on the second confirmation',async()=>{
 const f=fixture();
 f.state.readRestored=(n,row)=>{
  if(n===2)return new Response(null,{status:504});
  if(n===4)row.id=policyId;
 };
 const r=await f.run();
 assert.equal(r.status,'admin_pending');
 assert.equal(r.pointerFault,'deployment_changed');
 assert.deepEqual(f.effects().map(x=>x.method),['POST']);
});

test('a stale initial pointer and an unavailable terminal read share a bounded read budget',async()=>{
 const f=fixture();
 f.state.readRestored=(n,row)=>{
  if(n===1){row.id=liveDeployment;row.versions[0].version_id=liveVersion;row.annotations={};}
  if(n===4)return new Response(null,{status:503});
 };
 const r=await f.run();
 assert.equal(r.status,'restored_observed');
 assert.equal(r.pointerRetries,2);
 assert.equal(f.state.pointerReads,5);
 assert.deepEqual(f.effects().map(x=>x.method),['POST','DELETE']);
});
test('a provider retry directive does not trigger a second read or extend the deadline',async()=>{
 const f=fixture();
 f.state.readRestored=n=>n===2?new Response(null,{status:503,headers:{'retry-after':'90'}}):undefined;
 const r=await f.run();
 assert.equal(r.pointerFault,'http_503');
 assert.equal(r.pointerRetries,0);
 assert.equal(r.status,'admin_pending');
 assert.deepEqual(f.effects().map(x=>x.method),['POST']);
});

test('one Access application GET timeout during preflight can recover before the original alarm',async()=>{
 const f=fixture();let reads=0;
 f.state.appReply=()=>{if(++reads===1)throw new DOMException('timeout','TimeoutError');};
 const out=await f.run();
 assert.equal(out.status,'restored_observed');
 assert.equal(f.ready.length,1);
 assert.equal(f.ready[0].restoreAt,restoreAt);
 assert.deepEqual(f.effects().map(t=>[t.method,t.at]),[['POST',restoreAt],['DELETE',restoreAt]]);
 assert.equal(f.requests.filter(t=>t.url===apps&&t.at<restoreAt).length,2);
});

for(const fault of ['twice','rate','forbidden','stale','malformed','expiry','drift','other'])
test('the read-only Access recovery cannot arm on '+fault,async()=>{
 const f=fixture();let reads=0;
 f.state.appReply=()=>{
  reads++;
  const status=n=>Response.json({success:false},{status:n,headers:{date:new Date(f.state.now).toUTCString()}});
  if(fault==='rate')return status(429);
  if(fault==='forbidden')return status(403);
  if(fault==='malformed')return status(200);
  if(fault==='other')throw new TypeError('unexpected');
  if(fault==='stale')return Response.json({success:true,result:f.app},{headers:{date:new Date(f.state.now-20000).toUTCString()}});
  if(fault==='expiry')f.advance(expiry-start);
  if(fault==='drift'&&reads===2){f.app.domain+='-other';return;}
  throw new DOMException('timeout','TimeoutError');
 };
 const result=await f.run();
 assert.equal(result.status,'admin_pending');
 assert.equal(reads,['twice','drift'].includes(fault)?2:1);
 assert.deepEqual(f.ready,[]);
 assert.deepEqual(f.effects(),[]);
});

test('the restore fence keeps its single Access check on timeout',async()=>{
 const f=fixture();let reads=0;
 f.state.whenWaiting=()=>{f.state.appReply=()=>{reads++;throw new DOMException('timeout','TimeoutError');};};
 const r=await f.run();
 assert.equal(r.status,'admin_pending');
 assert.equal(r.stage,'restore_fence');
 assert.equal(reads,1);
 assert.deepEqual(f.effects(),[]);
});

const reads=[
 ['access_app',apps],
 ['access_service',service],
 ['access_policy',policies],
 ['closed_version',versionPath+pin.versionId+'?include=modules'],
 ['live_version',versionPath+liveVersion+'?include=modules'],
 ['main_ref',gh],
 ['deployment',deploymentPath+'?per_page=1'],
];
for(const [resource,url] of reads){
 test('one pre-response timeout can recover on the exact '+resource+' read',async()=>{
  const f=fixture();let hits=0;
  f.state.intercept=(current,method)=>{
   if(method==='GET'&&current===url&&f.state.phase==='preflight'&&++hits===1)
    throw new DOMException('synthetic','TimeoutError');
  };
  const result=await f.run();
  assert.equal(hits,2);
  assert.equal(result.status,'restored_observed');
  assert.equal(f.ready[0].recoveredRead,resource);
  assert.equal(f.ready[0].restoreAt,restoreAt);
  assert.deepEqual(f.effects().map(x=>[x.method,x.at]),[['POST',restoreAt],['DELETE',restoreAt]]);
 });
 test('a repeated timeout identifies only the fixed '+resource+' label',async()=>{
  const f=fixture();let hits=0;
  f.state.intercept=current=>{
   if(current===url){hits++;throw new DOMException('private-synthetic-marker','TimeoutError');}
  };
  const result=await f.run();
  assert.equal(result.status,'admin_pending');
  assert.equal(result.stage,'preflight');
  assert.deepEqual(result.preflight,{resource,reason:'timeout',retried:resource});
  assert.equal(hits,2);
  assert.equal(result.mayRetry,false);
  assert(!JSON.stringify(result).includes('private-synthetic-marker'));
  assert.deepEqual(f.ready,[]);
  assert.deepEqual(f.effects(),[]);
 });
}
test('the one spare GET is shared across all receiver preflight reads',async()=>{
 const f=fixture();let serviceReads=0,policyReads=0;
 f.state.intercept=current=>{
  if(current===service&&++serviceReads===1||current===policies&&++policyReads===1)
   throw new DOMException('synthetic','TimeoutError');
 };
 const result=await f.run();
 assert.deepEqual(result.preflight,{resource:'access_policy',reason:'timeout',retried:'access_service'});
 assert.equal(serviceReads,2);
 assert.equal(policyReads,1);
 assert.deepEqual(f.ready,[]);
 assert.deepEqual(f.effects(),[]);
});
for(const [fault,reason] of [['forbidden','http_403'],['busy','http_503'],['parse','body'],['expired','freshness'],['malformed','envelope'],['transport','transport']])
test('no replay of the receiver service read after '+fault,async()=>{
 const f=fixture();let hits=0;
 f.state.intercept=current=>{
  if(current!==service)return;
  hits++;
  if(fault==='transport')throw new TypeError('private-synthetic-marker');
  const date=new Date(start-(fault==='expired'?10000:0)).toUTCString();
  const status=fault==='forbidden'?403:fault==='busy'?503:200;
  return new Response(fault==='parse'?'[':'{"private-synthetic-marker":1}',
   {status,headers:{date,'content-type':'application/json'}});
 };
 const result=await f.run();
 assert.equal(hits,1);
 assert.deepEqual(result.preflight,{resource:'access_service',reason,retried:null});
 assert(!JSON.stringify(result).includes('private-synthetic-marker'));
 assert.deepEqual(f.ready,[]);
 assert.deepEqual(f.effects(),[]);
});
test('a short remaining margin never purchases another preflight read',async()=>{
 const f=fixture();let hits=0;
 f.state.intercept=current=>{
  if(current===gh){
   hits++;f.advance(expiry-start-245000);
   throw new DOMException('synthetic','TimeoutError');
  }
 };
 const result=await f.run();
 assert.equal(hits,1);
 assert.deepEqual(result.preflight,{resource:'main_ref',reason:'timeout',retried:null});
 assert.deepEqual(f.ready,[]);
 assert.deepEqual(f.effects(),[]);
});
test('a late sibling cannot issue another GET after a terminal refusal',async()=>{
 const f=fixture();let rejectLate;
 f.state.intercept=current=>{
  if(current===service)return new Promise((_,reject)=>{rejectLate=reject;});
  if(current===versionPath+liveVersion+'?include=modules')return new Response(null,{status:403});
 };
 const result=await f.run();
 const before=f.requests.length;
 rejectLate(new DOMException('synthetic','TimeoutError'));
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(f.requests.length,before);
 assert.deepEqual(result.preflight,{resource:'live_version',reason:'http_403',retried:null});
 assert.deepEqual(f.ready,[]);
 assert.deepEqual(f.effects(),[]);
});
test('a changed deployment after a lost GET cannot publish readiness',async()=>{
 const f=fixture();let hits=0;
 f.state.intercept=current=>{
  if(current===deploymentPath+'?per_page=1'&&++hits===1){
   f.state.deployment=restoredDeployment;
   throw new DOMException('synthetic','TimeoutError');
  }
 };
 const result=await f.run();
 assert.equal(hits,2);
 assert.deepEqual(result.preflight,{resource:'deployment',reason:'validation',retried:'deployment'});
 assert.deepEqual(f.ready,[]);
 assert.deepEqual(f.effects(),[]);
});

// Only the already acknowledged DELETE can be followed by spare GETs.
// Simulate the separate clocks of the Access application and policy reads.
for(const fault of ['app-timeout','read-timeout','busy','late','lagging-app'])test('bounded policy reconciliation: '+fault,async()=>{
 const f=fixture();
 let reads=0;
 const envelope=result=>Response.json({result,success:true,messages:[],errors:[]},{headers:{date:new Date(f.state.now).toUTCString()}});
 const appRead=fault==='app-timeout'||fault==='lagging-app';
 f.state.intercept=(url,method)=>{
  if(method!=='GET'||!f.state.removed||url!==(appRead?apps:policies))return;
  reads++;
  if(fault==='late'&&reads<6)return envelope(f.policy);
  if(reads!==1)return;
  if(fault.endsWith('timeout'))throw new DOMException('timeout','TimeoutError');
  if(fault==='busy')return new Response(null,{status:503});
  if(fault==='lagging-app')return envelope({...f.app,policies:[{id:policyId}]});
 };
 const result=await f.run();
 assert.equal(result.status,'restored_observed');
 assert.equal(result.policyRemoved,true);
 assert.equal(reads,fault==='late'?6:2);
 assert.deepEqual(f.effects().map(x=>x.method),['POST','DELETE']);
 assert(f.state.now<restoreAt+90000);
});

for(const fault of ['other-404','mixed-404','retry-after','wrong-app','expired','forbidden','exhausted','ambiguous'])test('policy reconciliation stops on '+fault,async()=>{
 const f=fixture();
 if(fault==='ambiguous')f.state.failure='delete_ack_lost';
 let reads=0;
 f.state.intercept=(url,method)=>{
  if(method!=='GET'||!f.state.removed)return;
  const headers={date:new Date(f.state.now).toUTCString()};
  if(fault==='wrong-app'&&url===apps)return Response.json({result:{...f.app,policies:[{id:liveVersion}]},success:true,messages:[],errors:[]},{headers});
  if(url!==policies)return;
  reads++;
  if(fault==='expired')f.advance(89999);
  if(fault==='other-404'||fault==='mixed-404')return Response.json({result:null,success:false,
   errors:fault==='other-404'?[{code:1000}]:[{code:12083},{code:1000}]},{headers,status:404});
  if(fault==='retry-after')headers['retry-after']='30';
  return new Response(null,{status:fault==='forbidden'?403:503,headers});
 };
 const result=await f.run();
 assert.equal(result.status,'admin_pending');
 assert.equal(result.stage,'policy_readback');
 assert.equal(result.policyRemoved,false);
 assert.equal(result.mayRetry,false);
 assert.equal(reads,fault==='wrong-app'?0:fault==='exhausted'?7:1);
 assert.equal(result.policyRounds,fault==='exhausted'?7:1);
 assert.equal(result.policyCheck,fault==='wrong-app'?'application':['exhausted','expired'].includes(fault)?'http_503':'policy');
 assert.deepEqual(f.effects().map(x=>x.method),['POST','DELETE']);
 assert(!JSON.stringify(result).includes(policyId));
});
