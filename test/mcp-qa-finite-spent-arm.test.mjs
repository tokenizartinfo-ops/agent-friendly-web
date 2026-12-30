import test from 'node:test';
import assert from 'node:assert/strict';
import {sealFiniteInitialCleanupRecord as seal} from '../lib/mcp-qa-finite-initial-cleanup-records.mjs';
import {describeSpentArm} from '../lib/mcp-qa-finite-spent-arm.mjs';

function setup(visits=[1,2,3]){
 const I0=1800000000000,C0=I0+900000,C1=C0+180000,planHash='b'.repeat(64);
 const entry={entryHash:'1'.repeat(64),commandId:123,sourceRevision:'c'.repeat(40),
  sourceTree:'d'.repeat(40),qaVersionId:'12345678-1234-4123-8123-123456789012',
  initialInstanceId:'afw-finite-initial-'+'a'.repeat(64),I0,initialDeadline:I0+300000,operationDeadline:I0+30000};
 const common={materialHash:'2'.repeat(64),moduleHash:'3'.repeat(64),configurationHash:'4'.repeat(64),
  manifestHash:'5'.repeat(64),baselineVersionId:'baseline',baselineDeploymentId:'deployment'};
 const plan={...entry,...common,forwardDeadline:entry.operationDeadline,C0,C1,recordHash:planHash,candidateVersionId:'candidate'};
 const receipt={...common,uploadedVersionId:'candidate',recordedAt:I0+11000,
  authorizesEffects:false,completePackage:false,operationalReadiness:false};
 let state=seal('State',{planHash,deliveries:0,status:'pending',nextAt:C0,previousHash:null});
 const arm=seal('ArmAck',{planHash,stateHash:state.recordHash,alarmAt:C0,acknowledgedAt:I0+12000});
 for(const n of visits)state=seal('State',{planHash,deliveries:n,status:n===3?'admin_pending':'processing',
  nextAt:n===3?null:C0+n*60000,previousHash:state.recordHash});
 return [entry,plan,state,arm,receipt,C1+1];
}
test('a spent initial arm reports only digests, including skipped alarm slots',()=>{
 for(const path of [[1,2,3],[1,3],[2,3],[3]]){
  const args=setup(path);
  assert.deepEqual(describeSpentArm(...args),{planHash:args[1].recordHash,
   armHash:args[3].recordHash,stateHash:args[2].recordHash});
 }
});
test('an active, crossed or malformed arm cannot be reported as spent',()=>{
 for(const path of [[],[1],[1,2],[1,1,3],[2,1,3],[3,3]])assert.throws(()=>describeSpentArm(...setup(path)));
 const args=setup();
 for(const time of [undefined,NaN,args[1].C0,args[1].C1])assert.throws(()=>describeSpentArm(...args.slice(0,-1),time));
 for(const [n,k,v] of [[0,'entryHash','other'],[1,'commandId',987],[1,'forwardDeadline',1],
  [2,'nextAt',1],[2,'planHash','other'],[2,'previousHash',null],[2,'status','complete'],
  [3,'planHash','other'],[3,'stateHash','wrong'],[3,'alarmAt',1],[3,'acknowledgedAt',args[1].forwardDeadline],
  [3,'acknowledgedAt',args[4].recordedAt-1],[4,'uploadedVersionId','other'],[4,'authorizesEffects',true],
  [4,'completePackage',true],[4,'operationalReadiness',true],[4,'manifestHash','other'],[4,'moduleHash','other'],
  [4,'baselineDeploymentId','other']]){
  const attempt=args.slice();attempt[n]={...args[n],[k]:v};assert.throws(()=>describeSpentArm(...attempt));
 }
});
