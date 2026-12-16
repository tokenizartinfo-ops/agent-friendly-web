import {QA_CLOUD_CLOSED_PINS as runtime} from '../lib/mcp-qa-cloud-runtime-pins.mjs';
import {pinnedEventSubscriptionsIncident} from './fixtures/pinned-event-subscriptions-incident.mjs';
import {decodeFiniteQaCandidateSeedOrigin,encodeFiniteQaCandidateSeedOrigin} from '../lib/mcp-qa-finite-candidate-seed-origin.mjs';
import {encodeFiniteQaBootstrap} from '../lib/mcp-qa-finite-bootstrap-record.mjs';
import {readFileSync} from 'node:fs';
import {v2Manifest} from './fixtures/finite-v2.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {spawn,spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {decodeFiniteMaterialSeed,encodeFiniteMaterialSeed,encodeFinitePackageManifest,hashFinitePackageManifest} from '../lib/mcp-qa-finite-seed.mjs';
import {resolvePrivateQaFiniteExternalSource,resolveFiniteNativePackage as syntheticResolver,finitePrivateLocatorZip,
 finiteR2TestUrl,verifyFinitePrivateR2Draft,createFinitePrivateR2Locator,verifyFiniteReleaseArchive,verifyFiniteCandidateArchive,verifyFiniteR2CandidateArchive,finitePublicStaticExpectation,
 finitePublicProfileTemplate,readFiniteQaCandidatePublication,verifyFinitePreEntryEvidence,verifyFiniteCandidatePreEntry} from './fixtures/finite-package-resolver.mjs';

let resolver;
resolver=syntheticResolver;
const REPO='tokenizartinfo-ops/agent-friendly-web',ID=1347578006;
const API='https://api.github.com/repos/'+REPO;
const M='a'.repeat(40),TREE='b'.repeat(40),OLD='c'.repeat(40),OLDTREE='d'.repeat(40);
const WORKFLOW='.github/workflows/afw-finite-native-package.yml';
const WORKFLOW_TEXT='name: Finite native package\non:\n  push:\n    branches: [main]\n  workflow_dispatch:\n    inputs:\n      source_revision:\n        description: Exact current main revision of the verified R2 package\n        required: true\n        type: string\npermissions:\n  contents: read\njobs:\n  package:\n    runs-on: ubuntu-24.04\n    steps:\n      - run: echo source-only-synthetic-fixture\n';
const SIGNED='https://productionresultssa1.blob.core.windows.net/actions-results/11111111-1111-4111-8111-111111111111/artifacts/fixture.zip?sig=SYNTHETIC_PRIVATE_SIGNATURE';
const TOKEN='opaque+/=~.future-'+'z'.repeat(30);
const AT=Date.parse('2026-11-01T18:00:00.000Z');
const MODULE=Buffer.from("throw new Error('ARCHIVE_MUST_NEVER_EXECUTE');\n");
const ROLES=['qaLive','qaClosed','canaryLive','canaryClosed','operatorClosed'];
const interpreter=process.platform==='win32'?'python':'python3';
const sha=b=>createHash('sha256').update(b).digest('hex');
const blob=b=>createHash('sha1').update('blob '+Buffer.byteLength(b)+'\0').update(b).digest('hex');
const clone=o=>structuredClone(o);
const R2_KEY='finite-packages-v2/'+M+'.zip';
const R2=finiteR2TestUrl(M,AT);
function fixtureZip(manifest,mutation,sources){
 const built=spawnSync(interpreter,[fileURLToPath(new URL('./finite_archive_test.py',import.meta.url)),'--fixture'],
  {input:JSON.stringify({manifest,mutation,sources}),maxBuffer:64*1024*1024,timeout:5000});
 assert.equal(built.status,0,built.stderr?.toString());
 return built.stdout;
}
function fixture(){
 const manifest={purpose:'afw.finite-native-package.v2',sourceRevision:M,sourceTree:TREE,sourceCheck:'git-inputs-and-configuration-before-after-v1',buildWorkflowHash:sha(WORKFLOW_TEXT),modules:{},compatibility:{}};
 for(const role of ROLES)manifest.modules[role]={sourceRevision:role==='operatorClosed'?OLD:M,sourceTree:role==='operatorClosed'?OLDTREE:TREE,module:{name:role==='qaClosed'?'closed-rollback.mjs':'index.mjs',sha256:sha(MODULE),bytes:MODULE.length,exports:[]},configurationHash:'1'.repeat(64),profileHash:'2'.repeat(64),bindingsHash:'3'.repeat(64)};
 for(const k of ['qaClassesPreserved','qaNamespacesPreserved','canaryClassesPreserved','canaryNamespacesPreserved','closedEntrypointsDenied','legacyContainmentQualified'])manifest.compatibility[k]=true;
 v2Manifest(manifest);
 const run={id:101,workflow_id:11,path:WORKFLOW,head_sha:M,head_branch:'main',event:'push',status:'completed',conclusion:'success',run_attempt:1,repository:{id:ID,full_name:REPO},head_repository:{id:ID,full_name:REPO}};
 const f={manifest,run,pages:null,artifact:null,calls:[],mutation:null,hook:null,workflowText:WORKFLOW_TEXT};
 f.options={sourceRevision:M,githubToken:TOKEN,now:()=>AT,fetchImpl:async(url,init)=>{
  f.calls.push({url,init});
  if(f.hook){const r=await f.hook(url,init);if(r)return r;}
  const json=value=>new Response(JSON.stringify(value),{headers:{'content-type':'application/json'}});
  if(url===API+'/contents/lib/mcp-qa-cloud-closed-pins.mjs?ref='+M){const text=readFileSync('lib/mcp-qa-cloud-closed-pins.mjs','utf8');return json({type:'file',path:'lib/mcp-qa-cloud-closed-pins.mjs',sha:blob(text),size:Buffer.byteLength(text),encoding:'base64',content:Buffer.from(text).toString('base64')});}
  if(url===API+'/git/commits/'+M)return json({sha:M,tree:{sha:TREE}});
  if(url===API+'/git/commits/'+OLD)return json({sha:OLD,tree:{sha:OLDTREE}});
  if(url===API+'/contents/'+WORKFLOW+'?ref='+M)return json({type:'file',path:WORKFLOW,sha:blob(f.workflowText),size:Buffer.byteLength(f.workflowText),encoding:'base64',content:Buffer.from(f.workflowText).toString('base64')});
  if(url===API+'/actions/workflows/afw-finite-native-package.yml')return json({id:11,path:WORKFLOW,state:'active'});
  if(url.startsWith(API+'/actions/workflows/afw-finite-native-package.yml/runs?')){
   const page=Number(new URL(url).searchParams.get('page'));
   const value=f.pages?.[page-1]??{total_count:1,workflow_runs:[f.run]};
   const r=json(value);
   if(f.links?.[page-1])r.headers.set('link',f.links[page-1]);
   return r;
  }
  if(url===API+'/actions/runs/101/artifacts?per_page=100&page=1'){
   f.zip=fixtureZip(f.manifest,f.mutation);
   if(f.privateR2){
    f.r2Zip=f.zip;
    const locator={purpose:'afw.finite-private-package-locator.v1',sourceRevision:M,sourceTree:TREE,
     buildWorkflowHash:sha(f.workflowText),objectKey:R2_KEY,archiveBytes:f.r2Zip.length,
     archiveSha256:sha(f.r2Zip),manifestHash:hashFinitePackageManifest(f.manifest)};
    f.zip=finitePrivateLocatorZip({...locator,...f.editLocator});
   }
   const artifact={id:202,name:'afw-finite-native-package-'+M,expired:false,expires_at:new Date(AT+86400000).toISOString(),digest:'sha256:'+sha(f.zip),size_in_bytes:f.zip.length,workflow_run:{id:101,repository_id:ID,head_repository_id:ID,head_sha:M,head_branch:'main'}};
   if(f.editArtifact)f.editArtifact(artifact);
   return json(f.artifact??{total_count:1,artifacts:[artifact]});
  }
  if(url===API+'/actions/artifacts/202/zip')return new Response(null,{status:302,headers:{location:SIGNED}});
  if(url===SIGNED)return new Response(f.zip);
  if(url===R2)return new Response(f.editPrivateBody?.(f.r2Zip)??f.r2Zip,{
   headers:{'content-type':'application/zip','content-length':String(f.r2Zip.length)}});
  throw Error('Unexpected synthetic URL '+url);
 }};
 return f;
}
async function resolve(f){assert.equal(typeof resolver,'function','concrete package resolver must be installed');return resolver(f.options);}
async function denied(f){await assert.rejects(()=>resolve(f),{message:'Finite package unavailable'});}
function runURL(page){return API+'/actions/workflows/afw-finite-native-package.yml/runs?head_sha='+M+'&branch=main&event=push&status=success&per_page=100&page='+page;}

