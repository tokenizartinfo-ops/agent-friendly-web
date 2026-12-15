import test from 'node:test';
import assert from 'node:assert/strict';
import {initialHash as hash,initialCanonical as encode} from '../lib/mcp-qa-finite-initial-material-records.mjs';
import {sealFinitePreparationIssuerRecord as seal,FINITE_PREPARATION_ISSUER_PREFIX as I} from '../lib/mcp-qa-finite-preparation-issuer-records.mjs';
import {sealFiniteOwnerIssuerProvenanceRecord as sdk,FINITE_OWNER_ISSUER_PROVENANCE_PREFIX as S} from '../lib/mcp-qa-finite-owner-issuer-provenance-records.mjs';
import {reservedReadHistory as p} from '../lib/mcp-qa-finite-independent-history.mjs';
import {reservedReadCopies,readSpentReservationBarrier} from '../lib/mcp-qa-finite-reserved-read.mjs';
const h=x=>x.repeat(64),uuid='11111111-1111-4111-8111-111111111111';
function fixture(){
 const base={preconnectionId:h('a'),actorId:h('b'),capsuleHash:p.capsuleHash,enrollmentHash:h('c'),sourceRevision:p.sourceRevision,qaVersionId:p.qaVersionId,I0:p.I0,C0:p.alarmAt,C1:p.alarmAt+180000};
 const i=seal('Identity',{...base,subject:'SYN',accessRealmHash:h('d'),projectId:'test',projectRevision:1,clientId:'client',resource:'https://delegated-canary.agentfriendlyweb.dev/mcp',authorizationHash:h('e'),grantId:uuid,requestedScopes:['afw:project:read'],consentExpiresAt:new Date(base.C0).toISOString(),reservedAt:p.reservedAt});
 const r=seal('Reservation',{purpose:'afw.finite-preparation-issuer-reservation.v1',identity:i,requestHash:h('f'),issuedAt:p.reservedAt,deadline:p.reservedAt+5000});
 const link={identityHash:i.identityHash,reservationHash:r.recordHash};
 const freeze=seal('Freeze',{purpose:'afw.finite-preparation-issuer-freeze.v1',...link,frozenAt:p.alarmAt});
 const send=seal('Send',{purpose:'afw.finite-preparation-issuer-send.v1',...link,operation:'close_fence',requestId:uuid,requestHash:hash('afw.finite-owner-cleanup-fence-request.v1',{identityHash:i.identityHash}),issuedAt:p.fencedAt-1,deadline:p.fencedAt+100});
 const barrier={preconnection_id:i.preconnectionId,authorization_hash:i.authorizationHash,grant_id:i.grantId,enrollment_hash:i.enrollmentHash,identity_hash:i.identityHash,reserved_at:p.reservedAt,forward_until:i.C0,cleanup_until:i.C1,fence_request_id:uuid,fenced_at:p.fencedAt};
 const ack=seal('Ack',{purpose:'afw.finite-preparation-issuer-ack.v1',sendHash:send.recordHash,rowHash:hash('afw.finite-preparation-issuer-row.v1',barrier),outcome:'applied',observedAt:p.fencedAt+1});
 const root=sdk('Root',{purpose:'afw.finite-owner-issuer-root.v1',...base,mVersionId:p.connectionVersionId,originalConnectionReceiptHash:h('9'),createdAt:p.reservedAt-40});
 const begin=sdk('SdkSend',{purpose:'afw.finite-owner-sdk-send.v1',rootHash:root.recordHash,operation:'sdk_begin',originalRequestId:uuid,originalRequestHash:r.requestHash,bindingHash:r.requestHash,issuedAt:p.reservedAt-35,deadline:p.reservedAt+10});
 const observed=sdk('SdkObserved',{purpose:'afw.finite-owner-sdk-observed.v1',sendHash:begin.recordHash,outcome:'resolved',observedAt:p.reservedAt-2,resultHash:hash('afw.finite-owner-sdk-begin-result.v1',{authorizationHash:i.authorizationHash,requestHash:r.requestHash})});
 const data=new Map();
 for(const [prefix,obj] of [[I,{reservation:r,freeze,'close_fence:send':send,'close_fence:ack':ack}],[S,{root,'sdk_begin:send':begin,'sdk_begin:observed':observed}]]){
  for(const [k,v] of Object.entries(obj))data.set(prefix+i.preconnectionId+':'+k,encode(v));
 }
 return {data,barrier,scan:async prefix=>new Map([...data].filter(([k])=>k.startsWith(prefix))),archive:'history:',capsule:base,actorId:base.actorId,enrollment:{recordHash:base.enrollmentHash},pre:{owner:{accessRealmHash:i.accessRealmHash},expiresAt:base.C0},material:{ownerSelection:{subject:i.subject,project:{projectId:i.projectId,revision:1},clientId:i.clientId,resource:i.resource}},activation:{receiptHash:h('9'),completedAt:p.reservedAt-50}};
}
test('preserve seven original rows only with the matching terminal D1 row and no downstream record',async()=>{
 const f=fixture(),copies=await reservedReadCopies(f);
 assert.equal(copies.length,7);assert.equal(new Set(copies.map(v=>v[1])).size,7);
 for(const [src,dest,raw] of copies){assert.equal(f.data.get(src),raw);assert(dest.startsWith('history:spent-'));}
 for(const [src] of copies){const v=fixture();v.data.delete(src);await assert.rejects(reservedReadCopies(v));}
 for(const k of [I+'foreign',I+f.capsule.preconnectionId+':open_fence:send',S+'grant','connection-authorization:other']){
  const v=fixture();v.data.set(k,'unexpected');await assert.rejects(reservedReadCopies(v));
 }
 for(const mutate of [v=>v.barrier.fenced_at++,v=>v.actorId=h('3'),v=>v.material.ownerSelection.subject='other',v=>v.activation.receiptHash=h('3')]){
  const v=fixture();mutate(v);await assert.rejects(reservedReadCopies(v));
 }
});
test('fresh primary denies active, ambiguous, foreign or incomplete evidence',async()=>{
 const row={...fixture().barrier,consents:0,grants:0,events:0,tickets:0};
 const db=results=>({withSession(mode){assert.equal(mode,'first-primary');return {prepare(sql){assert(sql.startsWith('SELECT '));return {bind(...args){assert.deepEqual(args,[p.I0,p.alarmAt]);return {async all(){return {success:true,results};}};}};}};}});
 const read=rows=>readSpentReservationBarrier(db(rows),()=>{});
 assert.deepEqual(await read([row]),fixture().barrier);
 for(const rows of [[],[row,row],...['consents','grants','events','tickets','reserved_at','fenced_at','forward_until','cleanup_until'].map(k=>[{...row,[k]:1}])])await assert.rejects(read(rows));
});
