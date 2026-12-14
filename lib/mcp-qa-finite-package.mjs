import {finiteData} from './mcp-finite-evidence.mjs';
import {bootstrapCanonical} from './mcp-qa-finite-bootstrap-record.mjs';
import {QA_CLOUD_CLOSED_PINS} from './mcp-qa-cloud-closed-pins.mjs';
import {finiteSourceFile} from './mcp-qa-finite-seed-primary.mjs';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {performance} from 'node:perf_hooks';
import {parseDocument} from 'yaml';
import {isQaGithubBearerTransportValue} from './mcp-qa-cloud-lifecycle-admission.mjs';
import {validateFinitePackageManifest,encodeFinitePackageManifest,encodeFiniteStagingPackageLayout,hashFinitePackageManifest} from './mcp-qa-finite-seed.mjs';
import {finiteR2PackageKey,readFiniteR2Bundle,readFiniteR2Candidate,readFiniteR2Package} from './mcp-qa-finite-r2-object.mjs';
import {qualifyFiniteSourcePackage} from './mcp-qa-finite-source-authority.mjs';
import {qualifyFiniteSourcePackageProfiles,qualifyFiniteStagingPackageProfiles} from './mcp-qa-finite-profile.mjs';

// GHA-only technical lookup. No artifact code is loaded, no dispatch/fallback,
// and no metadata returned here establishes authorized profile/runtime semantics.
const REPOSITORY='tokenizartinfo-ops/agent-friendly-web',REPOSITORY_ID=1347578006;
const API='https://api.github.com/repos/'+REPOSITORY;
const WORKFLOW_PATH='.github/workflows/afw-finite-native-package.yml';
const WORKFLOW_API=API+'/actions/workflows/afw-finite-native-package.yml';
export const FINITE_RELEASE_ARCHIVE_MAX_BYTES=67108864;
const ARCHIVE_LIMIT=FINITE_RELEASE_ARCHIVE_MAX_BYTES,JSON_LIMIT=1048576,TOTAL_MS=30000,STEP_MS=5000;
const ROLES=['qaLive','qaClosed','canaryLive','canaryClosed','operatorClosed'];
const REVIEW_MODULE_PATHS=['qaLive/index.mjs','canaryLive/index.mjs'];
const INSPECTION_METADATA_LIMIT=65536,MODULE_LIMIT=3145728;
const historicalRoles={qaClosed:'qaClosed',canaryClosed:'canary',operatorClosed:'operator'};
const fail=()=>{throw Error('Finite package unavailable');};
const positive=v=>Number.isSafeInteger(v)&&v>0;
const hex=(v,n=40)=>typeof v==='string'&&new RegExp('^[a-f0-9]{'+n+'}$').test(v);
const sha256=v=>createHash('sha256').update(v).digest('hex');
const sameRepository=r=>r?.id===REPOSITORY_ID&&r.full_name===REPOSITORY;
function createBudget(now,parent){
 const start=now(),nativeStart=performance.now(),controller=new AbortController();
 if(!Number.isSafeInteger(start)||parent&&!(parent instanceof AbortSignal))fail();
 let previous=start;
 const abort=()=>controller.abort();
 parent?.addEventListener('abort',abort,{once:true});
 if(parent?.aborted)abort();
 const timer=setTimeout(abort,TOTAL_MS);
 function check(){
  const current=now();
  if(controller.signal.aborted||!Number.isSafeInteger(current)||current<previous||current-start>=TOTAL_MS||performance.now()-nativeStart>=TOTAL_MS)fail();
  previous=current;
  return current;
 }
 async function bounded(action,stepMs=STEP_MS){
  check();
  const child=new AbortController();
  let rejectAbort;
  const rejected=new Promise((_,reject)=>{rejectAbort=reject;});
  const stop=()=>{child.abort();rejectAbort(Error('Finite package unavailable'));};
  controller.signal.addEventListener('abort',stop,{once:true});
  const timer=setTimeout(stop,Math.min(stepMs,TOTAL_MS-(performance.now()-nativeStart)));
  try{
   const value=await Promise.race([Promise.resolve().then(()=>action(child.signal)),rejected]);
   check();return value;
  }finally{
   clearTimeout(timer);controller.signal.removeEventListener('abort',stop);child.abort();
  }
 }
 return {check,bounded,close(){clearTimeout(timer);parent?.removeEventListener('abort',abort);controller.abort();}};
}
async function readBody(response,limit,signal){
 const length=response.headers.get('content-length');
 if(length!==null&&(!/^(0|[1-9][0-9]*)$/.test(length)||!Number.isSafeInteger(Number(length))||Number(length)>limit))fail();
 if(!response.body)fail();
 const reader=response.body.getReader(),parts=[];let size=0,done=false;
 const cancel=()=>{reader.cancel().catch(()=>{});};
 signal.addEventListener('abort',cancel,{once:true});
 try{
  while(true){
   if(signal.aborted)fail();
   const chunk=await reader.read();
   if(signal.aborted)fail();
   if(chunk.done){done=true;break;}
   if(!(chunk.value instanceof Uint8Array)||(size+=chunk.value.byteLength)>limit)fail();
   parts.push(chunk.value);
  }
  if(length!==null&&size!==Number(length))fail();
  return Buffer.concat(parts,size);
 }finally{signal.removeEventListener('abort',cancel);if(!done)cancel();reader.releaseLock();}
}
function safeRedirect(location){
 if(typeof location!=='string'||location.length>8192||/[^\x21-\x7e]/.test(location)||location.includes('\\'))fail();
 const url=new URL(location),rawPath=location.match(/^https:\/\/[^/?#]+([^?#]*)/)?.[1];
 if(url.protocol!=='https:'||url.username||url.password||url.port||url.hash||
  !/^productionresultssa[0-9]+\.blob\.core\.windows\.net$/.test(url.hostname)||
  !rawPath||!/^\/actions-results\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_.-]+)*$/.test(rawPath)||
  rawPath!==url.pathname||rawPath.split('/').some(s=>s==='.'||s==='..')||!url.searchParams.get('sig'))fail();
 return url.href;
}
function checkPagination(link,page,total,urlFor){
 const pages=Math.max(1,Math.ceil(total/100));
 const found=new Map();
 if(link){
  if(link.length>8192)fail();
  for(const part of link.split(',')){
   const match=part.trim().match(/^<([^>]+)>; rel="(next|prev|first|last)"$/);
   if(!match||found.has(match[2]))fail();
   const expectedPage={next:page+1,prev:page-1,first:1,last:pages}[match[2]];
   if(expectedPage<1||expectedPage>pages||match[1]!==urlFor(expectedPage))fail();
   if(match[2]==='next'&&page===pages||match[2]==='prev'&&page===1)fail();
   found.set(match[2],match[1]);
  }
 }
 if((page<pages)!==found.has('next')||pages===1&&found.size)fail();
}
function parseWorkflow(file,privateR2){
 if(file?.type!=='file'||file.path!==WORKFLOW_PATH||file.encoding!=='base64'||!positive(file.size)||file.size>65536||!hex(file.sha)||typeof file.content!=='string'||file.content.length>90000)fail();
 const encoded=file.content.replace(/\n/g,'');
 if(!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(encoded))fail();
 const bytes=Buffer.from(encoded,'base64');
 if(bytes.length!==file.size||bytes.toString('base64')!==encoded||createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')!==file.sha)fail();
 const source=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
 const doc=parseDocument(source,{uniqueKeys:true});
 if(doc.errors.length||doc.warnings.length)fail();
 const config=doc.toJS({maxAliasCount:0}),push=config?.on?.push;
 if(!push||!Array.isArray(push.branches)||push.branches.length!==1||push.branches[0]!=='main'||Object.hasOwn(push,'branches-ignore'))fail();
 const input=config?.on?.workflow_dispatch?.inputs?.source_revision;
 if(privateR2&&(input?.required!==true||input.type!=='string'))fail();
 // This checks committed source/event binding; the actual 4C builder must
 // independently qualify exports, configurations, bindings and role authority.
 return sha256(bytes);
}
function parseArchiveInspection(bytes,includeModules){
 if(!includeModules)return JSON.parse(bytes.toString('utf8'));
 const length=bytes.readUInt32LE(0);
 if(!positive(length)||length>INSPECTION_METADATA_LIMIT||length+4>bytes.length)fail();
 let offset=length+4;
 const parsed=JSON.parse(bytes.toString('utf8',4,offset));
 const modules={};
 for(const path of REVIEW_MODULE_PATHS){
  const info=parsed.files[path];
  if(!positive(info?.bytes)||info.bytes>MODULE_LIMIT||offset+info.bytes>bytes.length)fail();
  modules[path]=bytes.subarray(offset,offset+info.bytes);
  offset+=info.bytes;
 }
 if(offset!==bytes.length)fail();
 return {...parsed,modules};
}

function inspectArchive(bytes,signal,mode=[]){
 const includeModules=mode[0]==='--inspect-review-modules';
 const limit=INSPECTION_METADATA_LIMIT+(includeModules?4+REVIEW_MODULE_PATHS.length*MODULE_LIMIT:0);
 return new Promise((resolve,reject)=>{
  const interpreter=process.platform==='win32'?'python':'python3';
  const child=spawn(interpreter,['-I','-B',fileURLToPath(new URL('../scripts/verify-qa-finite-archive.py',import.meta.url)),...mode],{stdio:['pipe','pipe','pipe'],windowsHide:true});
  let size=0,stderrSize=0,failed=false;const parts=[];
  const stop=()=>{failed=true;child.kill('SIGKILL');};
  signal.addEventListener('abort',stop,{once:true});if(signal.aborted)stop();
  child.on('error',()=>{failed=true;reject(Error('Finite package unavailable'));});
  child.stdout.on('data',chunk=>{size+=chunk.length;if(size>limit)stop();else parts.push(chunk);});
  child.stderr.on('data',chunk=>{stderrSize+=chunk.length;if(stderrSize>1024)stop();});
  child.stdin.on('error',stop);
  child.on('close',code=>{
   signal.removeEventListener('abort',stop);
   if(failed||signal.aborted||code!==0||stderrSize||!size){reject(Error('Finite package unavailable'));return;}
   try{resolve(parseArchiveInspection(Buffer.concat(parts,size),includeModules));}catch{reject(Error('Finite package unavailable'));}
  });
  child.stdin.end(bytes);
 });
}

function qualifyPrivateLocator(record,{sourceRevision,sourceTree,workflowHash}){
 const keys=['purpose','sourceRevision','sourceTree','buildWorkflowHash','objectKey','archiveBytes','archiveSha256','manifestHash'];
 if(!record||Object.getPrototypeOf(record)!==Object.prototype||Object.keys(record).length!==keys.length||
    keys.some(k=>!Object.hasOwn(record,k))||record.purpose!=='afw.finite-private-package-locator.v1'||
    record.sourceRevision!==sourceRevision||record.sourceTree!==sourceTree||record.buildWorkflowHash!==workflowHash||
    record.objectKey!==finiteR2PackageKey(sourceRevision)||!positive(record.archiveBytes)||record.archiveBytes>ARCHIVE_LIMIT||
    !hex(record.archiveSha256,64)||!hex(record.manifestHash,64))fail();
 return record;
}

async function readPrivateArchive({sourceRevision,archiveBytes,credential,fetchImpl,now,budget},read=readFiniteR2Package){
 return budget.bounded(async signal=>{
  const response=await read({sourceRevision,archiveBytes,credential,fetchImpl,now,signal});
  return readBody(response,archiveBytes??Number(response.headers.get('content-length')),signal);
 // Match the 15 s signature horizon for this single candidate GET only.
 // The enclosing 30 s archive budget and the parent abort still win.
 },read===readFiniteR2Candidate?15000:STEP_MS);
}

function validateArchiveModules(manifest,files){
 if(!files||Object.keys(files).length!==ROLES.length)fail();
 for(const role of ROLES){
  const descriptor=manifest.modules[role],file=files[role+'/'+descriptor.module.name];
  if(file?.sha256!==descriptor.module.sha256||file.bytes!==descriptor.module.bytes)fail();
  if(Object.hasOwn(historicalRoles,role)){
   const pin=QA_CLOUD_CLOSED_PINS[historicalRoles[role]].module;
   if(descriptor.module.name!==pin.name||descriptor.module.sha256!==pin.sha256||descriptor.module.bytes!==pin.bytes)fail();
  }
 }
}

async function inspectReleaseArchive({archive,sourceRevision,sourceTree,workflowHash,verifyLiveExports=false},budget,candidate=false){
 const mode=verifyLiveExports?['--inspect-review-modules']:[];
 const parsed=await budget.bounded(signal=>inspectArchive(archive,signal,mode));
 const manifest=candidate?qualifyFiniteStagingPackageProfiles({manifest:parsed.manifest}):validateFinitePackageManifest(parsed.manifest);
 const encode=candidate?encodeFiniteStagingPackageLayout:encodeFinitePackageManifest;
 if(encode(manifest)!==parsed.manifestText||manifest.sourceRevision!==sourceRevision||
    manifest.sourceTree!==sourceTree||manifest.buildWorkflowHash!==workflowHash)fail();
 validateArchiveModules(manifest,parsed.files);
 if(verifyLiveExports)await budget.bounded(async()=>{
  const {readArchivedExports}=await import('../scripts/read-finite-module-exports.mjs');
  await Promise.all(REVIEW_MODULE_PATHS.map(async path=>{
   const role=path.split('/')[0];
   const expected=manifest.modules[role].module.exports;
   const actual=await readArchivedExports(parsed.modules[path],path);
   if(actual.length!==expected.length||actual.some((name,index)=>name!==expected[index]))fail();
  }));
 });
 budget.check();
 return manifest;
}

async function verifyArchive({archive,sourceRevision,sourceTree,workflowHash,
 expectedArchiveSha256,now=Date.now,signal,credential,fetchImpl=fetch,expectedQaLive}={},candidate=false,fromR2=false,retainCandidateLayout=false){
 let budget;
 try{
  if((fromR2?archive!==undefined||typeof credential!=='string'||!credential:
     !Buffer.isBuffer(archive)||!positive(archive.length)||archive.length>ARCHIVE_LIMIT)||
     !hex(sourceRevision)||!hex(sourceTree)||!hex(workflowHash,64)||!hex(expectedArchiveSha256,64))fail();
  const qa=expectedQaLive===undefined?undefined:finiteData(expectedQaLive);
  if(qa!==undefined&&!candidate)fail();
  budget=createBudget(now,signal);budget.check();
  // The caller can reuse or mutate its buffer after starting this verification.
  const bytes=fromR2?
   await readPrivateArchive({sourceRevision,credential,fetchImpl,now,budget},readFiniteR2Candidate):
   Buffer.from(archive);
  const archiveSha256=sha256(bytes);
  if(archiveSha256!==expectedArchiveSha256)fail();
  const manifest=await inspectReleaseArchive({archive:bytes,sourceRevision,sourceTree,workflowHash,verifyLiveExports:true},budget,candidate);
  if(qa!==undefined&&bootstrapCanonical(qa)!==bootstrapCanonical(manifest.modules.qaLive))fail();
  if(!candidate)qualifyFiniteSourcePackageProfiles({manifest});
  budget.check();
  return Object.freeze({
   purpose:candidate?'afw.finite-candidate-archive-review.v1':'afw.finite-release-archive-review.v1',
   status:candidate?'verified_candidate_archive':'verified_archive',
   sourceRevision,sourceTree,buildWorkflowHash:workflowHash,archiveBytes:bytes.length,archiveSha256,
   ...(candidate?retainCandidateLayout?{manifest}:{}:{manifestHash:hashFinitePackageManifest(manifest)}),nativeQualificationRequired:true,
   authorizesDeployment:false,operationalReadiness:false});
 }catch{fail();}finally{budget?.close();}
}

/** Validate an independently pinned release ZIP without access to R2. */
export function verifyFiniteReleaseArchive(options){return verifyArchive(options);}
/** Review the compiler layout while its native qualification flag is false. */
export function verifyFiniteCandidateArchive(options){return verifyArchive(options,true);}
/** Verify the exact draft key with a signed GET. This never reads the final package key. */
export function verifyFiniteR2CandidateArchive(options){return verifyArchive(options,true,true);}
/** Fixed candidate ZIP and staging manifest for the QA seed issuer. */
export function readFiniteR2CandidateSeedLayout(options){return verifyArchive(options,true,true,true);}

/** Producer for the small public locator. Only a qualified private release
 * manifest may leave a locator for the main seed issuer. */
export async function createFinitePrivateR2Locator({sourceRevision,sourceTree,workflowHash,credential,fetchImpl=fetch,now=Date.now,signal}={}){
 let budget;
 try{
  if(!hex(sourceRevision)||!hex(sourceTree)||!hex(workflowHash,64))fail();
  budget=createBudget(now,signal);
  const archive=await readPrivateArchive({sourceRevision,credential,fetchImpl,now,budget});
  const manifest=await inspectReleaseArchive({archive,sourceRevision,sourceTree,workflowHash},budget);
  qualifyFiniteSourcePackage({manifest});budget.check();
  return Object.freeze({purpose:'afw.finite-private-package-locator.v1',sourceRevision,sourceTree,
   buildWorkflowHash:workflowHash,objectKey:finiteR2PackageKey(sourceRevision),archiveBytes:archive.length,
   archiveSha256:sha256(archive),manifestHash:hashFinitePackageManifest(manifest)});
 }catch{fail();}finally{budget?.close();}
}

/** Read back a preserved draft without creating release authority. */
export async function verifyFinitePrivateR2Draft({sourceRevision,sourceTree,archiveBytes,archiveSha256,credential,fetchImpl=fetch,now=Date.now,signal}={}){
 let budget;
 try{
  if(!hex(sourceRevision)||!hex(sourceTree)||!positive(archiveBytes)||archiveBytes>ARCHIVE_LIMIT||!hex(archiveSha256,64))fail();
  budget=createBudget(now,signal);
  const archive=await readPrivateArchive({sourceRevision,archiveBytes,credential,fetchImpl,now,budget},readFiniteR2Bundle);
  if(archive.length!==archiveBytes||sha256(archive)!==archiveSha256)fail();
  const {manifest:m,files}=await budget.bounded(s=>inspectArchive(archive,s,['--private-draft-readback']));
  if(m.sourceRevision!==sourceRevision||m.sourceTree!==sourceTree||m.moduleCount!==ROLES.length||
     m.completePackage!==false||m.operationalReadiness!==false||Object.keys(files).length!==ROLES.length)fail();
  for(const [role,key] of Object.entries(historicalRoles)){
   const pin=QA_CLOUD_CLOSED_PINS[key].module,file=files[role+'/'+pin.name];
   if(file?.sha256!==pin.sha256||file.bytes!==pin.bytes)fail();
  }
  budget.check();
  return Object.freeze({purpose:m.purpose,sourceRevision,sourceTree,archiveSha256,archiveBytes,
   moduleCount:m.moduleCount,completePackage:false,authorizesDeployment:false,operationalReadiness:false});
 }catch{fail();}finally{budget?.close();}
}

/** Resolve one fixed source package from primary GitHub facts, with no authority
 * to use it live. A missing future workflow/artifact is simply unavailable. */
export async function resolveFiniteNativePackage(options={}){
 let budget;
 try{
  if(!options||typeof options!=='object'||Object.keys(options).some(k=>!['sourceRevision','githubToken','r2Credential','fetchImpl','now','signal'].includes(k)))fail();
  const {sourceRevision,githubToken,r2Credential,fetchImpl=fetch,now=Date.now,signal}=options;
  const privateR2=Object.hasOwn(options,'r2Credential');
  if(!hex(sourceRevision)||!isQaGithubBearerTransportValue(githubToken)||typeof fetchImpl!=='function'||typeof now!=='function'||
     privateR2&&(typeof r2Credential!=='string'||r2Credential.length<1||r2Credential.length>8192))fail();
  budget=createBudget(now,signal);
  async function request(url,{archive=false,redirect=false,anonymous=false}={}){
   return budget.bounded(async requestSignal=>{
    const headers={Accept:archive?'application/octet-stream':'application/vnd.github+json'};
    if(!anonymous){headers.Authorization='Bearer '+githubToken;headers['X-GitHub-Api-Version']='2022-11-28';}
    const response=await fetchImpl(url,{method:'GET',headers,redirect:'manual',credentials:'omit',referrerPolicy:'no-referrer',signal:requestSignal});
    if(requestSignal.aborted||response.headers.get('retry-after')!==null||response.headers.get('x-ratelimit-remaining')==='0')fail();
    if(redirect){
     if(response.status!==302)fail();
     const target=safeRedirect(response.headers.get('location'));
     response.body?.cancel().catch(()=>{});
     return target;
    }
    if(response.status!==200)fail();
    const content=await readBody(response,archive?(privateR2?65536:ARCHIVE_LIMIT):JSON_LIMIT,requestSignal);
    if(archive)return content;
    return {value:JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(content)),link:response.headers.get('link')};
   });
  }
  const json=async url=>(await request(url)).value;
  const commits=new Map();
  async function tree(revision){
   if(!commits.has(revision)){
    const primary=await json(API+'/git/commits/'+revision);
    if(primary?.sha!==revision||!hex(primary.tree?.sha))fail();
    commits.set(revision,primary.tree.sha);
   }
   return commits.get(revision);
  }
  const sourceTree=await tree(sourceRevision);
  const workflowHash=parseWorkflow(await json(API+'/contents/'+WORKFLOW_PATH+'?ref='+sourceRevision),privateR2);
  const event=privateR2?'workflow_dispatch':'push';
  const workflow=await json(WORKFLOW_API);
  if(!positive(workflow?.id)||workflow.path!==WORKFLOW_PATH||workflow.state!=='active')fail();
  const runURL=page=>WORKFLOW_API+'/runs?head_sha='+sourceRevision+'&branch=main&event='+event+'&status=success&per_page=100&page='+page;
  let total,all=[];const seen=new Set();
  for(let page=1;page<=2;page++){
   const {value,link}=await request(runURL(page));
   if(!Number.isSafeInteger(value?.total_count)||value.total_count<0||value.total_count>200||!Array.isArray(value.workflow_runs))fail();
   if(total===undefined)total=value.total_count;
   if(value.total_count!==total||value.workflow_runs.length!==Math.min(100,total-(page-1)*100))fail();
   checkPagination(link,page,total,runURL);
   for(const run of value.workflow_runs){if(!positive(run?.id)||seen.has(run.id))fail();seen.add(run.id);}
   all=all.concat(value.workflow_runs);
   if(all.length===total)break;
  }
  if(all.length!==total)fail();
  const eligible=all.filter(r=>r.workflow_id===workflow.id&&r.path===WORKFLOW_PATH&&r.head_sha===sourceRevision&&r.head_branch==='main'&&r.event===event&&r.status==='completed'&&r.conclusion==='success'&&r.run_attempt===1&&sameRepository(r.repository)&&sameRepository(r.head_repository));
  if(eligible.length!==1)fail();
  const run=eligible[0],artifactName='afw-finite-native-package-'+sourceRevision;
  const {value:listing,link}=await request(API+'/actions/runs/'+run.id+'/artifacts?per_page=100&page=1');
  if(link||!Number.isSafeInteger(listing?.total_count)||listing.total_count<0||listing.total_count>100||!Array.isArray(listing.artifacts)||listing.artifacts.length!==listing.total_count)fail();
  const artifactIDs=new Set();
  for(const a of listing.artifacts){if(!positive(a?.id)||artifactIDs.has(a.id))fail();artifactIDs.add(a.id);}
  const matches=listing.artifacts.filter(a=>a.name===artifactName);
  if(matches.length!==1)fail();
  const artifact=matches[0],ar=artifact.workflow_run,expiry=Date.parse(artifact.expires_at);
  if(artifact.expired!==false||!Number.isSafeInteger(expiry)||expiry<=budget.check()||!positive(artifact.size_in_bytes)||artifact.size_in_bytes>(privateR2?65536:ARCHIVE_LIMIT)||
   typeof artifact.digest!=='string'||!/^sha256:[a-f0-9]{64}$/.test(artifact.digest)||
   ar?.id!==run.id||ar.repository_id!==REPOSITORY_ID||ar.head_repository_id!==REPOSITORY_ID||ar.head_sha!==sourceRevision||ar.head_branch!=='main')fail();
  const target=await request(API+'/actions/artifacts/'+artifact.id+'/zip',{redirect:true,archive:true});
  const carrier=await request(target,{archive:true,anonymous:true});
  if(carrier.length!==artifact.size_in_bytes||'sha256:'+sha256(carrier)!==artifact.digest)fail();
  let archive=carrier,locator;
  if(privateR2){
   locator=qualifyPrivateLocator(await budget.bounded(childSignal=>inspectArchive(carrier,childSignal,['--private-locator'])),
    {sourceRevision,sourceTree,workflowHash});
   archive=await readPrivateArchive({sourceRevision,archiveBytes:locator.archiveBytes,credential:r2Credential,
    fetchImpl,now,budget});
   if(archive.length!==locator.archiveBytes||sha256(archive)!==locator.archiveSha256)fail();
  }
  const parsed=await budget.bounded(childSignal=>inspectArchive(archive,childSignal));
  const manifest=validateFinitePackageManifest(parsed.manifest);
  if(encodeFinitePackageManifest(manifest)!==parsed.manifestText||manifest.sourceRevision!==sourceRevision||manifest.sourceTree!==sourceTree||manifest.buildWorkflowHash!==workflowHash)fail();
  const manifestHash=hashFinitePackageManifest(manifest);
  if(locator&&locator.manifestHash!==manifestHash)fail();
  validateArchiveModules(manifest,parsed.files);
  const receipts=new Set();
  for(const role of ROLES){
   const descriptor=manifest.modules[role];
   const provenance=descriptor.provenance;
   if(provenance.kind==='compiled-source.v1'){
    if(provenance.sourceTree!==await tree(provenance.sourceRevision))fail();
   }else{
    if(!receipts.has(provenance.receiptPath)){
     const receipt=await json(API+'/contents/'+provenance.receiptPath+'?ref='+sourceRevision);
     finiteSourceFile(receipt,provenance.receiptPath);
     if(receipt.sha!==provenance.receiptBlobSha)fail();receipts.add(provenance.receiptPath);
    }
    if(provenance.kind==='historical-source-pin.v1'){
     const path='scripts/mcp-confirmation-frozen-artifact.json',receipt=finiteSourceFile(await json(API+'/contents/'+path+'?ref='+sourceRevision),path),frozen=JSON.parse(receipt.text);
     if(frozen.baseVersionId!==provenance.versionId||frozen.sourceRevision!==provenance.sourceRevision||frozen.sourceTree!==provenance.sourceTree||frozen.workerHash!==descriptor.module.sha256||frozen.workerBytes!==descriptor.module.bytes||provenance.sourceTree!==await tree(provenance.sourceRevision))fail();
    }
   }
  }
  budget.check();
  return Object.freeze({build:Object.freeze({workflowPath:WORKFLOW_PATH,runId:run.id,attempt:1,artifactId:artifact.id,artifactName,artifactDigest:artifact.digest,manifestHash}),manifest});
 }catch{fail();}finally{budget?.close();}
}