function setReviewedArchiveProfiles(manifest){
 for(const role of ROLES)manifest.modules[role].publicStatic=finitePublicStaticExpectation(role);
 for(const role of ['qaLive','canaryLive']){
  const {exports}=finitePublicProfileTemplate(role);
  manifest.modules[role].module.exports=(Array.isArray(exports)?[...exports]:Object.keys(exports)).sort();
 }
}

function verifiedLiveSources(manifest){
 const sources={};
 for(const role of ['qaLive','canaryLive']){
  const member=manifest.modules[role].module;
  const statements=member.exports.map(name=>name==='default'?'export default {};':'export const '+name+'=0;');
  const source=MODULE.toString('utf8')+statements.join('\n')+'\n';
  member.sha256=sha(source);
  member.bytes=Buffer.byteLength(source);
  sources[role]=source;
 }
 return sources;
}

test('offline ZIP verification rejects matching hashes when live exports are absent',async()=>{
 const f=fixture();
 setReviewedArchiveProfiles(f.manifest);
 for(const candidate of [true,false]){
  f.manifest.compatibility.legacyContainmentQualified=!candidate;
  const archive=fixtureZip(f.manifest);
  const verify=candidate?verifyFiniteCandidateArchive:verifyFiniteReleaseArchive;
  await assert.rejects(verify({archive,sourceRevision:M,sourceTree:TREE,
   workflowHash:sha(f.workflowText),expectedArchiveSha256:sha(archive)}),{message:'Finite package unavailable'});
 }
});

test('verifies the final ZIP bytes with independently pinned provenance and no provider transport',async()=>{
 const f=fixture();
 setReviewedArchiveProfiles(f.manifest);
 const archive=fixtureZip(f.manifest,undefined,verifiedLiveSources(f.manifest)),options={archive,sourceRevision:M,sourceTree:TREE,
  workflowHash:sha(f.workflowText),expectedArchiveSha256:sha(archive)};
 const result=await verifyFiniteReleaseArchive(options);
 assert.deepEqual(result,{purpose:'afw.finite-release-archive-review.v1',status:'verified_archive',sourceRevision:M,
  sourceTree:TREE,buildWorkflowHash:sha(f.workflowText),archiveBytes:archive.length,archiveSha256:sha(archive),
  manifestHash:hashFinitePackageManifest(f.manifest),nativeQualificationRequired:true,authorizesDeployment:false,operationalReadiness:false});
 assert(Object.isFrozen(result));assert.deepEqual(f.calls,[]);
 assert.doesNotMatch(JSON.stringify(result),/ARCHIVE_MUST_NEVER_EXECUTE/);
 await assert.rejects(createFinitePrivateR2Locator({sourceRevision:M,sourceTree:TREE,workflowHash:sha(f.workflowText),
  credential:R2,now:()=>AT,fetchImpl:async url=>{
   assert.equal(url,R2);
   return new Response(archive,{headers:{'content-type':'application/zip','content-length':String(archive.length)}});
  }}),{message:'Finite package unavailable'});
});

test('offline candidate ZIP review verifies private staging bytes while the release gate stays closed',async()=>{
 const f=fixture();
 setReviewedArchiveProfiles(f.manifest);
 const sources=verifiedLiveSources(f.manifest);
 const qualifiedArchive=fixtureZip(f.manifest,undefined,sources);
 f.manifest.compatibility.legacyContainmentQualified=false;
 const archive=fixtureZip(f.manifest,undefined,sources);
 const options={archive,sourceRevision:M,sourceTree:TREE,workflowHash:sha(f.workflowText),expectedArchiveSha256:sha(archive)};
 const receipt=await verifyFiniteCandidateArchive(options);
 assert.deepEqual(receipt,{
  purpose:'afw.finite-candidate-archive-review.v1',status:'verified_candidate_archive',
  sourceRevision:M,sourceTree:TREE,buildWorkflowHash:options.workflowHash,
  archiveBytes:archive.length,archiveSha256:options.expectedArchiveSha256,
  nativeQualificationRequired:true,authorizesDeployment:false,operationalReadiness:false,
 });
 assert(Object.isFrozen(receipt));assert.deepEqual(f.calls,[]);
 const now=()=>Date.parse('2026-11-19T15:30:00Z'),url=new URL(finiteR2TestUrl(M,now()));
 url.pathname='/finite-candidates-v1/'+M+'.zip';
 let reads=0;
 const remote={sourceRevision:M,sourceTree:TREE,workflowHash:options.workflowHash,
  expectedArchiveSha256:options.expectedArchiveSha256,credential:url.href,now,
  fetchImpl:async(address,request)=>{
   reads++;
   assert.equal(address,url.href);assert.equal(request.method,'GET');
   return new Response(archive,{headers:{'content-type':'application/zip','content-length':String(archive.length)}});
  }};
 const deadlines=[];
 const timer=globalThis.setTimeout;
 try{
  globalThis.setTimeout=(fn,ms,...args)=>{deadlines.push(ms);return timer(fn,ms,...args);};
  assert.deepEqual(await verifyFiniteR2CandidateArchive(remote),receipt);
 }finally{globalThis.setTimeout=timer;}
 assert.equal(deadlines.filter(ms=>ms===15000).length,1);
 assert.ok(deadlines.includes(30000)&&deadlines.includes(5000));
 assert.equal(reads,1);
 await assert.rejects(()=>verifyFiniteR2CandidateArchive({...remote,expectedArchiveSha256:'0'.repeat(64)}),
  {message:'Finite package unavailable'});
 assert.equal(reads,2);
 await assert.rejects(()=>verifyFiniteReleaseArchive(options),{message:'Finite package unavailable'});
 const reviewedExports=f.manifest.modules.qaLive.module.exports;
 f.manifest.modules.qaLive.module.exports=[];
 const wrongExports=fixtureZip(f.manifest,undefined,sources);
 f.manifest.modules.qaLive.module.exports=reviewedExports;
 f.manifest.modules.qaLive.publicStatic=finitePublicStaticExpectation('canaryLive');
 const wrongProfile=fixtureZip(f.manifest,undefined,sources);
 for(const change of [
  {archive:qualifiedArchive,expectedArchiveSha256:sha(qualifiedArchive)},
  {archive:wrongExports,expectedArchiveSha256:sha(wrongExports)},
  {archive:wrongProfile,expectedArchiveSha256:sha(wrongProfile)},
  {expectedArchiveSha256:'0'.repeat(64)},{workflowHash:'0'.repeat(64)},{sourceTree:'0'.repeat(40)},
  {signal:AbortSignal.abort()},
 ])await assert.rejects(()=>verifyFiniteCandidateArchive({...options,...change}),{message:'Finite package unavailable'});
});

test('offline final ZIP verification rejects a different digest, source, unqualified layout, exports or cancellation',async()=>{
 const f=fixture(),wrongProfile=fixtureZip(f.manifest);
 setReviewedArchiveProfiles(f.manifest);
 const sources=verifiedLiveSources(f.manifest);
 const archive=fixtureZip(f.manifest,undefined,sources),valid={archive,sourceRevision:M,sourceTree:TREE,
  workflowHash:sha(f.workflowText),expectedArchiveSha256:sha(archive)};
 f.manifest.compatibility.legacyContainmentQualified=false;
 const draft=fixtureZip(f.manifest,undefined,sources);
 f.manifest.compatibility.legacyContainmentQualified=true;
 f.manifest.modules.canaryLive.module.exports=[];
 const wrongExports=fixtureZip(f.manifest,undefined,sources);
 for(const change of [
  {expectedArchiveSha256:'0'.repeat(64)},{sourceTree:'0'.repeat(40)},{workflowHash:'0'.repeat(64)},
  {archive:draft,expectedArchiveSha256:sha(draft)},{archive:wrongProfile,expectedArchiveSha256:sha(wrongProfile)},
  {archive:wrongExports,expectedArchiveSha256:sha(wrongExports)},
  {signal:AbortSignal.abort()},
 ])await assert.rejects(()=>verifyFiniteReleaseArchive({...valid,...change}),{message:'Finite package unavailable'});
});

test('offline ZIP CLI times out even when its input pipe stays open',async()=>{
 const script=fileURLToPath(new URL('../scripts/verify-finite-release-archive.mjs',import.meta.url));
 const clock='data:text/javascript,'+encodeURIComponent(
  'const t=AbortSignal.timeout; AbortSignal.timeout=ms=>t(Math.min(ms,200));');
 const child=spawn(process.execPath,['--import',clock,script,M,TREE,sha(WORKFLOW_TEXT),'0'.repeat(64)],{stdio:['pipe','pipe','pipe']});
 let out='',err='';
 child.stdout.setEncoding('utf8').on('data',chunk=>{out+=chunk;});
 child.stderr.setEncoding('utf8').on('data',chunk=>{err+=chunk;});
 child.stdin.on('error',()=>{});
 const watchdog=setTimeout(()=>child.kill(),8000);
 try{
  const finished=new Promise((resolve,reject)=>{child.once('error',reject);child.once('close',resolve);});
  child.stdin.write('PK');
  assert.equal(await finished,1);
  assert.equal(out,'');
  assert.equal(err,'Finite package unavailable\n');
 }finally{clearTimeout(watchdog);child.stdin.destroy();}
});

