import {initialFields as fields} from './mcp-qa-finite-initial-material-records.mjs';
import {retainFiniteOwnerStagePromise} from './mcp-qa-finite-stage-work.mjs';
import {finiteCfEnvelope} from './mcp-qa-finite-custody.mjs';
import {finiteHash} from './mcp-finite-evidence.mjs';
import {AFW_FIXED_WORKFLOWS} from './mcp-fixed-terminal-workflows.mjs';
import {assertArchivedOldGuardReceipt} from './mcp-qa-finite-pre-entry-context.mjs';
import archived from './mcp-qa-finite-initial-old-guard-evidence.json' with {type:'json'};

const workflow=AFW_FIXED_WORKFLOWS[2];
const workflowUrl='https://api.cloudflare.com/client/v4/accounts/85d0d5dadac3341a564f22ce885e9eec/workflows/'+workflow.name;
const historicalInstanceId='afw-mcp-closure-d56b5e850d24cc23058a024d73bae4c830a91c1fb9659f2e96282854ccae2c04';
const URL=workflowUrl+'/instances/'+historicalInstanceId;
// Earliest supported fallback follows the observed expiry of this exact instance.
const archivedOnlyAfter=Date.parse('2026-11-30T13:52:05.259Z');
const retainedEvidenceSha256='c3b883d7b845851025395cbc3959410b2e9e8991c7957898f223041ca5a420d9';
const fail=()=>{throw Error('Finite initial old guard unavailable');};

function qualifyRetainedObservation(){
 // Protected run 45810893520 and the primary Workflow returned the same v3
 // receipt while its pinned historical instance was still readable.
 if(finiteHash(archived)!==retainedEvidenceSha256||archived.historicalInstanceId!==historicalInstanceId||
    archived.historicalDispatch!=='uncertain')fail();
 assertArchivedOldGuardReceipt(archived);
}

function isFixedMissingInstance(body){
 fields(body,['success','messages','errors','result']);
 if(body.success!==false||body.result!==null||!Array.isArray(body.messages)||body.messages.length||
    !Array.isArray(body.errors)||body.errors.length!==1)fail();
 const error=body.errors[0];fields(error,['code','message']);
 return error.code===10400&&error.message==='workflows.api.error.instance.not_found';
}
// The retained receipt is about one expired instance, never an authority to
// act. For a named live Workflow, require a complete, fresh enumeration that
// includes its own running instance. Missing pages or reappearance fail closed.
async function verifyRetiredInstance(read,current){
 if(typeof current!=='string'||!/^afw-(?:qa-custody|finite-initial)-[a-f0-9]{64}$/.test(current)||
    Date.now()<archivedOnlyAfter)fail();
 qualifyRetainedObservation();
 const seen=new Set(),cursors=new Set();
 let total,pages,cursor,expectEmpty=false;
 for(let page=1;page<=4;page++){
  const suffix=cursor?'&cursor='+encodeURIComponent(cursor):'';
  const {body}=await read(workflowUrl+'/instances?per_page=100'+suffix,[200],262144);
  const rows=finiteCfEnvelope(body),info=body.result_info;
  if(!info||body.messages.length||!Array.isArray(rows)||rows.length>100)fail();
  fields(info,['per_page','count','total_count',...['page','total_pages','cursor'].filter(k=>Object.hasOwn(info,k))]);
  if(page===1){total=info.total_count;pages=info.total_pages;}
  if(!Number.isSafeInteger(total)||total<1||total>400||info.total_count!==total||
     info.per_page!==100||info.count!==rows.length||info.page!==undefined&&info.page!==page||
     info.total_pages!==pages||pages!==undefined&&(!Number.isSafeInteger(pages)||pages<page||pages>4))fail();
  // Cloudflare can supply a cursor even after the last full batch.
  // Follow it once and prove the end, still within the four-read limit.
  if(expectEmpty){
   if(rows.length||info.page!==undefined||info.cursor!==undefined||seen.size!==total||!seen.has(current))fail();
   return;
  }
  if(!rows.length)fail();
  for(const row of rows){
   if(row?.workflow_id!==workflow.id||typeof row.id!=='string'||!row.id.length||row.id.length>128||
      seen.has(row.id)||row.id===historicalInstanceId)fail();
   if(row.id===current){if(!['running','waiting'].includes(row.status))fail();}
   else if(!['complete','errored','terminated'].includes(row.status))fail();
   seen.add(row.id);
  }
  cursor=info.cursor;
  if(cursor===undefined||cursor===''){
   if(seen.size!==total||!seen.has(current)||pages!==undefined&&pages!==page)fail();
   return;
  }
  expectEmpty=seen.size===total&&rows.length===100&&total===100*page&&
   page<4&&pages===undefined&&info.page===undefined;
  if(seen.size>total||seen.size===total&&!expectEmpty||typeof cursor!=='string'||cursor.length>1024||/[\x00-\x20\x7f]/.test(cursor)||cursors.has(cursor))fail();
  cursors.add(cursor);
 }
 fail();
}

/** Read the fixed historical guard using the loaded native reader. If retention
 * has removed it, use its retained receipt and verify the current fixed Workflow.
 * Historical evidence never authorizes an effect. */
