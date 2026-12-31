import {QA_CLOUD_CLOSED_PINS as runtime} from '../../lib/mcp-qa-cloud-runtime-pins.mjs';
import {QA_CLOUD_CLOSED_PINS as historical} from '../../lib/mcp-qa-cloud-closed-pins.mjs';
const fixturePins=(path,pins)=>path.endsWith('cloud-closed-pins.mjs')?
 {...pins,qaClosed:{...pins.qaClosed,id:historical.qaClosed.id},canary:{...pins.canary,id:historical.canary.id}}:pins;
import {qaPublisherResourceWorld} from './qa-publisher-resource-world.mjs';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {randomUUID,createHash} from 'node:crypto';
import {candidateBootstrapIssuerFixture} from './finite-candidate-bootstrap-issuer.mjs';
import {qaClosedHttpFixture} from './qa-closed-http.mjs';
import {finitePublicProfileTemplate} from '../../lib/mcp-qa-finite-profile.mjs';
import {qaClosedConfigurationHash} from '../../lib/mcp-restoration-configuration.mjs';
export const SYN_CUSTODY_WRAPPER='export default {}; // synthetic custody wrapper';
const candidate='eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',activation='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
export function firstQaPublisherBaselines({external=false}={}){
 const f=qaClosedHttpFixture(),moduleBytes=Buffer.from("throw new Error('ARCHIVE_MUST_NEVER_EXECUTE');\n"),q=f.pins.qaClosed;
 const baseline=f.versions[q.id];
 // The source in R2 and the deployable recovery version have identical
 // bytes and configuration but distinct IDs. Never use the source for QA.
 delete f.versions[q.id];
 f.version=baseline.id=q.id=runtime.qaClosed.id;
 f.versions[q.id]=baseline;
 Object.assign(baseline,structuredClone(finitePublicProfileTemplate('qaLive')));
 const historyNames=['AFW_RELEASE_EVENTS_NODE','RELEASE_DB'];
 const canary=f.versions[f.pins.canary.id];
 delete f.versions[f.pins.canary.id];
 canary.id=f.pins.canary.id=runtime.canary.id;
 f.versions[canary.id]=canary;
 canary.bindings.push(...baseline.bindings.filter(b=>historyNames.includes(b.name)));
 baseline.bindings=baseline.bindings.filter(b=>b.name!=='AFW_QA_GITHUB_READ_TOKEN'&&!historyNames.includes(b.name));
 baseline.main_module='closed-rollback.mjs';baseline.exports={IndependentClosure:{type:'durable-object',storage:'sqlite'},PrivateQaPreregistration:{type:'durable-object',storage:'sqlite'}};
 if(external)baseline.bindings=baseline.bindings.filter(b=>!['AFW_FINITE_DOSSIER_REVIEW_RECEIVER','AFW_QA_NAMED_CONFIRMATION'].includes(b.name));
 for(const b of baseline.bindings)if(b.name.endsWith('_ENABLED'))b.text='false';
 for(const [role,pin]of Object.entries(f.pins)){
  const v=f.versions[pin.id];v.main_module=role==='qaClosed'?'closed-rollback.mjs':'index.mjs';
  v.modules=[{name:v.main_module,content_type:'application/javascript+module',content_base64:moduleBytes.toString('base64')}];
  pin.module={name:v.main_module,sha256:createHash('sha256').update(moduleBytes).digest('hex'),bytes:moduleBytes.length};
  pin.bindingCount=v.bindings.length;pin.flagCount=v.bindings.filter(b=>b.name.endsWith('_ENABLED')).length;pin.configurationHash=qaClosedConfigurationHash(v);
 }
 return f;
}
export async function firstQaPublisherStaticExpectations(pins,bindings){
 const b=await build({stdin:{contents:"export {finitePublicStaticExpectation} from './lib/mcp-qa-finite-profile.mjs';",resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'esm',plugins:[{name:'SYN-historical-expectations',setup(api){api.onLoad({filter:/mcp-qa-cloud-(?:closed|runtime)-pins\.mjs$/},({path})=>({contents:'export const QA_CLOUD_CLOSED_PINS='+JSON.stringify(fixturePins(path,pins)),loader:'js'}));if(bindings)api.onLoad({filter:/mcp-qa-finite-closed-bindings\.mjs$/},()=>({contents:'export const HISTORICAL_CLOSED_BINDINGS='+JSON.stringify(bindings),loader:'js'}));}}]});
 const api=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].text).toString('base64'));
 return Object.fromEntries(['qaClosed','canaryClosed','operatorClosed'].map(r=>[r,api.finitePublicStaticExpectation(r)]));
}
export async function firstQaPublisherFixture(staging,archive,evidence){
 const resources=qaPublisherResourceWorld(),f=firstQaPublisherBaselines({external:true}),q=f.pins.qaClosed,baseline=f.versions[q.id];
 baseline.number=49;
 baseline.migration_tag='afw-private-preregistry-v1';
 for(const [role,pin]of Object.entries({qa:f.pins.qaClosed,canary:f.pins.canary,operator:f.pins.operator}))Object.assign(evidence.custody.finalReadback.profiles[role],{configurationHash:pin.configurationHash,bindingCount:pin.bindingCount,closedFlagCount:pin.flagCount});
 for(const role of ['canary','operator'])evidence.custody.finalReadback.deployments[role].deploymentId=f.pins[role].deploymentId;
 evidence.draft.rollbackProfiles.qaClosed.configurationHash=q.configurationHash;
 const {candidateVersionId:witnessId,intentId,activationDeploymentId}=evidence.custody;
 const started=Date.parse(evidence.comment.created_at);
 const context={purpose:'afw.qa-pre-entry-custody-context.v3',id:evidence.primary.output.observationId,
  sourceRevision:staging.sourceRevision,releaseZipSha256:evidence.custody.releaseZipSha256,
  baselineVersionId:q.id,baselineModuleHash:q.module.sha256,startAt:started,expiresAt:started+300000};
 const contextSource=value=>'export const custodyContext=Object.freeze('+JSON.stringify(value)+');\n';
 const custodyMessage='AFW closed QA custody '+intentId;
 const sourceModule=(name,text)=>({name,content_type:'application/javascript+module',content_base64:Buffer.from(text).toString('base64')});
 const witness={...structuredClone(baseline),id:witnessId,main_module:'index.mjs',urls:[],
  annotations:{'workers/tag':intentId,'workers/message':custodyMessage},
  bindings:[...baseline.bindings,{name:'AFW_QA_GITHUB_READ_TOKEN',type:'secret_text'},
   {name:'RELEASE_DB',type:'d1',id:'6a728254-1494-4039-802e-b39288a55fcc',database_id:'6a728254-1494-4039-802e-b39288a55fcc'},
   {name:'AFW_RELEASE_EVENTS_NODE',type:'durable_object_namespace',namespace_id:'d6fc71552de7494a863aca20365a572d',
    class_name:'AfwOwnEventNode',script_name:'agent-friendly-web-delegated-canary'}],
  modules:[...baseline.modules,sourceModule('index.mjs',SYN_CUSTODY_WRAPPER),sourceModule('pre-entry-custody-context.mjs',contextSource(context))]};
 const custodyDeployment={id:activationDeploymentId,strategy:'percentage',created_on:new Date(started+90000).toISOString(),
  annotations:{'workers/message':custodyMessage},versions:[{version_id:witnessId,percentage:100}]};
 const base=await candidateBootstrapIssuerFixture(staging,archive,evidence,f.pins),primary=globalThis.fetch;
 const bundle=await build({stdin:{contents:"export * from './scripts/qa-first-candidate-publisher.mjs';export {publicationFailureReceipt} from './lib/mcp-qa-publication-diagnostic.mjs';",resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'esm',external:['node:*'],
  define:{'import.meta.url':JSON.stringify(pathToFileURL(resolve('lib/mcp-qa-first-publisher-preparation.mjs')).href)},banner:{js:"import {createRequire as cr} from 'node:module';const require=cr(process.cwd()+'/package.json');"},plugins:[{name:'explicit-SYN-first-publisher',setup(b){
   b.onResolve({filter:/\/read-finite-module-exports\.mjs$/},a=>({path:a.path.startsWith('file:')?a.path:pathToFileURL(resolve(a.resolveDir,a.path)).href,external:true}));
   b.onLoad({filter:/build-finite-native-package\.mjs$/},()=>({contents:'export async function compileFiniteNativeStaging(){if(process.env.GITHUB_TOKEN||process.env.AFW_QA_CLOSED_TOKEN||process.env.AFW_R2_CANDIDATE_READ_URL)throw Error("SYN credential escaped compiler boundary");const s='+JSON.stringify(staging)+';s.files["qaLive/index.mjs"]=Buffer.from('+JSON.stringify([...staging.files['qaLive/index.mjs']])+');return s;}',loader:'js'}));
   b.onLoad({filter:/mcp-qa-first-publisher-preparation\.mjs$/},async a=>({contents:(await readFile(a.path,'utf8')).replace("import(new URL('../scripts/build-finite-native-package.mjs',import.meta.url).href)","import('../scripts/build-finite-native-package.mjs')"),loader:'js'}));
   b.onLoad({filter:/mcp-qa-first-publisher-resource-pins\.mjs$/},()=>({contents:'export const QA_PUBLISHER_RECEIVER_PIN='+JSON.stringify(resources.pin),loader:'js'}));
   b.onLoad({filter:/mcp-qa-first-publisher-resources\.mjs$/},async a=>({contents:(await readFile(a.path,'utf8')).replace("new URL('../scripts/read-finite-module-exports.mjs',import.meta.url).href",JSON.stringify(pathToFileURL(resolve('scripts/read-finite-module-exports.mjs')).href)),loader:'js'}));
   b.onLoad({filter:/mcp-qa-cloud-(?:closed|runtime)-pins\.mjs$/},({path})=>({contents:'export const QA_CLOUD_CLOSED_PINS='+JSON.stringify(fixturePins(path,f.pins)),loader:'js'}));
   b.onLoad({filter:/mcp-qa-finite-custody-receipt\.json$/},()=>({contents:JSON.stringify(base.credentialReceipt),loader:'json'}));
   for(const [file,needle,replacement]of [
    ['mcp-qa-finite-package.mjs',"fileURLToPath(new URL('../scripts/verify-qa-finite-archive.py',import.meta.url))",JSON.stringify(resolve('scripts/verify-qa-finite-archive.py'))],
    ['mcp-qa-finite-pre-entry-primary.mjs',"fileURLToPath(new URL('../scripts/read-finite-evidence-artifact.py',import.meta.url))",JSON.stringify(resolve('scripts/read-finite-evidence-artifact.py'))]])b.onLoad({filter:new RegExp(file.replaceAll('.','\\.')+'$')},async a=>({contents:(await readFile(a.path,'utf8')).replace(needle,replacement),loader:'js'}));
  }}]});
 const api=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64')+'#'+randomUUID());
 const event=structuredClone(base.w.event);event.comment.body='/afw-qa-candidate-publish v1 '+staging.sourceRevision+' '+evidence.draft.releaseLayout.archiveSha256+' '+evidence.draftRun.id+' '+evidence.custodyRun.id;await writeFile(base.eventPath,JSON.stringify(event));base.w.map.set('/issues/comments/'+event.comment.id,event.comment);base.w.run.path='.github/workflows/afw-qa-first-candidate-publisher.yml';
 const posts={upload:0,activate:0,restore:0},state={mode:'normal',mainReads:0,incidents:[],versionReadFault:null,versionReadAttempts:0};let message=null,activationPrior=null,restorationPrior=null;
 const pointer=()=>({id:f.deployment,strategy:'percentage',versions:[{version_id:f.version,percentage:100}],annotations:message?{'workers/message':message}:{}});
 const response=(result,status=200)=>new Response(JSON.stringify({success:true,errors:[],messages:[],result}),{status,headers:{date:new Date(f.wall).toUTCString(),'content-type':'application/json'}});
 globalThis.fetch=async(url,init)=>{
  const u=new URL(url),p=u.pathname;
  if(u.origin==='https://www.cloudflarestatus.com')return Response.json({incidents:state.incidents});
  if(u.origin==='https://api.github.com'){
   assert.equal(init.headers.Authorization,'Bearer SYN-github-token');
   if(p.endsWith('/git/refs')&&init.method==='POST')return f.fetch(url,init);
   if(p.endsWith('/git/ref/heads/main')&&++state.mainReads>1&&state.mode==='source-drift')return new Response(JSON.stringify({ref:'refs/heads/main',object:{type:'commit',sha:'0'.repeat(40)}}),{headers:{'content-type':'application/json',date:new Date(f.wall).toUTCString()}});
   return primary(url,init);
  }
  if(u.origin!=='https://api.cloudflare.com')return primary(url,init);
  if(p.endsWith('/tokens/verify')){
   if(state.mode==='signer')return response({id:'wrong',status:'active',expires_on:base.credentialReceipt.expiresAt});
   return primary(url,init);
  }
  if(p.includes('/workflows/')&&p.endsWith('/'+evidence.custody.workflowInstanceId)||p.endsWith('/deployments/'+evidence.restoration.id))return primary(url,init);
  if(state.mode==='activation-margin'&&init.method==='GET'&&posts.upload===1&&!posts.activate&&
     p.endsWith('/afw-own-qa-private-confirmation/instances'))f.wall=Date.parse(event.comment.created_at)+121000;
  if(state.mode==='inactive-source-margin'&&init.method==='GET'&&posts.upload===1&&!posts.activate&&
     p.endsWith('/'+q.name+'/deployments'))f.wall=Date.parse(event.comment.created_at)+121000;
  if(init.method==='GET'&&(p.includes('/'+resources.pin.name+'/')||p.endsWith('/afw-own-qa-private-confirmation')||p.endsWith('/afw-own-qa-private-confirmation/instances'))){resources.state.mode=state.mode.startsWith('resource-')?state.mode.slice(9):state.mode.startsWith('post-resource-')&&f.version===candidate?state.mode.slice(14):'normal';const r=await resources.read(p.slice('/client/v4/accounts/85d0d5dadac3341a564f22ce885e9eec'.length),Object.fromEntries(u.searchParams));return new Response(JSON.stringify({success:true,errors:[],messages:[],result:r.value,...r.info?{result_info:r.info}:{}}),{headers:{date:new Date(f.wall).toUTCString(),'content-type':'application/json'}});}
  if(init.method==='GET'&&p.endsWith('/deployments/'+activationDeploymentId)){
   const d=structuredClone(custodyDeployment);
   if(state.mode==='witness-deployment')d.versions[0].version_id=q.id;
   return response(d);
  }
  if(init.method==='GET'&&p.endsWith('/versions/'+witnessId)){
   assert.equal(u.searchParams.get('include'),'modules');
   if(state.mode==='witness-unavailable')return response(null,404);
   const v=structuredClone(witness);
   if(state.mode==='witness-version')v.id=q.id;
   if(state.mode==='witness-tag')v.annotations['workers/tag']='foreign';
   if(state.mode==='witness-wrapper')v.modules[1].content_base64=Buffer.from('foreign wrapper').toString('base64');
   if(state.mode==='witness-archive')v.modules[2].content_base64=Buffer.from(contextSource({...context,releaseZipSha256:'0'.repeat(64)})).toString('base64');
   if(state.mode==='witness-binding')v.bindings=v.bindings.filter(b=>b.name!=='AFW_MCP_CLOSURE_READ_TOKEN');
   if(state.mode==='witness-github-binding')v.bindings=v.bindings.filter(b=>b.name!=='AFW_QA_GITHUB_READ_TOKEN');
   if(state.mode==='witness-other-history-db')v.bindings.find(b=>b.name==='RELEASE_DB').database_id=q.id;
   if(state.mode==='witness-foreign-history-namespace')v.bindings.find(b=>b.name==='AFW_RELEASE_EVENTS_NODE').script_name='foreign-worker';
   return response(v);
  }
  const fault=state.versionReadFault;
  if(fault&&init.method==='GET'&&f.claims.size===1&&!posts.activate&&
     (fault.role==='baseline'&&!posts.upload&&p.endsWith('/versions/'+q.id)||
      fault.role==='candidate'&&posts.upload===1&&p.endsWith('/versions/'+candidate))){
   state.versionReadAttempts++;
   if(state.versionReadAttempts<=fault.count)return response(null,fault.status);
  }
  if(init.method==='POST'){
   f.requests.push({url:u,init});const body=JSON.parse(init.body);
   if(p.endsWith('/versions')){
    posts.upload++;assert.equal(u.searchParams.get('deploy'),'false');assert.equal(body.modules.length,1);assert.deepEqual(body.bindings.filter(b=>b.type==='inherit').map(b=>[b.name,b.version_id]).sort(),
     [['AFW_MCP_CLOSURE_PUBLISH_TOKEN',witnessId],['AFW_MCP_CLOSURE_READ_TOKEN',witnessId],['AFW_QA_GITHUB_READ_TOKEN',witnessId]]);
    if(state.mode==='upload-denied')return Response.json({
     success:false,errors:[{code:10013,message:'SYN provider detail excluded'}],messages:[],
    },{status:400,headers:{date:new Date(f.wall).toUTCString()}});
    if(state.uploadValidationError){
     const {message,ray}=state.uploadValidationError;
     return Response.json({success:false,errors:[{code:10021,message}],messages:[]},
      {status:400,headers:{date:new Date(f.wall).toUTCString(),'cf-ray':ray}});
    }
    f.versions[candidate]={...body,id:candidate,number:142,urls:[],bindings:body.bindings.map(b=>b.type==='inherit'?structuredClone((b.version_id===witnessId?witness:baseline).bindings.find(x=>x.name===b.name)):b)};
    if(state.mode==='module')f.versions[candidate].modules[0].content_base64=Buffer.from('drift').toString('base64');
    if(state.mode==='upload-unknown')throw Error('SYN upload uncertain');return response({id:candidate});
   }
   assert.ok(p.endsWith('/workers/scripts/'+q.name+'/deployments'));
   const previous=pointer();
   const nextMessage=body.annotations['workers/message'];
   if(body.versions[0].version_id===candidate){posts.activate++;message=nextMessage;f.version=candidate;f.deployment=activation;
    if(state.mode.startsWith('post-migration-')||state.mode==='credential-rollback'){
     const v=f.versions[candidate];
     v.env=Object.fromEntries(v.bindings.map(({name,...binding})=>[name,structuredClone(binding)]));
     v.migration_tag='afw-private-preregistry-v1';
     if(state.mode==='post-migration-tag-drift')v.migration_tag='afw-private-preregistry-v2';
     if(state.mode==='post-migration-new')v.migrations={new_tag:'afw-private-preregistry-v2'};
     if(state.mode==='post-migration-binding-drift'){
      const binding=v.bindings.find(b=>b.name==='AFW_QA_DB');
      binding.id=v.env.AFW_QA_DB.id='99999999-9999-4999-8999-999999999999';
     }
     if(state.mode==='post-migration-foreign-version')v.id=q.id;
    }
    if(state.mode==='activation-stale')activationPrior=previous;
    if(state.mode==='activation-unknown')throw Error('SYN ACK uncertain');
    if(state.mode==='foreign'){f.version='dddddddd-dddd-4ddd-8ddd-dddddddddddd';message='foreign';}
    if(state.mode==='expired')f.wall=event.comment.created_at?Date.parse(event.comment.created_at)+300000:f.wall;
    return response({id:activation});
   }
   assert.equal(body.versions[0].version_id,q.id);posts.restore++;
   if(state.mode==='credential-rollback'&&u.searchParams.get('force')!=='true')return response(null,400);
   if(state.mode==='credential-rollback')restorationPrior=previous;
   message=nextMessage;f.version=q.id;f.deployment='cccccccc-cccc-4ccc-8ccc-cccccccccccc';
   if(state.mode==='restore-unknown')throw Error('SYN restoration ACK uncertain');return response({id:f.deployment});
  }
  if(p.endsWith('/'+q.name+'/deployments')){
   const previous=activationPrior??restorationPrior;activationPrior=null;restorationPrior=null;
   return response({deployments:[previous??pointer()]});
  }
  if(state.mode==='final-readback-margin'&&f.version===candidate&&p.endsWith('/tails'))f.wall+=2000;
  if((['readback','restore-unknown','credential-rollback'].includes(state.mode))&&f.version===candidate&&p.endsWith('/tails'))return response([{id:'synthetic-nonempty'}]);
  return f.fetch(url,init);
 };
 const transport=globalThis.fetch,realNow=Date.now;
 return {f,base,posts,state,event,failure:api.publicationFailureReceipt,async run(prepareOnly=false){const margin=['activation-margin','inactive-source-margin','final-readback-margin'].includes(state.mode);if(margin)f.wall=Date.parse(event.comment.created_at)+(state.mode==='final-readback-margin'?115000:119000);Date.now=()=>(state.mode==='expired'||margin)?f.wall:realNow();Object.assign(process.env,{GITHUB_EVENT_PATH:base.eventPath,GITHUB_JOB:'publish',GITHUB_ACTION:'first_qa_candidate_once',GITHUB_RUN_ID:'456',GITHUB_RUN_ATTEMPT:'1',GITHUB_SHA:staging.sourceRevision,GITHUB_REPOSITORY:'tokenizartinfo-ops/agent-friendly-web',GITHUB_REPOSITORY_ID:'1347578006',GITHUB_REF:'refs/heads/main',GITHUB_EVENT_NAME:'issue_comment',AFW_R2_CANDIDATE_READ_URL:base.r2,GITHUB_TOKEN:'SYN-github-token',AFW_QA_CLOSED_TOKEN:'SYN-gha-token-for-first-publisher'});globalThis.fetch=transport;return api.runQaFirstCandidatePublisherCli({prepareOnly});},close:()=>{Date.now=realNow;return base.close();}};
}
