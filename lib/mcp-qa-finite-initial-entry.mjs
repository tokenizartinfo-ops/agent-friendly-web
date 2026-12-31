import {beforeFormCommand,preFormVersion,preFormEvidence,requirePreFormCommitment} from './mcp-qa-finite-before-form.mjs';
import {inspectPriorFinitePreparation} from './mcp-qa-finite-initial-observation.mjs';
import {readSpentReservationBarrier} from './mcp-qa-finite-reserved-read.mjs';
import {approvedReadRecovery,inactiveUploadFor,verifyInactiveUpload,expiredForm263,expiredForm248,expiredForm240,spentForm241,restoredAck243,expiredForm237,expiredForm232,expiredForm231,restoredAck228,isSealedConsent,interruptedReadHistory,interruptedAuthorizationHistory,reservedReadHistory,expiredFormHistory,verifyExpiredFormChain,unacknowledgedRead,inactiveRead222,verifyUnacknowledgedRead,restoredAckHistory,ackHistory,verifyAckHistory,readPreparation,verifyReadChain} from './mcp-qa-finite-independent-history.mjs';
import {readFiniteInitialArmedClosure} from './mcp-qa-finite-initial-armed-closure.mjs';
import {finiteInitialCustodyAt,assertFiniteInitialToken} from './mcp-qa-finite-initial-custody-profile.mjs';
import {FINITE_INITIAL_CAPSULE_KEY,sealFiniteInitialCapsule,encodeFiniteInitialCapsule,decodeFiniteInitialCapsule} from './mcp-qa-finite-initial-capsule-records.mjs';
import {resolveFiniteDeploymentAck,prepareFiniteInitialActivationWire,qualifyFiniteInitialActivationAck,qualifyFiniteInitialActivationCompletion} from './mcp-qa-finite-initial-activation-wire.mjs';
import {createFiniteInitialLease} from './mcp-qa-finite-initial-lease.mjs';
import {continueFiniteOwnerStageWork,retainFiniteOwnerStagePromise} from './mcp-qa-finite-stage-work.mjs';
import {FINITE_INITIAL_CLEANUP_PREFIX as CLEANUP,FINITE_INITIAL_CLEANUP_KINDS,sealFiniteInitialCleanupRecord as sealCleanup,encodeFiniteInitialCleanupRecord as encodeCleanup,decodeFiniteInitialCleanupRecord as decodeCleanup} from './mcp-qa-finite-initial-cleanup-records.mjs';
import {qualifyFiniteInitialHistoricalBaseline} from './mcp-qa-finite-historical-source.mjs';
import {qualifyFiniteWorkerVersion} from './mcp-finite-primary-inventory.mjs';
import {QA_CLOUD_CLOSED_PINS} from './mcp-qa-cloud-runtime-pins.mjs';
import {FINITE_INITIAL_CALLBACK_DONOR,buildFiniteInitialUpload,qualifyFiniteInitialUploadAck,qualifyFiniteInitialUploadedVersion,initialUploadSha as sha} from './mcp-qa-finite-initial-upload-wire.mjs';
import {sealFiniteInitialUploadRecord as sealUpload,encodeFiniteInitialUploadRecord as encodeUpload,decodeFiniteInitialUploadRecord as decodeUpload} from './mcp-qa-finite-initial-upload-records.mjs';
import {restorationConfigurationHash} from './mcp-restoration-configuration.mjs';
import {readFiniteQaBootstrapSourceExpectations} from './mcp-qa-finite-bootstrap-source.mjs';
import {readPrivateQaFiniteCandidate} from './mcp-qa-finite-candidate-residency.mjs';
import {createPrivateQaFiniteInitialMaterial} from './mcp-qa-finite-initial-material.mjs';
import {initialFields as fields,initialOwn as own,initialCanonical as canonical,initialHash as hash,initialHex as hex,initialInstanceId,decodeFiniteInitialMaterialRecord as decodeMaterial,encodeFiniteInitialMaterialRecord as encodeMaterial} from './mcp-qa-finite-initial-material-records.mjs';
import {hashFiniteInitialEntry,encodeFiniteInitialEntry,decodeFiniteInitialEntry} from './mcp-qa-finite-initial-entry-records.mjs';
import {archiveInterruptedInitialEntry,unpostedCommand,qualifyUnpostedMaterial} from './mcp-qa-finite-initial-history.mjs';
import {archiveRestoredInitialEntry,restoredPreparation} from './mcp-qa-finite-restored-history.mjs';
import {FINITE_CANARY_DEPLOYABLE_VERSIONS_PATH,finiteCfEnvelope,finiteCfReadEnvelope} from './mcp-qa-finite-custody.mjs';
import {finiteQaPointer} from './mcp-qa-finite-publication.mjs';
import {readPrivateQaFiniteHistoricalSource} from './mcp-qa-finite-historical-source.mjs';
import {readFiniteInitialHistorySchema} from './mcp-qa-finite-initial-history-schema.mjs';
import {readFiniteInitialOldGuard} from './mcp-qa-finite-initial-old-guard.mjs';
import {readFiniteInitialAfwWorkflows} from './mcp-qa-finite-workflow-inventory.mjs';
import {QA_GITHUB_READ_BINDING,readQaGithubCredential,qaGithubReadHeaders} from './mcp-qa-github-read.mjs';
const GH='https://api.github.com/repos/tokenizartinfo-ops/agent-friendly-web',CF='https://api.cloudflare.com/client/v4/accounts/85d0d5dadac3341a564f22ce885e9eec';
const KEY='afw.finite-initial-preparation.v1:entry',SLOT='afw-own-successor-closure-v1',WORKFLOW='afw-own-qa-private-bootstrap';
// Exact expired preparations observed in closed custody or the primary
// storage journal and inactive Workers version inventory.
const interruptedPreparations=new Map([
 [8234673495,'f24e2ff808b88afdd8afac9a605cfc79ff26719d4490693dad6a50aa3967230f'],
 [7742073452,'8e8441fdf5e1ff1edb3428de8e6c0e67111597c2b009d9b9f2225912799af823'],
 [unpostedCommand,'a5d4a8ded91bf5b485916d903ebccd234c1378b912fabd1f10e0d182d3f3c83f'],
 [7734889886,'adb27fcbc3188219969301986b81b55991fc756cf717098673e09a401e0d5322'],
 [7637408306,'08afdcdd412a780d0f554948896e7be87160af4ac2d92c62848ea789d8a638ea'],
 [7492182692,'f5e9bc09ff78574acf1445fb42ada526b89581ffcaefed6058e1e1e97a0c5a93'],
 [7528837017,'4f78aa3873a5681aaf73e396f28b654eda793eb270b26cbcd0d30dbffecfaea4'],
 [7534386845,'1bff29e01766c8d30c4b6e0d3181ab9769b470b689e5806bfeb8b3801625886a'],
 [7536793132,'2b2ceb8dc5bc43cfe642b499a40b2792a5e1cbdeb833b9c8d77167b5e72b3fc6'],
 [7554828057,'cd9d2807bf2d923b0c00256a7d11b8604fcd2e6758d91d675a17403876dcbb28'],
 [7558204360,'6435b965694b145e5132a6ecd1416032a219a74cda2fde3f7cc554545cbefa54'],
 [7560873863,'ddc5e4bed09d3a7290760723b9ff31da2159090a337edd3b181cc98bebf781b4'],
 [7566951716,'e56be1a3c0e5cf8a09edcec4a7042d03f1e6c6bfb5940e0a6c4dadd65c552853']
]);
const inactiveUploads=new Map([
 // Closed custody 8237779588 saw the upload and arm, with no activation send.
 // Preserve the interrupted predecessor. Its arm grants no successor authority.
 [8234673495,{number:266,createdOn:'2026-12-30T21:06:44.20203Z',endedAt:'2026-12-30T21:06:49.430Z',diagnosticStage:'actor_activation_deployable',pin:Object.freeze({
  materialHash:'4d1e9f274df7a57b8064881101d69d9ba7422f29787a1396121788514d437c12',
  backupHash:'b10ab48875d289dc51eca65276c0cdba78f02b28c20060c1604588a00da7a90f',
  sendHash:'d814b5ee9aa1a96bb3363ddde6283cf55c7efc749b55ccdc0aac2b72d5037675',
  ackHash:'de0ebe0e2a203153b6c91a3b3f05107c3dbab7b97a1aa6d48c8e6fc29771529a',
  receiptHash:'4e54f06993ad7d19d2f00d121b7949b97aafe48aaeda8422dea360d35bd94b27',
  versionId:'10a425e7-4d35-4131-be5e-bae91665e1d1',
  closedArm:Object.freeze({
   planHash:'a8160aa534fdb1d9f93da20ef97b0793778c6da0921d4be41a169333d3919d35',
   stateHash:'eff6d670f93d3a9518db2a0d4a6bec4bedcfb92c118d29a918accb901423ad00',
   armHash:'bd8113a22a82cf23eb2a9ae7f55d10c4a4634975f0b60a5b1dcf6e3e3b68a82d'
  })
 })}],
 // Closed observation 7744257518 identified an arm, not its outcome.
 // Only a sealed never_activated receipt can release this exact predecessor.
 [7742073452,{number:210,createdOn:'2026-12-15T16:31:59.093651Z',endedAt:'2026-12-15T16:32:09.741Z',diagnosticStage:'workflow_step',pin:Object.freeze({
  materialHash:'ce92691ced880a6af229dcab20c8e6c86753e23856c84f0fb76079ff30e3a71c',
  versionId:'549ff644-53b9-4146-a368-54d63e36f467',requireNeverActivated:true
 })}],
 // Closed observation 7737367757 found a durable ACK but no receipt or arm.
 // Preserve the journal only. Never treat the inactive version as a success.
 [7734889886,{number:209,createdOn:'2026-12-15T12:27:25.451903Z',endedAt:'2026-12-15T12:27:26.231Z',diagnosticStage:'actor_candidate_upload',pin:Object.freeze({
  materialHash:'ceef0a71edc895201a80e73a38cda4849df39e3b6412047bbd14df8bd5231973',
  backupHash:'0588711b7f89cc5a30c1cac18e4e3f8a3230b56dfaa9edae5456ea5078a940bc',
  sendHash:'f5fb36c04732c15f2a4c87e225d713f525fc49c4fe546dcd83dd6de97886cdc1',
  ackHash:'487d8a9ecb0a13757121d9a0d794f4f33439edcc671ea9e3ea5e80953cefc824',
  versionId:'5596c03e-dbd3-426f-953b-86ffe6e33ab3'
 })}],
 // Prior POST succeeded but the compact ACK was not recorded. The restored
 // deployment is pinned separately. No ACK or completion is reconstructed.
 [7637408306,{createdOn:'2026-12-11T22:42:40.659412Z',endedAt:'2026-12-11T22:42:47.981Z',diagnosticStage:'actor_activation_deployment_ack',pin:Object.freeze({
  materialHash:'43bb76dc0c07810267488f04f675690ccc9ceb9b12b5be054bf9030cea7df564',
  backupHash:'fd472b6e9041f65ef5a174b82e31fa92f20870e459420b5c3cfa84fc2b36ac50',
  sendHash:'efe6e40450393f0a0efc3398cb45a7790ad2ff4d32620d4dabed203718d13b6a',
  ackHash:'13a894b9715ce3e694661983e8fd4c31555ae8c4920145f84876792033ca8812',
  receiptHash:'f38eac18c0479d26e6b2d58c98304f9587a503b812fff3961a3c201e06d6c797',
  versionId:'3645120e-a847-4aa3-9343-52d228bb388b',
  closedArm:Object.freeze({
   planHash:'998fd1f86a77f193710a6a8150fe7350bc6e34f84cf4f4fe76384a1c6760c567',
   stateHash:'2b9821ae8d4f3dca2768a116f071d0a323f68fff2ed585e679f02a1f43ab8976',
   armHash:'066b5a72fdac15d466ef670f795b88e2df0b68a272de98cf67d3bc1722c0fd86',
   activationSendHash:'ee76fd99864b0f8cace1ffde664a74258e319f1c8d658dbf973ef8bd58d2ec38'
  })
 })}],
 [7534386845,{createdOn:'2026-12-08T23:17:31.200062Z',pin:Object.freeze({
  materialHash:'982a07450609e2feb6b8a7699e45141466d399dcde34129dd201b42f078de102',
  backupHash:'12b72beaa4526032ff91c9b8d85346449c29ec665d041ba6ebb67f8294c8cda0',
  sendHash:'2fd61a40c55b54bba4886f8ee2f77124dc3154355d34ea2357a94516d53ce8fb',
  versionId:'a9d6aeb5-5e4c-445b-857f-260b73ddfd75'
 })}],
 [7536793132,{createdOn:'2026-12-09T01:15:11.363068Z',pin:Object.freeze({
  materialHash:'c01b62a0b8ea602cf11c45e24450a2f9f58db6906725e1aef63f6008c9751067',
  backupHash:'3978943db2a70f9aafff638cd1198571b56186f0c825b828074e8bb00663ea1e',
  sendHash:'4386ab6861420c7dc0c06c9a12241a55651b6fdef4b2805f7731c24fefd96a94',
  ackHash:'e06b3a7cb5d91a35e3aea56ed514d518e7d3b004a3497e18631c36cacde61032',
  versionId:'8faf22a0-8243-440d-94c7-bce40cb309ca'
 })}],
 [7554828057,{createdOn:'2026-12-09T14:47:32.337589Z',endedAt:'2026-12-09T14:47:37.417Z',diagnosticStage:'actor_activation',pin:Object.freeze({
  materialHash:'3758ece933cfefdc5795972b043c32bbd7735fa81e510acc29c4cbcdbc91ea20',
  backupHash:'d21a9939a147a2e576345c3301c7521b27e8cd5d6777a9037fc6224d72acb185',
  sendHash:'f40991c7e2397fc9912d4de591263c4f4102e7a16c393d9409ad9cff1249a413',
  ackHash:'f476641a3a8fc9ce11761c4dc67d8c39f732b71081aa434f9083eeb3bbb400f0',
  receiptHash:'ff768cb6ea2306f83f63cd203cc37d077063d947f2530610fbae8df3bc380d39',
  versionId:'08a76207-8ec3-45e1-9c80-7272fce49b47',
  closedArm:Object.freeze({
   planHash:'6d7e028990ec62459d738bdde45d5d80b44557bef833667366ea18ddab1505d9',
   stateHash:'81bb4083e3b6695ee26eb568536f69a6ebaf07867e221906af46ebf621e0e3c3',
   armHash:'fb76d8fd00e9257d34edab7d23cee179291ef69ef871356790d61c25a078b2e2'
  })
 })}],
 [7558204360,{createdOn:'2026-12-09T16:29:21.776661Z',endedAt:'2026-12-09T16:29:26.415Z',diagnosticStage:'actor_activation_deployable',pin:Object.freeze({
  materialHash:'80287a9f5f8e90e1cafaf77d1814a994fa3d87c100d0d9c656aeb6dbd4475163',
  backupHash:'8b8cd0ca176a4899561b4c089c0622720a2c029fe3341c3b8a5d104e0dceb055',
  sendHash:'4661cf22e6bb76ee7ea372864182a51bd225536017c5fa7d2f7a733748f37379',
  ackHash:'47bfe0947cd5e93d6ba563f9a50b4f569545744dda3f58438e41f1319769d22f',
  receiptHash:'31fdfe4e2b3c9e54a3e20f9e782e0c4a6eb8b902ed300ac5385828ad7aed40fe',
  versionId:'a95931c1-1df4-4020-b644-801ee3f901b9',
  closedArm:Object.freeze({
   planHash:'4325d29ad526d00be50fccfc636eb70a5b6754a70934169434c0cecde6058acb',
   stateHash:'4e0923c9f856667bf03b00d4d703a5b071f0261bb3ea59afd5c85e9390f9326e',
   armHash:'4a88f84fe5e9c787651b2e33ab75ad9bbf82dedab2c695d1a440950458cb97d7'
  })
 })}],
 [7560873863,{createdOn:'2026-12-09T18:02:36.805762Z',endedAt:'2026-12-09T18:02:45.177Z',diagnosticStage:'actor_activation_deployment',pin:Object.freeze({
  materialHash:'ce787f380a46f5dd86bbce29c2594decf70c3f4a0a2819f86e5c12a92545cbd1',
  backupHash:'eb327fac0cf4fdbbe0572f419b3253a15158e914695ebd1a76d8f34bb2648a52',
  sendHash:'5de108acc1874c9155f7228de3c7c29d8493abcdab5483703fe3536ce01685f3',
  ackHash:'39c21f90f35e9d1a03b0ed657675510e5a180672f7cc0af546723f8894bae8e2',
  receiptHash:'681c79495cf5fbc19cba404a03f7dc2f75e9d91b300b76d58debdb3945716d1d',
  versionId:'d7068124-777f-41da-adfe-c82d5bdf7f93',
  closedArm:Object.freeze({
   planHash:'580c56e75f27574912f4f8e172b3d5c22b15232c73243cd8da7a910bc19ef298',
   stateHash:'f6d13b17b01ca831f618e9be8d77f67e7f3b3488b8a5e6e75060af500859c56d',
   armHash:'978a6ae94f4ae31641d91f5dad7662f023b4ba15c685b4bf96e605949b925ec9',
   activationSendHash:'261ec7fed609a553562b735d5a0311ad039e3b40e958ba4ae20a218ab0126ef1'
  })
 })}],
 [7566951716,{createdOn:'2026-12-09T21:50:23.177473Z',endedAt:'2026-12-09T21:50:29.562Z',diagnosticStage:'actor_activation_deployment',pin:Object.freeze({
  materialHash:'7e6af1fb704b4e98cba80ed96bc9ba69a182975a0d141c825055f939eee41051',
  backupHash:'38b0c2a5120fd09defd05a84a4b4fc1d087eb4cc74c52f94d0a957baffd42ba5',
  sendHash:'a601e582191b9d44127dc4152e09edc8d7102f9067c3e4af6cfeadce4de24f3c',
  ackHash:'8237aa3f89f642cd9d2dff4bef33426af941bd0017fbd54d48eacf5cf3ac7b72',
  receiptHash:'be15395c5fc77df1c078c582d91d5075a7fbc94eba2be0f13fc5a0becbad7fc6',
  versionId:'1fbaf149-1560-4404-a501-acada9c98853',
  closedArm:Object.freeze({
   planHash:'ec494b6e5fc0dde3a648ffbe2eaa78208096da5f98a20b57eca6be2c1748790a',
   stateHash:'ad98f858af0a194fbc055210ad959eac1f48b639509ad205fa48147f7a7a1536',
   armHash:'20ad8afe14cc38f90bd9ca369aa161008034a1bf54785384abb8630c6ff29dce',
   activationSendHash:'6a321fa849521527da89c5aa473f907b4286ad4a8b70fc45eedc406adcc88d9c'
  })
 })}]
]);
const SUCCESSOR='afw-own-event-first-successor-v1';
const fail=()=>{throw Error('Finite initial entry unavailable');},pending=()=>Object.freeze({status:'admin_pending',mayRetry:false,operationalReadiness:false});
const actorRequestStages=new Set(['actor_owner_command','actor_reader_credential','actor_publisher_credential','actor_main_ref','actor_qa_pointer']);
const activationStage=name=>'actor_activation_'+name;
const activationChecks=['scope','closure','schema','guard','history','inventory','qa','custody','evidence',
 'containers','schedules','operator','baseline','candidate','deployable','canary','send','deployment','deployment_headers','deployment_body','deployment_ack','receipt'];
