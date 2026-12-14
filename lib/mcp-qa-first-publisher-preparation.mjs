import {publicationFailure} from './mcp-qa-publication-diagnostic.mjs';
import {fileURLToPath} from 'node:url';
import {finiteGhaCustody,verifyFiniteGhaCustody} from './mcp-qa-finite-custody.mjs';
import {finiteSeedWire} from './mcp-qa-finite-seed-wire.mjs';
import {assertQaCandidatePublicationAdmission} from './mcp-qa-cloud-lifecycle-admission.mjs';
import {bootstrapCanonical,bootstrapHash} from './mcp-qa-finite-bootstrap-record.mjs';
import {finitePublicStaticExpectation} from './mcp-qa-finite-profile.mjs';
const prepared=new WeakMap(),fail=()=>{throw Error('QA candidate publisher preparation unavailable');};
/** Original source compiler and actual primary evidence only. No serialized proof is authority. */
export async function prepareQaCandidatePublication({admission,githubToken,credential,r2Credential,fetchImpl,now,signal}){
 const check=()=>{assertQaCandidatePublicationAdmission(admission);if(signal.aborted)fail();};
 let cf,stage='compiler';try{
  const {readFiniteCandidatePreEntryPrimary}=await import('./mcp-qa-finite-pre-entry-primary.mjs');
  const {verifyFiniteCandidatePreEntry,verifyFinitePreEntryCustodyWitness}=await import('../scripts/verify-finite-pre-entry-evidence.mjs');
  check();const {compileFiniteNativeStaging}=await import(new URL('../scripts/build-finite-native-package.mjs',import.meta.url).href);
  const staging=await compileFiniteNativeStaging({cwd:fileURLToPath(new URL('..',import.meta.url)),sourceRevision:admission.sourceRevision});check();
  stage='credential';
  cf=finiteSeedWire({fetchImpl,now,signal,credential,origin:'https://api.cloudflare.com/client/v4',check,duration:300000,limit:65536,requests:4});
  await verifyFiniteGhaCustody({custody:finiteGhaCustody(),request:p=>cf.request(p),check,now,R1:admission.cleanupExpiresAt});check();
  stage='primary';
  const evidence=await readFiniteCandidatePreEntryPrimary({sourceRevision:admission.sourceRevision,draftRunId:admission.draftRunId,custodyRunId:admission.custodyRunId,githubToken,credential,fetchImpl,now,signal,check});check();
  stage='candidate_archive';
  const candidateEvidence=await verifyFiniteCandidatePreEntry({evidence,r2Credential,sourceRevision:admission.sourceRevision,sourceTree:staging.sourceTree,workflowHash:staging.buildWorkflowHash,expectedArchiveSha256:admission.releaseZipSha256,expectedQaLive:staging.modules.qaLive,fetchImpl,now,signal});check();
  if(Date.parse(candidateEvidence.restoredAt)>admission.createdAt||staging.purpose!=='afw.finite-native-compiler-staging.v1'||staging.completePackage!==false||staging.operationalReadiness!==false)fail();
  stage='custody_witness';
  const custodyWitness=verifyFinitePreEntryCustodyWitness(evidence);check();
  if(custodyWitness.versionId!==candidateEvidence.candidateVersionId||custodyWitness.expiresAt<=admission.cleanupExpiresAt)fail();
  stage='compiled_descriptor';
  const descriptor=structuredClone(staging.modules.qaLive),bytes=Buffer.from(staging.files['qaLive/index.mjs']);
  if(descriptor.provenance?.kind!=='compiled-source.v1'||descriptor.provenance.sourceRevision!==admission.sourceRevision||descriptor.provenance.sourceTree!==staging.sourceTree||bytes.length!==descriptor.module.bytes||bootstrapHash(bytes)!==descriptor.module.sha256||bootstrapCanonical(descriptor.publicStatic)!==bootstrapCanonical(finitePublicStaticExpectation('qaLive')))fail();
  const handle=Object.freeze({purpose:'afw.qa-candidate-publication-prepared.v1',sourceRevision:admission.sourceRevision,sourceTree:staging.sourceTree,releaseZipSha256:admission.releaseZipSha256,readOnly:true,authorizesEffects:false,operationalReadiness:false});
  prepared.set(handle,{admission,descriptor,bytes,candidateEvidence,custodyWitness,credential,githubToken,fetchImpl,now});return handle;
 }catch(error){throw publicationFailure(stage,error);}finally{cf?.close();}
}
/** Controller gets copies, tied to this live original admission. */
export function requireQaCandidatePublicationPrepared(handle,admission,{credential,githubToken,fetchImpl,now}){
 assertQaCandidatePublicationAdmission(admission);const p=prepared.get(handle);if(!p||p.admission!==admission||p.credential!==credential||p.githubToken!==githubToken||p.fetchImpl!==fetchImpl||p.now!==now)fail();
 return {descriptor:structuredClone(p.descriptor),bytes:Buffer.from(p.bytes),candidateEvidence:structuredClone(p.candidateEvidence),custodyWitness:p.custodyWitness};
}