test('real ZIP through actual Python subprocess yields immutable technical material only',async()=>{
 const f=fixture(),result=await resolve(f);
 assert.deepEqual(result.manifest,f.manifest);
 assert.deepEqual(result.build,{workflowPath:WORKFLOW,runId:101,attempt:1,artifactId:202,artifactName:'afw-finite-native-package-'+M,artifactDigest:'sha256:'+sha(f.zip),manifestHash:hashFinitePackageManifest(f.manifest)});
 assert.equal(encodeFinitePackageManifest(result.manifest),encodeFinitePackageManifest(f.manifest));
 assert(Object.isFrozen(result));assert(Object.isFrozen(result.build));assert(Object.isFrozen(result.manifest.modules.operatorClosed.module));
 assert.equal(result.manifest.modules.operatorClosed.provenance.kind,'historical-content-pin.v1');
 assert.deepEqual(Object.keys(result).sort(),['build','manifest']);
 assert(!JSON.stringify(result).includes(TOKEN));assert(!JSON.stringify(result).includes('ARCHIVE_MUST_NEVER_EXECUTE'));
 assert(!f.calls.some(x=>x.url===API+'/git/commits/'+OLD));
 assert(f.calls.some(x=>x.url===API+'/contents/lib/mcp-qa-cloud-closed-pins.mjs?ref='+M));
 for(const {url,init} of f.calls){assert.equal(init.method,'GET');assert.equal(init.redirect,'manual');assert.equal(init.headers.Authorization,url===SIGNED?undefined:'Bearer '+TOKEN);}
});
test('the protected resolver verifies an Actions receipt, then reads the exact ZIP only from private R2',async()=>{
 const f=fixture();f.run.event='workflow_dispatch';f.privateR2=true;f.options.r2Credential=R2;
 const result=await resolve(f);
 assert(f.calls.some(({url})=>url.includes('&event=workflow_dispatch&')));
 assert.deepEqual(result.manifest,f.manifest);
 assert.equal(result.build.artifactDigest,'sha256:'+sha(f.zip));
 assert.equal(result.build.manifestHash,hashFinitePackageManifest(f.manifest));
 const steps=f.calls.filter(r=>[SIGNED,R2].includes(r.url));assert.deepEqual(steps.map(r=>r.url),[SIGNED,R2]);
 assert.equal(steps[1].init.method,'GET');assert.equal(steps[1].init.redirect,'error');
 assert.equal(Object.keys(steps[1].init.headers).some(k=>k.toLowerCase()==='authorization'),false);
 assert(!JSON.stringify(result).includes(R2));
});
test('private R2 requires a main dispatch at the exact head, rejecting a push receipt',async()=>{
 const f=fixture();f.privateR2=true;f.options.r2Credential=R2;
 await denied(f);
 assert(!f.calls.some(({url})=>url===R2));
});
test('the private route rejects locator or ZIP drift and refuses legacy artifact fallback',async()=>{
 for(const fault of ['objectKey','sourceTree','manifestHash','digest','legacy','redirect']){
  const f=fixture();f.run.event='workflow_dispatch';f.privateR2=fault!=='legacy';f.options.r2Credential=R2;
  if(fault==='objectKey')f.editLocator={objectKey:'other.zip'};
  if(fault==='sourceTree')f.editLocator={sourceTree:'e'.repeat(40)};
  if(fault==='manifestHash')f.editLocator={manifestHash:'1'.repeat(64)};
  if(fault==='digest')f.editPrivateBody=b=>Buffer.from(b).fill(0,0,1);
  if(fault==='redirect')f.hook=async url=>url===R2?new Response(null,{status:302,headers:{location:'https://example.invalid/private'}}):null;
  await denied(f);
  assert.equal(f.calls.filter(r=>r.url===R2).length,['manifestHash','digest','redirect'].includes(fault)?1:0,fault);
 }
});
test('private readback verifies every draft member without issuing a release locator',async()=>{
 const drafts={purpose:'afw.finite-native-private-draft.v1',sourceRevision:M,sourceTree:TREE,moduleCount:5,
  completePackage:false,operationalReadiness:false,files:{}};
 for(const role of ROLES)drafts.files[role+'/'+(role==='qaClosed'?'closed-rollback.mjs':'index.mjs')]=
  {bytes:MODULE.length,sha256:sha(MODULE)};
 const built=spawnSync(interpreter,[fileURLToPath(new URL('./finite_archive_test.py',import.meta.url)),'--fixture'],
  {input:JSON.stringify({manifest:drafts}),timeout:5000,maxBuffer:65536});
 assert.equal(built.status,0,built.stderr?.toString());
 const bytes=built.stdout;
 const draftUrl=finiteR2TestUrl(M,AT,true);
 const options={sourceRevision:M,sourceTree:TREE,archiveBytes:bytes.length,archiveSha256:sha(bytes),
  credential:draftUrl,now:()=>AT,fetchImpl:async(url,req)=>{
   assert.equal(url,draftUrl);assert.equal(req.method,'GET');
   return new Response(bytes,{headers:{'content-type':'application/zip','content-length':String(bytes.length)}});
  }};
 const result=await verifyFinitePrivateR2Draft(options);
 assert.equal(result.moduleCount,5);assert.equal(result.authorizesDeployment,false);
 let releaseFetches=0;
 await assert.rejects(createFinitePrivateR2Locator({...options,workflowHash:sha(WORKFLOW_TEXT),fetchImpl:async()=>{releaseFetches++;return options.fetchImpl(draftUrl,{method:'GET'});}}),{message:'Finite package unavailable'});
 assert.equal(releaseFetches,0,'draft URL cannot reach release transport');
});
test('source constructor invokes concrete resolver only during seed-material',async()=>{
 const f=fixture(),r=await resolvePrivateQaFiniteExternalSource({phase:'seed-material',...f.options});
 assert.deepEqual(r.manifest,f.manifest);assert(f.calls.some(x=>x.url===SIGNED));
 const missing=fixture();missing.hook=async url=>url.includes('/actions/workflows/')?new Response('{}',{status:404}):null;
 await assert.rejects(()=>resolvePrivateQaFiniteExternalSource({phase:'seed-material',...missing.options}),{message:'Finite package unavailable'});
 for(const phase of [undefined,'prepare','admit-and-ready','runtime'])await assert.rejects(()=>resolvePrivateQaFiniteExternalSource({phase,...f.options}));
});
for(const [field,value] of [['head_sha',OLD],['head_branch','feature'],['event','pull_request'],['path','.github/workflows/other.yml'],['run_attempt',2],['status','in_progress'],['conclusion','failure'],['workflow_id',12],['repository',{id:2,full_name:REPO}],['head_repository',{id:ID,full_name:'foreign/repo'}]]){
 test('reject run provenance '+field,async()=>{const f=fixture();f.run[field]=value;await denied(f);});
}
for(const [name,make] of [
 ['zero runs',f=>{f.pages=[{total_count:0,workflow_runs:[]}];}],
 ['two eligible runs',f=>{f.pages=[{total_count:2,workflow_runs:[f.run,{...f.run,id:102}]}];}],
 ['duplicate run IDs',f=>{f.pages=[{total_count:2,workflow_runs:[f.run,clone(f.run)]}];}],
 ['overflow total',f=>{f.pages=[{total_count:201,workflow_runs:[f.run]}];}],
 ['incomplete page',f=>{f.pages=[{total_count:2,workflow_runs:[f.run]}];}],
 ['unknown total',f=>{f.pages=[{workflow_runs:[f.run]}];}],
 ['unexpected pagination link',f=>{f.links=['<https://evil.test/private>; rel="next"'];}],
]){
 test(name,async()=>{const f=fixture();make(f);await denied(f);});
}
function twoPages(f){
 const others=Array.from({length:100},(_,i)=>({...f.run,id:1000+i,conclusion:'failure'}));
 f.pages=[{total_count:101,workflow_runs:others},{total_count:101,workflow_runs:[f.run]}];
 f.links=['<'+runURL(2)+'>; rel="next", <'+runURL(2)+'>; rel="last"','<'+runURL(1)+'>; rel="prev", <'+runURL(1)+'>; rel="first"'];
}
test('complete bounded two-page lookup preserves one exact eligible run',async()=>{const f=fixture();twoPages(f);assert.equal((await resolve(f)).build.runId,101);});
for(const name of ['changed total','missing next','duplicate across pages','short first page']){
 test('reject '+name,async()=>{
  const f=fixture();twoPages(f);
  if(name==='changed total')f.pages[1].total_count=102;
  if(name==='missing next')f.links[0]='';
  if(name==='duplicate across pages')f.pages[1].workflow_runs=[clone(f.pages[0].workflow_runs[0])];
  if(name==='short first page')f.pages[0].workflow_runs.pop();
  await denied(f);
 });
}
for(const [name,edit] of [
 ['expired',a=>{a.expired=true;}],['past expiry',a=>{a.expires_at=new Date(AT).toISOString();}],
 ['unknown expiry',a=>{delete a.expires_at;}],['wrong name',a=>{a.name='afw-independent-closure-'+M;}],
 ['missing digest',a=>{delete a.digest;}],['malformed digest',a=>{a.digest='sha256:AAAA';}],
 ['mismatched digest',a=>{a.digest='sha256:'+'0'.repeat(64);}],
 ['wrong run',a=>{a.workflow_run.id=999;}],['wrong repo',a=>{a.workflow_run.repository_id=2;}],
 ['wrong head repo',a=>{a.workflow_run.head_repository_id=2;}],['wrong source',a=>{a.workflow_run.head_sha=OLD;}],
 ['wrong branch',a=>{a.workflow_run.head_branch='feature';}],['too large',a=>{a.size_in_bytes=67108865;}],
 ['size mismatch',a=>{a.size_in_bytes++;}],
]){
 test('reject artifact '+name,async()=>{const f=fixture();f.editArtifact=edit;await denied(f);});
}
for(const name of ['zero','duplicate','overflow','incomplete']){
 test('reject artifact listing '+name,async()=>{
  const f=fixture();
  f.editArtifact=a=>{f.artifact=name==='zero'?{total_count:0,artifacts:[]}:name==='duplicate'?{total_count:2,artifacts:[a,{...a,id:203}]}:{total_count:name==='overflow'?101:2,artifacts:[a]};};
  await denied(f);
 });
}
for(const [name,edit] of [
 ['wrong source',m=>{m.sourceRevision=OLD;}],['wrong tree',m=>{m.sourceTree=OLDTREE;}],
 ['workflow hash',m=>{m.buildWorkflowHash='0'.repeat(64);}],['module hash',m=>{m.modules.qaLive.module.sha256='0'.repeat(64);}],
 ['module size',m=>{m.modules.qaLive.module.bytes++;}],['literal historical module mismatch',m=>{m.modules.qaClosed.module.sha256='0'.repeat(64);}],['private field',m=>{m.token='private';}],
 ['nested unknown field',m=>{m.modules.qaLive.policy={};}],['historical operator relabeled current M',m=>{m.modules.operatorClosed.sourceRevision=M;m.modules.operatorClosed.sourceTree=TREE;}],
 ['unknown historical source tree',m=>{m.modules.operatorClosed.sourceTree=TREE;}],['untrue structural assertion',m=>{m.compatibility.legacyContainmentQualified=false;}],
 ['module traversal',m=>{m.modules.qaLive.module.name='../index.mjs';}],
]){
 test('reject manifest '+name,async()=>{const f=fixture();edit(f.manifest);await denied(f);});
}
for(const mutation of ['traversal','symlink','duplicate','crc','bomb','extra','directory','nul','encrypted','unsupported','declared-short','duplicate-json','noncanonical','module-altered','manifest-overflow']){
 test('actual Python subprocess rejects ZIP '+mutation,async()=>{const f=fixture();f.mutation=mutation;await denied(f);});
}
for(const [name,hook] of [
 ['missing future workflow',url=>url.includes('/actions/workflows/')?new Response('{}',{status:404}):null],
 ['wrong workflow path',url=>url.endsWith('/actions/workflows/afw-finite-native-package.yml')?Response.json({id:11,path:'.github/workflows/other.yml',state:'active'}):null],
 ['wrong primary commit',url=>url===API+'/git/commits/'+M?Response.json({sha:OLD,tree:{sha:TREE}}):null],
 ['workflow blob SHA mismatch',url=>url.includes('/contents/')?Response.json({type:'file',path:WORKFLOW,sha:'0'.repeat(40),size:WORKFLOW_TEXT.length,encoding:'base64',content:Buffer.from(WORKFLOW_TEXT).toString('base64')}):null],
 ['rate limit',()=>new Response('{}',{status:429})],
 ['rate exhausted',()=>new Response('{}',{headers:{'x-ratelimit-remaining':'0'}})],
 ['unexpected API redirect',()=>new Response(null,{status:302,headers:{location:SIGNED}})],
 ['response overflow',()=>new Response('{}',{headers:{'content-length':'1048577'}})],
 ['sanitized provider exception',()=>{throw Error(TOKEN+' '+SIGNED);}],
]){
 test('fail closed '+name,async()=>{const f=fixture();f.hook=async url=>hook(url);await denied(f);});
}
test('workflow committed source must contain fixed push/main',async()=>{const f=fixture();f.workflowText=WORKFLOW_TEXT.replace('branches: [main]','branches: [feature]');f.manifest.buildWorkflowHash=sha(f.workflowText);await denied(f);});
for(const target of ['http://productionresultssa1.blob.core.windows.net/actions-results/a.zip?sig=x','https://evil.test/a.zip?sig=x','https://productionresultssa1.blob.core.windows.net.evil.test/actions-results/a.zip?sig=x','https://productionresultssa1.blob.core.windows.net/other/a.zip?sig=x','https://user:pass@productionresultssa1.blob.core.windows.net/actions-results/a.zip?sig=x','https://productionresultssa1.blob.core.windows.net:8443/actions-results/a.zip?sig=x','https://productionresultssa1.blob.core.windows.net/actions-results/%2e%2e/a.zip?sig=x']){
 test('reject unsafe provider redirect '+target.split('?')[0],async()=>{const f=fixture();f.hook=async url=>url.endsWith('/202/zip')?new Response(null,{status:302,headers:{location:target}}):null;await denied(f);assert(!f.calls.some(x=>x.url===target));});
}
test('redirect loop is denied without forwarding credential',async()=>{const f=fixture();f.hook=async url=>url===SIGNED?new Response(null,{status:302,headers:{location:SIGNED}}):null;await denied(f);assert.equal(f.calls.filter(x=>x.url===SIGNED).length,1);});
for(const sourceRevision of ['',M.toUpperCase(),'a'.repeat(41),null])test('invalid source before any read '+String(sourceRevision),async()=>{const f=fixture();f.options.sourceRevision=sourceRevision;await denied(f);assert.equal(f.calls.length,0);});
for(const githubToken of ['',null,'bad token','a\nb','\u007f','x'.repeat(8193)])test('invalid opaque credential denied before read '+String(githubToken).length,async()=>{const f=fixture();f.options.githubToken=githubToken;await denied(f);assert.equal(f.calls.length,0);});
test('opaque one-byte and 8192-byte credentials are valid transport',async()=>{for(const token of ['X','q'.repeat(8192)]){const f=fixture();f.options.githubToken=token;await resolve(f);assert.equal(f.calls[0].init.headers.Authorization,'Bearer '+token);}});
test('native parent abort cancels hanging fetch and sanitizes its reason',async()=>{
 const f=fixture(),c=new AbortController();f.options.signal=c.signal;
 f.options.fetchImpl=async(_url,init)=>new Promise((_,reject)=>{init.signal.addEventListener('abort',()=>reject(Error(SIGNED)),{once:true});});
 const pending=resolve(f);setTimeout(()=>c.abort(Error(TOKEN)),20);await assert.rejects(pending,{message:'Finite package unavailable'});
});
test('real timeout bounds noncooperative fetch',async()=>{
 const f=fixture();f.options.fetchImpl=async()=>new Promise(()=>{});const started=Date.now();
 await denied(f);assert(Date.now()-started<7500);
});
test('body read timeout is bounded even when stream ignores abort',async()=>{
 const f=fixture();f.options.fetchImpl=async()=>new Response(new ReadableStream({start(){}}));
 const started=Date.now();await denied(f);assert(Date.now()-started<7500);
});
test('original elapsed clock cannot be reset by successful reads',async()=>{const f=fixture();let ticks=0;f.options.now=()=>AT+(ticks++>6?30001:0);await denied(f);});
test('unknown/backwards time fails closed',async()=>{for(const value of [NaN,AT-1]){const f=fixture();let first=true;f.options.now=()=>first?(first=false,AT):value;await denied(f);}});
test('parent abort remains active across actual archive subprocess',async()=>{const f=fixture(),c=new AbortController();f.options.signal=c.signal;f.hook=async url=>{if(url===SIGNED)setTimeout(()=>c.abort(),1);return null;};await denied(f);});

