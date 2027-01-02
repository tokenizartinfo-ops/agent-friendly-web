import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {qaPublisherResourceWorld} from './fixtures/qa-publisher-resource-world.mjs';
import {firstQaPublisherBaselines} from './fixtures/first-qa-publisher.mjs';
import {createHash} from 'node:crypto';
import {QA_PUBLISHER_RECEIVER_PIN as closedReceiver} from '../lib/mcp-qa-first-publisher-resource-pins.mjs';

test('the receiver uses the verified closed deployment after the pre-subscription window',()=>{
 assert.equal(closedReceiver.versionId,'bb5fc6cc-db92-411f-b95f-28928c068169');
 assert.notEqual(closedReceiver.deploymentId,'3afe17a8-fe2f-41b4-9758-421e896761de');
 assert.notEqual(closedReceiver.deploymentId,'a24dbdcd-5c04-4b4d-b3ee-424f656eb54a');
 assert.notEqual(closedReceiver.deploymentId,'4193d652-5a4c-49ad-a3ff-630d7e5d017c');
 assert.notEqual(closedReceiver.deploymentId,'65c52583-9989-4d07-82b1-30f47a0c4947');
 assert.notEqual(closedReceiver.deploymentId,'1292f5b9-44a8-47ce-84ad-5c51fdd3aae4');
 assert.notEqual(closedReceiver.deploymentId,'b93f54b2-bc9c-4961-a7af-43c4b67dcbb7');
 assert.notEqual(closedReceiver.deploymentId,'eb9044a2-b1fa-4f7c-93d7-0cd65b191b25');
 assert.notEqual(closedReceiver.deploymentId,'0c066572-7f30-4b3d-8a92-5f0cf158c854');
 assert.notEqual(closedReceiver.deploymentId,'75bb9e08-fc4e-4a5e-b601-2762b0751bcc');
 assert.notEqual(closedReceiver.deploymentId,'76efa098-0361-4124-abaf-92efc9951bce');
 assert.notEqual(closedReceiver.deploymentId,'30887887-f677-4767-b44c-6e24522ea745');
 assert.notEqual(closedReceiver.deploymentId,'ac1f55c5-51a3-4ef7-88b5-781a523f54af');
 assert.notEqual(closedReceiver.deploymentId,'c9a9724c-4118-43b9-97d1-d872e4c74c62');
 assert.notEqual(closedReceiver.deploymentId,'4d1675df-0b74-4283-b892-2c3d175d654a');
 assert.notEqual(closedReceiver.deploymentId,'4882b759-cfbe-4839-b4f2-16a7ba271c23');
 assert.notEqual(closedReceiver.deploymentId,'2fdead67-4c12-4174-a834-dcee94790f15');
 assert.notEqual(closedReceiver.deploymentId,'81d487be-3347-4989-bf0d-d5b33632ab1f');
 assert.notEqual(closedReceiver.deploymentId,'4b3f6606-0777-4316-a95c-e0f967b5925b');
 assert.notEqual(closedReceiver.deploymentId,'1239224b-c080-4c12-ad04-7bb380024f45');
 assert.notEqual(closedReceiver.deploymentId,'8c3532b5-25c5-49c2-9db8-fd9e25e1e5b0');
 assert.notEqual(closedReceiver.deploymentId,'7a164aaa-c4f7-46a9-b9b6-e9296718389a');
 assert.notEqual(closedReceiver.deploymentId,'6060ad4e-457e-4449-a6a2-90d719b87048');
 assert.notEqual(closedReceiver.deploymentId,'bd2b3214-e5ea-467b-abab-8544dd3171b9');
 assert.notEqual(closedReceiver.deploymentId,'8c9b3059-5cfe-44d3-b4ee-e4f67dda5357');
 assert.notEqual(closedReceiver.deploymentId,'ca95d219-4ccb-4434-a623-451118218eeb');
 assert.equal(closedReceiver.deploymentId,'cd736adb-45e4-4545-bb32-09ba1ae6603e');
});
async function fixture(){
 const w=qaPublisherResourceWorld();
 const b=await build({stdin:{contents:"export * from './lib/mcp-qa-first-publisher-resources.mjs';export * from './lib/mcp-qa-first-publisher-profile.mjs';export * from './lib/mcp-qa-own-closed-api.mjs';",resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'esm',plugins:[{name:'explicit-SYN-resource-pin',setup(api){
  api.onResolve({filter:/^file:/},a=>({path:a.path,external:true}));
  api.onLoad({filter:/mcp-qa-first-publisher-resource-pins\.mjs$/},()=>({contents:'export const QA_PUBLISHER_RECEIVER_PIN='+JSON.stringify(w.pin),loader:'js'}));
  api.onLoad({filter:/mcp-qa-first-publisher-resources\.mjs$/},async a=>({contents:(await readFile(a.path,'utf8')).replace("new URL('../scripts/read-finite-module-exports.mjs',import.meta.url).href",JSON.stringify(pathToFileURL(resolve('scripts/read-finite-module-exports.mjs')).href)),loader:'js'}));
 }}]});
 const api=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].text).toString('base64'));
 let current=true;const assertCurrent=()=>{assert.equal(current,true);};
 return{w,api,run:()=>api.readQaPublisherResourceBacking({read:w.read,assertCurrent,now:Date.now}),expire(){current=false;}};
}
test('two exact primary resources back only the two absent bindings; a DTO cannot substitute',async()=>{
 const x=await fixture(),handle=await x.run();assert.equal(handle.receiver.closed,true);assert.equal(handle.namedConfirmation.empty,true);
 const f=firstQaPublisherBaselines(),baselines=Object.fromEntries(['qa','canary','operator'].map(role=>{const pin=f.pins[role==='qa'?'qaClosed':role];return[role,{name:pin.name,metadata:structuredClone(f.versions[pin.id])}];}));
 const pairNames=['AFW_FINITE_DOSSIER_REVIEW_RECEIVER','AFW_QA_NAMED_CONFIRMATION'];for(const b of Object.values(baselines))b.metadata.bindings=b.metadata.bindings.filter(v=>!pairNames.includes(v.name));
 const bytes=Buffer.from('export default{};'),options={baselines,bytes,descriptor:{module:{name:'index.mjs',sha256:createHash('sha256').update(bytes).digest('hex')}},intentId:'e'.repeat(64),message:'synthetic',custodyVersionId:'cccccccc-cccc-4ccc-8ccc-cccccccccccc'};
 assert.throws(()=>x.api.qaCandidateUploadProjection(options));assert.throws(()=>x.api.qaCandidateUploadProjection({...options,resourceBacking:structuredClone(handle)}));
 const body=x.api.qaCandidateUploadProjection({...options,resourceBacking:handle});const service=body.bindings.find(b=>b.name===pairNames[0]);
 assert.equal(x.api.hasQaPublisherResourceBacking(handle,service),true);
 for(const changed of [{...service,service:'another-service'},{...service,environment:'staging'},{...service,entrypoint:'AnotherEntrypoint'},{...service,name:'ANOTHER_BINDING'},{name:'OTHER_WORKFLOW',type:'workflow',workflow_name:handle.namedConfirmation.name,class_name:handle.namedConfirmation.className}])assert.equal(x.api.hasQaPublisherResourceBacking(handle,changed),false);
 x.expire();assert.throws(()=>x.api.hasQaPublisherResourceBacking(handle,service));
});
for(const mode of ['receiver-pointer','receiver-module','receiver-active','receiver-env','receiver-export','receiver-window','receiver-tail','workflow-id','workflow-script','workflow-class','workflow-active','workflow-terminal','workflow-hidden'])test('fixed resource primary reader rejects '+mode,async()=>{
 const x=await fixture();x.w.state.mode=mode;await assert.rejects(x.run());
});
test('legacy closed API still refuses receiver reads, resource API permits only pinned GET paths',async()=>{
 const x=await fixture(),root='/accounts/85d0d5dadac3341a564f22ce885e9eec',path=root+'/workers/workers/'+x.w.pin.name+'/versions/'+x.w.pin.versionId;
 let calls=0;const opts={credential:'SYN-cf-token-for-resource-check',now:Date.now,fetchImpl:async(url,init)=>{calls++;assert.equal(init.method,'GET');const u=new URL(url),r=await x.w.read(u.pathname.slice('/client/v4'.length+root.length),Object.fromEntries(u.searchParams));return Response.json({success:true,errors:[],messages:[],result:r.value},{headers:{date:new Date().toUTCString()}});}};
 const legacy=x.api.createOwnClosedReadbackApi(opts);try{await assert.rejects(()=>legacy.request({method:'GET',path,query:{include:'modules'}}));assert.equal(calls,0);}finally{legacy.close();}
 for(const request of [{method:'POST',path,query:{include:'modules'}},{method:'GET',path:path.replace(x.w.pin.name,'another-worker'),query:{include:'modules'}},{method:'GET',path:path.replace(x.w.pin.versionId,'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'),query:{include:'modules'}}]){const api=x.api.createOwnQaPublisherResourcesApi(opts);try{await assert.rejects(()=>api.request(request));assert.equal(calls,0);}finally{api.close();}}
 const api=x.api.createOwnQaPublisherResourcesApi(opts);try{await api.request({method:'GET',path,query:{include:'modules'}});assert.equal(calls,1);}finally{api.close();}
});

for(const retired of ['30887887-f677-4767-b44c-6e24522ea745','4b3f6606-0777-4316-a95c-e0f967b5925b','1239224b-c080-4c12-ad04-7bb380024f45','8c3532b5-25c5-49c2-9db8-fd9e25e1e5b0','7a164aaa-c4f7-46a9-b9b6-e9296718389a'])
for(const changedRead of [1,2])test('same receiver version on a different deployment fails at pointer read '+changedRead+' ('+retired.slice(0,8)+')',async()=>{
 const {api,w}=await fixture();
 let pointers=0,original;
 await assert.rejects(api.readQaPublisherResourceBacking({
  read:async(path,query)=>{
   const result=await w.read(path,query);
   if(path==='/workers/scripts/'+w.pin.name+'/deployments'&&++pointers===changedRead){
    const current=result.value.deployments[0];
    original=structuredClone(current);
    current.id=retired; // Retired deployment of the same closed receiver.
   }
   return result;
  },
  assertCurrent:()=>{},now:Date.now
 }));
 assert.equal(pointers,changedRead);
 assert.equal(original.id,w.pin.deploymentId);
 assert.deepEqual(original.versions,[{version_id:w.pin.versionId,percentage:100}]);
});
