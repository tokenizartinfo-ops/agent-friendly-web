import {publicationFailure} from './mcp-qa-publication-diagnostic.mjs';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {finiteSeedWire} from './mcp-qa-finite-seed-wire.mjs';
import {finiteCfEnvelope} from './mcp-qa-finite-custody.mjs';
import {verifyFinitePreEntryEvidence} from '../scripts/verify-finite-pre-entry-evidence.mjs';
const GH='https://api.github.com/repos/tokenizartinfo-ops/agent-friendly-web';
const CF='https://api.cloudflare.com/client/v4',ROOT='/accounts/85d0d5dadac3341a564f22ce885e9eec';
const fail=()=>{throw Error('Finite primary pre-entry evidence unavailable');};
const positive=v=>Number.isSafeInteger(v)&&v>0;
const uuid=v=>typeof v==='string'&&/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(v);
async function within(signal,work){
 if(signal.aborted)fail();let stop;
 const aborted=new Promise((_,reject)=>{stop=()=>reject(Error('Finite evidence read stopped'));signal.addEventListener('abort',stop,{once:true});});
 try{return await Promise.race([Promise.resolve().then(work),aborted]);}
 finally{signal.removeEventListener('abort',stop);}
}
async function body(response,signal,cap){
 const length=response.headers.get('content-length');
 if(!response.body||length!==null&&(!/^[1-9][0-9]*$/.test(length)||Number(length)>cap))fail();
 const reader=response.body.getReader(),chunks=[];let size=0;
 const stop=()=>{void reader.cancel().catch(()=>{});};signal.addEventListener('abort',stop,{once:true});
 try{for(;;){if(signal.aborted)fail();const x=await reader.read();if(signal.aborted)fail();if(x.done)break;
  if(!(x.value instanceof Uint8Array)||(size+=x.value.length)>cap)fail();chunks.push(x.value);}
  if(length!==null&&size!==Number(length))fail();return Buffer.concat(chunks,size);
 }finally{signal.removeEventListener('abort',stop);void reader.cancel().catch(()=>{});}
}
function redirect(raw){
 if(typeof raw!=='string'||raw.length>8192||/[^\x21-\x7e]/.test(raw)||raw.includes('\\'))fail();
 const u=new URL(raw),path=raw.match(/^https:\/\/[^/?#]+([^?#]*)/)?.[1];
 if(u.protocol!=='https:'||u.username||u.password||u.port||u.hash||
  !/^productionresultssa[0-9]+\.blob\.core\.windows\.net$/.test(u.hostname)||
  !path||!/^\/actions-results\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_.-]+)*$/.test(path)||path!==u.pathname||!u.searchParams.get('sig'))fail();
 return u.href;
}
function parse(bytes,name,signal){
 return new Promise((resolve,reject)=>{
  const child=spawn(process.platform==='win32'?'python':'python3',['-I','-B',fileURLToPath(new URL('../scripts/read-finite-evidence-artifact.py',import.meta.url)),name],
   {stdio:['pipe','pipe','pipe'],windowsHide:true,env:{PATH:process.env.PATH,LANG:'C.UTF-8'}});
  let size=0,errors=0;const chunks=[];const stop=()=>child.kill('SIGKILL');signal.addEventListener('abort',stop,{once:true});
  child.on('error',reject);child.stdin.on('error',()=>{});
  child.stdout.on('data',x=>{if((size+=x.length)>262144)stop();else chunks.push(x);});child.stderr.on('data',x=>{errors+=x.length;if(errors>1024)stop();});
  child.on('close',code=>{signal.removeEventListener('abort',stop);if(signal.aborted||code!==0||errors||!size)return reject(Error('Finite evidence artifact unavailable'));
   try{resolve(JSON.parse(Buffer.concat(chunks,size).toString('utf8')));}catch{reject(Error('Finite evidence artifact unavailable'));}});
  if(signal.aborted)stop();else child.stdin.end(bytes);
 });
}
/** Normal issuer path retrieves records itself. No evidence DTO, URL, artifact
 * ID, primary response or callback can replace these fixed primary reads. */