test('closed QA archive cannot be silently renamed to index.mjs',async()=>{
 const f=fixture();f.mutation='qa-closed-renamed';await denied(f);
});
test('provider signature query may contain escaped slash without weakening raw path limits',async()=>{
 const f=fixture(),signed=SIGNED.replace('SYNTHETIC_PRIVATE_SIGNATURE','SYNTHETIC%2FPRIVATE%2BSIGNATURE%3D');
 f.hook=async(url,init)=>{
  if(url.endsWith('/202/zip'))return new Response(null,{status:302,headers:{location:signed}});
  if(url===signed){assert.equal(init.headers.Authorization,undefined);return new Response(f.zip);}
  return null;
 };
 assert.equal((await resolve(f)).manifest.modules.qaClosed.module.name,'closed-rollback.mjs');
});


test('exact R2 candidate and independent pre-entry evidence bind only the published QA role',async()=>{
 const {preEntryEvidenceFixture}=await import('./fixtures/finite-pre-entry-evidence.mjs');
 const {bootstrapWorld}=await import('./fixtures/finite-bootstrap-world.mjs');
 assert.equal(typeof readFiniteQaCandidatePublication,'function');
 const f=fixture();setReviewedArchiveProfiles(f.manifest);
 const sources=verifiedLiveSources(f.manifest);
 f.manifest.compatibility.legacyContainmentQualified=false;
 const archive=fixtureZip(f.manifest,undefined,sources),zip=sha(archive);
 const staging={purpose:'afw.finite-native-compiler-staging.v1',sourceRevision:M,sourceTree:TREE,
  sourceCheck:f.manifest.sourceCheck,completePackage:false,operationalReadiness:false,
  modules:{qaLive:clone(f.manifest.modules.qaLive)},files:{'qaLive/index.mjs':Buffer.from(sources.qaLive)}};
 const start=Date.parse('2026-11-25T15:30:40Z');
 const context={id:sha(JSON.stringify(['afw.qa-pre-entry-custody-context.v3',M,zip,
  runtime.qaClosed.id,sha(MODULE),start,start+300000]))};
 const evidence=preEntryEvidenceFixture({zip,context,qaModuleHash:staging.modules.qaLive.module.sha256});
 // The same explicit synthetic historical pins are used by both bundled verifiers.
 for(const role of ['qa','canary','operator'])evidence.custody.finalReadback.profiles[role].moduleHash=sha(MODULE);
 evidence.draft.preEntry.qaRollbackModuleSha256=sha(MODULE);
 evidence.draft.rollbackProfiles.qaClosed.moduleHash=sha(MODULE);
 evidence.custody.artifactModuleHash=sha(MODULE);
 const {qualificationHash,status,authorizesDeployment,...pre}=evidence.draft.preEntry;
 void qualificationHash;void status;void authorizesDeployment;
 evidence.draft.preEntry.qualificationHash=sha(JSON.stringify(pre));
 const w=await bootstrapWorld(staging),now=()=>Date.parse('2026-11-25T15:33:00Z');
 const url=new URL(finiteR2TestUrl(M,now()));url.pathname='/finite-candidates-v1/'+M+'.zip';
 let reads=0,providerReads=0;
 const options={evidence,staging,sourceRevision:M,sourceTree:TREE,workflowHash:sha(f.workflowText),
  expectedArchiveSha256:zip,r2Credential:url.href,now,check(){},
  fetchImpl:async(address,request)=>{reads++;assert.equal(address,url.href);assert.equal(request.method,'GET');
   return new Response(archive,{headers:{'content-type':'application/zip','content-length':String(archive.length)}});},
  request:async path=>{providerReads++;return {date:w.record.observedAt,value:{success:true,errors:[],messages:[],
   result:clone(path.endsWith('?include=modules')?w.version:w.pointer)}};}};
 assert.equal(verifyFinitePreEntryEvidence(evidence).status,'matched');
 await verifyFiniteCandidatePreEntry({...options,expectedQaLive:staging.modules.qaLive});
 reads=0;
 const result=await readFiniteQaCandidatePublication(options);
 assert.equal(reads,1);assert.equal(providerReads,3);
 assert.equal(result.preEntry.releaseZipSha256,zip);
 assert.deepEqual(result.publication.qaLive,w.record.qaLive);
 assert.equal(result.authorizesEffects,false);assert.equal(result.completePackage,false);
 assert.equal(result.operationalReadiness,false);
 for(const change of [
  {sourceRevision:'1'.repeat(40)},
  {sourceTree:'1'.repeat(40)},
  {r2Credential:url.href.replace('/'+M+'.zip','/'+'1'.repeat(40)+'.zip')},
  {expectedArchiveSha256:'1'.repeat(64)},
  {evidence:{...evidence,primary:{...evidence.primary,output:{...evidence.primary.output,releaseZipSha256:'1'.repeat(64)}}}},
  {staging:{...staging,modules:{qaLive:{...staging.modules.qaLive,module:{...staging.modules.qaLive.module,sha256:'1'.repeat(64)}}}}},
  {staging:{...staging,modules:{qaLive:{...staging.modules.qaLive,module:{...staging.modules.qaLive.module,bytes:1}}}}},
  {staging:{...staging,modules:{qaLive:{...staging.modules.qaLive,publicStatic:finitePublicStaticExpectation('canaryLive')}}}},
  {fetchImpl:async()=>new Response('altered ZIP',{headers:{'content-type':'application/zip','content-length':'11'}})},
 ]){
  providerReads=0;
  await assert.rejects(()=>readFiniteQaCandidatePublication({...options,...change}));
  assert.equal(providerReads,0);
 }
 const changed=clone(evidence);
 changed.draft.preEntry.qaCandidateModuleSha256='1'.repeat(64);
 const {qualificationHash:oldHash,status:oldStatus,authorizesDeployment:oldAuthority,...changedPre}=changed.draft.preEntry;
 void oldHash;void oldStatus;void oldAuthority;
 changed.draft.preEntry.qualificationHash=sha(JSON.stringify(changedPre));
 providerReads=0;
 await assert.rejects(()=>readFiniteQaCandidatePublication({...options,evidence:changed}));
 assert.equal(providerReads,0);
 // A caller cannot swap the compiler module while the signed GET is pending.
 const changing=structuredClone(staging);
 const stable=await readFiniteQaCandidatePublication({...options,staging:changing,fetchImpl:async(...args)=>{
  changing.modules.qaLive.module.sha256='1'.repeat(64);
  changing.files['qaLive/index.mjs'].fill(0);
  return options.fetchImpl(...args);
 }});
 assert.deepEqual(stable.publication.qaLive,w.record.qaLive);
});

