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