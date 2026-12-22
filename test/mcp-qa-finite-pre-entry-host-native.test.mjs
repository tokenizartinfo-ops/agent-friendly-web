import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import {PRIVATE_QA_CLOSED_FLAGS} from '../lib/mcp-qa-closed-context.mjs';
import {createQaPreEntryCustodyContext} from '../lib/mcp-qa-finite-pre-entry-context.mjs';
import {compileQaCustodyProbeTemplate} from '../scripts/build-finite-native-package.mjs';

const source='a'.repeat(40),slot='afw-own-successor-closure-v1';
const baselineHash='4b557f04777be25f3df6dc271990d57095ace231bb7b24e2a7a10da23ada2c2f';
const policies=['AFW_QA_HTTP_POLICY','AFW_QA_PREREGISTRATION','AFW_QA_CHALLENGE_IDENTITY','AFW_MCP_CLOSURE_POLICY','AFW_MCP_READER_PROBE_POLICY','AFW_MCP_PUBLISHER_PROBE_POLICY','AFW_MCP_CLOSURE_DISPATCH_POLICY'];
const exactPath=process.env.AFW_QA_INSPECTION_BASE_MODULE;
const requireExact=process.env.AFW_REQUIRE_EXACT_BASELINE==='1';
if(requireExact&&!exactPath)throw Error('Exact historical baseline required');
const exact=exactPath?await readFile(exactPath):null;
if(exact){assert.equal(exact.length,395915);assert.equal(createHash('sha256').update(exact).digest('hex'),baselineHash);}
console.log('CUSTODY_HOST_BASELINE',JSON.stringify({mode:exact?'exact':'synthetic',bytes:exact?.length??null,sha256:exact?baselineHash:null}));

const wrapperBytes=await readFile('scripts/qa-finite-pre-entry-custody-wrapper.mjs').catch(()=>null);
const hasWrapper=wrapperBytes!==null;
if(wrapperBytes)console.log('CUSTODY_HOST_SOURCE',JSON.stringify({bytes:wrapperBytes.length,sha256:createHash('sha256').update(wrapperBytes).digest('hex')}));
test('fixed host wrapper source exists',()=>assert.equal(hasWrapper,true));
test('production custody template fits the closed controller admission limit',async()=>{
 const {content,descriptor}=await compileQaCustodyProbeTemplate(process.cwd(),source,'b'.repeat(40));
 assert.equal(content.length,descriptor.module.bytes);
 assert.deepEqual(descriptor.module.exports,['IndependentClosure','PrivateQaBootstrap','PrivateQaNamedConfirmation','PrivateQaPreregistration','default']);
 assert.equal(descriptor.authorizesEffects,false);
 console.log('CUSTODY_TEMPLATE_BYTES',content.length);
 assert.ok(content.length<=131072,'custody template must stay within the existing controller limit');
});
const hostTest=hasWrapper?test:test.skip;