test('reviewed QA candidate ZIP cannot enter the current v2 seed contract',async()=>{
 const {seedPrimaryFixture}=await import('./fixtures/finite-seed-primary.mjs');
 const f=fixture();
 setReviewedArchiveProfiles(f.manifest);
 const sources=verifiedLiveSources(f.manifest);
 const nominal=await seedPrimaryFixture({sourceRevision:M,manifest:f.manifest});
 const normal=encodeFiniteMaterialSeed(nominal.seed);
 assert.equal(decodeFiniteMaterialSeed(normal).seed.intentId,nominal.seed.intentId);

 const candidate=structuredClone(f.manifest);
 candidate.compatibility.legacyContainmentQualified=false;
 const archive=fixtureZip(candidate,undefined,sources);
 const evidence=await verifyFiniteCandidateArchive({
  archive,sourceRevision:M,sourceTree:TREE,workflowHash:sha(f.workflowText),
  expectedArchiveSha256:sha(archive),expectedQaLive:candidate.modules.qaLive,
 });
 assert.equal(evidence.status,'verified_candidate_archive');
 assert.equal(evidence.authorizesDeployment,false);

 // Keep the v2 seed's other structural fields valid, including the manifest
 // hash for these exact candidate bytes. The honest containment value still
 // fails both the writer and reader.
 const canonical=JSON.parse(normal);
 canonical.seed.manifest.compatibility.legacyContainmentQualified=false;
 const manifestText=JSON.stringify(canonical.seed.manifest);
 canonical.seed.build.manifestHash=sha('afw.finite-native-manifest.v2\n'+manifestText);
 canonical.seedHash=sha('afw.finite-material-seed.v2\n'+JSON.stringify(canonical.seed));
 assert.throws(()=>encodeFiniteMaterialSeed(canonical.seed),/Finite material unavailable/);
 assert.throws(()=>decodeFiniteMaterialSeed(JSON.stringify(canonical)),/Finite material unavailable/);
});

