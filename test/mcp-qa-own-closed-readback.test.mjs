import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {QA_CLOUD_CLOSED_PINS as livePins} from '../lib/mcp-qa-cloud-runtime-pins.mjs';
import {QA_PUBLISHER_RECEIVER_PIN as receiver} from '../lib/mcp-qa-first-publisher-resource-pins.mjs';
import {checkQaClosedHeads} from '../scripts/check-qa-closed-heads.mjs';
import {qaClosedHttpFixture} from './fixtures/qa-closed-http.mjs';
const transport=await import('../lib/mcp-qa-own-closed-api.mjs').catch(()=>({}));
async function fixture(){const f=qaClosedHttpFixture(),p=f.pins;
 const qa='4ec90347-6836-4467-ad62-53a4ed2eab38';
 f.versions[qa]={...f.versions[p.qaClosed.id],id:qa};
 p.qaClosed.id=qa;f.version=qa;
 const canary='1ee314af-f5f1-464b-8303-e1149c39e988';
 f.versions[canary]={...f.versions[p.canary.id],id:canary,number:267};
 p.canary.id=canary;
 const built=await build({entryPoints:['lib/mcp-qa-own-closed-readback.mjs'],bundle:true,write:false,format:'esm',platform:'node',plugins:[{name:'compiled-test-pins-only',setup(b){b.onResolve({filter:/mcp-qa-cloud-(?:closed|runtime)-pins\.mjs$/},()=>({path:'pins',namespace:'test-pins'}));b.onLoad({filter:/.*/,namespace:'test-pins'},()=>({contents:'export const QA_CLOUD_CLOSED_PINS=Object.freeze('+JSON.stringify(p)+');',loader:'js'}));}}]});
 const api=await import('data:text/javascript;base64,'+Buffer.from(built.outputFiles[0].text).toString('base64'));assert.equal(typeof api.readOwnClosedRuntime,'function');assert.equal(typeof transport.createOwnClosedReadbackApi,'function');const c=transport.createOwnClosedReadbackApi({credential:'PRIVATE-synthetic-read-token',fetchImpl:f.fetch,now:()=>f.wall});return{f,c,run:()=>api.readOwnClosedRuntime({request:c.request,now:()=>f.wall})};}