class ActivationCheckError extends Error{
 constructor(name){super('Finite activation check unavailable');this.stage=activationStage(name);}
}
async function checkActivation(name,work){
 try{return await work();}
 catch(error){throw error instanceof ActivationCheckError?error:new ActivationCheckError(name);}
}
const actorStages=new Set([
 ...activationChecks.map(activationStage),
 'actor_archive_form','actor_archive_enrollment','actor_archive_restore_ack','actor_archive_installed',
 'actor_archive_entry','actor_archive_scope','actor_archive_owner_keys','actor_archive_initial',
 'actor_archive_plan','actor_archive_inventory','actor_archive_copy','actor_archive_readback',
 'actor_archive_retire','actor_archive_barrier','actor_archive_issuer','actor_archive_sdk',
 'actor_archive_identity','actor_archive_fence','actor_archive_consent','actor_archive_approval',
 'actor_archive_consumption','actor_archive_grant','actor_archive_revocation','actor_archive_connection',
 'actor_archive_completion',
 'actor_archive_successor',
 'actor_previous_barrier',
 'actor_previous_grant_binding','actor_previous_grant_present','actor_previous_grant_budget',
 'actor_previous_token_binding','actor_previous_token_present','actor_previous_token_budget',
 'actor_previous_grant_list','actor_previous_grant_page','actor_previous_grant_cursor',
 'actor_previous_token_list','actor_previous_token_page','actor_previous_token_cursor',
 'actor_inputs','actor_bindings','actor_provenance','actor_candidate_residency','actor_lease','actor_previous_upload','actor_entry_journal','actor_entry_readback',
 'actor_upload_credentials','actor_upload_baseline_pointer','actor_upload_pair','actor_upload_baseline','actor_upload_donor','actor_upload_projection',
 'actor_upload_backup','actor_upload_preflight','actor_upload_send','actor_upload_post','actor_upload_response',
 'actor_upload_ack','actor_upload_custody','actor_upload_readback','actor_upload_verify','actor_upload_pointer','actor_upload_receipt',
 'actor_material','actor_candidate_upload','actor_arm_closure','actor_activation',
 ...[...actorRequestStages].flatMap(stage=>[stage,stage+'_fetch',stage+'_headers',stage+'_body'])
]);
const isProviderErrorCode=value=>Number.isSafeInteger(value)&&value>=1000&&value<=999999;
const actorPending=(diagnosticStage,httpStatus,providerErrorCode)=>Object.freeze({
 ...pending(),diagnosticStage,httpStatus,...providerErrorCode===undefined?{}:{providerErrorCode}
});
const nativeTime=Date.prototype.getTime,refKeys=['commandId','sourceRevision','qaVersionId','initialInstanceId','workflowName','createdAt'];
const current=l=>{l.assertCurrent();if(l.signal.aborted)fail();};
/** Original absolute lifetime, independent pending-promise retention; no capability. */
const clock=(deadline,custody,holders)=>createFiniteInitialLease(deadline,custody.endAt,holders,fail);
function refs(value){const r=own(fields(value,refKeys));if(r.initialInstanceId!==initialInstanceId(r)||r.workflowName!==WORKFLOW||!Number.isSafeInteger(r.createdAt)||r.createdAt<0||r.createdAt>Date.now())fail();return r;}
function safe(value,r){
 const v=own(fields(value,['status','entryHash','materialHash','sourceRevision','qaVersionId',
  'qaActorId','canaryActorId','projectRef','originalAlarmAt','authorizesEffects','completePackage','operationalReadiness']));
 if(v.status!=='material_recorded'||!hex(v.entryHash)||!hex(v.materialHash)||v.sourceRevision!==r.sourceRevision||v.qaVersionId!==r.qaVersionId||
    !hex(v.qaActorId)||!hex(v.canaryActorId)||v.qaActorId===v.canaryActorId||!hex(v.projectRef)||
    !Number.isSafeInteger(v.originalAlarmAt)||v.originalAlarmAt<=r.createdAt||
    v.authorizesEffects!==false||v.completePackage!==false||v.operationalReadiness!==false)fail();return v;
}
/** Native RPC alone adds this own synchronous disposer; it is not authority or settlement. */
function nativeResult(value,r,actorId){
 let disposer,descriptor,result,firstError;
 try{
  if(!value||Object.getPrototypeOf(value)!==Object.prototype)fail();
  descriptor=Object.getOwnPropertyDescriptor(value,Symbol.dispose);
  if(descriptor){if(descriptor.enumerable||!Object.hasOwn(descriptor,'value')||typeof descriptor.value!=='function')fail();disposer=descriptor.value;}
  const out={};
  for(const k of Reflect.ownKeys(value)){
   if(k===Symbol.dispose)continue;
   const d=Object.getOwnPropertyDescriptor(value,k);
   if(typeof k!=='string'||!d?.enumerable||!Object.hasOwn(d,'value')||['__proto__','constructor','prototype','toJSON'].includes(k))fail();
   out[k]=d.value;
  }
  const data=own(out);
  if(data.status==='material_recorded'){
   result=safe(data,r);
   if(result.qaActorId!==actorId)fail();
  }
  else{
   const hasStage=Object.hasOwn(data,'diagnosticStage'),hasCode=Object.hasOwn(data,'providerErrorCode');
   const v=fields(data,['status','mayRetry','operationalReadiness',...hasStage?['diagnosticStage','httpStatus']:[],...hasCode?['providerErrorCode']:[]]);
   if(v.status!=='admin_pending'||v.mayRetry!==false||v.operationalReadiness!==false||
      hasStage&&(!actorStages.has(v.diagnosticStage)||v.httpStatus!==null&&(!Number.isSafeInteger(v.httpStatus)||v.httpStatus<100||v.httpStatus>599))||
      hasCode&&(!hasStage||!isProviderErrorCode(v.providerErrorCode)||
       ![activationStage('deployment'),activationStage('deployment_body')].includes(v.diagnosticStage)))fail();
   result=hasStage?actorPending(v.diagnosticStage,v.httpStatus,v.providerErrorCode):pending();
  }
 }catch(error){firstError=error;}finally{
  try{if(disposer){
   const latest=Object.getOwnPropertyDescriptor(value,Symbol.dispose);
   if(!latest||latest.value!==disposer||latest.enumerable!==descriptor.enumerable)fail();
   Reflect.apply(disposer,value,[]);
  }}catch(error){firstError??=error;}
 }
 if(firstError)throw firstError;return result;
}
/** Fixed source-owned actor continuation; transported native fields are correlation DATA. */
export function createPrivateQaFiniteInitialEntry(options){
 fields(options,['ctx','env']);const {ctx,env}=options;
 return Object.freeze({async run(input){
  let parent,diagnosticStage='actor_inputs',httpStatus=null,providerErrorCode;
  const mark=(stage,status=null)=>{diagnosticStage=stage;httpStatus=status;providerErrorCode=undefined;};
  try{
   const r=refs(input),storage=ctx?.storage,transaction=storage?.transaction,get=storage?.get,sync=storage?.sync,getAlarm=storage?.getAlarm,list=storage?.list,actorId=ctx?.id,toString=actorId?.toString,self=env?.AFW_INDEPENDENT_CLOSURE,idFromName=self?.idFromName,namespaceGet=self?.get,metadata=env?.AFW_QA_VERSION,qaVersionId=metadata?.id,db=env?.RELEASE_DB,prepare=db?.prepare,withSession=db?.withSession,node=env?.AFW_RELEASE_EVENTS_NODE,nodeIdFromName=node?.idFromName,nodeIdFromString=node?.idFromString,nodeGet=node?.get,credential=env?.AFW_MCP_CLOSURE_READ_TOKEN,publisher=env?.AFW_MCP_CLOSURE_PUBLISH_TOKEN,fetcher=globalThis.fetch;
   mark('actor_bindings');
   const githubReader=readQaGithubCredential(env);
   if([transaction,get,sync,getAlarm,list,toString,idFromName,namespaceGet,prepare,withSession,nodeIdFromName,nodeIdFromString,nodeGet,fetcher].some(x=>typeof x!=='function')||[credential,publisher].some(x=>typeof x!=='string'||!/^[-A-Za-z0-9_]{16,4096}$/.test(x)))fail();
   mark('actor_provenance');
   const expected=readFiniteQaBootstrapSourceExpectations(),actor=Reflect.apply(toString,actorId,[]);
   if(!hex(actor)||self.idFromName(SLOT).toString()!==actor||r.sourceRevision!==expected.sourceRevision||qaVersionId!==r.qaVersionId)fail();
   mark('actor_candidate_residency');
   const candidate=readPrivateQaFiniteCandidate();
   if(candidate.sourceRevision!==expected.sourceRevision||candidate.sourceTree!==expected.sourceTree)fail();
   const kv=env.AFW_FINITE_OWNER_OAUTH_KV,kvList=kv?.list;
   const holders=()=>{if(env.AFW_FINITE_OWNER_OAUTH_KV!==kv||kv?.list!==kvList||options.ctx!==ctx||options.env!==env||ctx.storage!==storage||storage.transaction!==transaction||storage.get!==get||storage.sync!==sync||storage.getAlarm!==getAlarm||storage.list!==list||ctx.id!==actorId||actorId.toString!==toString||Reflect.apply(toString,actorId,[])!==actor||env.AFW_INDEPENDENT_CLOSURE!==self||self.idFromName!==idFromName||self.get!==namespaceGet||self.idFromName(SLOT).toString()!==actor||env.AFW_QA_VERSION!==metadata||metadata.id!==qaVersionId||env.RELEASE_DB!==db||db.prepare!==prepare||db.withSession!==withSession||env.AFW_RELEASE_EVENTS_NODE!==node||node.idFromName!==nodeIdFromName||node.idFromString!==nodeIdFromString||node.get!==nodeGet||env.AFW_MCP_CLOSURE_READ_TOKEN!==credential||env.AFW_MCP_CLOSURE_PUBLISH_TOKEN!==publisher||env[QA_GITHUB_READ_BINDING]!==githubReader||globalThis.fetch!==fetcher)fail();};
   mark('actor_lease');
   const bootstrapCustody=finiteInitialCustodyAt(r.createdAt);
   parent=clock(r.createdAt+30000,bootstrapCustody,holders);const lease=parent.lease;
   const retainRequest=p=>parent.retain(retainFiniteOwnerStagePromise(p));
   const request=(base,path,cap,token=credential,retainUntilSettled=false,trace=null)=>parent.child(async l=>{
    const work=(async()=>{
    let response,reader;
    const stage=trace?.stage??diagnosticStage,observe=actorRequestStages.has(stage);
    const report=(phase,status=null)=>{
     if(trace){trace.stage=phase;trace.status=status;}
     else mark(phase,status);
    };
    try{
     if(observe)report(stage+'_fetch');
     if(base!==CF&&base!==GH)fail();
     response=await retainRequest(fetcher(base+path,{method:'GET',redirect:'manual',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',...retainUntilSettled?{}:{signal:l.signal},headers:{Accept:'application/json','Cache-Control':'no-cache',...base===CF?{Authorization:'Bearer '+token}:qaGithubReadHeaders(githubReader)}}));current(l);
     const status=response instanceof Response&&response.status>=100&&response.status<=599?response.status:null;
     if(observe)report(stage+'_headers',status);
     const date=Date.parse(response?.headers?.get('date')??''),length=response?.headers?.get('content-length'),remaining=response?.headers?.get('x-ratelimit-remaining');
     if(!(response instanceof Response)||response.status!==200||response.redirected||!response.body||!Number.isSafeInteger(date)||Math.abs(Date.now()-date)>5000||response.headers.has('age')&&response.headers.get('age')!=='0'||response.headers.has('retry-after')||response.headers.has('link')||['HIT','STALE','REVALIDATED','UPDATING'].includes(response.headers.get('cf-cache-status')?.toUpperCase())||!(response.headers.get('content-type')??'').startsWith('application/json')||length!==null&&(!/^\d+$/.test(length)||Number(length)>cap)||remaining!==null&&(!/^\d+$/.test(remaining)||Number(remaining)<1))fail();
     if(observe)report(stage+'_body',status);
     reader=response.body.getReader();let size=0;const chunks=[];
     for(;;){const v=await retainRequest(reader.read());current(l);if(v.done)break;if(!(v.value instanceof Uint8Array)||(size+=v.value.length)>cap)fail();chunks.push(v.value);}
     if(length!==null&&Number(length)!==size)fail();
     const value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks,size)));
     if(observe)report(stage,status);
     return {value,date};
    }finally{if(reader)await retainRequest(reader.cancel()).catch(()=>{});else if(response?.body&&!response.body.locked)await retainRequest(response.body.cancel()).catch(()=>{});}
    })();
    return await retainRequest(work);
   });
   const command=async()=>{
    const v=(await request(GH,'/issues/comments/'+r.commandId,16384)).value,I0=Date.parse(v.created_at);current(lease);
    if(v.id!==r.commandId||v.body!=='/afw-qa-finite-prepare v1 '+expected.sourceRevision+' '+qaVersionId||v.user?.id!==290715446||v.user.login!=='tokenizartinfo-ops'||v.user.type!=='User'||v.author_association!=='OWNER'||v.issue_url!==GH+'/issues/497'||!Number.isSafeInteger(I0)||I0<0||![new Date(I0).toISOString(),new Date(I0).toISOString().replace('.000Z','Z')].includes(v.created_at)||v.updated_at!==v.created_at||I0>r.createdAt||Date.now()>=I0+300000)fail();
    return own({commandId:r.commandId,body:v.body,createdAt:I0,updatedAt:I0,ownerId:290715446,repository:'tokenizartinfo-ops/agent-friendly-web',issueNumber:497});
   };
   mark('actor_owner_command');
   const first=await command();
   if(finiteInitialCustodyAt(first.createdAt)!==bootstrapCustody)fail();
   parent.narrow(first.createdAt+300000);
   const cleanupEnd=first.createdAt+1080000;
   if(bootstrapCustody.reader.expiresAt!==null&&cleanupEnd>bootstrapCustody.endAt)fail();
   // Independent GETs share the original parent. Never share progress between
   // responses. Check in role order so the failure is stable in either race.
   const roles=[[credential,bootstrapCustody.reader],[publisher,bootstrapCustody.publisher]];
   const traces=[{stage:'actor_reader_credential'},{stage:'actor_publisher_credential'}];
   mark(traces[0].stage);
   const credentials=await parent.wait(Promise.allSettled(roles.map(([loaded],i)=>
    request(CF,'/tokens/verify',8192,loaded,false,traces[i]))));
   for(const [i,[,role]]of roles.entries()){
    const result=credentials[i];
    mark(traces[i].stage,traces[i].status);
    if(result.status!=='fulfilled')fail();
    const token=finiteCfEnvelope(result.value.value);fields(token,['id','status','expires_on',...Object.hasOwn(token,'not_before')?['not_before']:[]]);
    const expiry=assertFiniteInitialToken(token,role,Date.now());
    if(role.expiresAt!==null&&expiry<cleanupEnd)fail();
    parent.narrow(expiry);
   }
   mark('actor_main_ref');
   const main=(await request(GH,'/git/ref/heads/main',16384)).value;
   if(main.ref!=='refs/heads/main'||main.object?.type!=='commit'||main.object.sha!==expected.sourceRevision)fail();
   mark('actor_qa_pointer');
   const pointer=finiteQaPointer(await request(CF,'/workers/scripts/agent-friendly-web-independent-closure-qa/deployments?per_page=1',65536));if(pointer.versionId!==qaVersionId)fail();
   const body={purpose:'afw.finite-initial-entry.v1',commandId:r.commandId,commandHash:hash('afw.finite-initial-command.v1',first),sourceRevision:expected.sourceRevision,sourceTree:expected.sourceTree,qaVersionId,initialInstanceId:r.initialInstanceId,workflowName:WORKFLOW,createdAt:r.createdAt,I0:first.createdAt,initialDeadline:first.createdAt+300000,operationDeadline:Math.min(first.createdAt+300000,r.createdAt+30000,bootstrapCustody.endAt)};
   const record={...body,entryHash:hashFiniteInitialEntry(body)},raw=encodeFiniteInitialEntry(record);
   mark('actor_previous_upload');
   const previous=await parent.child(()=>Reflect.apply(get,storage,[KEY]));
   const priorEntry=previous===undefined?undefined:decodeFiniteInitialEntry(previous);
   const recovery=approvedReadRecovery(priorEntry);

   const acknowledged=[restoredAck243,restoredAck228,interruptedReadHistory,restoredAckHistory,ackHistory].find(p=>priorEntry?.commandId===p.commandId);
   const expired=[expiredForm263,expiredForm248,spentForm241,expiredForm240,expiredForm237,expiredForm232,expiredForm231,expiredFormHistory].find(p=>priorEntry?.commandId===p.commandId);
   const reading=priorEntry?.commandId===readPreparation.commandId;
   const unconfirmed=[unacknowledgedRead,inactiveRead222].find(p=>p.commandId===priorEntry?.commandId);
   const uploadOnly=inactiveUploadFor(priorEntry?.commandId);
   let restored=uploadOnly??expired??unconfirmed??acknowledged??(reading?readPreparation:recovery?.proof??(priorEntry?.commandId===restoredPreparation.commandId?restoredPreparation:null));
   const secondVersion=restored?.inactiveVersionId??restored?.connectionVersionId;
   const priorUpload=restored?{createdOn:restored.createdOn,endedAt:restored.endedAt,pin:restored}:
    priorEntry===undefined?undefined:inactiveUploads.get(priorEntry.commandId);
   let acceptedUpload,unpostedMaterialHash;
   if(beforeFormCommand(priorEntry?.commandId)){
    const pin=QA_CLOUD_CLOSED_PINS.canary;
    const [prior,chain,instance]=await Promise.all([
     parent.child(l=>inspectPriorFinitePreparation({storage,check:()=>current(l)})),
     request(CF,'/workers/scripts/'+pin.name+'/deployments?per_page=3',65536),
     request(CF,'/workflows/'+WORKFLOW+'/instances/'+priorEntry.initialInstanceId,65536)
    ]);
    const rows=finiteCfEnvelope(chain.value).deployments,run=finiteCfEnvelope(instance.value);
    const versionId=preFormVersion(rows,pin);
    const loaded=await request(CF,'/workers/workers/'+pin.name+'/versions/'+versionId,65536);
    const candidate=finiteCfEnvelope(loaded.value);
    restored=requirePreFormCommitment(preFormEvidence({entry:priorEntry,prior,rows,pin,candidate,run,before:record.I0}));
    acceptedUpload=restored;
   }else if(priorEntry?.commandId===unpostedCommand){
    if(priorUpload||restored)fail();
    const pin=QA_CLOUD_CLOSED_PINS.canary;
    const [pointerResponse,runResponse]=await Promise.all([
     request(CF,'/workers/scripts/'+pin.name+'/deployments?per_page=1',65536),
     request(CF,'/workflows/'+WORKFLOW+'/instances/'+priorEntry.initialInstanceId,65536)
    ]);
    const active=finiteQaPointer(pointerResponse);
    if(active.versionId!==pin.id||active.deploymentId!==pin.deploymentId)fail();
    unpostedMaterialHash=qualifyUnpostedMaterial(priorEntry,finiteCfEnvelope(runResponse.value));
   }else if(priorUpload){
    const pin=QA_CLOUD_CLOSED_PINS.canary;
    const [activeResponse,inactiveResponse,candidateResponse]=await Promise.all([
     request(CF,'/workers/scripts/'+pin.name+'/deployments?per_page='+(expired||reading||unconfirmed||uploadOnly?3:recovery||acknowledged?4:1),65536),
     request(CF,'/workers/workers/'+pin.name+'/versions/'+priorUpload.pin.versionId,65536),
     secondVersion?request(CF,'/workers/workers/'+pin.name+'/versions/'+secondVersion,65536):null
    ]);
    const active=uploadOnly?verifyInactiveUpload(finiteCfEnvelope(activeResponse.value).deployments,
      finiteCfEnvelope(inactiveResponse.value),finiteCfEnvelope(candidateResponse.value),record.I0,uploadOnly):
     expired?verifyExpiredFormChain(finiteCfEnvelope(activeResponse.value).deployments,record.I0,expired):
     unconfirmed?verifyUnacknowledgedRead(finiteCfEnvelope(activeResponse.value).deployments,finiteCfEnvelope(candidateResponse.value),record.I0,unconfirmed):
     reading?verifyReadChain(finiteCfEnvelope(activeResponse.value).deployments,record.I0):
     acknowledged?verifyAckHistory(finiteCfEnvelope(activeResponse.value).deployments,finiteCfEnvelope(candidateResponse.value),record.I0,acknowledged):
     recovery?recovery.verify(finiteCfEnvelope(activeResponse.value).deployments,
     finiteCfEnvelope(candidateResponse.value),record.I0):finiteQaPointer(activeResponse);
    const inactive=finiteCfEnvelope(inactiveResponse.value);
    if(active.versionId!==pin.id||active.deploymentId!==pin.deploymentId||inactive.id!==priorUpload.pin.versionId||
       inactive.created_on!==priorUpload.createdOn||!Array.isArray(inactive.urls)||inactive.urls.length)fail();
    if(restored?.inactiveVersionId){
     const candidate=finiteCfEnvelope(candidateResponse.value);
     if(candidate.id!==restored.inactiveVersionId||candidate.id===inactive.id||candidate.id===pin.id||
        candidate.created_on!==restored.inactiveCreatedOn||!Array.isArray(candidate.urls)||candidate.urls.length)fail();
    }
    if(expired===expiredForm263&&inactive.number!==263||expired===expiredForm248&&inactive.number!==248||expired===spentForm241&&inactive.number!==241||expired===expiredForm240&&inactive.number!==240||expired===expiredForm237&&inactive.number!==237||expired===expiredForm232&&inactive.number!==232||expired===expiredForm231&&inactive.number!==231)fail();
    if(recovery?.inactiveNumber!==undefined&&inactive.number!==recovery.inactiveNumber||
       acknowledged===restoredAck243&&inactive.number!==242||acknowledged===restoredAck228&&inactive.number!==227)fail();
    if(priorUpload.number!==undefined&&inactive.number!==priorUpload.number)fail();
    if(priorUpload.pin.closedArm||restored||priorUpload.endedAt!==undefined){
     const result=finiteCfEnvelope((await request(CF,'/workflows/'+WORKFLOW+'/instances/'+priorEntry.initialInstanceId,65536)).value);
     if(result.status!=='complete'||result.success!==true||Date.parse(result.queued)!==priorEntry.createdAt||
        result.end!==priorUpload.endedAt)fail();
     const output=result.output;
     if(restored){
      if(active.deploymentId!==restored.restoredId||priorEntry.entryHash!==restored.entryHash||
         output?.status!=='material_recorded'||output.entryHash!==restored.entryHash||output.materialHash!==restored.materialHash||
         output.sourceRevision!==priorEntry.sourceRevision||output.qaVersionId!==priorEntry.qaVersionId||
         output.originalAlarmAt!==priorEntry.I0+900000||output.authorizesEffects!==false||output.operationalReadiness!==false)fail();
     }else if(priorUpload.pin.requireNeverActivated===true&&output?.operationalReadiness!==false||
        output?.status!=='admin_pending'||output?.diagnosticStage!==priorUpload.diagnosticStage||output?.mayRetry!==false)fail();
    }
    acceptedUpload=priorUpload.pin;
   }
   current(lease);
   mark('actor_previous_barrier');
   const barrier=restored===reservedReadHistory||restored===interruptedAuthorizationHistory||isSealedConsent(restored)?
    await parent.child(l=>readSpentReservationBarrier(db,()=>current(l),restored,env,mark)):null;
   current(lease);
   mark('actor_entry_journal');
   const inserted=await parent.child(l=>Reflect.apply(transaction,storage,[async tx=>{
    const tg=tx.get,tp=tx.put;const check=()=>{current(l);if(tx.get!==tg||tx.put!==tp)fail();};
    check();const old=await Reflect.apply(tg,tx,[KEY]);check();
    if(old!==previous)fail();
    if(old!==undefined){
     if(old===raw)return false;
     if(restored){
      if(acceptedUpload!==restored)fail();
      await archiveRestoredInitialEntry({tx,check,previousEntry:old,successor:record,proof:restored,actorId:actor,barrier,mark});
      mark('actor_archive_successor');
     }else{
      const fingerprint=interruptedPreparations.get(decodeFiniteInitialEntry(old).commandId);
      if(!fingerprint)fail();
      await archiveInterruptedInitialEntry({tx,check,previousEntry:old,successor:record,fingerprint,acceptedUpload,unpostedMaterialHash});
     }
    }
    for(const key of [FINITE_INITIAL_CAPSULE_KEY,'afw.finite-initial-preparation.v1:once','afw.finite-initial-preparation.v1:selector','afw.finite-initial-preparation.v1:ack','afw.qa-finite-trial.v1:head']){if(await Reflect.apply(tg,tx,[key])!==undefined)fail();check();}
    await Reflect.apply(tp,tx,[KEY,raw]);check();return true;
   }]));
   if(inserted!==true)return actorPending(diagnosticStage,httpStatus);
   mark('actor_entry_readback');
   await parent.child(()=>Reflect.apply(sync,storage,[]));
   const readback=await parent.child(()=>Reflect.apply(get,storage,[KEY]));if(readback!==raw)fail();decodeFiniteInitialEntry(readback);
   if(canonical(await command())!==canonical(first))fail();current(lease);
   // Only this surviving ACKed/durable invocation reaches A; no exported admission.
   mark('actor_material');
   const producer=createPrivateQaFiniteInitialMaterial({ctx,env}),result=await parent.wait(producer.collect({commandId:r.commandId},lease));
   producer.assertCurrent(result,lease);
   await parent.child(()=>Reflect.apply(sync,storage,[]));producer.assertCurrent(result,lease);current(lease);
   mark('actor_candidate_upload');
   const uploaded=await publishInitialClosedVersion(ctx,env,record,producer,result,parent,mark);
   mark('actor_arm_closure');
   const armed=await armInitialCleanup(ctx,env,record,producer,result,parent,uploaded);
   mark(activationStage('scope'));
   const reviewSelectors=await checkActivation('scope',()=>parent.wait(continueFiniteOwnerStageWork({ctx,env,originalLease:lease},async()=>{
    // Factual pre-effect observations remain inside the original B1/A lifetime.
    // They do not authorize activation and are not reconstructible from RPC data.
    const verify=()=>{current(lease);producer.assertCurrent(result,lease);holders();};
    const storageCheck=()=>parent.child(async l=>{
     verify();
     const value=await retainRequest(readFiniteInitialArmedClosure({storage,entry:record,
      materialHash:result.material.materialHash,candidateVersionId:uploaded.ack.uploadedVersionId,
      manifestHash:uploaded.backup.recordHash,check:()=>{current(l);verify();return Date.now();}}));
     current(l);verify();return value;
    });
    const anchored=await checkActivation('closure',async()=>{
     const observed=await storageCheck();
     if(canonical(armed.plan)!==canonical(observed.plan)||canonical(armed.arm)!==canonical(observed.arm))fail();
     return observed;
    }),plan=anchored.plan;
    const readCf=async(path,query,cap=262144)=>{
     verify();const suffix=path+(query?'?'+new URLSearchParams(query):''),envelope=(await request(CF,suffix,cap,credential,true)).value;verify();
     return {value:finiteCfReadEnvelope(envelope,suffix),info:envelope.result_info};
    };
    const qa=async()=>{const value=finiteQaPointer(await request(CF,'/workers/scripts/agent-friendly-web-independent-closure-qa/deployments?per_page=1',65536,credential,true));verify();if(canonical(value)!==canonical(result.material.qaBootstrap.currentPointer))fail();};
    const custody=async()=>{
     const checks=[[credential,plan.readerId,plan.readerExpiresAt],[publisher,plan.publisherId,plan.publisherExpiresAt]];
     const both=await parent.wait(Promise.allSettled(checks.map(([loaded])=>request(CF,'/tokens/verify',8192,loaded,true))));
     verify();
     for(const [i,[,id,expiry]]of checks.entries()){
      if(both[i].status!=='fulfilled')fail();
      const value=finiteCfEnvelope(both[i].value.value);verify();
      fields(value,['id','status','expires_on',...Object.hasOwn(value,'not_before')?['not_before']:[]]);
      if(value.id!==id||value.status!=='active'||Date.parse(value.expires_on)!==expiry||expiry<plan.C1||value.not_before!=null&&(!Number.isSafeInteger(Date.parse(value.not_before))||Date.parse(value.not_before)>Date.now()))fail();
     }
    };
    const [schema,oldGuard,historical,inventory]=await parent.wait(Promise.all([
     checkActivation('schema',()=>readFiniteInitialHistorySchema({env},lease)),
     checkActivation('guard',()=>readFiniteInitialOldGuard({env},lease,record.initialInstanceId)),
     checkActivation('history',()=>readPrivateQaFiniteHistoricalSource({ctx,env},lease)),
     checkActivation('inventory',()=>readFiniteInitialAfwWorkflows({read:readCf,assertCurrent:verify,entry:record})),
     checkActivation('qa',qa),checkActivation('custody',custody)
    ]));verify();
    const h=result.material.historicalEvidence;
    if(schema.schemaVerified!==true||schema.authorizesEffects!==false||oldGuard.guardVerified!==true||oldGuard.historicalDispatch!=='uncertain'||oldGuard.authorizesEffects!==false||inventory.currentInitialObserved!==true||inventory.otherWorkflowsTerminal!==true||inventory.authorizesEffects!==false||hash('afw.finite-historical-artifact-receipt.v1',historical.receipt)!==h.artifactReceiptHash||hash('afw.finite-historical-metadata-proof.v1',historical.metadataProof)!==h.metadataProofHash||hash('afw.finite-historical-bindings.v1',historical.bindings)!==h.bindingsHash||hash('afw.finite-historical-legacy.v1',historical.legacy)!==h.legacyHash||hash('afw.finite-historical-history.v1',historical.history)!==h.historyHash)throw new ActivationCheckError('evidence');
    // Fixed primary observations are factual only. Each read remains bounded by
    // the original entry lease and retained by this live stage.
    const W=QA_CLOUD_CLOSED_PINS.canary.name,OP=QA_CLOUD_CLOSED_PINS.operator.name;
    const exactPointer=(value,version,deployment)=>{
     const rows=Array.isArray(value)?value:value?.deployments,d=rows?.[0];
     if(!Array.isArray(rows)||rows.length!==1||d?.id!==deployment||d.strategy!=='percentage'||!Array.isArray(d.versions)||d.versions.length!==1||d.versions[0].version_id!==version||d.versions[0].percentage!==100)fail();
    };
    const primary=async()=>{
     const read=(name,...args)=>checkActivation(name,()=>readCf(...args));
     const [active,canarySchedules,canaryTails,operatorSchedules,operatorTails,operatorPointer,operatorVersion,baseline,candidate,eligible,canaryPointer]=await Promise.all([
      read('containers','/containers/applications/d6fc71552de7494a863aca20365a572d/instances-v2',{state:'active',per_page:100}),
      read('schedules','/workers/scripts/'+W+'/schedules'),read('schedules','/workers/scripts/'+W+'/tails'),
      read('schedules','/workers/scripts/'+OP+'/schedules'),read('schedules','/workers/scripts/'+OP+'/tails'),
      read('operator','/workers/scripts/'+OP+'/deployments',{per_page:1}),
      read('operator','/workers/workers/'+OP+'/versions/'+QA_CLOUD_CLOSED_PINS.operator.id,{include:'modules'},3145728),
      read('baseline','/workers/workers/'+W+'/versions/'+plan.baselineVersionId,{include:'modules'},3145728),
      read('candidate','/workers/workers/'+W+'/versions/'+plan.candidateVersionId,{include:'modules'},3145728),
      read('deployable',FINITE_CANARY_DEPLOYABLE_VERSIONS_PATH),
      read('canary','/workers/scripts/'+W+'/deployments',{per_page:1})
     ]);verify();
     if(!Array.isArray(active.value)||active.value.length||!active.info||active.info.per_page!==100||active.info.next_page_token||active.info.page_token)throw new ActivationCheckError('containers');
     for(const r of [canarySchedules,canaryTails,operatorSchedules,operatorTails]){
      const a=Array.isArray(r.value)?r.value:r.value?.schedules;
      if(!Array.isArray(a)||a.length||r.info&&(r.info.count!==0||r.info.total_count!==0||r.info.cursor))throw new ActivationCheckError('schedules');
     }
     const op=QA_CLOUD_CLOSED_PINS.operator;
     await checkActivation('operator',()=>{
      exactPointer(operatorPointer.value,op.id,op.deploymentId);
      qualifyFiniteWorkerVersion({metadata:operatorVersion.value,pin:{versionId:op.id,module:op.module,configurationHash:op.configurationHash},role:'operator',closed:true});
     });
     await checkActivation('baseline',()=>{
      const old=qualifyFiniteInitialHistoricalBaseline(baseline.value);
      if(restorationConfigurationHash(old.rawConfiguration)!==uploaded.backup.rawConfigurationHash||sha(old.bytes)!==uploaded.backup.moduleHash)fail();
     });
     await checkActivation('candidate',()=>qualifyFiniteInitialUploadedVersion(candidate.value,plan.candidateVersionId,plan.configuration,uploaded.bytes,{requireNamedContainer:true}));
     await checkActivation('deployable',()=>{
      const items=fields(eligible.value,['items']).items;
      if(!Array.isArray(items)||items.length>100||!eligible.info||eligible.info.page!==0||eligible.info.per_page!==100||eligible.info.count!==items.length||eligible.info.total_count!==items.length||eligible.info.total_pages!==undefined||eligible.info.cursor)fail();
      const ids=new Set();let previous=Infinity;
      for(const row of items){if(typeof row.id!=='string'||ids.has(row.id)||!Number.isSafeInteger(row.number)||row.number<1||row.number>=previous)fail();ids.add(row.id);previous=row.number;}
      if(!ids.has(plan.baselineVersionId))fail();
     });
     await checkActivation('canary',()=>exactPointer(canaryPointer.value,plan.baselineVersionId,plan.baselineDeploymentId));verify();
    };
    await primary();verify();
    // Refresh mutable history and the complete fixed Workflow inventory under
    // the same admission. They remain observations, not an effect authority.
    const [finalSchema,finalHistorical,finalInventory]=await parent.wait(Promise.all([
     checkActivation('schema',()=>readFiniteInitialHistorySchema({env},lease)),
     checkActivation('history',()=>readPrivateQaFiniteHistoricalSource({ctx,env},lease)),
     checkActivation('inventory',()=>readFiniteInitialAfwWorkflows({read:readCf,assertCurrent:verify,entry:record}))
    ]));verify();
    if(finalSchema.schemaVerified!==true||finalSchema.authorizesEffects!==false||finalInventory.currentInitialObserved!==true||finalInventory.otherWorkflowsTerminal!==true||finalInventory.authorizesEffects!==false||hash('afw.finite-historical-artifact-receipt.v1',finalHistorical.receipt)!==h.artifactReceiptHash||hash('afw.finite-historical-metadata-proof.v1',finalHistorical.metadataProof)!==h.metadataProofHash||hash('afw.finite-historical-bindings.v1',finalHistorical.bindings)!==h.bindingsHash||hash('afw.finite-historical-legacy.v1',finalHistorical.legacy)!==h.legacyHash||hash('afw.finite-historical-history.v1',finalHistorical.history)!==h.historyHash)throw new ActivationCheckError('evidence');
    // Preserve final order: QA, both custodians together, then baseline.
    await checkActivation('qa',qa);verify();
    await checkActivation('custody',custody);verify();
    await checkActivation('canary',async()=>{
     const finalPointer=await readCf('/workers/scripts/'+W+'/deployments',{per_page:1});verify();
     exactPointer(finalPointer.value,plan.baselineVersionId,plan.baselineDeploymentId);
    });
    await checkActivation('closure',async()=>{if(canonical(await storageCheck())!==canonical(anchored))fail();});verify();
    // Only the original live B1/A continuation can reserve and send.
    return parent.child(async(l,deadline)=>{
     const check=()=>{current(l);verify();};
     mark(activationStage('send'));
     const wire=prepareFiniteInitialActivationWire({plan,arm:armed.arm,entry:record,issuedAt:Date.now(),deadline});
     const expected=[['plan','Plan',anchored.plan],['state','State',anchored.state],['arm-ack','ArmAck',anchored.arm]];
     const append=async(key,kind,value,previous)=>{
      check();const raw=encodeCleanup(kind,value);
      const committed=await retainRequest(Reflect.apply(transaction,storage,[async tx=>{
       const getTx=tx.get,putTx=tx.put;
       if(typeof getTx!=='function'||typeof putTx!=='function')fail();
       const read=async k=>{check();if(tx.get!==getTx||tx.put!==putTx)fail();const v=await retainRequest(Reflect.apply(getTx,tx,[k]));check();return v;};
       for(const [k,t,v] of expected)if(await read(CLEANUP+k)!==encodeCleanup(t,v))fail();
       if(await read('afw.qa-finite-trial.v1:head')!==undefined)fail();
       for(const [k,t,v] of previous)if(await read(CLEANUP+k)!==encodeCleanup(t,v))fail();
       for(const k of Object.keys(FINITE_INITIAL_CLEANUP_KINDS))if(!expected.some(x=>x[0]===k)&&!previous.some(x=>x[0]===k)&&await read(CLEANUP+k)!==undefined)return false;
       await retainRequest(Reflect.apply(putTx,tx,[CLEANUP+key,raw]));check();return true;
      }]));check();if(committed!==true)fail();
      await retainRequest(Reflect.apply(sync,storage,[]));check();
      if(await retainRequest(Reflect.apply(get,storage,[CLEANUP+key]))!==raw||await retainRequest(Reflect.apply(getAlarm,storage,[]))!==plan.C0)fail();check();
      decodeCleanup(kind,raw);
     };
     const http=async(method,path,token,body,cap)=>{
      const work=(async()=>{
      check();const response=await retainRequest(fetcher(CF+path,{method,redirect:'manual',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',headers:{Authorization:'Bearer '+token,Accept:'application/json','Content-Type':'application/json','Cache-Control':'no-cache, no-store'},...(body===null?{}:{body})}));let reader;
      try{
       check();
       if(!(response instanceof Response))fail();
       const observesDeployment=method==='POST',success=observesDeployment?[200,201].includes(response.status):response.status===200;
       if(observesDeployment&&response.status>=100&&response.status<=599)httpStatus=response.status;
       const readsRejection=observesDeployment&&response.status>=400&&response.status<=599;
       if(success&&observesDeployment)diagnosticStage=activationStage('deployment_headers');
       const date=Date.parse(response.headers.get('date')??''),length=response.headers.get('content-length');
       if((!success&&!readsRejection)||response.redirected||!response.body||!/^application\/json(?:\s*;|$)/i.test(response.headers.get('content-type')??'')||!Number.isSafeInteger(date)||Math.abs(Date.now()-date)>5000||response.headers.has('age')&&response.headers.get('age')!=='0'||response.headers.has('retry-after')||response.headers.has('link')||['HIT','STALE','REVALIDATED','UPDATING'].includes(response.headers.get('cf-cache-status')?.toUpperCase())||length!==null&&(!/^\d+$/.test(length)||Number(length)>cap))fail();
       if(success&&observesDeployment)diagnosticStage=activationStage('deployment_body');
       reader=response.body.getReader();let size=0;const chunks=[];
       for(;;){const part=await retainRequest(reader.read());check();if(part.done)break;if(!(part.value instanceof Uint8Array)||(size+=part.value.length)>cap)fail();chunks.push(part.value);}
       if(length!==null&&Number(length)!==size)fail();
       const envelope=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks,size)));
       if(observesDeployment&&envelope?.success===false&&Array.isArray(envelope.errors)){
        const code=envelope.errors[0]?.code;
        if(isProviderErrorCode(code))providerErrorCode=code;
       }
       if(!success)fail();
       return finiteCfEnvelope(envelope);
      }finally{if(reader)await retainRequest(reader.cancel()).catch(()=>{});else if(response?.body&&!response.body.locked)await retainRequest(response.body.cancel()).catch(()=>{});}
      })();
      return await retainRequest(work);
     };
     await append('activation-send','ActivationSend',wire.send,[]);check();
     mark(activationStage('deployment'));
     const readPointer=async()=>{
      const value=await http('GET','/workers/scripts/'+W+'/deployments?per_page=1',credential,null,65536);
      const rows=Array.isArray(value)?value:value?.deployments;
      if(!Array.isArray(rows)||rows.length!==1)fail();
      return rows[0];
     };
     const actual=await http('POST',wire.path,publisher,wire.body,65536);
     diagnosticStage=activationStage('deployment_ack');
     const observed=await resolveFiniteDeploymentAck(actual,readPointer);check();
     const ack=qualifyFiniteInitialActivationAck({plan,send:wire.send,result:observed,acknowledgedAt:Date.now()});
     await append('activation-ack','ActivationAck',ack,[['activation-send','ActivationSend',wire.send]]);check();
     mark(activationStage('receipt'));
     const pointer=await readPointer(),settledAt=Date.now();
     const metadata=await http('GET','/workers/workers/'+W+'/versions/'+plan.candidateVersionId+'?include=modules',credential,null,3145728);
     const confirmedPointer=await readPointer();
     const completion=qualifyFiniteInitialActivationCompletion({plan,send:wire.send,ack,pointer,confirmedPointer,metadata,bytes:uploaded.bytes,settledAt,observedAt:Date.now()});
     await append('activation-completion','ActivationCompletion',completion,[['activation-send','ActivationSend',wire.send],['activation-ack','ActivationAck',ack]]);check();
     // Factual capsule ONLY in this surviving original activation continuation.
     // Reads are comparisons to actual A/activation results, never replay authority.
     const initial='afw.finite-initial-preparation.v1:';
     const cleanupRows=[...expected,['activation-send','ActivationSend',wire.send],['activation-ack','ActivationAck',ack],['activation-completion','ActivationCompletion',completion]];
     let capsuleRaw;
     const inserted=await retainRequest(Reflect.apply(transaction,storage,[async tx=>{
      const readTx=tx.get,putTx=tx.put;if(typeof readTx!=='function'||typeof putTx!=='function')fail();
      const guard=()=>{check();if(tx.get!==readTx||tx.put!==putTx)fail();};
      const read=async k=>{guard();const raw=await retainRequest(Reflect.apply(readTx,tx,[k]));guard();return raw;};
      if(await read(FINITE_INITIAL_CAPSULE_KEY)!==undefined||await read('afw.qa-finite-trial.v1:head')!==undefined)fail();
      if(await read(KEY)!==encodeFiniteInitialEntry(record))fail();
      const claim=decodeMaterial('InitialClaim',await read(initial+'once'));
      const selector=decodeMaterial('InitialSelector',await read(initial+'selector'));
      const materialAck=decodeMaterial('InitialAck',await read(initial+'ack'));
      producer.assertPublished(result,lease,claim,selector,materialAck);guard();
      if(await read(initial+'material:'+result.material.materialHash)!==encodeMaterial('InitialMaterial',result.material))fail();
      for(const [key,kind,value]of cleanupRows)if(await read(CLEANUP+key)!==encodeCleanup(kind,value))fail();
      for(const key of Object.keys(FINITE_INITIAL_CLEANUP_KINDS))if(!cleanupRows.some(x=>x[0]===key)&&await read(CLEANUP+key)!==undefined)fail();
      if(canonical(plan.configuration)!==canonical(uploaded.configuration)||plan.moduleHash!==sha(uploaded.bytes)||plan.candidateVersionId!==uploaded.ack.uploadedVersionId||uploaded.backup.retainedIds.preconnectionId!==result.material.preconnectionId)fail();
      const capsule=sealFiniteInitialCapsule({entry:record,claim,selector,materialAck,material:result.material,plan,state:anchored.state,arm:anchored.arm,send:wire.send,activationAck:ack,completion,recordedAt:Date.now()});
      capsuleRaw=encodeFiniteInitialCapsule(capsule);guard();
      await retainRequest(Reflect.apply(putTx,tx,[FINITE_INITIAL_CAPSULE_KEY,capsuleRaw]));guard();return true;
     }]));check();if(inserted!==true||typeof capsuleRaw!=='string')fail();
     await retainRequest(Reflect.apply(sync,storage,[]));check();
     const capsuleReadback=await retainRequest(Reflect.apply(get,storage,[FINITE_INITIAL_CAPSULE_KEY]));check();
     if(capsuleReadback!==capsuleRaw)fail();
     const capsule=decodeFiniteInitialCapsule(capsuleReadback);
     if(await retainRequest(Reflect.apply(getAlarm,storage,[]))!==plan.C0||await retainRequest(Reflect.apply(get,storage,['afw.qa-finite-trial.v1:head']))!==undefined)fail();check();
     const canaryActorId=Reflect.apply(nodeIdFromName,node,[SUCCESSOR]).toString();
     const {scope,original}=result.material.originalContext;
     if(canaryActorId===original.containerId)fail();
     check();return {qaActorId:actor,canaryActorId,projectRef:scope.projectRef,originalAlarmAt:capsule.C0};
    });

   }),lease));
   return safe({status:'material_recorded',entryHash:record.entryHash,materialHash:result.material.materialHash,
    sourceRevision:expected.sourceRevision,qaVersionId,...reviewSelectors,authorizesEffects:false,completePackage:false,operationalReadiness:false},r);
  }catch(error){
   return actorPending(error instanceof ActivationCheckError&&error.stage!==activationStage('scope')?error.stage:diagnosticStage,httpStatus,providerErrorCode);
  }finally{parent?.close();}
 }});
}