async function admittedCandidateFixture(firstPublisher=false,seed=false,{expiredCustody=false}={}){
 const {preEntryEvidenceFixture}=await import('./fixtures/finite-pre-entry-evidence.mjs');
 const f=fixture();setReviewedArchiveProfiles(f.manifest);
 let synthetic;
 if(firstPublisher||seed){const {firstQaPublisherBaselines,firstQaPublisherStaticExpectations}=await import('./fixtures/first-qa-publisher.mjs');synthetic=firstQaPublisherBaselines({external:true});const {candidateSeedFixtureBindings}=await import('./fixtures/finite-candidate-bootstrap-issuer.mjs');const profiles=await firstQaPublisherStaticExpectations(synthetic.pins,seed?candidateSeedFixtureBindings(synthetic.versions[synthetic.pins.qaClosed.id]):undefined);for(const [role,profile]of Object.entries(profiles))f.manifest.modules[role].publicStatic=profile;}
 if(seed)f.manifest.modules.qaClosed.module.exports=['IndependentClosure','PrivateQaPreregistration'];
 const sources=verifiedLiveSources(f.manifest);
 f.manifest.compatibility.legacyContainmentQualified=false;
 const archive=fixtureZip(f.manifest,undefined,sources),zip=sha(archive);
 const staging={purpose:'afw.finite-native-compiler-staging.v1',sourceRevision:M,sourceTree:TREE,
  sourceCheck:f.manifest.sourceCheck,completePackage:false,operationalReadiness:false,
  modules:{qaLive:clone(f.manifest.modules.qaLive)},files:{'qaLive/index.mjs':Buffer.from(sources.qaLive)}};
 const start=firstPublisher?Math.floor((Date.now()-180000)/1000)*1000:Date.parse('2026-11-25T15:30:40Z');
 const context={id:sha(JSON.stringify(['afw.qa-pre-entry-custody-context.v3',M,zip,
  runtime.qaClosed.id,sha(MODULE),start,start+300000]))};
 const evidence=preEntryEvidenceFixture({zip,context,startAt:start,qaModuleHash:staging.modules.qaLive.module.sha256,
  ...(firstPublisher?{wrapperSha256:sha((await import('./fixtures/first-qa-publisher.mjs')).SYN_CUSTODY_WRAPPER),credentialLifetime:expiredCustody?130000:3600000}:{})});
 // The same explicit synthetic historical pins are used by both bundled verifiers.
 for(const role of ['qa','canary','operator'])evidence.custody.finalReadback.profiles[role].moduleHash=sha(MODULE);
 evidence.draft.preEntry.qaRollbackModuleSha256=sha(MODULE);
 evidence.draft.rollbackProfiles.qaClosed.moduleHash=sha(MODULE);
 evidence.custody.artifactModuleHash=sha(MODULE);
 if(seed){
  for(const [role,pin]of Object.entries({qa:synthetic.pins.qaClosed,canary:synthetic.pins.canary,operator:synthetic.pins.operator})){
   Object.assign(evidence.custody.finalReadback.profiles[role],{configurationHash:pin.configurationHash,bindingCount:pin.bindingCount,closedFlagCount:pin.flagCount});
   if(role!=='qa')evidence.custody.finalReadback.deployments[role].deploymentId=pin.deploymentId;
  }
  evidence.draft.rollbackProfiles.qaClosed.configurationHash=synthetic.pins.qaClosed.configurationHash;
 }
 const {qualificationHash,status,authorizesDeployment,...pre}=evidence.draft.preEntry;
 void qualificationHash;void status;void authorizesDeployment;
 evidence.draft.preEntry.qualificationHash=sha(JSON.stringify(pre));

 staging.buildWorkflowHash=sha(f.workflowText);
 if(firstPublisher){const {firstQaPublisherFixture}=await import('./fixtures/first-qa-publisher.mjs');return firstQaPublisherFixture(staging,archive,evidence);}
 const {candidateBootstrapIssuerFixture}=await import('./fixtures/finite-candidate-bootstrap-issuer.mjs');
 return candidateBootstrapIssuerFixture(staging,archive,evidence,seed?synthetic.pins:undefined,seed?synthetic.versions[synthetic.pins.qaClosed.id]:undefined);
}
test('normal authenticated v2 CLI binds primary candidate evidence and durable claim before provenance',async()=>{
 const f=await admittedCandidateFixture();
 try{
  const r=await f.run();assert.equal(r.status,'qa_bootstrap_created');
  assert.equal(f.state.claimPosts,1);assert.equal(f.claims.size,1);assert.equal(f.state.tagPosts,1);assert.equal(f.state.refPosts,1);assert.equal(f.state.r2Reads,1);
  const record=JSON.parse(f.w.map.get('/git/tags/'+r.tagSha).message).record;
  assert.equal(record.purpose,'afw.finite-qa-bootstrap.v2');assert.equal(record.candidateEvidence.status,'matched');
  assert.equal(record.candidateEvidence.releaseZipSha256,record.releaseZipSha256);
  const {origin}=decodeFiniteQaCandidateSeedOrigin(r.candidateSeedOrigin);
  assert.equal(origin.recordHash,r.recordHash);
  assert.equal(origin.tagSha,r.tagSha);
  assert.deepEqual(origin.record,record);
  assert.equal(origin.authorizesEffects,false);
  assert.equal(origin.completePackage,false);
  assert.throws(()=>decodeFiniteQaCandidateSeedOrigin(r.candidateSeedOrigin.replace(record.releaseZipSha256,'0'.repeat(64))));
  assert.throws(()=>decodeFiniteQaCandidateSeedOrigin(r.candidateSeedOrigin.replace('"authorizesEffects":false','"authorizesEffects":true')));
  const historical=structuredClone(record);
  historical.purpose='afw.finite-qa-bootstrap.v1';
  for(const key of ['commandVersion','releaseZipSha256','draftRunId','custodyRunId','candidateEvidence'])delete historical[key];
  assert.throws(()=>encodeFiniteQaCandidateSeedOrigin({bootstrap:encodeFiniteQaBootstrap(historical),tagSha:r.tagSha}));

  const tags=f.state.tagPosts;await assert.rejects(()=>f.run());assert.equal(f.claims.size,1);assert.equal(f.state.tagPosts,tags);
  assert(f.calls.filter(x=>x.url.startsWith('https://api.cloudflare.com')).every(x=>x.method==='GET'));
 }finally{await f.close();}
});
for(const mode of ['receipt-drift','claim-lost','artifact-digest','artifact-expired','artifact-revision'])test('normal v2 CLI refuses '+mode+' without provenance effects or a second durable claim',async()=>{
 const f=await admittedCandidateFixture();f.state.mode=mode;
 try{await assert.rejects(()=>f.run());assert.equal(f.state.tagPosts,0);assert.equal(f.state.refPosts,0);
  assert.equal(f.claims.size,mode==='claim-lost'?1:0);
  await assert.rejects(()=>f.run());assert.equal(f.claims.size,mode==='claim-lost'?1:0);assert.equal(f.state.tagPosts,0);
 }finally{await f.close();}
});

