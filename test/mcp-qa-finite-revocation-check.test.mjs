import test from 'node:test';
import assert from 'node:assert/strict';
import {initialHash as hash} from '../lib/mcp-qa-finite-initial-material-records.mjs';
import {classifySpentRevocation,compareGrantRevocation,inspectRevocation} from '../lib/mcp-qa-finite-revocation-check.mjs';

function specimen(){
 const row={revoked_at:new Date(500).toISOString()};
 const grant={scopes:['afw:project:read'],createdAt:'issued',expiresAt:'expired'};
 const ack={rowHash:'fence',observedAt:300},identityHash='synthetic';
 const reservation={identity:{identityHash},recordHash:'reserved'};
 const send={requestId:'first'};
 const revoke={operation:'revoke_grant',requestId:'second',identityHash,reservationHash:reservation.recordHash,
  requestHash:hash('afw.finite-owner-cleanup-grant-request.v1',{identityHash,barrierHash:ack.rowHash,expectedGrant:grant}),
  recordHash:'revocation',issuedAt:400,deadline:700};
 const revokeAck={sendHash:revoke.recordHash,rowHash:hash('afw.finite-preparation-issuer-row.v1',row),
  outcome:'applied',observedAt:600};
 return {reservation,send,ack,grant,row,revoke,revokeAck,C1:1000,recoveredAt:new Date(800).toISOString()};
}

test('closed comparison enforces every archive boundary without disclosing any row or issuer value',()=>{
 const check=compareGrantRevocation;
 assert.equal(check(specimen()),'V');
 for(const [path,key,value,code] of [
  ['revoke','operation','grant','B'],['revoke','requestId','first','B'],
  ['revoke','reservationHash','other','B'],['revoke','identityHash','other','B'],
  ['ack','rowHash','other','Q'],['grant','scopes',[],'Q'],['revoke','requestHash','other','Q'],
  ['row','revoked_at','invalid','T'],['revoke','deadline',NaN,'T'],
  ['revoke','issuedAt',299,'F'],['revoke','issuedAt',501,'L'],
  ['revoke','deadline',500,'D'],['revoke','deadline',1001,'D'],
  ['revokeAck','sendHash','unrelated','S'],['revokeAck','rowHash','unrelated','H'],
  ['revokeAck','outcome','no_mutation','A'],['revokeAck','observedAt',499,'E'],
  ['revokeAck','observedAt',700,'X']
 ]){
  const d=specimen();d[path][key]=value;
  const before=structuredClone(d);
  assert.equal(check(d),code);assert.deepEqual(d,before);
 }
 const valid=specimen();
 valid.revoke.issuedAt=valid.revokeAck.observedAt=500;
 valid.recoveredAt=new Date(500).toISOString();
 assert.equal(check(valid),'V');
 valid.recoveredAt=new Date(499).toISOString();
 assert.equal(check(valid),'R');
 assert.equal(inspectRevocation({rows:new Map(),entry:{commandId:1},proof:{commandId:2}}),'P');
});

test('two clocks require an exact returned row, the original intervals and independent restoration',()=>{
 function scenario(){
  const input=specimen(),{reservation,row,revokeAck}=input;
  const identity={I0:1,capsuleHash:'capsule',sourceRevision:'source',qaVersionId:'version',reservedAt:2};
  Object.assign(reservation.identity,{...identity,C0:200,C1:1000});
  Object.assign(row,{exchanged_at:'',scopes_json:'["afw:project:read"]',created_at:'issued'});
  revokeAck.rowHash=hash('afw.finite-preparation-issuer-row.v1',row);
  revokeAck.observedAt=499;
  const p={...identity,alarmAt:200,planHash:'plan',fencedAt:260,consumedAt:'issued',
   revokedAt:row.revoked_at,recoveredAt:input.recoveredAt,restoredId:'restored'};
  const recovery={restoreSend:{recordHash:'restore',planHash:p.planHash,issuedAt:600,deadline:990},
   restoreAck:{sendHash:'restore',planHash:p.planHash,deploymentId:p.restoredId,acknowledgedAt:870}};
  return {input,p,recovery};
 }
 const {input,p,recovery}=scenario(),before=structuredClone({input,p,recovery});
 assert.equal(compareGrantRevocation(input),'E');
 assert.equal(classifySpentRevocation(input,p,null),'E');
 assert.equal(classifySpentRevocation(input,p,recovery),'C');
 assert.deepEqual({input,p,recovery},before);
 for(const change of [
  t=>t.input.revokeAck.observedAt=399,t=>t.input.revoke.deadline=500,
  t=>t.input.revokeAck.outcome='no_mutation',t=>t.input.revokeAck.sendHash='other',
  t=>t.input.revokeAck.rowHash='wrong',t=>t.input.revoke.requestHash='wrong',
  t=>t.p.qaVersionId='other',t=>t.p.consumedAt='other',t=>t.p.sourceRevision='other',
  t=>t.p.capsuleHash='other',t=>t.p.fencedAt=501,t=>t.p.planHash='other',
  t=>t.p.revokedAt=new Date(501).toISOString(),t=>t.p.restoredId='other',
  t=>t.recovery.restoreSend.issuedAt=498,t=>t.recovery.restoreSend.issuedAt=801,
  t=>t.recovery.restoreAck.sendHash='unrelated',t=>t.recovery.restoreAck.acknowledgedAt=499,
  t=>t.recovery.restoreAck.acknowledgedAt=990,t=>t.recovery.restoreSend.deadline=1001,
  t=>{t.input.row.exchanged_at='used';t.input.revokeAck.rowHash=hash('afw.finite-preparation-issuer-row.v1',t.input.row);}
 ]){
  const t=scenario();change(t);
  assert(!['C','V'].includes(classifySpentRevocation(t.input,t.p,t.recovery)));
 }
});
