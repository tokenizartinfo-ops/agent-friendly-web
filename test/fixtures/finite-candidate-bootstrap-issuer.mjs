import {QA_CLOUD_CLOSED_PINS as archivedPins} from '../../lib/mcp-qa-cloud-closed-pins.mjs';
import {build} from 'esbuild';
import {readFile,mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash,randomUUID} from 'node:crypto';
import {AFW_FIXED_WORKFLOWS} from '../../lib/mcp-fixed-terminal-workflows.mjs';
import {buildFinitePolicyOrigin} from '../../lib/mcp-qa-finite-policy-origin.mjs';
import {seedFile} from './finite-seed-primary.mjs';
import {bootstrapWorld,GH,CF} from './finite-bootstrap-world.mjs';
import {finiteR2TestUrl} from './finite-package-resolver.mjs';
import {HISTORICAL_CLOSED_BINDINGS} from '../../lib/mcp-qa-finite-closed-bindings.mjs';
import {QA_CLOUD_CLOSED_PINS} from '../../lib/mcp-qa-cloud-runtime-pins.mjs';
const hash=x=>createHash('sha256').update(x).digest('hex');
export function candidateSeedFixtureBindings(version){
 const rows=version.bindings.map(b=>({
  ...b.name.startsWith('AFW_')&&b.name.endsWith('_ENABLED')?{enabled:false}:{},
  name:b.name,type:b.type,
 })).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0);
 return {...HISTORICAL_CLOSED_BINDINGS,qaClosed:hash('afw.finite-public-bindings.v1\n'+JSON.stringify(rows))};
}
const setupWorkflow=AFW_FIXED_WORKFLOWS.find(x=>x.className==='PrivateQaBootstrap');
const setupPath='/workflows/'+setupWorkflow.name;
const stamp=n=>new Date(n).toISOString();
const setupVersion='00000000-0000-4000-8000-000000000007';
const missing={success:false,messages:[],errors:[{code:10400,message:'workflows.api.error.instance.not_found'}],result:null};
function completedSetup({instanceId,params,material,at}){
 const {intentId,sourceRevision}=params,{seed,primaryEvidence,seedHash}=material;
 const {versionId:qaVersionId}=seed.qaPublication.qaLive,{T0}=primaryEvidence;
 const canary=seed.manifest.modules.canaryLive;
 const queuedAt=at-300,startedAt=at-250;
 const origin=buildFinitePolicyOrigin({setupInstanceId:instanceId,sourceRevision,qaVersionId,eventTimestamp:queuedAt,queuedAt,startedAt,T0},params,startedAt+5);
 const uuid=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
 const receipt={purpose:'afw.finite-policy-installed.v1',intentId,sourceRevision,setupInstanceId:instanceId,qaVersionId,
  seedHash,contextHash:'f'.repeat(64),baselineVersionId:uuid(3),baselineDeploymentId:uuid(4),versionId:uuid(5),deploymentId:uuid(6),
  moduleHash:canary.module.sha256,publicStaticHash:canary.publicStatic.configurationHash,activationHash:'1'.repeat(64),
  restorationHash:'2'.repeat(64),bindingsHash:'3'.repeat(64),installedAt:at-100};
 const canonical=value=>JSON.stringify(value,(_,item)=>item&&typeof item==='object'&&!Array.isArray(item)
  ?Object.fromEntries(Object.entries(item).sort(([a],[b])=>a<b?-1:a>b?1:0)):item);
 receipt.receiptHash=hash(receipt.purpose+'\n'+canonical(receipt));
 const output=JSON.stringify({status:'installed',receipt});
 const step=(name,start,end,stepOutput)=>({name,type:'step',start:stamp(start),end:stamp(end),output:stepOutput,attempts:[{success:true}],success:true});
 const instance={status:'complete',success:true,versionId:setupVersion,queued:stamp(queuedAt),start:stamp(startedAt),end:stamp(at-50),
  params,output,step_count:2,steps:[step('finite-private-policy-origin-1',startedAt,startedAt+10,JSON.stringify(origin)),
   step('finite-private-policy-setup',startedAt+20,at-70,output)]};
 return {instance,canary:{deployments:[{id:receipt.deploymentId,strategy:'percentage',versions:[{version_id:receipt.versionId,percentage:100}]}]}};
}
function zip(name,value){
 const p=spawnSync(process.platform==='win32'?'python':'python3',['-I','-B','-c','import sys,zipfile,io; b=io.BytesIO(); z=zipfile.ZipFile(b,"w"); z.writestr(sys.argv[1],sys.stdin.buffer.read()); z.close(); sys.stdout.buffer.write(b.getvalue())',name],
  {input:JSON.stringify(value),maxBuffer:1048576,timeout:5000});
 if(p.status!==0)throw Error('SYN artifact assembly failed');return p.stdout;
}
/** Explicit synthetic compiler/pins; production primary retrieval and issuer
 * remain intact, as do ZIP parsing, evidence, signed URL and command guards. */