// Full fixed CLI with synthetic compiler, primary APIs and resource baselines.
test('first QA publisher CLI leaves only independently verified own candidate published',async()=>{
 const x=await admittedCandidateFixture(true);try{const r=await x.run();assert.equal(r.status,'verified',JSON.stringify(r));assert.equal(r.publicationVerified,true);assert.equal(r.finalClosedVerified,false);assert.equal(r.publicationReadback.status,'qa_candidate_published');assert.equal(r.publicationReadback.resourceBacking.receiver.closed,true);assert.equal(r.publicationReadback.resourceBacking.namedConfirmation.empty,true);assert.ok(r.reads.nominal<=128);assert.deepEqual(x.posts,{upload:1,activate:1,restore:0});assert.equal(x.f.claims.size,1);assert.equal(r.operationalReadiness,false);}finally{await x.close();}
});
test('first QA publisher records a rejected upload without exposing provider text or replaying it',async()=>{
 const x=await admittedCandidateFixture(true);
 try {
  x.state.mode='upload-denied';
  const result=await x.run();
  assert.equal(result.status,'blocked');
  assert.equal(result.stage,'upload');
  assert.equal(result.outcomes.upload,'denied');
  assert.deepEqual(result.posts,{upload:1,activate:0,restore:0});
  assert.deepEqual(x.posts,result.posts);
  assert.equal(result.finalClosedVerified,true);
  assert.equal(result.mayRetry,false);
  assert.deepEqual(result.effectHttp?.upload,{httpStatus:400,errorCodes:[10013]});
  assert.doesNotMatch(JSON.stringify(result),/SYN provider detail excluded/);
 } finally { await x.close(); }
});
for(const item of [
 {message:'Script startup exceeded CPU time limit',ray:'8aa55033400b0001-EZE',reason:'startup_cpu_limit'},
 {message:'Script startup exceeded memory limit',ray:'8aa55033400b0002-EZE',reason:'startup_memory_limit'},
 {message:'Uncaught SyntaxError: unexpected token',ray:'8aa55033400b0003-EZE',reason:'syntax_error'},
 {message:'Unrecognized validation detail',ray:'SYN malformed trace',reason:'unclassified',omitRay:true},
])test('first QA publisher classifies 10021 without exposing response text: '+item.reason,async()=>{
 const x=await admittedCandidateFixture(true);
 try{
  x.state.uploadValidationError={message:item.message+'\nSYN private provider detail',ray:item.ray};
  const result=await x.run();
  assert.equal(result.stage,'upload');
  assert.deepEqual(result.effectHttp.upload,{httpStatus:400,errorCodes:[10021],
   validation:{reason:item.reason,rayId:item.omitRay?null:item.ray}});
  assert.deepEqual(result.posts,{upload:1,activate:0,restore:0});
  assert.equal(result.finalClosedVerified,true);
  assert.equal(result.mayRetry,false);
  assert.doesNotMatch(JSON.stringify(result),/SYN private provider detail|SYN malformed trace/);
 }finally{await x.close();}
});
for (const fault of [{role:'baseline',status:503,count:1},{role:'candidate',status:404,count:1}]) {
 test('first QA publisher retries only the transient '+fault.role+' version read',async()=>{
  const x=await admittedCandidateFixture(true);
  try {
   x.state.versionReadFault=fault;
   const r=await x.run();
   assert.equal(r.status,'verified',JSON.stringify(r));
   assert.equal(x.state.versionReadAttempts,2);
   assert.deepEqual(r.publicationVersionReadFailures,[{role:fault.role,attempt:1,stage:'http',httpStatus:fault.status,retryAfter:false}]);
   assert.deepEqual(x.posts,{upload:1,activate:1,restore:0});
  } finally { await x.close(); }
 });
}
for (const fault of [{status:403,count:1,attempts:1},{status:503,count:2,attempts:2}]) {
 test('first QA publisher holds an inactive candidate after a rejected version read '+fault.status,async()=>{
  const x=await admittedCandidateFixture(true);
  try {
   x.state.versionReadFault={...fault,role:'candidate'};
   const r=await x.run();
   assert.equal(r.stage,'inactive_readback',JSON.stringify(r));
   assert.equal(x.state.versionReadAttempts,fault.attempts);
   assert.deepEqual(r.publicationVersionReadFailures,Array.from({length:fault.attempts},(_,i)=>
    ({role:'candidate',attempt:i+1,stage:'http',httpStatus:fault.status,retryAfter:false})));
   assert.deepEqual(x.posts,{upload:1,activate:0,restore:0});
   assert.equal(r.finalClosedVerified,true);
   assert.equal(r.mayRetry,false);
  } finally { await x.close(); }
 });
}
test('first QA publisher CLI admits the pinned incident for the unused Event Subscriptions path',async()=>{
 const x=await admittedCandidateFixture(true);
 try{
  x.state.incidents=[
   {id:'synthetic-r2',name:'Elevated R2 latency',status:'investigating',components:[{name:'R2'}]},
   pinnedEventSubscriptionsIncident(),
  ];
  const r=await x.run();
  assert.equal(r.status,'verified',JSON.stringify(r));
  assert.equal(r.publicationVerified,true);
  assert.equal(r.providerChecked,true);
  assert.equal(r.otherIncidentCount,1);
  assert.deepEqual(x.posts,{upload:1,activate:1,restore:0});
 }finally{await x.close();}
});
for(const kind of ['changed update','separate Workflows incident']){
 test('first QA publisher CLI blocks '+kind+' before claim or writes',async()=>{
  const x=await admittedCandidateFixture(true);
  try{
   const pinned=pinnedEventSubscriptionsIncident();
   x.state.incidents=[pinned];
   if(kind==='changed update')pinned.incident_updates[0].body='Worker deployments are affected.';
   else x.state.incidents.push({id:'synthetic-workflows',name:'Workflows degraded',status:'investigating',components:[{name:'Workflows'}]});
   const r=await x.run();
   assert.equal(r.status,'blocked');
   assert.equal(r.stage,'provider');
   assert.equal(x.f.claims.size,0);
   assert.deepEqual(x.posts,{upload:0,activate:0,restore:0});
  }finally{await x.close();}
 });
}
test('first QA publisher CLI accepts the acknowledged deployment after one stale baseline read',async()=>{
 const x=await admittedCandidateFixture(true);
 try{
  x.state.mode='activation-stale';
  const r=await x.run();
  assert.equal(r.status,'verified',JSON.stringify(r));
  assert.equal(r.publicationVerified,true);
  assert.deepEqual(x.posts,{upload:1,activate:1,restore:0});
 }finally{await x.close();}
});
test('first QA publisher CLI accepts historical migration metadata after the activation ACK',async()=>{
 const x=await admittedCandidateFixture(true);
 try{
  x.state.mode='post-migration-historical';
  const r=await x.run();
  assert.equal(r.status,'verified',JSON.stringify(r));
  assert.equal(r.publicationReadback.status,'qa_candidate_published');
  assert.deepEqual(x.posts,{upload:1,activate:1,restore:0});
  const upload=JSON.parse(x.f.requests.find(({url,init})=>url.pathname.endsWith('/versions')&&init.method==='POST').init.body);
  assert.equal(Object.hasOwn(upload,'migration_tag'),false);
  assert.equal(Object.hasOwn(upload,'migrations'),false);
 }finally{await x.close();}
});
for(const mode of ['tag-drift','new','binding-drift','foreign-version'])test('first QA publisher CLI rejects post-activation migration metadata with '+mode,async()=>{
 const x=await admittedCandidateFixture(true);
 try{
  x.state.mode='post-migration-'+mode;
  const r=await x.run();
  assert.equal(r.stage,'candidate_observation',JSON.stringify(r));
  assert.equal(r.publicationVerified,false);
  assert.deepEqual(x.posts,{upload:1,activate:1,restore:0});
  assert.equal(r.mayRetry,false);
 }finally{await x.close();}
});
test('first QA publisher CLI restores its owned credential-changing deployment after a stale read',async()=>{
 const x=await admittedCandidateFixture(true);
 try{
  x.state.mode='credential-rollback';
  const r=await x.run();
  assert.equal(r.publicationVerified,false);
  assert.equal(r.finalClosedVerified,true,JSON.stringify(r));
  assert.equal(r.restorationAcknowledged,true);
  assert.deepEqual(x.posts,{upload:1,activate:1,restore:1});
 }finally{await x.close();}
});
for(const mode of ['readback','activation-unknown','expired','restore-unknown'])test('first QA publisher CLI '+mode+' restores only owned QA without replay',async()=>{
 const x=await admittedCandidateFixture(true);try{x.state.mode=mode;const r=await x.run();assert.notEqual(r.status,'verified',JSON.stringify(r));assert.equal(r.publicationVerified,false);assert.deepEqual(x.posts,{upload:1,activate:1,restore:1});assert.equal(r.finalClosedVerified,true);assert.equal(r.mayRetry,false);if(mode.includes('unknown'))assert.equal(r.uncertain,true);}finally{await x.close();}
});
for(const [mode,stage] of [['inactive-source-margin','inactive_source_margin'],['activation-margin','activation_margin']]){
 test('first QA publisher holds inactive QA when the write margin is crossed at '+stage,async()=>{
  const x=await admittedCandidateFixture(true);x.state.mode=mode;
  try{
   const result=await x.run();
   assert.equal(result.status,'blocked');
   assert.equal(result.stage,stage);
   assert.deepEqual(x.posts,{upload:1,activate:0,restore:0});
   assert.deepEqual(result.publicationVersionReadFailures,[]);
   assert.equal(result.finalClosedVerified,true);
   assert.equal(result.mayRetry,false);
   assert.equal(result.authorizesEffects,false);
  }finally{await x.close();}
 });
}
test('first QA publisher finishes read-only verification inside the original window after the write margin',async()=>{
 const x=await admittedCandidateFixture(true);x.state.mode='final-readback-margin';
 try{
  const result=await x.run();
  const started=Date.parse(x.event.comment.created_at),observed=Date.parse(result.publicationReadback?.observedAt);
  assert.equal(result.status,'verified',JSON.stringify(result));
  assert.equal(result.publicationVerified,true);
  assert.ok(observed>started+120000&&observed<started+300000);
  assert.deepEqual(x.posts,{upload:1,activate:1,restore:0});
  assert.equal(result.operationalReadiness,false);
 }finally{await x.close();}
});

for(const mode of ['foreign','module','upload-unknown','source-drift'])test('first QA publisher CLI '+mode+' never overwrites foreign state or resends',async()=>{
 const x=await admittedCandidateFixture(true);try{x.state.mode=mode;const r=await x.run();assert.notEqual(r.status,'verified',JSON.stringify(r));assert.equal(x.posts.restore,0);if(mode!=='foreign')assert.equal(x.posts.activate,0);assert.ok(Object.values(x.posts).every(n=>n<=1));}finally{await x.close();}
});
test('first QA publisher CLI preparation has zero claims or provider writes',async()=>{
 const x=await admittedCandidateFixture(true);try{const r=await x.run(true);assert.equal(r.status,'prepared',JSON.stringify(r));assert.deepEqual(x.posts,{upload:0,activate:0,restore:0});assert.equal(x.f.claims.size,0);}finally{await x.close();}
});
test('first QA publisher CLI signer mismatch blocks before any claim or effect',async()=>{
 const x=await admittedCandidateFixture(true);try{x.state.mode='signer';await assert.rejects(x.run(),e=>x.failure(e).stage==='credential');assert.deepEqual(x.posts,{upload:0,activate:0,restore:0});assert.equal(x.f.claims.size,0);}finally{await x.close();}
});

