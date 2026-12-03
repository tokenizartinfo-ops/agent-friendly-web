import test from 'node:test';
import assert from 'node:assert/strict';
import * as admission from '../lib/mcp-qa-cloud-lifecycle-admission.mjs';
import {bootstrapWorld} from './fixtures/finite-bootstrap-world.mjs';
test('QA publication has its own exact authenticated command and cannot reuse a closed clone admission',async()=>{
 assert.equal(typeof admission.validateQaCandidatePublicationCommand,'function');
 const w=await bootstrapWorld(),source=w.context.sourceRevision;
 w.event.comment.body='/afw-qa-candidate-publish v1 '+source+' '+'e'.repeat(64)+' 301 302';
 const a=admission.validateQaCandidatePublicationCommand({event:w.event,context:w.context,now:Date.now});
 assert.equal(a.sourceRevision,source);assert.equal(a.releaseZipSha256,'e'.repeat(64));
 assert.equal(a.expiresAt,a.createdAt+300000);assert.equal(a.cleanupExpiresAt,a.createdAt+480000);
 assert.throws(()=>admission.assertQaCandidatePublicationClaim({...a}));
 assert.throws(()=>admission.validateQaLifecycleCommand({event:w.event,context:w.context,now:Date.now}));
 for(const body of ['/afw-qa-deploy-observe-restore v1 '+source,
  '/afw-qa-candidate-publish v1 '+source+' '+'e'.repeat(64)+' 301 301',
  w.event.comment.body+' extra']){
  w.event.comment.body=body;assert.throws(()=>admission.validateQaCandidatePublicationCommand({event:w.event,context:w.context,now:Date.now}));
 }
});
