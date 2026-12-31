import test from 'node:test';
import assert from 'node:assert/strict';
import {QA_CLOUD_CLOSED_PINS as archived} from '../lib/mcp-qa-cloud-closed-pins.mjs';
import {QA_CLOUD_CLOSED_PINS as live} from '../lib/mcp-qa-cloud-runtime-pins.mjs';
import {matchesInterruptedBaseline as matches} from '../lib/mcp-qa-finite-interrupted-baseline.mjs';
import {sealFiniteInitialUploadRecord as seal} from '../lib/mcp-qa-finite-initial-upload-records.mjs';
import {FINITE_INITIAL_CALLBACK_DONOR} from '../lib/mcp-qa-finite-initial-upload-wire.mjs';
const previous={baselineVersionId:archived.canary.id,baselineDeploymentId:'eb0592fa-1b43-4e66-a2d7-cc456e7e0c69'};
test('the served copy is separate from both the historical release and the signing donor',()=>{
 assert.equal(live.canary.id,'1ee314af-f5f1-464b-8303-e1149c39e988');
 assert.equal(FINITE_INITIAL_CALLBACK_DONOR,'fd17aa4a-4b37-46b5-bea6-42f7f63436d8');
 assert.equal(new Set([archived.canary.id,live.canary.id,FINITE_INITIAL_CALLBACK_DONOR]).size,3);
 assert.deepEqual(live.canary.module,archived.canary.module);
 assert.equal(live.canary.configurationHash,archived.canary.configurationHash);
});
test('retired upload and arm match only their actual hashes, kinds and deployment',()=>{
 const pins={Backup:'b10ab48875d289dc51eca65276c0cdba78f02b28c20060c1604588a00da7a90f',
  Send:'d814b5ee9aa1a96bb3363ddde6283cf55c7efc749b55ccdc0aac2b72d5037675',
  Receipt:'4e54f06993ad7d19d2f00d121b7949b97aafe48aaeda8422dea360d35bd94b27',
  Plan:'a8160aa534fdb1d9f93da20ef97b0793778c6da0921d4be41a169333d3919d35'};
 for(const [kind,recordHash] of Object.entries(pins)){
  const row={...previous,recordHash,commandId:8234673495};
  assert.equal(matches(kind,row),true);
  for(const other of [...Object.keys(pins),'deployment','ActivationSend','__proto__']){
   if(other!==kind)assert.equal(matches(other,row),false);
  }
  for(const delta of [{recordHash:'f'.repeat(64)},{baselineVersionId:live.canary.id},
    {baselineDeploymentId:live.canary.deploymentId},{baselineDeploymentId:'7b5a3683-eb21-4f6c-95d4-639570595362'}]){
   assert.equal(matches(kind,{...row,...delta}),false);
  }
 }
 assert.equal(matches('Plan',{...previous,recordHash:pins.Plan,commandId:7637408306}),false);
});
test('a newly sealed receipt cannot borrow a retired pointer',()=>{
 const digest='a'.repeat(64),v={entryHash:digest,materialHash:digest,sourceRevision:'b'.repeat(40),
  sourceTree:'c'.repeat(40),qaVersionId:live.qaClosed.id,initialInstanceId:'afw-finite-initial-'+digest,
  manifestHash:digest,sendHash:digest,ackHash:digest,uploadedVersionId:'11111111-1111-4111-8111-111111111111',
  moduleHash:digest,configurationHash:digest,baselineVersionId:live.canary.id,baselineDeploymentId:live.canary.deploymentId,
  beforeObservedAt:1,afterObservedAt:2,recordedAt:3,authorizesEffects:false,completePackage:false,operationalReadiness:false};
 assert.equal(seal('Receipt',v).baselineVersionId,live.canary.id);
 for(const delta of [previous,{baselineVersionId:archived.canary.id},{baselineVersionId:FINITE_INITIAL_CALLBACK_DONOR}]){
  assert.throws(()=>seal('Receipt',{...v,...delta}));
 }
});