export async function readFiniteInitialOldGuard(options,originalLease,currentInstanceId=null){
 fields(options,['env']);fields(originalLease,['signal','assertCurrent']);
 const {env}=options,{signal,assertCurrent}=originalLease,token=env?.AFW_MCP_CLOSURE_READ_TOKEN,fetcher=globalThis.fetch;
 if(!(signal instanceof AbortSignal)||typeof assertCurrent!=='function'||typeof fetcher!=='function'||typeof token!=='string'||!/^[-A-Za-z0-9_]{16,4096}$/.test(token))fail();
 const entered=Date.now(),mono=performance.now(),controller=new AbortController();let active=true,timer,onAbort;
 const check=()=>{
  if(!active||signal.aborted||controller.signal.aborted||Date.now()<entered||Date.now()-entered>=5000||performance.now()<mono||performance.now()-mono>=5000||options.env!==env||env.AFW_MCP_CLOSURE_READ_TOKEN!==token||globalThis.fetch!==fetcher||originalLease.signal!==signal||originalLease.assertCurrent!==assertCurrent)fail();
  assertCurrent();
 };
 const stopped=new Promise((_,reject)=>{onAbort=()=>{active=false;controller.abort();reject(Error('Finite initial old guard unavailable'));};signal.addEventListener('abort',onAbort,{once:true});timer=setTimeout(onAbort,5000);});
 try{
  check();
  const read=async(url,statuses,limit)=>{
   check();let reader,response;
   try{
    response=await fetcher(url,{method:'GET',redirect:'manual',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal,headers:{Authorization:'Bearer '+token,Accept:'application/json','Cache-Control':'no-cache'}});check();
    const date=Date.parse(response?.headers?.get('date')??''),length=response?.headers?.get('content-length');
    if(!(response instanceof Response)||!statuses.includes(response.status)||response.redirected||!response.body||!Number.isSafeInteger(date)||Math.abs(Date.now()-date)>5000||!/^application\/json(?:\s*;|$)/i.test(response.headers.get('content-type')??'')||response.headers.has('age')&&response.headers.get('age')!=='0'||response.headers.has('retry-after')||response.headers.has('link')||['HIT','STALE','REVALIDATED','UPDATING'].includes(response.headers.get('cf-cache-status')?.toUpperCase())||length!==null&&(!/^\d+$/.test(length)||Number(length)>limit))fail();
    reader=response.body.getReader();const chunks=[];let size=0;
    for(;;){const part=await reader.read();check();if(part.done)break;if(!(part.value instanceof Uint8Array)||(size+=part.value.length)>limit)fail();chunks.push(part.value);}
    if(length!==null&&size!==Number(length))fail();
    const body=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks,size)));check();
    return {status:response.status,body};
   }finally{if(reader)retainFiniteOwnerStagePromise(reader.cancel()).catch(()=>{});else if(response?.body&&!response.body.locked)retainFiniteOwnerStagePromise(response.body.cancel()).catch(()=>{});}
  };
  const settled=()=>Object.freeze({purpose:'afw.finite-initial-old-guard.v1',guardVerified:true,historicalDispatch:'uncertain',authorizesEffects:false,operationalReadiness:false});
  const actual=retainFiniteOwnerStagePromise(Promise.resolve().then(async()=>{
    const historical=currentInstanceId===null?await read(URL,[200,404],262144):null;check();
    if(historical===null||historical.status===404){
     if(historical===null)await verifyRetiredInstance(read,currentInstanceId);
     else{
      if(Date.now()<archivedOnlyAfter||!isFixedMissingInstance(historical.body))fail();
      qualifyRetainedObservation();
     }
     check();
     const definition=finiteCfEnvelope((await read(workflowUrl,[200],16384)).body);check();
     if(definition?.id!==workflow.id||definition.name!==workflow.name||definition.script_name!==workflow.script||
        definition.class_name!==workflow.className||definition.script_deleted===true||
        definition.schedules!==undefined&&(!Array.isArray(definition.schedules)||definition.schedules.length))fail();
     return settled();
    }
    const result=finiteCfEnvelope(historical.body);check();
    if(!result||typeof result!=='object'||Array.isArray(result)||result.status!=='complete'||result.step_count!==6||!Array.isArray(result.steps)||result.steps.length!==6||!result.output||typeof result.output!=='object'||Array.isArray(result.output))fail();
    const o=result.output;
    if(o.status!=='blocked'||o.dispatchStatus!=='uncertain'||o.nativeWithdrawalVerified!==false||o.operationalReadiness!==false||o.mayRetry!==false)fail();
    const names=new Set();let restore=0;
    for(const step of result.steps){
     if(!step||typeof step!=='object'||Array.isArray(step)||typeof step.name!=='string'||!step.name.length||names.has(step.name))fail();names.add(step.name);
     if(step.name==='restore-own-closed-canary-1'){
      if(step.success!==true||step.start!=='2026-10-30T16:41:01.564Z'||step.end!=='2026-10-30T16:41:01.675Z')fail();restore++;
     }
    }
    if(restore!==1)fail();check();
    return settled();
  }));
  const result=await Promise.race([actual,stopped]);check();return result;
 }finally{active=false;clearTimeout(timer);signal.removeEventListener('abort',onAbort);controller.abort();}
}