async function fixture(mode='normal'){
 const now=Date.now();
 let context=createQaPreEntryCustodyContext({sourceRevision:source,releaseZipSha256:'a'.repeat(64),startAt:now-1000,
  expiresAt:mode==='expired'?now-1:now+120000});
 const {id}=context;
 if(mode==='bad-source')context={...context,sourceRevision:'bad'};
 if(mode==='tampered-window')context={...context,expiresAt:context.expiresAt+1};
 const readerId='1'.repeat(32),publisherId='2'.repeat(32),expiresAt=now+3600000;
 const syntheticProfile={startAt:now-60000,endAt:expiresAt,reader:{id:readerId,expiresAt},publisher:{id:publisherId,expiresAt}};
 const entry=`import base,{IndependentClosure,PrivateQaBootstrap} from './scripts/qa-finite-pre-entry-custody-wrapper.mjs';
 import {observeFiniteOwnerStageWork} from './lib/mcp-qa-finite-stage-work.mjs';
 import {initialInstanceId,encodeFiniteInitialMaterialRecord,hashFiniteInitialMaterialRecord} from './lib/mcp-qa-finite-initial-material-records.mjs';
 import {encodeFiniteInitialEntry,hashFiniteInitialEntry} from './lib/mcp-qa-finite-initial-entry-records.mjs';
 export class Actor extends IndependentClosure{
  async readPreEntryCustody(...args){if(this.env.SYNTHETIC_MODE==='forged')return JSON.stringify({purpose:'afw.qa-pre-entry-custody.v3',status:'observed',guardVerified:true,scopeVerified:false,authorizesEffects:false,operationalReadiness:false,mayRetry:false,reader:{status:'active'},publisher:{status:'active'},extra:'untrusted'});
   const raw=await super.readPreEntryCustody(...args),mode=this.env.SYNTHETIC_MODE;
   if(!mode.startsWith('receipt-'))return raw;
   const value=JSON.parse(raw);
   if(value.status!=='observed')throw Error('Expected a valid receipt for the test');
   if(mode==='receipt-window')value.observationId='f'.repeat(64);
   if(mode==='receipt-archive')value.releaseZipSha256='b'.repeat(64);
   if(mode==='receipt-source')value.sourceRevision='f'.repeat(40);
   if(mode==='receipt-version')value.qaVersionId='22222222-2222-4222-8222-222222222222';
   if(mode==='receipt-clock')value.observedAt=${context.startAt};
   return JSON.stringify(value);
  }
  async seedInterruptedEntry(){
   const I0=${now}-1000,createdAt=I0+10,sourceRevision='a'.repeat(40),sourceTree='b'.repeat(40),qaVersionId='11111111-1111-4111-8111-111111111111',commandId=17;
   const identity={commandId,sourceRevision,qaVersionId};
   const initialInstanceIdValue=initialInstanceId(identity);
   const entry={purpose:'afw.finite-initial-entry.v1',...identity,sourceTree,commandHash:'c'.repeat(64),
    initialInstanceId:initialInstanceIdValue,workflowName:'afw-own-qa-private-bootstrap',createdAt,I0,
    initialDeadline:I0+300000,operationDeadline:createdAt+30000};
   const v={...entry,entryHash:hashFiniteInitialEntry(entry)};
   const claim={purpose:'afw.finite-initial-claim.v1',intent:{purpose:'afw.finite-initial-intent.v1',repository:'tokenizartinfo-ops/agent-friendly-web',...identity,sourceTree,initialInstanceId:initialInstanceIdValue,I0,initialDeadline:I0+300000,goal:'content'},
    commandHash:entry.commandHash,ids:{preconnectionId:'d'.repeat(64),trialId:'e'.repeat(64),activationKey:'f'.repeat(64),withdrawalRequestId:'22222222-2222-4222-8222-222222222222',saveIdempotencyKey:'33333333-3333-4333-8333-333333333333'},claimedAt:createdAt+1,deadline:createdAt+29990};
   const claimHash=hashFiniteInitialMaterialRecord('InitialClaim',claim);
   await this.ctx.storage.put('afw.finite-initial-preparation.v1:entry',encodeFiniteInitialEntry(v));
   await this.ctx.storage.put('afw.finite-initial-preparation.v1:once',encodeFiniteInitialMaterialRecord('InitialClaim',{...claim,claimHash}));
   return JSON.stringify({entryHash:v.entryHash,sourceRevision,commandId,initialInstanceId:initialInstanceIdValue,claimHash});
  }
  async snapshot(){return JSON.stringify([...await this.ctx.storage.list()]);}
  async inheritedInventory(){
   const base=Object.getPrototypeOf(Object.getPrototypeOf(Object.getPrototypeOf(this)));
   const names=Object.getOwnPropertyNames(base).filter(k=>k!=='constructor'&&typeof base[k]==='function').sort(),result=[];
   for(const name of names){try{const value=await this[name]();result.push({name,returned:true,positive:value?.authorizesEffects===true||value?.operationalReadiness===true});}catch{result.push({name,returned:false,positive:false});}}
   return JSON.stringify(result);
  }
  async availability(){const c=new AbortController(),lease={signal:c.signal,assertCurrent(){}};try{await observeFiniteOwnerStageWork({ctx:this.ctx,env:this.env,admission:{lease},originalLease:lease},async()=>true);return true;}catch{return false;}finally{c.abort();}}
  async inherited(){return JSON.stringify({alarm:await this.alarm(),arm:await this.arm(),status:await this.status()});}
 }
 export {PrivateQaBootstrap};export default base;`;
 const built=await build({stdin:{contents:entry,resolveDir:process.cwd()},bundle:true,write:false,format:'esm',platform:'neutral',target:'es2022',
  minifyWhitespace:true,minifyIdentifiers:true,minifySyntax:true,keepNames:false,external:['node:*','cloudflare:*'],plugins:[{name:'synthetic-base-and-context',setup(b){
  b.onResolve({filter:/^\.\/closed-rollback\.mjs$/},()=>({path:'base',namespace:'fixture'}));
  b.onResolve({filter:/^\.\/pre-entry-custody-context\.mjs$/},()=>({path:'context',namespace:'fixture'}));
  b.onLoad({filter:/[\\/]mcp-qa-finite-initial-custody-profile\.mjs$/},async ({path})=>{
   const source=await readFile(path,'utf8'),renewals=/const approvedRenewals=Object\.freeze\([^\r\n]*\);/g;
   assert.equal([...source.matchAll(renewals)].length,1,'synthetic custody fixture input');
   return {contents:source.replace(renewals,()=>`const approvedRenewals=Object.freeze([${JSON.stringify(syntheticProfile)}]);`),loader:'js'};
  });
  b.onLoad({filter:/.*/,namespace:'fixture'},a=>({contents:a.path==='context'?'export const custodyContext=Object.freeze('+JSON.stringify(context)+');':exact?exact.toString('utf8'):"export {IndependentClosure,PrivateQaBootstrap,PrivateQaPreregistration,PrivateQaNamedConfirmation,default} from './worker/independent-closure/closed-rollback.mjs';",resolveDir:process.cwd(),loader:'js'}));
 }}]});
 let calls=[],release,held=false;
 const bindings={SYNTHETIC_MODE:mode,AFW_QA_VERSION:{id:'11111111-1111-4111-8111-111111111111'},AFW_MCP_CLOSURE_READ_TOKEN:'synthetic-native-reader',AFW_MCP_CLOSURE_PUBLISH_TOKEN:'synthetic-native-publisher',...Object.fromEntries(PRIVATE_QA_CLOSED_FLAGS.map(k=>[k,'false'])),...Object.fromEntries(policies.map(k=>[k,'']))};
 if(mode==='open')bindings.AFW_MCP_CLOSURE_ENABLED='true';
 if(mode==='missing-holder')delete bindings.AFW_MCP_CLOSURE_PUBLISH_TOKEN;
 const githubReader='github_pat_SYNTHETIC_AF_0123456789';
 const githubBase='https://api.github.com/repos/tokenizartinfo-ops/agent-friendly-web';
 if(mode.startsWith('github-'))bindings.AFW_QA_GITHUB_READ_TOKEN=githubReader;
 const mf=new Miniflare(convertV4MiniflareOptions({modules:true,script:built.outputFiles[0].text,compatibilityDate:'2026-09-07',compatibilityFlags:['nodejs_compat'],bindings,d1Databases:{RELEASE_DB:'custody-db'},durableObjects:{AFW_INDEPENDENT_CLOSURE:{className:'Actor',useSQLite:true,uniqueKey:'pre-entry-fixture'}},workflows:{FLOW:{name:'afw-own-qa-private-bootstrap',className:'PrivateQaBootstrap'}},outboundService:async req=>{
  calls.push({url:req.url,method:req.method});assert.equal(req.method,'GET');
  if(req.url.startsWith(githubBase+'/')){
   assert.equal(req.headers.get('authorization'),'Bearer '+githubReader);
   const historic='b8fa99bdefcfebb0192cf9b638708596517fd080',date='2026-12-07T21:56:08Z';
   const headers={date:new Date().toUTCString()};
   if(req.url===githubBase+'/git/ref/heads/main')return Response.json({ref:'refs/heads/main',object:{type:'commit',sha:source}},{headers});
   if(req.url===githubBase+'/actions/runs/47925627608')return Response.json({id:47925627608,head_sha:historic,
    run_attempt:1,event:'issue_comment',status:'completed',conclusion:'success',
    repository:{id:1347578006,full_name:'tokenizartinfo-ops/agent-friendly-web'}},{headers});
   assert.equal(req.url,githubBase+'/issues/comments/7497368560');
   if(mode==='github-forbidden')return Response.json({message:'SYN provider details'},{status:403,headers});
   return Response.json({id:7497368560,user:{id:290715446,login:'tokenizartinfo-ops',type:'User'},author_association:'OWNER',
    issue_url:githubBase+'/issues/497',created_at:date,updated_at:date,
    body:'/afw-qa-finite-prepare v1 '+historic+' 32c5a81c-4d90-4de7-b4c6-604218c2b4d9'},{headers});
  }
  if(mode==='hold'&&req.url.endsWith('/tokens/verify')&&!held){held=true;await new Promise(r=>{release=r;});}
  let result;
  if(mode==='reader-unauthorized'&&req.url.endsWith('/tokens/verify')){
   return Response.json({success:false,errors:[{code:10000,message:'synthetic private provider error'}],messages:[]},
    {status:401,headers:{date:new Date().toUTCString()}});
  }
  if(mode==='historical-missing'&&!req.url.endsWith('/tokens/verify')){
   return Response.json({success:false,errors:[{code:10000,message:'synthetic private provider error'}],messages:[]},
    {status:404,headers:{date:new Date().toUTCString()}});
  }
  if(req.url.endsWith('/tokens/verify'))result={id:mode==='wrong-holder'?'0'.repeat(32):req.headers.get('authorization')==='Bearer synthetic-native-reader'?readerId:publisherId,status:'active',expires_on:new Date(expiresAt).toISOString(),not_before:null};
  else{
   const name='afw-own-qa-private-bootstrap',workflow='06b6c3eb-ce59-4594-8b9e-2636977d56da';
   if(req.url.endsWith('/'+name+'/instances?per_page=100')){
    const row={id:'afw-qa-custody-'+id,workflow_id:workflow,status:'running'};
    return Response.json({success:true,errors:[],messages:[],result:[row],result_info:{count:1,total_count:1,per_page:100}},
     {headers:{date:new Date().toUTCString()}});
   }
   assert.ok(req.url.endsWith('/workflows/'+name));
   result={id:workflow,name,script_name:'agent-friendly-web-independent-closure-qa',class_name:'PrivateQaBootstrap'};
  }
  return Response.json({success:true,errors:[],messages:[],result},{headers:{date:new Date().toUTCString()}});
 }}));
 const b=await mf.getBindings(),stub=b.AFW_INDEPENDENT_CLOSURE.get(b.AFW_INDEPENDENT_CLOSURE.idFromName(slot));
 async function run(params={operation:'inspect_pre_entry_custody',observationId:id},instance='afw-qa-custody-'+id){
  const wf=await b.FLOW.create({id:instance,params});let state;const end=Date.now()+22000;
  do{state=await wf.status();if(['complete','errored','terminated'].includes(state.status))break;await new Promise(r=>setTimeout(r,25));}while(Date.now()<end);
  assert.equal(state.status,'complete',JSON.stringify(state));return state.output;
 }
 return{mf,stub,id,ns:b.AFW_INDEPENDENT_CLOSURE,run,calls,get held(){return held;},release:()=>release?.()};
}
hostTest('fixed native Workflow reaches actual custody actor without consuming Entry or changing history',async()=>{
 const f=await fixture();try{
  const before=await f.stub.snapshot();assert.deepEqual(JSON.parse(await f.stub.inherited()),{alarm:{state:'unavailable'},arm:{state:'unavailable'},status:{state:'unavailable'}});
  const r=await f.run();assert.equal(r.status,'observed');assert.equal(r.authorizesEffects,false);assert.equal(r.operationalReadiness,false);assert.equal(r.scopeVerified,false);
  assert.equal(r.purpose,'afw.qa-pre-entry-custody.v3');
  assert.equal(r.observationId,f.id);
  assert.equal(r.sourceRevision,source);
  assert.equal(r.releaseZipSha256,'a'.repeat(64));
  assert.equal(r.qaVersionId,'11111111-1111-4111-8111-111111111111');
  assert(Number.isSafeInteger(r.observedAt)&&r.observedAt<=Date.now());
  assert.equal(f.calls.length,4);assert.equal(await f.stub.snapshot(),before);assert.equal((await f.mf.dispatchFetch('https://synthetic.invalid/')).status,404);
 }finally{await f.mf.dispose();}
});
hostTest('closed custody reports a correlated interrupted entry and preserves the stored records',async()=>{
 const f=await fixture();try{
  const expected=JSON.parse(await f.stub.seedInterruptedEntry()),before=await f.stub.snapshot();
  const r=await f.run(),p=r.priorPreparation;
  assert.equal(r.status,'observed');
  assert.equal(p.entry.entryHash,expected.entryHash);
  assert.equal(p.entry.commandId,expected.commandId);
  assert.equal(p.entry.initialInstanceId,expected.initialInstanceId);
  assert.equal(p.claimHash,expected.claimHash);
  assert.equal(p.materialHash,null);
  assert.equal(p.alarmAt,null);
  assert.equal(p.uploadJournalPresent,false);
  assert.equal(p.cleanupJournalPresent,false);
  assert.equal(p.trialHeadPresent,false);
  assert.equal(Object.hasOwn(p,'ids'),false);
  assert.equal(await f.stub.snapshot(),before);
 }finally{await f.mf.dispose();}
});
hostTest('closed custody authenticates exactly three GitHub reads and does not change history',async()=>{
 for(const mode of ['github-allowed','github-forbidden']){
  const f=await fixture(mode);
  try{
   const before=await f.stub.snapshot(),r=await f.run();
   if(mode==='github-allowed'){
    assert.equal(r.status,'observed',JSON.stringify({receipt:r,calls:f.calls}));
    assert.deepEqual(r.githubRead,{verified:true,commentStatus:200,mainStatus:200,actionsStatus:200});
   }
   else {assert.equal(r.status,'blocked');assert.deepEqual(r.diagnostic,{stage:'github_read',httpStatus:null});}
   assert.equal(f.calls.filter(x=>x.url.startsWith('https://api.github.com/')).length,3);
   assert.equal(await f.stub.snapshot(),before);
   assert.equal(JSON.stringify(r).includes('SYN provider details'),false);
   assert.equal(JSON.stringify(r).includes('github_pat_'),false);
  }finally{await f.mf.dispose();}
 }
});
for(const mode of ['open','expired','bad-source','tampered-window','missing-holder'])hostTest('closed host rejects '+mode,async()=>{const f=await fixture(mode);try{assert.notEqual((await f.run()).status,'observed');assert.equal(f.calls.length,0);}finally{await f.mf.dispose();}});
hostTest('selector and wrong actor cannot start custody reads',async()=>{const f=await fixture();try{
 for(const args of [[],['f'.repeat(64)],[f.id,'b'.repeat(40)],[f.id,source,{}]])assert.notEqual(JSON.parse(await f.stub.readPreEntryCustody(...args)).status,'observed');
 const wrong=f.ns.get(f.ns.idFromName('foreign'));assert.notEqual(JSON.parse(await wrong.readPreEntryCustody(f.id,source)).status,'observed');
 assert.equal(f.calls.length,0);
 }finally{await f.mf.dispose();}});
