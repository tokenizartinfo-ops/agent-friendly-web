import test from 'node:test';
import assert from 'node:assert/strict';
import {finiteGhaCustody,verifyFiniteGhaCustody,finiteCfEnvelope,finiteCfReadEnvelope,FINITE_CANARY_DEPLOYABLE_VERSIONS_PATH} from '../lib/mcp-qa-finite-custody.mjs';
test('account selfverify uses SOURCE receipt and informational null message without scope claim',async()=>{
 const custody=finiteGhaCustody(),at=Date.parse('2026-11-01T18:00:00Z'),paths=[];
 const result=await verifyFiniteGhaCustody({custody,check:()=>{},now:()=>at,R1:at+480000,request:async path=>{paths.push(path);return {value:{success:true,errors:[],messages:[{code:10000,message:'Valid',type:null}],result:{id:custody.id,status:'active',expires_on:new Date(custody.expiresAt).toISOString(),not_before:null}}};}});
 assert.deepEqual(paths,['/accounts/85d0d5dadac3341a564f22ce885e9eec/tokens/verify']);assert.equal(result.scopeVerified,false);
});
for(const mode of ['id','inactive','expiry','notbefore','receipt','groups','hash','malformed-message'])test('account custody rejects '+mode,async()=>{
 const custody=structuredClone(finiteGhaCustody()),at=Date.parse('2026-11-01T18:00:00Z');
 const result={id:custody.id,status:'active',expires_on:new Date(custody.expiresAt).toISOString(),not_before:null};
 if(mode==='id')result.id='a'.repeat(32);if(mode==='inactive')result.status='disabled';if(mode==='expiry')result.expires_on=new Date(at).toISOString();if(mode==='notbefore')result.not_before=new Date(at+1).toISOString();
 if(mode==='receipt')custody.id='a'.repeat(32);if(mode==='groups')custody.permissionGroupIds.pop();if(mode==='hash')custody.policyHash='0'.repeat(64);
 await assert.rejects(verifyFiniteGhaCustody({custody,check:()=>{},now:()=>at,R1:at+480000,request:async()=>({value:{success:true,errors:[],messages:mode==='malformed-message'?[{code:10000,message:'ok',token:'private'}]:[],result}})}));
});
test('malformed envelope cannot leak provider extras',()=>{for(const value of [{success:true,errors:[],messages:null,result:{}},{success:true,errors:[],messages:[],result:{},token:'secret'}])assert.throws(()=>finiteCfEnvelope(value));});

test('finite QA custody accepts the renewed protected identity and refuses the expired identity',async()=>{
 const custody=finiteGhaCustody(),now=Date.parse("2026-12-15T11:26:53.824Z");
 assert.equal(custody.id,"562e05d5df46772053223e9701b0a069");
 assert.equal(custody.expiresAt,Date.parse("2026-12-22T02:59:59Z"));
 assert.equal(custody.policyHash,"9b44285e0eaf0b0d5d5c9e2018aac576563a2a7ffb76c20c62cf0941b5dfbc69");
 const request=result=>async()=>({value:{success:true,errors:[],messages:[],result}});
 const setup={custody,check:()=>{},now:()=>now,R1:now+480000};
 const active={id:custody.id,status:'active',expires_on:"2026-12-22T02:59:59Z"};
 assert.equal((await verifyFiniteGhaCustody({...setup,request:request(active)})).scopeVerified,false);
 await assert.rejects(verifyFiniteGhaCustody({...setup,request:request({...active,id:'761a5d01ef28afce589fac0b2da0f6d4',expires_on:'2026-12-08T02:59:59Z'})}));
 await assert.rejects(verifyFiniteGhaCustody({...setup,request:request({...active,id:'2953216dee93f0ee77650d0003c77e1b',expires_on:'2026-12-15T02:59:59Z'})}));
 await assert.rejects(verifyFiniteGhaCustody({...setup,R1:custody.expiresAt+1,request:request(active)}));
 await assert.rejects(verifyFiniteGhaCustody({...setup,now:()=>custody.expiresAt,R1:custody.expiresAt,request:request(active)}));
});

test('only the fixed deployable versions read accepts both empty arrays as null',()=>{
 const response={success:true,errors:null,messages:null,result:{items:[]},result_info:{page:0,per_page:100,count:0,total_count:0}};
 const path=FINITE_CANARY_DEPLOYABLE_VERSIONS_PATH;
 assert.deepEqual(finiteCfReadEnvelope(response,path),response.result);
 assert.deepEqual(finiteCfReadEnvelope({...response,errors:[],messages:[]},path),response.result);
 assert.throws(()=>finiteCfReadEnvelope(response,path.replace('/versions?','/deployments?')));
 assert.throws(()=>finiteCfReadEnvelope({...response,success:false},path));
 assert.throws(()=>finiteCfReadEnvelope({...response,errors:[{code:10000,message:'denied'}]},path));
});