test('complete closed proof is metadata-only and uses only fixedGETs',async()=>{const x=await fixture();try{const r=await x.run();assert.equal(r.status,'closed');assert.equal(r.readOnly,true);assert.equal(r.allOwnWorkflowsTerminal,true);assert.equal(r.reads,25);assert.equal(r.workflowInstances,3);for(const k of ['authorizesEffects','guardLivenessVerified','nativeWithdrawalVerified','operationalReadiness','mayRetry'])assert.equal(r[k],false);assert.ok(x.f.requests.every(r=>r.init.method==='GET'));assert.equal(JSON.stringify(r).includes('PRIVATE'),false);assert.equal(JSON.stringify(r).includes('SYNTHETIC_SECRET'),false);}finally{x.c.close();}});
for(const [name,attack]of Object.entries({
 'archive 166 served in place of the closed copy':({url,response})=>{
  if(url.pathname.endsWith('/agent-friendly-web-delegated-canary/deployments')){
   response.body.result.deployments[0].versions[0].version_id='2607abae-cec3-4e35-89eb-8b8572262b54';
  }
 },
 'unknown namespace with absentid':({url,response})=>{if(url.pathname.endsWith('/namespaces'))response.body.result[1]={class:'Unknown',script:'agent-friendly-web-independent-closure-qa',use_sqlite:true};},
 'QA 249 as the restored target instead of QA 348':({url,response})=>{
  if(url.pathname.endsWith('/agent-friendly-web-independent-closure-qa/deployments')){
   response.body.result.deployments[0].versions[0].version_id='8870c16a-af50-42ee-abab-e55d71450ba8';
  }
 },
 'QA 347 as the restored target instead of QA 348':({url,response})=>{
  if(url.pathname.endsWith('/agent-friendly-web-independent-closure-qa/deployments')){
   response.body.result.deployments[0].versions[0].version_id='08611193-cf91-4721-bd12-2518c1b4d8a5';
  }
 },
 'the retired QA 148 still serving while the new copy is inactive':({url,response})=>{
  if(url.pathname.endsWith('/agent-friendly-web-independent-closure-qa/deployments')){
   response.body.result.deployments[0].versions[0].version_id='1d9f5c04-f468-4455-9a5d-2659a5e68f9b';
  }
 },
 'unexpected migration on an identical closed copy':({url,response})=>{
  if(url.pathname.includes('/agent-friendly-web-independent-closure-qa/versions/')){
   response.body.result.migrations={new_tag:'unexpected'};
  }
 },
 'module drift':({url,response})=>{if(url.pathname.includes('/versions/'))response.body.result.modules[0].content_base64=Buffer.from('PRIVATE').toString('base64');},
 'open flag':({url,response})=>{if(url.pathname.includes('/versions/'))response.body.result.bindings[0].text='true';},
 'secret value leaked by provider':({url,response})=>{if(url.pathname.includes('/versions/'))response.body.result.bindings[1].text='PRIVATE';},
 'active Workflow':({url,response})=>{if(url.pathname.endsWith('/instances'))response.body.result[0].status='running';},
 'incomplete registry':({url,response})=>{if(url.pathname.endsWith('/workflows'))response.body.result_info.total_count++;},
 'active Container':({url,response})=>{if(url.pathname.endsWith('/instances-v2'))response.body.result=[{id:'PRIVATE'}];}
}))test('closed proof rejects '+name,async()=>{const x=await fixture();x.f.mutate=attack;try{await assert.rejects(x.run(),e=>!String(e).includes('PRIVATE'));}finally{x.c.close();}});
for(const script of ['agent-friendly-web-independent-closure-qa','agent-friendly-web-release-operator','agent-friendly-web-delegated-canary'])test('unknown owned Workflow rejects script '+script,async()=>{const x=await fixture();x.f.mutate=({url,response})=>{if(url.pathname.endsWith('/workflows')){response.body.result.push({id:'99999999-9999-4999-8999-999999999999',name:'unknown-own',script_name:script,class_name:'Unknown',script_deleted:false,schedules:[]});response.body.result_info.count++;response.body.result_info.total_count++;}};try{await assert.rejects(x.run());}finally{x.c.close();}});
test('final active pointer drift blocks and performs no write',async()=>{const x=await fixture();let qa=0;x.f.mutate=({url,response})=>{if(url.pathname.endsWith('/agent-friendly-web-independent-closure-qa/deployments')&&++qa===2)response.body.result.deployments[0].id='99999999-9999-4999-8999-999999999999';};try{await assert.rejects(x.run());assert.ok(x.f.requests.every(r=>r.init.method==='GET'));}finally{x.c.close();}});

test('closed profile fingerprint retains the exact original domain and stays separate from restoration',async()=>{const a=await import('../lib/mcp-restoration-configuration.mjs'),f=qaClosedHttpFixture(),v=f.versions[f.pins.qaClosed.id];assert.equal(typeof a.qaClosedConfigurationHash,'function');assert.equal(a.qaClosedConfigurationHash(v),f.pins.qaClosed.configurationHash);assert.notEqual(a.restorationConfigurationHash(v),f.pins.qaClosed.configurationHash);});
for(const info of [[],null,1])test('malformed empty inventory metadata fails closed: '+JSON.stringify(info),async()=>{const x=await fixture();x.f.mutate=({url,response})=>{if(url.pathname.endsWith('/schedules'))response.body.result_info=info;};try{await assert.rejects(x.run());}finally{x.c.close();}});

for(const [label,retired] of [['267 before automatic restoration','6880994e-ea29-4477-86ae-6829cae8e320'],['after 265','eb0592fa-1b43-4e66-a2d7-cc456e7e0c69'],['earlier','29eb12df-35ac-4043-b616-a6dbd354921c'],['prior','0b2361be-bf9f-41cb-bcef-48a7e94f90e3'],['after 248','e65ade49-363e-40d1-b872-b55b1377c44c'],['after 250','d59db1a2-eaa4-4c66-bd1d-5a6d6c364a12'],['after 252','ec149d4d-bb3c-4159-96bd-fc1096fa1eeb'],['after 254','5225f825-af55-4519-b60b-28d080c7aabe'],['after 256','244500f5-bba7-4038-b802-87128bcf9574'],['after 258','bf13d9d4-ccfd-4e82-955c-e811a01e8197'],['after 260','669b7e09-8507-466e-bbc0-3b87e7a9483a'],['after 262','1c8c5a92-a10b-4703-b49c-29d95b54fb37'],['after 263','ec2c968a-d003-4158-9652-cd6446aaaeeb']])
for(const changedRead of [1,2])test('same closed canary version on a retired deployment fails at pointer read '+changedRead+' ('+label+')',async()=>{
 const x=await fixture();
 let pointers=0,original;
 x.f.mutate=({url,response})=>{
  if(!url.pathname.endsWith('/agent-friendly-web-delegated-canary/deployments')||++pointers!==changedRead)return;
  const d=response.body.result.deployments[0];
  original=structuredClone(d);
  d.id=retired;
 };
 try{
  await assert.rejects(x.run());
  assert.equal(pointers,changedRead);
  assert.equal(original.id,x.f.pins.canary.deploymentId);
  assert.deepEqual(original.versions,[{version_id:x.f.pins.canary.id,percentage:100}]);
  assert(x.f.requests.every(r=>r.init.method==='GET'));
 }finally{x.c.close();}
});