hostTest('pending read remains exclusive after timeout until underlying operation settles',async()=>{
 const f=await fixture('hold');try{const r=await f.run();assert.notEqual(r.status,'observed');assert.equal(f.held,true);assert.equal(await f.stub.availability(),false);assert.notEqual(JSON.parse(await f.stub.readPreEntryCustody(f.id,source)).status,'observed');f.release();let ok=false;for(let n=0;n<200&&!ok;n++){ok=await f.stub.availability();if(!ok)await new Promise(r=>setTimeout(r,10));}assert.equal(ok,true);}finally{f.release();await f.mf.dispose();}
});

hostTest('loaded wrong credential identity fails closed without mutations',async()=>{const f=await fixture('wrong-holder');try{const before=await f.stub.snapshot(),r=await f.run();assert.equal(r.status,'blocked');assert.deepEqual(r.diagnostic,{stage:'reader_identity',httpStatus:200});assert.equal(await f.stub.snapshot(),before);assert.equal(f.calls.some(x=>x.url.endsWith('/tokens/verify')),true);assert.equal(f.calls.every(x=>x.method==='GET'),true);}finally{await f.mf.dispose();}});
for(const [mode,stage,httpStatus] of [['reader-unauthorized','reader_http',401],['historical-missing','historical_guard',null]]){
 hostTest('bounded diagnostic distinguishes '+mode+' without provider body or effects',async()=>{
  const f=await fixture(mode);
  try{
   const before=await f.stub.snapshot(),r=await f.run();
   assert.equal(r.status,'blocked');
   assert.deepEqual(r.diagnostic,{stage,httpStatus});
   assert.equal(r.authorizesEffects,false);assert.equal(r.operationalReadiness,false);
   assert.equal(JSON.stringify(r).includes('private provider'),false);
   assert.equal(await f.stub.snapshot(),before);
   assert.equal(f.calls.every(x=>x.method==='GET'),true);
  }finally{await f.mf.dispose();}
 });
}
hostTest('Workflow rejects extra selectors before actor access',async()=>{const f=await fixture();try{const r=await f.run({operation:'inspect_pre_entry_custody',observationId:f.id,target:'foreign'});assert.equal(r.status,'blocked');assert.equal(f.calls.length,0);}finally{await f.mf.dispose();}});