/** One original native winner only. Not exported, registered, or reconstructible. */
async function publishInitialClosedVersion(ctx,env,entry,producer,result,parent,mark){
 const lease=parent.lease,storage=ctx.storage,transaction=storage.transaction,get=storage.get,sync=storage.sync;
 const fetcher=globalThis.fetch,readerToken=env.AFW_MCP_CLOSURE_READ_TOKEN,publisherToken=env.AFW_MCP_CLOSURE_PUBLISH_TOKEN;
 const material=result.material,intent=material.intent,bytes=result.candidateBytes,moduleHash=sha(bytes),pin=QA_CLOUD_CLOSED_PINS.canary;
 const refs={entryHash:entry.entryHash,materialHash:material.materialHash,sourceRevision:entry.sourceRevision,sourceTree:entry.sourceTree,qaVersionId:entry.qaVersionId,initialInstanceId:entry.initialInstanceId};
 const prefix='afw.finite-initial-upload.v1:'+entry.entryHash+':',path='/accounts/85d0d5dadac3341a564f22ce885e9eec/workers/workers/agent-friendly-web-delegated-canary/versions?deploy=false';
 const guard=l=>{
  current(l);current(lease);producer.assertCurrent(result,lease);
  if(ctx.storage!==storage||storage.transaction!==transaction||storage.get!==get||storage.sync!==sync||globalThis.fetch!==fetcher||env.AFW_MCP_CLOSURE_READ_TOKEN!==readerToken||env.AFW_MCP_CLOSURE_PUBLISH_TOKEN!==publisherToken)fail();
 };
 guard(lease);
 if(intent.commandId!==entry.commandId||intent.sourceRevision!==entry.sourceRevision||intent.sourceTree!==entry.sourceTree||intent.qaVersionId!==entry.qaVersionId||intent.initialInstanceId!==entry.initialInstanceId||intent.I0!==entry.I0||intent.initialDeadline!==entry.initialDeadline||moduleHash!==material.originalContext.artifact.workerHash||moduleHash===pin.module.sha256)fail();
 const track=parent.retain;
 async function http(method,suffix,token,body,l,cap=3145728,observeStatus){
  guard(l);const actual=fetcher(CF+suffix,{method,redirect:'manual',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:l.signal,headers:{Authorization:'Bearer '+token,Accept:'application/json','Content-Type':'application/json','Cache-Control':'no-cache, no-store'},...body===null?{}:{body}});
  const response=await track(actual);let stream;
  try{
   guard(l);
   if(observeStatus&&response instanceof Response&&response.status>=100&&response.status<=599)observeStatus(response.status);
   const date=Date.parse(response?.headers?.get('date')??''),length=response?.headers?.get('content-length');
   if(!(response instanceof Response)||!(method==='GET'?response.status===200:[200,201].includes(response.status))||response.redirected||!response.body||!/^application\/json(?:\s*;|$)/i.test(response.headers.get('content-type')??'')||!Number.isSafeInteger(date)||Math.abs(Date.now()-date)>5000||response.headers.has('age')&&response.headers.get('age')!=='0'||response.headers.has('retry-after')||response.headers.has('link')||['HIT','STALE','REVALIDATED','UPDATING'].includes(response.headers.get('cf-cache-status')?.toUpperCase())||length!==null&&(!/^\d+$/.test(length)||Number(length)>cap))fail();
   stream=response.body.getReader();const chunks=[];let size=0;
   for(;;){const read=await track(stream.read());guard(l);if(read.done)break;if(!(read.value instanceof Uint8Array)||(size+=read.value.length)>cap)fail();chunks.push(read.value);}
   if(length!==null&&Number(length)!==size)fail();return finiteCfEnvelope(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks,size))));
  }finally{if(stream)track(stream.cancel()).catch(()=>{});else if(response?.body&&!response.body.locked)track(response.body.cancel()).catch(()=>{});}
 }
 const bootstrapCustody=finiteInitialCustodyAt(entry.I0);
 async function custody(l){
  // Independent reads share the original abort signal and deadline. Neither
  // pointer verification nor SEND may start unless both checks succeed.
  const roles=[[readerToken,bootstrapCustody.reader],[publisherToken,bootstrapCustody.publisher]];
  const verified=await Promise.all(roles.map(async ([token,role])=>{
   const v=await http('GET','/tokens/verify',token,null,l,8192);fields(v,['id','status','expires_on',...Object.hasOwn(v,'not_before')?['not_before']:[]]);
   return [role,v];
  }));
  guard(l);
  for(const [role,v]of verified){
   const expires=assertFiniteInitialToken(v,role,Date.now());
   parent.narrow(expires);expiries[role.id]=expires;guard(l);
  }
 }
 async function pointer(l){
  const v=await http('GET','/workers/scripts/'+pin.name+'/deployments?per_page=1',readerToken,null,l,65536),d=v?.deployments?.[0];
  if(!Array.isArray(v?.deployments)||v.deployments.length!==1||d?.id!==pin.deploymentId||d.strategy!=='percentage'||!Array.isArray(d.versions)||d.versions.length!==1||d.versions[0].version_id!==pin.id||d.versions[0].percentage!==100)fail();
  guard(l);return Date.now();
 }
 // Returned true is from the final successful native transaction callback.
 // Existing values never authorize even an identical SEND.
 async function append(entries,l){
  guard(l);const actual=Reflect.apply(transaction,storage,[async tx=>{
   const read=tx.get,write=tx.put;if(typeof read!=='function'||typeof write!=='function')fail();
   const check=()=>{guard(l);if(tx.get!==read||tx.put!==write)fail();};
   for(const [key]of entries){check();const old=await track(Reflect.apply(read,tx,[key]));check();if(old!==undefined)return false;}
   for(const [key,kind,value]of entries){check();await track(Reflect.apply(write,tx,[key,encodeUpload(kind,value)]));check();}
   return true;
  }]);
  const committed=await track(actual);guard(l);if(committed!==true)fail();
 }
 async function durable(entries,l){
  guard(l);await track(Reflect.apply(sync,storage,[]));guard(l);
  for(const [key,kind,value]of entries){const raw=await track(Reflect.apply(get,storage,[key]));guard(l);if(raw!==encodeUpload(kind,value))fail();decodeUpload(kind,raw);}
 }
 const expiries={};
 let beforeObservedAt;
 mark('actor_upload_credentials');
 await parent.child(async l=>{
  await custody(l);mark('actor_upload_baseline_pointer');beforeObservedAt=await pointer(l);
 });
 // Independent immutable versions, one shared five-second lease. Both reads
 // must settle and validate before preserving anything or issuing a SEND.
 mark('actor_upload_pair');
 const [baseline,callbackDonor]=await parent.child(async l=>{
  const statuses=[null,null];
  const pair=await Promise.allSettled([pin.id,FINITE_INITIAL_CALLBACK_DONOR].map((id,i)=>
   http('GET','/workers/workers/'+pin.name+'/versions/'+id+'?include=modules',readerToken,null,l,3145728,status=>{statuses[i]=status;})));
  guard(l);
  for(const [i,stage]of ['actor_upload_baseline','actor_upload_donor'].entries()){
   if(pair[i].status!=='fulfilled'){mark(stage,statuses[i]);fail();}
  }
  mark('actor_upload_baseline',statuses[0]);
  const v=qualifyFiniteInitialHistoricalBaseline(pair[0].value);
  guard(l);return [v,pair[1].value];
 });
 mark('actor_upload_projection');
 const projected=buildFiniteInitialUpload(material,baseline,bytes,callbackDonor),configuration=projected.configuration,body=projected.body,bodyHash=projected.bodyHash;
 const chunks=[];for(let offset=0;offset<baseline.bytes.length;offset+=32768){const part=baseline.bytes.slice(offset,offset+32768);chunks.push({index:chunks.length,bytes:part.length,sha256:sha(part)});}
 const o=material.originalContext;
 const backup=sealUpload('Backup',{...refs,baselineVersionId:pin.id,baselineDeploymentId:pin.deploymentId,moduleHash:pin.module.sha256,moduleBytes:pin.module.bytes,configurationHash:pin.configurationHash,rawConfigurationHash:restorationConfigurationHash(baseline.rawConfiguration),historicalSourceRevision:baseline.sourceRevision,historicalSourceTree:baseline.sourceTree,rawConfiguration:baseline.rawConfiguration,configuration:baseline.configuration,chunks,retainedIds:{preconnectionId:material.preconnectionId,trialId:o.trialId,activationKey:o.publication.activationKey,withdrawalRequestId:o.withdrawalRequestId,saveIdempotencyKey:o.saveIdempotencyKey}});
 const preserved=[[prefix+'backup','Backup',backup],...chunks.map(c=>[prefix+'chunk:'+String(c.index).padStart(3,'0'),'Chunk',sealUpload('Chunk',{manifestHash:backup.recordHash,...c,content:Buffer.from(baseline.bytes.slice(c.index*32768,c.index*32768+c.bytes)).toString('base64')})])];
 mark('actor_upload_backup');
 await parent.child(async l=>{await append(preserved,l);await durable(preserved,l);});
 // SEND, actual storage sync/readback, current checks and POST share ONE child.
 mark('actor_upload_preflight');
 const ack=await parent.child(async(l,deadline)=>{
  await custody(l);beforeObservedAt=await pointer(l);guard(l);
  if(sha(body)!==bodyHash)fail();
  const requestHash=hash('afw.finite-initial-upload-request.v1',{method:'POST',path,bodyHash,baselineVersionId:pin.id,baselineDeploymentId:pin.deploymentId});
  const send=sealUpload('Send',{...refs,manifestHash:backup.recordHash,moduleHash,baselineVersionId:pin.id,baselineDeploymentId:pin.deploymentId,effect:'upload',accountId:'85d0d5dadac3341a564f22ce885e9eec',workerName:pin.name,method:'POST',path,bodyHash,requestHash,issuedAt:Date.now(),deadline});
  const entries=[[prefix+'send','Send',send]];
  mark('actor_upload_send');
  await append(entries,l);await durable(entries,l);guard(l);
  if(sha(body)!==bodyHash||parent.end()<=Date.now())fail();
  mark('actor_upload_post');
  const value=await http('POST','/workers/workers/'+pin.name+'/versions?deploy=false',publisherToken,body,l,65536);guard(l);
  mark('actor_upload_response');
  const uploadedVersionId=qualifyFiniteInitialUploadAck(value,pin.id,entry.qaVersionId);
  const saved=sealUpload('Ack',{sendHash:send.recordHash,uploadedVersionId,acknowledgedAt:Date.now()}),rows=[[prefix+'ack','Ack',saved]];
  mark('actor_upload_ack');
  await append(rows,l);await durable(rows,l);return saved;
 });
 mark('actor_upload_custody');
 const receipt=await parent.child(async l=>{
  await custody(l);
  mark('actor_upload_readback');
  const actual=await http('GET','/workers/workers/'+pin.name+'/versions/'+ack.uploadedVersionId+'?include=modules',readerToken,null,l,3145728,status=>mark('actor_upload_readback',status));
  mark('actor_upload_verify');
  qualifyFiniteInitialUploadedVersion(actual,ack.uploadedVersionId,configuration,bytes,{requireNamedContainer:true});guard(l);
  mark('actor_upload_pointer');
  const afterObservedAt=await pointer(l),receipt=sealUpload('Receipt',{...refs,manifestHash:backup.recordHash,sendHash:ack.sendHash,ackHash:ack.recordHash,uploadedVersionId:ack.uploadedVersionId,moduleHash,configurationHash:restorationConfigurationHash(configuration),baselineVersionId:pin.id,baselineDeploymentId:pin.deploymentId,beforeObservedAt,afterObservedAt,recordedAt:Date.now(),authorizesEffects:false,completePackage:false,operationalReadiness:false});
  mark('actor_upload_receipt');
  const rows=[[prefix+'receipt','Receipt',receipt]];await append(rows,l);await durable(rows,l);guard(l);return receipt;
 });
 // Private actual continuation only: never transported as an RPC admission.
 return {backup,ack,receipt,configuration,bytes,readerToken,publisherToken,expiries};
}