function closedHeads(){
 const frame=Object.fromEntries([livePins.qaClosed,livePins.canary,livePins.operator,
  {name:receiver.name,id:receiver.versionId,deploymentId:receiver.deploymentId}].map(pin=>[
  pin.name,{deployments:[{id:pin.deploymentId??'11111111-1111-4111-8111-111111111111',strategy:'percentage',
   versions:[{version_id:pin.id,percentage:100}]}]}
 ]));
 return [frame,structuredClone(frame)];
}
test('two matching closed heads grant no authority',()=>{
 assert.deepEqual(checkQaClosedHeads(closedHeads()),{matched:true,reason:'matched',role:null,authorizesEffects:false,operationalReadiness:false});
});
for(const index of [0,1])test('reject the former deployment of 267 before custody on sample '+index,()=>{
 const pair=closedHeads(),row=pair[index][livePins.canary.name].deployments[0];
 for(const retired of ['6880994e-ea29-4477-86ae-6829cae8e320','3e8cac40-d5dc-44a1-a9cb-0934fa8a0c38','1cb2f741-4021-4f6a-aa33-4164a19255e2','1a486288-ba48-4121-a9a6-233f03c3aff4']){
  row.id=retired;
  assert.deepEqual(checkQaClosedHeads(pair),{matched:false,reason:'deployment_mismatch',role:'canary',authorizesEffects:false,operationalReadiness:false});
 }
});
for(const index of [0,1])test('reject the former receiver deployment before custody on sample '+index,()=>{
 const pair=closedHeads();
 for(const retired of ['6060ad4e-457e-4449-a6a2-90d719b87048','bd2b3214-e5ea-467b-abab-8544dd3171b9','8c9b3059-5cfe-44d3-b4ee-e4f67dda5357','ca95d219-4ccb-4434-a623-451118218eeb']){
  pair[index][receiver.name].deployments[0].id=retired;
  assert.deepEqual(checkQaClosedHeads(pair),{matched:false,reason:'deployment_mismatch',role:'receiver',authorizesEffects:false,operationalReadiness:false});
 }
});
test('receiver evidence is mandatory even if the other three workers agree',()=>{
 for(const change of [
  p=>delete p[1][receiver.name],
  p=>p[0][receiver.name].deployments[0].versions[0].percentage=99,
  p=>p[1][receiver.name].deployments[0].versions[0].version_id=livePins.canary.id,
  p=>p[1][receiver.name].deployments[0].id=livePins.canary.deploymentId,
  p=>p[0].other=p[0][receiver.name]
 ]){
  const pair=closedHeads();change(pair);
  const outcome=checkQaClosedHeads(pair);
  assert.equal(outcome.matched,false);
  assert.equal(outcome.authorizesEffects,false);
  assert.equal(outcome.operationalReadiness,false);
 }
});
test('closed precheck rejects partial results, split traffic, changed versions and drifting QA deployments',()=>{
 for(const change of [
  p=>p.pop(),p=>delete p[0][livePins.operator.name],
  p=>p[1][livePins.operator.name].deployments[0].id=livePins.canary.deploymentId,
  p=>p[0][livePins.canary.name].deployments[0].versions[0].percentage=99,
  p=>p[0][livePins.canary.name].deployments[0].versions.push({percentage:0}),
  p=>p[0][livePins.qaClosed.name].deployments[0].versions[0].version_id=livePins.canary.id,
  p=>p[1][livePins.qaClosed.name].deployments[0].id='22222222-2222-4222-8222-222222222222',
  p=>p[1][livePins.qaClosed.name].deployments[0].id='never_echo_untrusted_input'
 ]){
  const pair=closedHeads();change(pair);
  const out=checkQaClosedHeads(pair);
  assert.equal(out.matched,false);
  assert.equal(out.authorizesEffects,false);
  assert.equal(JSON.stringify(out).includes('never_echo_untrusted_input'),false);
 }
});
