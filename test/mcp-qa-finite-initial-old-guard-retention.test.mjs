import test from 'node:test';
import assert from 'node:assert/strict';
import {readFiniteInitialOldGuard} from '../lib/mcp-qa-finite-initial-old-guard.mjs';
import {AFW_FIXED_WORKFLOWS} from '../lib/mcp-fixed-terminal-workflows.mjs';
import archive from '../lib/mcp-qa-finite-initial-old-guard-evidence.json' with {type:'json'};

const workflow=AFW_FIXED_WORKFLOWS[2];
const base='https://api.cloudflare.com/client/v4/accounts/85d0d5dadac3341a564f22ce885e9eec/workflows/'+workflow.name;
const historical=base+'/instances/afw-mcp-closure-d56b5e850d24cc23058a024d73bae4c830a91c1fb9659f2e96282854ccae2c04';
const options={env:{AFW_MCP_CLOSURE_READ_TOKEN:'synthetic-native-reader'}};
const missing={success:false,messages:[],errors:[{code:10400,message:'workflows.api.error.instance.not_found'}],result:null};
const current={success:true,messages:[],errors:[],result:{id:workflow.id,name:workflow.name,script_name:workflow.script,class_name:workflow.className}};

test('uses retained historical proof only for the exact expired instance and a current Workflow read',async t=>{
 let now=Date.parse('2026-11-30T14:00:00.000Z'),old=missing,next=current,nextStatus=200,oldStatus=404;
 t.mock.method(Date,'now',()=>now);
 const calls=[];
 t.mock.method(globalThis,'fetch',async(url,request)=>{
  calls.push(url);
  assert.equal(request.method,'GET');
  assert.equal(request.headers.Authorization,'Bearer synthetic-native-reader');
  assert.equal(request.redirect,'manual');
  if(url===historical)return Response.json(old,{status:oldStatus,headers:{date:new Date(now).toUTCString()}});
  assert.equal(url,base);
  return Response.json(next,{status:nextStatus,headers:{date:new Date(now).toUTCString()}});
 });
 const probe=()=>readFiniteInitialOldGuard(options,{signal:new AbortController().signal,assertCurrent:()=>{}});
 const proof=await probe();
 assert.deepEqual(proof,{purpose:'afw.finite-initial-old-guard.v1',guardVerified:true,
  historicalDispatch:'uncertain',authorizesEffects:false,operationalReadiness:false});
 assert.deepEqual(calls.splice(0),[historical,base]);
 const historicalRunId=archive.githubRunId;
 archive.githubRunId='45810893521';
 try{
  await assert.rejects(probe);
  assert.deepEqual(calls.splice(0),[historical]);
 }finally{archive.githubRunId=historicalRunId;}
 next={...current,result:{...current.result,class_name:'Incorrect'}};
 await assert.rejects(probe);
 assert.deepEqual(calls.splice(0),[historical,base]);
 next=current;nextStatus=403;
 await assert.rejects(probe);
 assert.deepEqual(calls.splice(0),[historical,base]);
 nextStatus=200;
 old={...missing,errors:[{code:10000,message:'Unauthorized'}]};
 await assert.rejects(probe);
 assert.deepEqual(calls.splice(0),[historical]);
 old=missing;oldStatus=503;
 await assert.rejects(probe);
 assert.deepEqual(calls.splice(0),[historical]);
 oldStatus=404;now=Date.parse('2026-11-29T15:00:00.000Z');
 await assert.rejects(probe);
 assert.deepEqual(calls,[historical]);
});
test('named QA requires complete enumeration, live self, intact archive and fresh fixed definition',async t=>{
 const at=Date.parse('2026-12-12T17:52:00Z');
 let now=at;
 t.mock.method(Date,'now',()=>now);
 const list=base+'/instances?per_page=100',self='afw-qa-custody-'+'b'.repeat(64);
 const own={id:self,status:'running',workflow_id:workflow.id};
 const prior={...own,id:'afw-prior',status:'complete'};
 const page=(rows,extra={})=>({...current,result:rows,result_info:{per_page:100,count:rows.length,total_count:rows.length,...extra}});
 let pages,definition=current,status=200,clockOffset=0;
 const calls=[];
 t.mock.method(globalThis,'fetch',async(url,request)=>{
  calls.push(url);
  assert.equal(request.method,'GET');assert.equal(request.redirect,'manual');
  assert.equal(request.headers.Authorization,'Bearer synthetic-native-reader');
  assert.ok(url===base||url===list||url===list+'&cursor=a%2Fb');
  const body=url===base?definition:pages.shift();
  return Response.json(body,{status,headers:{date:new Date(now+clockOffset).toUTCString()}});
 });
 const probe=(rows,id=self)=>{
  calls.length=0;pages=rows.slice();
  return readFiniteInitialOldGuard(options,{signal:new AbortController().signal,assertCurrent:()=>{}},id);
 };
 // The 100th workflow returned a cursor to a zero-row page with the same total.
 const full=[own,...Array.from({length:99},(_,i)=>({...prior,id:'history-'+i}))];
 const exact=page(full,{cursor:'a/b'}),emptyEnd=page([],{total_count:100});
 const terminalProof=await probe([exact,emptyEnd]);
 assert.deepEqual(calls,[list,list+'&cursor=a%2Fb',base]);
 assert.equal(terminalProof.guardVerified,true);
 assert.equal(terminalProof.authorizesEffects,false);
 assert.equal(terminalProof.operationalReadiness,false);
 assert.equal((await probe([page(full)])).guardVerified,true);
 const more=page(full,{total_count:101,cursor:'a/b'});
 assert.equal((await probe([more,page([prior],{total_count:101})])).guardVerified,true);
 for(const rows of [
  [exact],[exact,page([],{total_count:99})],[exact,page([prior],{total_count:100})],
  [exact,page([],{total_count:100,cursor:'a/b'})],[exact,page([],{total_count:100,count:1})],
  [exact,page([],{total_count:100,page:2})],[more,page([],{total_count:101})],
  [page(full.slice(0,99),{cursor:'a/b'}),page([],{total_count:99})],
  [page([prior,...full.slice(1)],{cursor:'a/b'}),emptyEnd],
  [page([...full.slice(0,99),own],{cursor:'a/b'}),emptyEnd],
  [page([...full.slice(0,99),{...prior,status:'running'}],{cursor:'a/b'}),emptyEnd],
  [page([...full.slice(0,99),{...prior,id:archive.historicalInstanceId}],{cursor:'a/b'}),emptyEnd]
 ]){
  await assert.rejects(probe(rows));assert.ok(!calls.includes(base));assert.ok(!calls.includes(historical));
 }
 const good=page([own,prior]);
 const first=page([prior],{total_count:2,cursor:'a/b'});
 const second=page([own],{total_count:2});
 const proof=await probe([first,second]);
 assert.deepEqual(calls,[list,list+'&cursor=a%2Fb',base]);
 assert.deepEqual(proof,{purpose:'afw.finite-initial-old-guard.v1',guardVerified:true,
  historicalDispatch:'uncertain',authorizesEffects:false,operationalReadiness:false});
 const initial='afw-finite-initial-'+'a'.repeat(64);
 assert.equal((await probe([page([{...own,id:initial,status:'waiting'}])],initial)).guardVerified,true);
 assert.deepEqual(calls,[list,base]);
 for(const rows of [
  [page([])],[page([prior])],[page([own,own])],[page([own,{...prior,workflow_id:'other'}])],
  [page([{...own,status:'complete'}])],[page([own,{...prior,status:'queued'}])],
  [page([own,{...prior,id:archive.historicalInstanceId}])],[page([own],{count:0})],
  [page([own],{total_count:2})],[page([own],{total_pages:2})],[page([own],{cursor:'a/b'})],
  [page([own],{next:'ignored'})],[page([own],{per_page:1})],[first,page([prior],{total_count:2})],
  [first,page([own],{total_count:3})],[first,page([own],{total_count:2,page:1})],
  [page([prior],{total_count:3,cursor:'a/b'}),page([own],{total_count:3,cursor:'a/b'})],
  [{...good,messages:[{message:'partial',code:1}]}],[{...good,success:false}]
 ]){
  await assert.rejects(probe(rows));assert.ok(!calls.includes(base));assert.ok(!calls.includes(historical));
 }
 definition={...current,result:{...current.result,schedules:['unexpected']}};
 await assert.rejects(probe([good]));definition=current;
 status=403;await assert.rejects(probe([good]));status=200;
 clockOffset=-6000;await assert.rejects(probe([good]));clockOffset=0;
 await assert.rejects(probe([good],'afw-qa-custody-missing'));assert.deepEqual(calls,[]);
 const run=archive.githubRunId;
 try{archive.githubRunId='000';await assert.rejects(probe([good]));assert.deepEqual(calls,[]);}
 finally{archive.githubRunId=run;}
 now=Date.parse('2026-11-28T17:00:00Z');await assert.rejects(probe([good]));assert.deepEqual(calls,[]);
});