/** Same surviving producer and ORIGINAL parent; never exported or replayed. */
async function armInitialCleanup(ctx,env,entry,producer,result,parent,uploaded){
 const storage=ctx.storage,transaction=storage.transaction,get=storage.get,sync=storage.sync,getAlarm=storage.getAlarm,list=storage.list,fetcher=globalThis.fetch,lease=parent.lease;
 const guard=l=>{current(l);current(lease);producer.assertCurrent(result,lease);if(ctx.storage!==storage||storage.transaction!==transaction||storage.get!==get||storage.sync!==sync||storage.getAlarm!==getAlarm||storage.list!==list||globalThis.fetch!==fetcher||env.AFW_MCP_CLOSURE_READ_TOKEN!==uploaded.readerToken||env.AFW_MCP_CLOSURE_PUBLISH_TOKEN!==uploaded.publisherToken)fail();};
 const receipt=decodeUpload('Receipt',encodeUpload('Receipt',uploaded.receipt)),backup=decodeUpload('Backup',encodeUpload('Backup',uploaded.backup)),ack=decodeUpload('Ack',encodeUpload('Ack',uploaded.ack));
 if(receipt.entryHash!==entry.entryHash||receipt.materialHash!==result.material.materialHash||receipt.manifestHash!==backup.recordHash||receipt.ackHash!==ack.recordHash||receipt.uploadedVersionId!==ack.uploadedVersionId||receipt.moduleHash!==sha(uploaded.bytes)||receipt.configurationHash!==restorationConfigurationHash(uploaded.configuration))fail();
 const C0=entry.I0+900000,C1=C0+180000,bootstrapCustody=finiteInitialCustodyAt(entry.I0);
 const readerId=bootstrapCustody.reader.id,publisherId=bootstrapCustody.publisher.id;
 const readerExpiresAt=uploaded.expiries[readerId],publisherExpiresAt=uploaded.expiries[publisherId];
 if(C1>bootstrapCustody.endAt||!Number.isSafeInteger(readerExpiresAt)||!Number.isSafeInteger(publisherExpiresAt)||Math.min(readerExpiresAt,publisherExpiresAt)<C1)fail();
 const plan=sealCleanup('Plan',{entryHash:entry.entryHash,materialHash:result.material.materialHash,sourceRevision:entry.sourceRevision,sourceTree:entry.sourceTree,qaVersionId:entry.qaVersionId,initialInstanceId:entry.initialInstanceId,commandId:entry.commandId,I0:entry.I0,initialDeadline:entry.initialDeadline,forwardDeadline:entry.operationDeadline,C0,C1,candidateVersionId:ack.uploadedVersionId,moduleHash:receipt.moduleHash,moduleBytes:uploaded.bytes.length,configuration:uploaded.configuration,configurationHash:receipt.configurationHash,manifestHash:backup.recordHash,baselineVersionId:backup.baselineVersionId,baselineDeploymentId:backup.baselineDeploymentId,readerId,publisherId,readerExpiresAt,publisherExpiresAt});
 const state=sealCleanup('State',{planHash:plan.recordHash,deliveries:0,status:'pending',nextAt:C0,previousHash:null}),rows=[['plan','Plan',plan],['state','State',state]];
 const arm=await parent.child(async l=>{
  guard(l);
  if(await parent.retain(Reflect.apply(getAlarm,storage,[]))!==null)fail();guard(l);
  const fragments=await parent.retain(Reflect.apply(list,storage,[{prefix:CLEANUP,limit:16}]));guard(l);if(fragments.size!==0)fail();
  const committed=await parent.retain(Reflect.apply(transaction,storage,[async tx=>{
   const read=tx.get,write=tx.put,alarm=tx.setAlarm;if([read,write,alarm].some(x=>typeof x!=='function'))fail();
   const check=()=>{guard(l);if(tx.get!==read||tx.put!==write||tx.setAlarm!==alarm)fail();};
   for(const key of ['afw.qa-finite-trial.v1:head',...Object.keys(FINITE_INITIAL_CLEANUP_KINDS).map(k=>CLEANUP+k)]){check();if(await parent.retain(Reflect.apply(read,tx,[key]))!==undefined)return false;}
   for(const [key,kind,value]of rows){check();await parent.retain(Reflect.apply(write,tx,[CLEANUP+key,encodeCleanup(kind,value)]));check();}
   await parent.retain(Reflect.apply(alarm,tx,[C0]));check();return true;
  }]));guard(l);if(committed!==true)fail();
  await parent.retain(Reflect.apply(sync,storage,[]));guard(l);
  for(const [key,kind,value]of rows){const raw=await parent.retain(Reflect.apply(get,storage,[CLEANUP+key]));guard(l);if(raw!==encodeCleanup(kind,value))fail();decodeCleanup(kind,raw);}
  if(await parent.retain(Reflect.apply(getAlarm,storage,[]))!==C0||await parent.retain(Reflect.apply(get,storage,['afw.qa-finite-trial.v1:head']))!==undefined)fail();guard(l);
  const saved=sealCleanup('ArmAck',{planHash:plan.recordHash,stateHash:state.recordHash,alarmAt:C0,acknowledgedAt:Date.now()}),raw=encodeCleanup('ArmAck',saved);
  const acked=await parent.retain(Reflect.apply(transaction,storage,[async tx=>{
   const read=tx.get,write=tx.put;if([read,write].some(x=>typeof x!=='function'))fail();
   const check=()=>{guard(l);if(tx.get!==read||tx.put!==write)fail();};
   for(const [key,kind,value]of rows){check();if(await parent.retain(Reflect.apply(read,tx,[CLEANUP+key]))!==encodeCleanup(kind,value))fail();}
   check();if(await parent.retain(Reflect.apply(read,tx,[CLEANUP+'arm-ack']))!==undefined||await parent.retain(Reflect.apply(read,tx,['afw.qa-finite-trial.v1:head']))!==undefined)fail();check();
   await parent.retain(Reflect.apply(write,tx,[CLEANUP+'arm-ack',raw]));check();return true;
  }]));guard(l);if(acked!==true)fail();
  await parent.retain(Reflect.apply(sync,storage,[]));guard(l);
  if(await parent.retain(Reflect.apply(get,storage,[CLEANUP+'arm-ack']))!==raw||await parent.retain(Reflect.apply(getAlarm,storage,[]))!==C0||await parent.retain(Reflect.apply(get,storage,['afw.qa-finite-trial.v1:head']))!==undefined)fail();guard(l);return saved;
 });
 return {plan,arm};
}

