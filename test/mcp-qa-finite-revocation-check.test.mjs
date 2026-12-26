import test from 'node:test';
import assert from 'node:assert/strict';
import {initialHash as hash} from '../lib/mcp-qa-finite-initial-material-records.mjs';
import {compareGrantRevocation,inspectRevocation} from '../lib/mcp-qa-finite-revocation-check.mjs';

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
