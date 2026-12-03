import test from 'node:test';
import assert from 'node:assert/strict';
import {validateQaBootstrapCommand,assertQaBootstrapAdmission} from '../lib/mcp-qa-finite-bootstrap-admission.mjs';
import {bootstrapWorld} from './fixtures/finite-bootstrap-world.mjs';
test('normal authenticated bootstrap v2 pins exact candidate and independent runs under original P0',async()=>{
 const w=await bootstrapWorld();
 w.event.comment.body='/afw-qa-finite-bootstrap v2 '+w.context.sourceRevision+' '+'e'.repeat(64)+' 301 302';
 const a=validateQaBootstrapCommand({event:w.event,context:w.context,now:Date.now});
 assert.equal(a.commandVersion,2);assert.equal(a.releaseZipSha256,'e'.repeat(64));
 assert.equal(a.draftRunId,301);assert.equal(a.custodyRunId,302);
 assert.equal(a.P0,Date.parse(w.event.comment.created_at));assert.equal(a.Pend,a.P0+300000);
 assert.equal(assertQaBootstrapAdmission(a),a);
 assert.throws(()=>assertQaBootstrapAdmission({...a}));
 for(const tail of [' 301 301',' 0301 302',' 301 302 extra']){
  w.event.comment.body='/afw-qa-finite-bootstrap v2 '+w.context.sourceRevision+' '+'e'.repeat(64)+tail;
  assert.throws(()=>validateQaBootstrapCommand({event:w.event,context:w.context,now:Date.now}));
 }
});

test('v2 bootstrap codec keeps candidate evidence source/ZIP/runs exact and non-authorizing',async()=>{
 const {qualifySyntheticBootstrapCandidate}=await import('./fixtures/finite-bootstrap-world.mjs');
 const {validateFiniteQaBootstrap,finiteQaBootstrapClaimRef}=await import('../lib/mcp-qa-finite-bootstrap-record.mjs');
 const w=await qualifySyntheticBootstrapCandidate(await bootstrapWorld());
 assert.equal(validateFiniteQaBootstrap(w.record).commandVersion,2);
 const claim=finiteQaBootstrapClaimRef(w.record);
 assert.equal(finiteQaBootstrapClaimRef({...w.record,runId:w.record.runId+1}),claim,'same command cannot acquire another durable claim by reexecution');
 for(const mutate of [r=>r.releaseZipSha256='f'.repeat(64),r=>r.candidateEvidence.sourceRevision='f'.repeat(40),
  r=>r.candidateEvidence.custodyRunId++,r=>r.candidateEvidence.authorizesDeployment=true,
  r=>r.candidateEvidence.completePackage=true,r=>delete r.candidateEvidence]){
  const r=structuredClone(w.record);mutate(r);assert.throws(()=>validateFiniteQaBootstrap(r));
 }
});
