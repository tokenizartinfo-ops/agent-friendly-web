import test from 'node:test';
import assert from 'node:assert/strict';
import {initialHash as hash} from '../lib/mcp-qa-finite-initial-material-records.mjs';
import {requireFiniteCloseOnlyFence as check} from '../lib/mcp-qa-finite-terminal-fence.mjs';
import {FINITE_PREPARATION_ISSUER_OPERATIONS as operations} from '../lib/mcp-qa-finite-preparation-issuer-records.mjs';
const h=x=>x.repeat(64),id='11111111-1111-4111-8111-111111111111';
function sample(){
 const identity={preconnectionId:h('1'),authorizationHash:h('2'),grantId:id,enrollmentHash:h('3'),identityHash:h('4'),reservedAt:11,C0:100,C1:130};
 const links={identityHash:h('4'),reservationHash:h('5')};
 const send={...links,recordHash:h('6'),requestId:id,operation:'close_fence',issuedAt:104,deadline:120,requestHash:hash('afw.finite-owner-cleanup-fence-request.v1',{identityHash:h('4')})};
 const row={preconnection_id:h('1'),authorization_hash:h('2'),grant_id:id,enrollment_hash:h('3'),identity_hash:h('4'),reserved_at:11,forward_until:100,cleanup_until:130,fence_request_id:id,fenced_at:105};
 const ack={sendHash:h('6'),observedAt:110,outcome:'applied',rowHash:hash('afw.finite-preparation-issuer-row.v1',row)};
 const ops=Object.fromEntries(operations.map(op=>[op,{send:null,ack:null}]));
 ops.close_fence={send,ack};
 return {row,issuer:{reservation:{recordHash:h('5'),identity,issuedAt:12},freeze:{...links,frozenAt:101},operations:ops}};
}
test('reservation without an open intent can end in a matching close-only SQL barrier',()=>{
 const {issuer,row}=sample(),before=structuredClone(issuer);
 check(issuer,row);assert.deepEqual(issuer,before);
});
test('a terminal row alone never proves a closure or a previous open',()=>{
 for(const mutate of [
  v=>v.issuer.freeze=null,v=>v.issuer.freeze.frozenAt=106,v=>v.issuer.operations.close_fence.send=null,
  v=>v.issuer.operations.close_fence.ack=null,v=>v.issuer.operations.close_fence.send.requestHash=h('9'),
  v=>v.issuer.operations.close_fence.ack.sendHash=h('0'),v=>v.issuer.operations.close_fence.ack.outcome='no_mutation',
  v=>v.issuer.operations.close_fence.ack.observedAt=120,v=>v.issuer.operations.close_fence.ack.rowHash=h('a'),
  v=>v.issuer.reservation.identity.preconnectionId=h('7'),
  ...operations.filter(op=>op!=='close_fence').flatMap(op=>['send','ack'].map(k=>v=>v.issuer.operations[op][k]={}))
 ]){const v=sample();mutate(v);assert.throws(()=>check(v.issuer,v.row));}
 for(const delta of [{fenced_at:null},{fenced_at:103},{fenced_at:120},{identity_hash:h('a')},{fence_request_id:null},{grant_id:'other'}]){
  const {issuer,row}=sample();Object.assign(row,delta);
  issuer.operations.close_fence.ack.rowHash=hash('afw.finite-preparation-issuer-row.v1',row);
  assert.throws(()=>check(issuer,row));
 }
});