hostTest('Workflow rejects a malformed actor receipt instead of forwarding it',async()=>{const f=await fixture('forged');try{const r=await f.run();assert.equal(r.status,'blocked');assert.equal(f.calls.length,0);}finally{await f.mf.dispose();}});

hostTest('synthetic inherited RPC inventory remains closed on unscoped calls',async()=>{const f=await fixture();try{const before=await f.stub.snapshot(),inventory=JSON.parse(await f.stub.inheritedInventory());assert.ok(inventory.some(x=>x.name==='arm'));assert.ok(inventory.some(x=>x.name==='alarm'));assert.equal(inventory.some(x=>x.positive),false);assert.equal(await f.stub.snapshot(),before);assert.equal(f.calls.length,0);console.log('SYNTHETIC_INHERITED_RPC_INVENTORY',JSON.stringify(inventory));}finally{await f.mf.dispose();}});

hostTest('fixed wrapper bundles reproducibly with only fixed external boundaries',async()=>{
 const options={entryPoints:['scripts/qa-finite-pre-entry-custody-wrapper.mjs'],bundle:true,format:'esm',platform:'neutral',target:'es2022',write:false,metafile:true,logLevel:'silent',external:['node:*','cloudflare:*','./closed-rollback.mjs','./pre-entry-custody-context.mjs']};
 const a=await build(options),b=await build(options),bytes=a.outputFiles[0].contents;assert.deepEqual(bytes,b.outputFiles[0].contents);
 const output=Object.values(a.metafile.outputs);assert.equal(output.length,1);
 assert.deepEqual([...output[0].exports].sort(),['IndependentClosure','PrivateQaBootstrap','PrivateQaNamedConfirmation','PrivateQaPreregistration','default'].sort());
 const imports=output[0].imports;assert.equal(imports.every(x=>x.external&&x.kind==='import-statement'),true);
 const names=imports.map(x=>x.path);assert.equal(names.includes('./closed-rollback.mjs'),true);assert.equal(names.includes('./pre-entry-custody-context.mjs'),true);assert.equal(names.every(x=>['./closed-rollback.mjs','./pre-entry-custody-context.mjs','node:async_hooks','node:crypto'].includes(x)),true);
 console.log('CUSTODY_HOST_BUNDLE',JSON.stringify({bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}));
});

hostTest('Workflow rejects wrong correlation and instance before actor access',async()=>{
 for(const variant of ['correlation','instance']){
  const f=await fixture();try{
   const params={operation:'inspect_pre_entry_custody',observationId:variant==='correlation'?'f'.repeat(64):f.id};
   const name=variant==='instance'?'afw-qa-custody-'+'f'.repeat(64):'afw-qa-custody-'+f.id;
   assert.equal((await f.run(params,name)).status,'blocked');assert.equal(f.calls.length,0);
  }finally{await f.mf.dispose();}
 }
});

for(const mode of ['receipt-window','receipt-source','receipt-archive','receipt-version','receipt-clock']){
 hostTest('Workflow denies custody evidence with a different '+mode.slice('receipt-'.length),async()=>{
  const f=await fixture(mode);
  try{
   const before=await f.stub.snapshot();
   assert.equal((await f.run()).status,'blocked');
   assert.equal(f.calls.length,4);
   assert.equal(await f.stub.snapshot(),before);
  }finally{await f.mf.dispose();}
 });
}
