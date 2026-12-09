import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {SourceTextModule,SyntheticModule} from 'node:vm';
import * as evidence from '../lib/mcp-finite-evidence.mjs';
import * as hashes from '../lib/mcp-restoration-configuration.mjs';
import {inertNamedConfirmationPolicy} from './fixtures/inert-named-confirmation-policy.mjs';
import {finiteActivationConfigurationHash} from '../lib/mcp-activation-observer.mjs';
import * as confirmation from '../lib/mcp-qa-finite-confirmation-bundle.mjs';
const {projectPrivateQaFiniteConfirmationBundle,reconstructPrivateQaFiniteConfirmationBundle,readPrivateQaFiniteConfirmationBundleRecord}=confirmation;

function fixture(){
 const script='export default {}',workerHash=createHash('sha256').update(script).digest('hex');
 const artifact={script,sourceRevision:'a'.repeat(40),sourceTree:'b'.repeat(40),programHash:'c'.repeat(64),workerHash,sourceCheck:'git-inputs-before-after-v1'};
 const policy=inertNamedConfirmationPolicy(artifact);
 policy.observation.configuration.compatibility_flags=['nodejs_compat','global_fetch_strictly_public','enable_request_signal'];
 policy.plan.configurationHash=finiteActivationConfigurationHash(policy.observation.configuration);
 const receipt={receiptHash:'d'.repeat(64),sourceRevision:artifact.sourceRevision,moduleHash:workerHash,versionId:policy.observation.versionId,deploymentId:policy.observation.deploymentId,activationHash:policy.plan.configurationHash};
 const resident={...artifact,module:{sha256:workerHash},bytes:Buffer.from(script)};
 return {bundle:{artifact,policy},receipt,resident};
}
test('named confirmation binds the installed canary restoration digest before provider reads',async()=>{
 const {bundle,receipt,resident}=fixture(),{policy}=bundle,o=policy.observation;
 resident.module.bytes=resident.bytes.length;
 const record=confirmation.projectPrivateQaFiniteConfirmationBundle(bundle,receipt);
 const pin={versionId:o.versionId,deploymentId:o.deploymentId,configurationHash:hashes.restorationConfigurationHash(o.configuration),module:resident.module};
 const plan={deployments:{canaryLive:pin,qaLive:{}},resources:{namespaceId:o.namespaceId,applicationId:o.applicationId},
  trialId:policy.plan.trialId,T0:policy.startAt,N1:policy.expiresAt,selectors:{programHash:resident.programHash}};
 const execution={intentId:'synthetic-intent',sourceRevision:bundle.artifact.sourceRevision};
 let reads=0;
 const readProvider=async()=>{reads++;};
 const dependencies=new Map([
  ['./mcp-finite-evidence.mjs',evidence],
  ['./mcp-restoration-configuration.mjs',hashes],
  ['./mcp-qa-finite-confirmation-bundle.mjs',confirmation],
  ['./mcp-qa-finite-confirmation-provenance.mjs',{readPrivateQaFiniteNominalExecution:async()=>({plan,execution,prepared:{},createWindow:{}})}],
  ['./mcp-qa-finite-installed-policy.mjs',{readPrivateQaFiniteInstalledPolicy:async()=>({record}),assertPrivateQaFiniteInstalledPlan(){}}],
  ['./mcp-qa-finite-candidate-residency.mjs',{readPrivateQaFiniteCandidate:()=>resident}],
  ['./mcp-qa-finite-fixed-policy-engine.mjs',{createFiniteFixedPolicyEngine:()=>({
   readLauncherPrepared:readProvider,readNominalInstance:readProvider,readPointer:readProvider,readVersion:readProvider
  })}],
  ['./mcp-qa-finite-launch-inventory.mjs',{createPrivateQaFiniteLaunchParent:({deadline})=>({deadline,check:Date.now})}],
  ['./mcp-qa-finite-trial-control.mjs',{readPrivateQaFinitePlan:()=>({plan})}]
 ]);
 const actor=new SourceTextModule(await readFile(new URL('../lib/mcp-qa-finite-confirmation-actor.mjs',import.meta.url),'utf8'));
 await actor.link(specifier=>{
  const dependency=dependencies.get(specifier);assert.ok(dependency,specifier);
  const names=Object.keys(dependency);
  return new SyntheticModule(names,function(){for(const name of names)this.setExport(name,dependency[name]);});
 });
 await actor.evaluate();
 const createdAt=Date.now(),refs={bundleHash:record.bundleHash,instanceId:'synthetic',createdAt,deadline:createdAt+20000};
 const read=()=>actor.namespace.readPrivateQaFiniteConfirmationFromActor({ctx:{},env:{},refs});
 assert.equal((await read()).record,record);
 assert.equal(reads,4);
 pin.configurationHash=hashes.qaClosedConfigurationHash(o.configuration);
 await assert.rejects(read,/Finite confirmation material unavailable/);
 assert.equal(reads,4);
});

test('installed policy retains its exact named bundle commitment without duplicating the script',()=>{
 const {bundle,receipt,resident}=fixture();
 const retained=projectPrivateQaFiniteConfirmationBundle(bundle,receipt);
 assert.equal(Object.hasOwn(retained.artifact,'script'),false);
 assert.deepEqual(reconstructPrivateQaFiniteConfirmationBundle(retained,resident),bundle);
 assert.throws(()=>readPrivateQaFiniteConfirmationBundleRecord(retained,{...receipt,deploymentId:'other'}));
 assert.throws(()=>readPrivateQaFiniteConfirmationBundleRecord(retained,{...receipt,receiptHash:'e'.repeat(64)}));
 assert.throws(()=>reconstructPrivateQaFiniteConfirmationBundle({...retained,bundleHash:'f'.repeat(64)},resident));
 assert.throws(()=>reconstructPrivateQaFiniteConfirmationBundle(retained,{...resident,bytes:Buffer.from('different')})); 
});