export async function candidateBootstrapIssuerFixture(staging,archive,evidence,pinsOverride,closedVersion){
 const w=await bootstrapWorld(staging);w.issuer();staging.bootstrapSource=w.expected;
 const pins=structuredClone(QA_CLOUD_CLOSED_PINS),old=Buffer.from("throw new Error('ARCHIVE_MUST_NEVER_EXECUTE');\n");
 for(const [key,p]of Object.entries(pins))p.module={name:key==='qaClosed'?'closed-rollback.mjs':'index.mjs',sha256:hash(old),bytes:old.length};
 if(pinsOverride)Object.assign(pins,structuredClone(pinsOverride));
 w.comment.body='/afw-qa-finite-bootstrap v2 '+staging.sourceRevision+' '+hash(archive)+' '+evidence.draftRun.id+' '+evidence.custodyRun.id;
 const r2=new URL(finiteR2TestUrl(staging.sourceRevision,Date.now()));r2.pathname='/finite-candidates-v1/'+staging.sourceRevision+'.zip';
 const receipts=new Map(),artifacts=new Map();
 for(const [id,prefix,name,value]of [[evidence.draftRun.id,'afw-finite-private-draft-','afw-finite-private-draft-result.json',evidence.draft],
  [evidence.custodyRun.id,'afw-qa-closed-custody-','afw-qa-closed-custody-result.json',evidence.custody]]){
  const bytes=zip(name,value),artifactId=id+1000,target='https://productionresultssa1.blob.core.windows.net/actions-results/fixture/'+artifactId+'.zip?sig=SYN';
  artifacts.set(artifactId,{bytes,target});receipts.set('/actions/runs/'+id+'/artifacts?per_page=100&page=1',{total_count:1,artifacts:[{
   id:artifactId,name:prefix+id+'-1',expired:false,expires_at:new Date(Date.now()+3600000).toISOString(),size_in_bytes:bytes.length,digest:'sha256:'+hash(bytes),
   workflow_run:{id,head_sha:staging.sourceRevision,repository_id:1347578006,head_repository_id:1347578006}}]});
 }
 for(const run of [evidence.draftRun,evidence.custodyRun])w.map.set('/actions/runs/'+run.id,run);
 w.map.set('/git/commits/'+staging.sourceRevision,evidence.source);
 w.map.set('/issues/comments/'+evidence.comment.id,evidence.comment);
 const dir=await mkdtemp(join(tmpdir(),'afw-candidate-entry-')),eventPath=join(dir,'event.json');await writeFile(eventPath,JSON.stringify(w.event));
 const credentialReceipt=JSON.parse(await readFile('scripts/mcp-qa-finite-custody-receipt.json','utf8'));credentialReceipt.expiresAt=new Date(Date.now()+86400000).toISOString();
 const bundled=await build({stdin:{contents:"export * from './scripts/run-qa-finite-bootstrap.mjs';export * from './scripts/run-qa-finite-trial-finalizer.mjs';export * from './lib/mcp-qa-finite-seed-http.mjs';export * from './lib/mcp-qa-finite-bootstrap-admission.mjs';export * from './lib/mcp-qa-finite-bootstrap-issuer.mjs';",resolveDir:process.cwd()},
  bundle:true,write:false,platform:'node',format:'esm',external:['node:*'],define:{'import.meta.url':JSON.stringify(pathToFileURL(resolve('lib/mcp-qa-finite-bootstrap-issuer.mjs')).href)},
  banner:{js:"import {createRequire as cr} from 'node:module';const require=cr(process.cwd()+'/package.json');"},plugins:[{name:'SYN-candidate-primary-world',setup(b){
   b.onResolve({filter:/\/read-finite-module-exports\.mjs$/},a=>({path:pathToFileURL(resolve(a.resolveDir,a.path)).href,external:true}));
   b.onLoad({filter:/build-finite-native-package\.mjs$/},()=>({contents:'export async function compileFiniteNativeStaging(){const s='+JSON.stringify(staging)+';s.files["qaLive/index.mjs"]=Buffer.from('+JSON.stringify([...staging.files['qaLive/index.mjs']])+');return s;}',loader:'js'}));
   if(closedVersion)b.onLoad({filter:/mcp-qa-finite-closed-bindings\.mjs$/},()=>({contents:'export const HISTORICAL_CLOSED_BINDINGS='+JSON.stringify(candidateSeedFixtureBindings(closedVersion)),loader:'js'}));
   b.onLoad({filter:/mcp-qa-cloud-(?:closed|runtime)-pins\.mjs$/},({path})=>({contents:'export const QA_CLOUD_CLOSED_PINS='+JSON.stringify(path.endsWith('cloud-closed-pins.mjs')?{...pins,qaClosed:{...pins.qaClosed,id:archivedPins.qaClosed.id},canary:{...pins.canary,id:archivedPins.canary.id}}:pins),loader:'js'}));
   b.onLoad({filter:/mcp-qa-finite-custody-receipt\.json$/},()=>({contents:JSON.stringify(credentialReceipt),loader:'json'}));
   for(const [file,needle,replacement]of [
    ['mcp-qa-finite-package.mjs',"fileURLToPath(new URL('../scripts/verify-qa-finite-archive.py',import.meta.url))",JSON.stringify(resolve('scripts/verify-qa-finite-archive.py'))],
    ['mcp-qa-finite-pre-entry-primary.mjs',"fileURLToPath(new URL('../scripts/read-finite-evidence-artifact.py',import.meta.url))",JSON.stringify(resolve('scripts/read-finite-evidence-artifact.py'))]])
    b.onLoad({filter:new RegExp(file.replaceAll('.','\\.')+'$')},async a=>({contents:(await readFile(a.path,'utf8')).replace(needle,replacement),loader:'js'}));
  }}]});
 const originalFetch=globalThis.fetch,saved={...process.env},calls=[],claims=new Set(),state={claimPosts:0,tagPosts:0,refPosts:0,r2Reads:0,mode:'normal'};
 const response=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{'content-type':'application/json',date:new Date(state.now?.()??Date.now()).toUTCString()}});
 globalThis.fetch=async(url,init)=>{
  calls.push({url,method:init.method});
  if(url===r2.href){state.r2Reads++;return new Response(archive,{headers:{'content-type':'application/zip','content-length':String(archive.length)}});}
  for(const {target,bytes}of artifacts.values())if(url===target){if(init.headers?.Authorization)throw Error('SYN credential leak');return new Response(bytes);}
  if(url.startsWith(GH)){
   const p=url.slice(GH.length);
   if(init.method==='POST'){
    const b=JSON.parse(init.body);
    if(state.seed){
     if(p==='/git/refs'&&b.ref.startsWith('refs/tags/afw-finite-qa-preparation-dispatch/')){
      state.dispatches.push('reserve');
      const value={ref:b.ref,object:{type:'commit',sha:b.sha}};
      w.map.set('/git/ref/'+b.ref.slice(5),value);
      if(state.mode==='late-claim')state.advance(50000);
      if(state.mode==='dispatch-claim-lost')throw Error('SYN dispatch claim ACK lost');
      return response(value,201);
     }
     if(p==='/git/tags'){state.seedTags++;const value={...b,sha:'e'.repeat(40),object:{sha:b.object,type:b.type}};w.map.set('/git/tags/'+value.sha,value);return response(value,201);}
     if(p==='/git/refs'&&b.ref.startsWith('refs/tags/afw-finite-qa-candidate-seed-claim/')){
      state.seedClaims++;if(claims.has(b.ref))return response({},422);
      claims.add(b.ref);const value={ref:b.ref,object:{type:'commit',sha:b.sha}};w.map.set('/git/ref/'+b.ref.slice(5),value);
      if(state.mode==='seed-claim-lost')throw Error('SYN seed claim ACK lost');
      return response(value,201);
     }
     if(p==='/git/refs'&&b.ref.startsWith('refs/tags/afw-finite-observer-create/')){
      state.seedRefs++;const value={ref:b.ref,object:{type:'tag',sha:b.sha}};w.map.set('/git/ref/'+b.ref.slice(5),value);return response(value,201);
     }
     throw Error('SYN unexpected seed POST');
    }
    if(p==='/git/refs'&&b.ref.startsWith('refs/tags/afw-finite-bootstrap-claim/')){
     state.claimPosts++;if(claims.has(b.ref))return response({message:'already exists'},422);
     claims.add(b.ref);const v={ref:b.ref,object:{type:'commit',sha:b.sha}};w.map.set('/git/ref/'+b.ref.slice(5),v);
     if(state.mode==='claim-lost')throw Error('SYN claim ACK lost');return response(v,201);
    }
    if(p==='/git/tags'){state.tagPosts++;const v={...b,sha:w.tagSha,object:{sha:b.object,type:b.type}};w.map.set('/git/tags/'+w.tagSha,v);return response(v,201);}
    if(p==='/git/refs'){state.refPosts++;const v={ref:b.ref,object:{type:'tag',sha:b.sha}};w.map.set(w.refPath,v);return response(v,201);}
    throw Error('SYN unexpected POST');
   }
   const match=/^\/actions\/artifacts\/([0-9]+)\/zip$/.exec(p);
   if(match){
    if(init.headers?.Accept!=='application/vnd.github+json')return response({message:'Unsupported Accept header'},415);
    return new Response(null,{status:302,headers:{location:artifacts.get(Number(match[1])).target}});
   }
   if(receipts.has(p)){
    const v=structuredClone(receipts.get(p));
    if(state.mode==='artifact-digest')v.artifacts[0].digest='sha256:'+'0'.repeat(64);
    if(state.mode==='artifact-expired')v.artifacts[0].expired=true;
    if(state.mode==='artifact-revision')v.artifacts[0].workflow_run.head_sha='0'.repeat(40);
    return response(v);
   }
   if((p===w.refPath||state.seed&&p.startsWith('/git/ref/tags/afw-finite-'))&&!w.map.has(p))return response({message:'Not Found'},404);
   if(state.mode==='late-observer'&&state.setup&&p.startsWith('/git/ref/tags/afw-finite-qa-preparation-dispatch/'))state.advance(70000);
   return response(await w.get(p));
  }
  if(url.startsWith(CF)){
   const p=url.slice(CF.length);
   if(state.dispatches){
    if(p===setupPath+'/instances'&&init.method==='POST'){
     const {instance_id:instanceId,params:raw}=JSON.parse(init.body),params=JSON.parse(raw);
     state.dispatches.push(params.operation);
     if(params.operation==='finite_private_policy_setup'){
      const setup=completedSetup({instanceId,params,material:state.material,at:state.now()});
      state.setup=setup;
      state.instances.set(instanceId,{...setup.instance,params:raw});
      if(state.mode==='setup-ack-lost')throw Error('SYN setup ACK lost');
      if(state.mode==='setup-invalid')setup.instance.steps[1].success=false;
     }else if(params.operation==='finite_cleanup_observer'){
      state.instances.set(instanceId,{status:'running',versionId:setupVersion,params:raw,queued:stamp(state.now()),steps:[],step_count:0});
     }else throw Error('SYN unexpected workflow');
     return response({success:true,errors:[],messages:[],result:{id:instanceId}},201);
    }
    if(p.startsWith(setupPath+'/instances/')&&init.method==='GET'){
     const instance=state.instances.get(p.split('/').at(-1));
     if(!instance)return response(missing,404);
     state.dispatches.push('read:'+JSON.parse(instance.params).operation);
     return response({success:true,errors:[],messages:[],result:instance});
    }
   }
   if(init.method!=='GET')throw Error('SYN unexpected Cloudflare effect');
   let result;
   if(p==='/tokens/verify')result={id:credentialReceipt.tokenId,status:'active',expires_on:credentialReceipt.expiresAt,not_before:null};
   else if(state.dispatches&&p===setupPath)result={id:setupWorkflow.id,name:setupWorkflow.name,class_name:setupWorkflow.className,script_name:setupWorkflow.script};
   else if(state.dispatches&&p===setupPath+'/versions/'+setupVersion)result={id:setupVersion,workflow_id:setupWorkflow.id,class_name:setupWorkflow.className,language:'javascript'};
   else if(state.dispatches&&p.endsWith('delegated-canary/deployments'))result=state.setup.canary;
   else if(state.dispatches&&p.endsWith('independent-closure-qa/deployments'))result=w.pointer;
   else if(p.includes('/workflows/'))result={...evidence.primary,output:state.mode==='receipt-drift'?{...evidence.primary.output,guardVerified:false}:evidence.primary.output};
   else if(p.endsWith('/deployments/'+evidence.restoration.id))result=evidence.restoration;
   else if(p.endsWith('/deployments?per_page=1'))result=w.pointer;
   else if(closedVersion&&p.endsWith('/'+closedVersion.id+'?include=modules'))result=closedVersion;
   else if(p.endsWith('?include=modules'))result=w.version;
   else throw Error('SYN missing CF path');return response({success:true,errors:[],messages:[],result});
  }
  throw Error('SYN unexpected origin');
 };
 const env=()=>Object.assign(process.env,{GITHUB_EVENT_PATH:eventPath,GITHUB_JOB:'publish',GITHUB_ACTION:'finite_bootstrap_once',GITHUB_RUN_ID:'456',GITHUB_RUN_ATTEMPT:'1',
  GITHUB_SHA:staging.sourceRevision,GITHUB_REPOSITORY:'tokenizartinfo-ops/agent-friendly-web',GITHUB_REPOSITORY_ID:'1347578006',GITHUB_REF:'refs/heads/main',GITHUB_EVENT_NAME:'issue_comment',
  AFW_FINITE_BOOTSTRAP_ORIGINAL_PID:String(process.pid),AFW_R2_CANDIDATE_READ_URL:r2.href,GITHUB_TOKEN:'SYN-github-token',AFW_QA_CLOSED_TOKEN:'SYN-gha-token'});
 const api=()=>import('data:text/javascript;base64,'+Buffer.from(bundled.outputFiles[0].text).toString('base64')+'#'+randomUUID());
 async function startSeed(){
  Object.assign(state,{seed:true,seedClaims:0,seedTags:0,seedRefs:0});
  const T0=Math.floor(Date.now()/1000)*1000;
  Object.assign(w.run,{status:'completed',conclusion:'success'});
  Object.assign(w.job,{status:'completed',conclusion:'success',completed_at:stamp(T0)});
  Object.assign(w.step,{status:'completed',conclusion:'success',completed_at:stamp(T0)});
  const comment={...w.comment,id:124,created_at:stamp(T0),updated_at:stamp(T0),
   body:'/afw-qa-finite-confirmation v1 '+staging.sourceRevision+' qa-candidate'};
  const path='.github/workflows/afw-finite-finalizer.yml',runId=457;
  const run={...w.run,id:runId,path,display_title:'AFW finite finalizer comment-124 source-'+staging.sourceRevision,
   status:'in_progress',conclusion:null};
  const seedStep={name:'seed-material',number:3,status:'in_progress',conclusion:null,started_at:stamp(T0),completed_at:null};
  const job={...w.job,id:790,name:'admit',run_id:runId,started_at:stamp(T0),status:'in_progress',conclusion:null,steps:[seedStep]};
  w.map.set('/contents/'+path+'?ref='+staging.sourceRevision,seedFile(path,await readFile(path,'utf8')));
  w.map.set('/issues/comments/124',comment);
  w.map.set('/actions/runs/'+runId,run);
  w.map.set('/actions/runs/'+runId+'/attempts/1/jobs?per_page=100',{total_count:1,jobs:[job]});
  const payload={...w.event,comment};
  const seedEnv={...w.context,GITHUB_EVENT_PATH:eventPath,GITHUB_REPOSITORY:w.context.repository,
   GITHUB_REPOSITORY_ID:w.context.repositoryId,GITHUB_REF:w.context.ref,GITHUB_EVENT_NAME:'issue_comment',
   GITHUB_RUN_ID:String(runId),GITHUB_RUN_ATTEMPT:'1',GITHUB_SHA:staging.sourceRevision,GITHUB_TOKEN:'SYN-github-token',
   AFW_QA_CLOSED_TOKEN:'SYN-gha-token',AFW_R2_CANDIDATE_READ_URL:r2.href};
  return {
   async run({body=comment.body,updatedAt=comment.updated_at,environment={}}={}){
    Object.assign(process.env,{GITHUB_JOB:'admit',GITHUB_ACTION:'finite_seed_once',GITHUB_RUN_ID:String(runId),
     GITHUB_RUN_ATTEMPT:'1',GITHUB_SHA:staging.sourceRevision,AFW_FINITE_SEED_ORIGINAL_PID:String(process.pid)});
    return (await api()).runFiniteFinalizerCli({phase:'seed-material',env:{...seedEnv,...environment},read:async()=>JSON.stringify({...payload,comment:{...comment,body,updated_at:updatedAt}}),write:async()=>{}});
   },
   complete(){
    Object.assign(seedStep,{status:'completed',conclusion:'success',completed_at:stamp(Date.now()-4)});
    job.steps.push({name:'admit-and-ready',number:4,status:'completed',conclusion:'success',
     started_at:stamp(Date.now()-3),completed_at:stamp(Date.now()-2)});
   },
   async admit(material,mode='normal'){
    const {runId:id}=material.primaryEvidence;
    if(id!==runId)throw Error('SYN wrong finalizer');
    const ready=job.steps.find(step=>step.name==='admit-and-ready');
    Object.assign(ready,{status:'in_progress',conclusion:null,completed_at:null});
    let now=T0+4000;
    Object.assign(state,{mode,material,now:()=>now,advance:n=>{now+=n;},dispatches:[],instances:new Map()});
    const writes=[],began=calls.length;
    const result=await (await api()).runFiniteFinalizerCli({phase:'admit',
     env:{...seedEnv,GITHUB_JOB:'admit',GITHUB_ACTION:'finite_admit_once',AFW_FINITE_ADMIT_ORIGINAL_PID:String(process.pid)},
     read:async()=>JSON.stringify(payload),write:async path=>writes.push(path),now:state.now,
     sleep:async ms=>{now+=ms;if(now>T0+6000)now=T0+70000;}});
    return {result,writes,dispatches:state.dispatches,paths:calls.slice(began).map(x=>new URL(x.url).pathname)};
   },
   async read(intentId,late=false){
    const reader=await api();
    const fn=late?reader.readFiniteMaterialSeedForCoupledRestore:reader.readFiniteMaterialSeed;
    return fn({intentId,sourceRevision:staging.sourceRevision,fetchImpl:globalThis.fetch});
   },
  };
 }
 return {w,state,calls,claims,evidence,receipts,staging,archive,pins,eventPath,r2:r2.href,credentialReceipt,startSeed,async run(){env();return (await api()).runFiniteQaBootstrapCli();},async close(){globalThis.fetch=originalFetch;for(const k of Object.keys(process.env))if(!Object.hasOwn(saved,k))delete process.env[k];Object.assign(process.env,saved);await rm(dir,{recursive:true,force:true});}};
}