export const FINITE_INITIAL_PREPARATION_OPERATION='finite_initial_preparation';
/** Real Workflow.run event; account/binding governance, not cryptographic RPC caller proof. */
export async function runPrivateQaFiniteInitialPreparation({env,event,step}){
 let parent;
 let diagnosticStage='event_parameters';
 try{
  const timestamp=event.timestamp,createdAt=Reflect.apply(nativeTime,timestamp,[]),payload=event.payload,p=own(fields(payload,['operation','commandId','sourceRevision','qaVersionId']));
  diagnosticStage='instance_correlation';
  const r=refs({commandId:p.commandId,sourceRevision:p.sourceRevision,qaVersionId:p.qaVersionId,initialInstanceId:event.instanceId,workflowName:event.workflowName,createdAt});
  if(p.operation!==FINITE_INITIAL_PREPARATION_OPERATION||event.schedule!==undefined)fail();
  diagnosticStage='runtime_bindings';
  const stepDo=step?.do,self=env?.AFW_INDEPENDENT_CLOSURE,idFromName=self?.idFromName,namespaceGet=self?.get;
  if([stepDo,idFromName,namespaceGet].some(x=>typeof x!=='function'))fail();
  diagnosticStage='runtime_version';
  const metadata=env?.AFW_QA_VERSION,qaVersionId=metadata?.id;
  if(qaVersionId!==r.qaVersionId)fail();
  diagnosticStage='source_provenance';
  if(r.sourceRevision!==readFiniteQaBootstrapSourceExpectations().sourceRevision)fail();
  const holders=()=>{if(event.timestamp!==timestamp||Reflect.apply(nativeTime,timestamp,[])!==createdAt||event.payload!==payload||canonical(own(fields(payload,['operation','commandId','sourceRevision','qaVersionId'])))!==canonical(p)||event.instanceId!==r.initialInstanceId||event.workflowName!==WORKFLOW||event.schedule!==undefined||env.AFW_INDEPENDENT_CLOSURE!==self||self.idFromName!==idFromName||self.get!==namespaceGet||env.AFW_QA_VERSION!==metadata||metadata.id!==qaVersionId)fail();};
  diagnosticStage='custody_window';
  parent=clock(createdAt+30000,finiteInitialCustodyAt(createdAt),holders);
  diagnosticStage='actor_lookup';
  const id=Reflect.apply(idFromName,self,[SLOT]),actorId=id.toString();
  const actor=Reflect.apply(namespaceGet,self,[id]),method=actor.prepareFiniteInitialMaterial;if(typeof method!=='function')fail();
  // Native WorkflowStep methods are RPC properties with a fresh wrapper per read.
  // Invoke the original capability on its original receiver.
  diagnosticStage='workflow_step';
  const actualStep=Reflect.apply(stepDo,step,['finite-initial-preparation',{retries:{limit:0,delay:'1 second',backoff:'constant'},timeout:'30 seconds'},async()=>{
   current(parent.lease);
   const actualRpc=Reflect.apply(method,actor,[r]),result=await parent.wait(actualRpc);
   const data=nativeResult(result,r,actorId);current(parent.lease);return data;
  }]);
  const value=await parent.wait(actualStep);
  diagnosticStage='workflow_receipt';
  const data=nativeResult(value,r,actorId);
  current(parent.lease);return data;
 }catch{
  // The private Workflow output reports only a fixed stage, never exception or input data.
  return Object.freeze({...pending(),diagnosticStage});
 }finally{parent?.close();}
}