export async function readFiniteCandidatePreEntryPrimary({sourceRevision,draftRunId,custodyRunId,githubToken,credential,
 fetchImpl=fetch,now=Date.now,signal,check}={}){
 let gh,cf,stage='primary';
 try{
  if(!/^[a-f0-9]{40}$/.test(sourceRevision)||!positive(draftRunId)||!positive(custodyRunId)||draftRunId===custodyRunId||typeof check!=='function')fail();
  const common={fetchImpl,now,signal,check,duration:30000,limit:2097152,requests:16};
  gh=finiteSeedWire({...common,credential:githubToken,origin:GH});cf=finiteSeedWire({...common,credential,origin:CF});
  const get=async path=>{check();const v=await gh.request(path);check();return v.value;};
  const getCf=async path=>{check();const v=await cf.request(ROOT+path);check();return finiteCfEnvelope(v.value);};
  async function artifact(runId,prefix,name){
   const listing=await get('/actions/runs/'+runId+'/artifacts?per_page=100&page=1');
   if(!Array.isArray(listing.artifacts)||listing.total_count!==listing.artifacts.length||listing.artifacts.length>100)fail();
   const found=listing.artifacts.filter(x=>x.name===prefix+runId+'-1');if(found.length!==1)fail();const a=found[0];
   if(!positive(a.id)||a.expired!==false||!Number.isSafeInteger(Date.parse(a.expires_at))||Date.parse(a.expires_at)<=now()||
      !positive(a.size_in_bytes)||a.size_in_bytes>1048576||!/^sha256:[a-f0-9]{64}$/.test(a.digest)||
      a.workflow_run?.id!==runId||a.workflow_run.head_sha!==sourceRevision||a.workflow_run.repository_id!==1347578006||a.workflow_run.head_repository_id!==1347578006)fail();
   const bounded=AbortSignal.any([signal,AbortSignal.timeout(5000)]);
   return within(bounded,async()=>{
   const r=await fetchImpl(GH+'/actions/artifacts/'+a.id+'/zip',{method:'GET',redirect:'manual',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:bounded,
    headers:{Authorization:'Bearer '+githubToken,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}});check();
   if(!(r instanceof Response)||r.status!==302||r.redirected)fail();const target=redirect(r.headers.get('location'));void r.body?.cancel().catch(()=>{});
   const zipped=await fetchImpl(target,{method:'GET',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:bounded});check();
   if(!(zipped instanceof Response)||zipped.status!==200||zipped.redirected)fail();
   const bytes=await body(zipped,bounded,1048576);check();
   if(createHash('sha256').update(bytes).digest('hex')!==a.digest.slice(7))fail();
   const value=await parse(bytes,name,bounded);check();return value;
   });
  }
  // Sibling reads can finish out of order. Classify the rejected promise itself.
  const classified=(label,read)=>read.catch(error=>{throw publicationFailure(label,error);});
  stage='github_records';
  const [source,draftRun,custodyRun,draft,custody]=await Promise.all([
   get('/git/commits/'+sourceRevision),get('/actions/runs/'+draftRunId),get('/actions/runs/'+custodyRunId),
   classified('github_artifact',artifact(draftRunId,'afw-finite-private-draft-','afw-finite-private-draft-result.json')),
   classified('github_artifact',artifact(custodyRunId,'afw-qa-closed-custody-','afw-qa-closed-custody-result.json'))]);
  check();
  if(!positive(Number(custody.commentId))||!/^afw-qa-custody-[a-f0-9]{64}$/.test(custody.workflowInstanceId)||!uuid(custody.restorationDeploymentId))fail();
  const [comment,primary,restoration]=await Promise.all([get('/issues/comments/'+custody.commentId),
   classified('cloudflare_records',getCf('/workflows/afw-own-qa-private-bootstrap/instances/'+custody.workflowInstanceId)),
   classified('cloudflare_records',getCf('/workers/scripts/agent-friendly-web-independent-closure-qa/deployments/'+custody.restorationDeploymentId))]);
  stage='receipt_match';
  if(primary.instanceId!==undefined&&primary.instanceId!==custody.workflowInstanceId)fail();
  const evidence={source,draftRun,custodyRun,comment,draft,custody,primary:{...primary,instanceId:custody.workflowInstanceId},restoration};
  const matched=verifyFinitePreEntryEvidence(evidence);check();
  if(matched.sourceRevision!==sourceRevision||matched.draftRunId!==draftRunId||matched.custodyRunId!==custodyRunId)fail();
  return evidence;
 }catch(error){throw publicationFailure(stage,error);}finally{gh?.close();cf?.close();}
}