test('first QA publisher CLI duplicate consumed command and uncertain claim cannot receive another effect budget',async()=>{
 for(const lost of [false,true]){
  const x=await admittedCandidateFixture(true);try{
   if(lost)x.f.claimAckLost=true;else x.state.mode='readback';
   const first=await x.run();assert.notEqual(first.status,'verified');const before={...x.posts};
   const second=await x.run();assert.notEqual(second.status,'verified');assert.deepEqual(x.posts,before);assert.equal(x.f.claims.size,1);assert.equal(second.mayRetry,false);
  }finally{await x.close();}
 }
});
for(const mode of ['artifact-digest','artifact-revision','receipt-drift'])test('first QA publisher CLI primary '+mode+' denies before claim',async()=>{
 const x=await admittedCandidateFixture(true);try{x.base.state.mode=mode;await assert.rejects(x.run(),e=>x.failure(e).stage===(mode==='receipt-drift'?'receipt_match':'github_artifact'));assert.equal(x.f.claims.size,0);assert.deepEqual(x.posts,{upload:0,activate:0,restore:0});}finally{await x.close();}
});
for(const mode of ['witness-unavailable','witness-version','witness-tag','witness-wrapper','witness-archive','witness-deployment','witness-binding','witness-github-binding','witness-other-history-db','witness-foreign-history-namespace'])test('first QA publisher CLI denies '+mode+' before claim',async()=>{
 const x=await admittedCandidateFixture(true);
 try{
  x.state.mode=mode;
  const result=await x.run(true);
  assert.equal(result.status,'blocked');assert.equal(result.stage,'publication_custody_witness');
  assert.deepEqual(x.posts,{upload:0,activate:0,restore:0});assert.equal(x.f.claims.size,0);
 }finally{await x.close();}
});
test('first QA publisher CLI denies historically valid but expired custody before claim',async()=>{
 const x=await admittedCandidateFixture(true,false,{expiredCustody:true});
 try{await assert.rejects(x.run(true));assert.deepEqual(x.posts,{upload:0,activate:0,restore:0});assert.equal(x.f.claims.size,0);}
 finally{await x.close();}
});
test('first QA publisher CLI changed primary command denies before claim',async()=>{
 const x=await admittedCandidateFixture(true);try{x.base.w.map.get('/issues/comments/'+x.event.comment.id).updated_at=new Date().toISOString();const r=await x.run();assert.equal(r.status,'blocked');assert.equal(x.f.claims.size,0);assert.deepEqual(x.posts,{upload:0,activate:0,restore:0});}finally{await x.close();}
});

for(const mode of ['receiver-pointer','receiver-module','receiver-active','workflow-script','workflow-class','workflow-active'])test('first QA publisher CLI fixed primary resource '+mode+' blocks before claim',async()=>{
 const x=await admittedCandidateFixture(true);try{x.state.mode='resource-'+mode;const r=await x.run();assert.equal(r.status,'blocked',JSON.stringify(r));assert.equal(x.f.claims.size,0);assert.deepEqual(x.posts,{upload:0,activate:0,restore:0});}finally{await x.close();}
});
for(const mode of ['receiver-active','workflow-active'])test('first QA publisher CLI independent resource drift '+mode+' restores owned QA',async()=>{
 const x=await admittedCandidateFixture(true);try{x.state.mode='post-resource-'+mode;const r=await x.run();assert.notEqual(r.status,'verified',JSON.stringify(r));assert.deepEqual(x.posts,{upload:1,activate:1,restore:1});assert.equal(r.publicationVerified,false);assert.equal(r.finalClosedVerified,true);}finally{await x.close();}
});

test('normal finalizer candidate seed is reserved once and read back through setup and coupled restore',async()=>{
 const f=await admittedCandidateFixture(false,true);
 try{
  await f.run();
  const seed=await f.startSeed();
  const issued=await seed.run();
  assert.equal(issued.status,'seed_material_created');
  assert.equal(f.state.seedClaims,1);
  assert.equal(f.state.seedTags,1);
  assert.equal(f.state.seedRefs,1);
  const ref=[...f.w.map.keys()].find(p=>p.startsWith('/git/ref/tags/afw-finite-observer-create/'));
  const intentId=ref.split('/').at(-1);
  await assert.rejects(seed.read(intentId));
  seed.complete();
  const forward=await seed.read(intentId),late=await seed.read(intentId,true);
  assert.equal(forward.seedHash,issued.seedHash);
  assert.equal(late.seedHash,forward.seedHash);
  assert.equal(forward.seed.manifest.compatibility.legacyContainmentQualified,false);
  assert.equal(forward.primaryEvidence.releaseZipSha256,sha(f.archive));
  const claim=[...f.w.map.keys()].find(p=>p.startsWith('/git/ref/tags/afw-finite-qa-candidate-seed-claim/'));
  const held=f.w.map.get(claim);f.w.map.delete(claim);
  await assert.rejects(seed.read(intentId));
  await assert.rejects(seed.read(intentId,true));
  f.w.map.set(claim,held);
  assert.equal(f.calls.some(x=>x.url.startsWith('https://api.cloudflare.com')&&x.method!=='GET'),false);
  assert.equal((await seed.run()).status,'admin_pending');
  assert.equal(f.state.seedClaims,1);
 }finally{await f.close();}
});
test('the normal finalizer selects candidate material only for the original explicit command',async()=>{
 const f=await admittedCandidateFixture(false,true);
 try{
  await f.run();
  const seed=await f.startSeed(),reads=f.state.r2Reads;
  assert.equal((await seed.run({body:'/afw-qa-finite-confirmation v1 '+f.staging.sourceRevision})).status,'admin_pending');
  assert.equal((await seed.run({updatedAt:new Date(0).toISOString()})).status,'admin_pending');
  assert.equal((await seed.run({environment:{AFW_R2_CANDIDATE_READ_URL:undefined}})).status,'admin_pending');
  assert.equal(f.state.r2Reads,reads);
  assert.equal(f.state.seedClaims,0);
  assert.equal((await seed.run()).status,'seed_material_created');
  assert.equal(f.state.seedClaims,1);
 }finally{await f.close();}
});

for(const [mode,expected] of [
 ['normal',['reserve','finite_private_policy_setup','finite_cleanup_observer']],
 ['setup-invalid',['reserve','finite_private_policy_setup']],
 ['late-observer',['reserve','finite_private_policy_setup']],
 ['setup-ack-lost',['reserve','finite_private_policy_setup']],
 ['dispatch-claim-lost',['reserve']],
 ['late-claim',['reserve']],
]){
 test('normal candidate admission qualifies the original setup before observer dispatch ('+mode+')',async()=>{
  const f=await admittedCandidateFixture(false,true);
  try{
   await f.run();
   const seed=await f.startSeed();
   assert.equal((await seed.run()).status,'seed_material_created');
   seed.complete();
   const ref=[...f.w.map.keys()].find(p=>p.startsWith('/git/ref/tags/afw-finite-observer-create/'));
   const material=await seed.read(ref.split('/').at(-1));
   const {dispatches,result,writes,paths}=await seed.admit(material,mode);
   assert.deepEqual(dispatches.filter(x=>!x.startsWith('read:')),expected,paths.map(p=>p.replace(/^.*\/(repos|accounts)\/[^/]+(?:\/agent-friendly-web)?/,'')).slice(-16).join(' '));
   assert.equal(result.status,'admin_pending');
   assert.deepEqual(writes,['afw-finite-result.json']);
   if(mode==='normal'){
    assert.ok(dispatches.indexOf('finite_cleanup_observer')>dispatches.indexOf('read:finite_private_policy_setup'));
    assert.ok(dispatches.includes('read:finite_cleanup_observer'));
   }
   const replay=await seed.admit(material);
   assert.deepEqual(replay.dispatches,[]);
   assert.deepEqual(replay.writes,['afw-finite-result.json']);
  }finally{await f.close();}
 });
}

test('normal finalizer never resends an uncertain candidate seed reservation',async()=>{
 const f=await admittedCandidateFixture(false,true);
 try{
  await f.run();
  const seed=await f.startSeed();
  f.state.mode='seed-claim-lost';
  assert.equal((await seed.run()).status,'admin_pending');
  assert.equal(f.state.seedClaims,1);
  assert.equal(f.state.seedTags,0);
  f.state.mode='normal';
  assert.equal((await seed.run()).status,'admin_pending');
  assert.equal(f.state.seedClaims,1);
  assert.equal(f.state.seedTags,0);
  assert.equal(f.state.seedRefs,0);
 }finally{await f.close();}
});

test('normal finalizer rejects changed primary candidate evidence before reservation',async()=>{
 const f=await admittedCandidateFixture(false,true);
 try{
  await f.run();
  const seed=await f.startSeed();
  f.state.mode='receipt-drift';
  assert.equal((await seed.run()).status,'admin_pending');
  assert.equal(f.state.seedClaims,0);
  assert.equal(f.state.seedTags,0);
 }finally{await f.close();}
});
