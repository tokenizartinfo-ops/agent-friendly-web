import {finiteFields as fields,finiteHash as hash,finiteHex as hex,finiteSame as same,finiteTime as time} from './mcp-finite-evidence.mjs';
import {readFiniteReviewPreparationContext,validateFiniteReviewPreparationReceipt} from './mcp-finite-review-preparation.mjs';
import {readCommittedPrivateQaFiniteOriginalAlarmHandoff,readCommittedPrivateQaFiniteOriginalRecoveryHandoff} from './mcp-qa-finite-alarm-handoff.mjs';
import {decodeFiniteInitialCleanupRecord} from './mcp-qa-finite-initial-cleanup-records.mjs';

const SLOT='afw-own-successor-closure-v1';
const PREFIX='afw.qa-finite-review-preparation.v1:',INITIAL='afw.finite-initial-cleanup.v1:';
const fail=()=>{throw Error('Finite QA review preparation unavailable');};
const authKey=id=>PREFIX+id+':authorization';
const ackKey=id=>PREFIX+id+':ack';

const planScope=({plan:p,planHash,controlHash})=>({
 intentId:p.intentId,planHash,controlHash,sourceRevision:p.source.revision,
 qaActorId:p.resources.actorId,canaryActorId:p.resources.containerId,
 qaVersionId:p.deployments.qaLive.versionId,canaryVersionId:p.deployments.canaryLive.versionId,
 revision:p.selectors.expectedProjectRevision+1,startAt:p.T0,prepareBefore:p.launchPolicy.armAckBy,reviewBefore:p.C0,readBefore:p.R1,
});
const alarmScope=a=>({
 initialPlanHash:a.plan.recordHash,initialStateHash:a.zero.recordHash,
 initialArmHash:a.records['arm-ack'].recordHash,originalAlarmAt:a.plan.C0,
});
const matches=(value,expected)=>Object.entries(expected).every(([key,v])=>value[key]===v);

async function readArm(tx,c){
 const r=decodeFiniteInitialCleanupRecord('ArmAck',await tx.get(INITIAL+'arm-ack'));
 if(r.recordHash!==c.initialArmHash||r.planHash!==c.initialPlanHash||
    r.stateHash!==c.initialStateHash||r.alarmAt!==c.originalAlarmAt)fail();
 return r;
}

function readAuthorization(value){
 const r=fields(value,['context','signBefore','readyHash','authorizationHash']);
 const context=readFiniteReviewPreparationContext(r.context);
 if(!time(r.signBefore)||r.signBefore>context.prepareBefore||r.signBefore<=context.startAt||!hex(r.readyHash)||
    r.authorizationHash!==hash([PREFIX,context,r.signBefore,r.readyHash]))fail();
 return r;
}

const call=async(check,fn)=>{
 check();const value=await fn();
 try{check();return structuredClone(value);}finally{value?.[Symbol.dispose]?.();}
};

/** Called only after the scheduler has verified READY and permission. The original
 * zero-state and physical alarm must survive both commits and their readbacks. */
export async function preparePrivateQaFiniteReview({storage,receiver,canary,control,initialAnchors,readyHash,scope,check,deadline}){
 const expected=planScope(control),a=initialAnchors,initial=alarmScope(a);
 const signBefore=Math.min(deadline,expected.prepareBefore);
 const current=()=>{
  const at=check();if(at<expected.startAt||at>=signBefore||a.state.recordHash!==initial.initialStateHash)fail();return at;
 };
 const qualify=async tx=>{
  current();
  const rows=await Promise.all(a.anchors.map(([key])=>tx.get(key)));
  if(!same(rows,a.anchors.map(([,value])=>value))||await tx.getAlarm()!==initial.originalAlarmAt)fail();
  current();
 };
 const read=async tx=>{
  const authorization=await tx.get(authKey(expected.intentId)),ack=await tx.get(ackKey(expected.intentId));
  await qualify(tx);
  if(authorization===undefined&&ack===undefined)return null;
  const r=readAuthorization(authorization);
  if(!matches(r.context,{...expected,...initial,...scope})||r.readyHash!==readyHash)fail();
  const retained=validateFiniteReviewPreparationReceipt(r.context,ack);
  if(retained.preparedAt>=r.signBefore||retained.preparedAt>current())fail();
  return retained;
 };
 const existing=await storage.transaction(read);
 if(existing)return existing;
 const {sourceRevision,qaActorId,canaryActorId,reviewBefore}=expected;
 const {actorHash}=fields(await call(current,()=>receiver.readPreparationReviewer({
  sourceRevision,qaActorId,canaryActorId,projectRef:scope.projectRef,reviewBefore
 })),['actorHash']);
 const context=readFiniteReviewPreparationContext({purpose:'afw.finite-dossier-review-preparation.v1',
  recipient:'agent-friendly-web-finite-review-qa',...expected,...initial,...scope,actorHash});
 const authorizationHash=hash([PREFIX,context,signBefore,readyHash]);
 const authorization=readAuthorization({context,signBefore,readyHash,authorizationHash});
 const key=authKey(expected.intentId);
 await storage.transaction(async tx=>{
  await qualify(tx);
  if(await tx.get(key)!==undefined)fail();
  current();await tx.put(key,authorization);current();
 });
 await storage.sync();current();
 if(!same(await storage.get(key),authorization))fail();
 const signed=await call(current,()=>canary.signFiniteTrialReview({intentId:expected.intentId,authorizationHash}));
 const ack=validateFiniteReviewPreparationReceipt(context,await call(current,()=>receiver.prepareReview(signed)));
 if(ack.preparedAt>current())fail();
 await storage.transaction(async tx=>{
  await qualify(tx);
  if(!same(await tx.get(key),authorization)||await tx.get(ackKey(expected.intentId))!==undefined)fail();
  current();await tx.put(ackKey(expected.intentId),ack);current();
 });
 await storage.sync();current();
 const retained=await storage.transaction(read);
 if(!same(retained,ack))fail();
 return ack;
}

/** The canary signs only the QA actor's committed authorization while its original
 * physical alarm and zero-state are still present. The caller supplies only selectors. */
export async function readPrivateQaFiniteReviewAuthorization({ctx,env,refs,now=Date.now}){
 const x=fields(refs,['intentId','authorizationHash']);
 const storage=ctx.storage,namespace=env.AFW_INDEPENDENT_CLOSURE,id=ctx.id.toString(),version=env.AFW_QA_VERSION;
 if(!hex(x.intentId)||!hex(x.authorizationHash)||namespace.idFromName(SLOT).toString()!==id)fail();
 const key=authKey(x.intentId),started=now(),mono=performance.now();
 return storage.transaction(async tx=>{
  const r=readAuthorization(await tx.get(key)),c=r.context;
  const check=()=>{
   const at=now();
   if(!time(at)||at<started||at-started>=4800||performance.now()-mono>=4800||at<c.startAt||at>=r.signBefore||
      ctx.storage!==storage||ctx.id.toString()!==id||namespace!==env.AFW_INDEPENDENT_CLOSURE||
      version!==env.AFW_QA_VERSION||c.qaActorId!==id||c.qaVersionId!==version.id)fail();
  };
  check();
  if(r.authorizationHash!==x.authorizationHash||c.intentId!==x.intentId)fail();
  const state=decodeFiniteInitialCleanupRecord('State',await tx.get(INITIAL+'state'));
  await readArm(tx,c);
  if(state.recordHash!==c.initialStateHash||state.planHash!==c.initialPlanHash||state.status!=='pending'||
     state.deliveries!==0||state.nextAt!==c.originalAlarmAt||await tx.getAlarm()!==c.originalAlarmAt)fail();
  check();return c;
 });
}

/** Read the original QA acknowledgement against the retained control and, once
 * armed, the committed handoff of that same original alarm. No RPC DTO supplies authority. */
export async function readPrivateQaFiniteReviewAck({storage,control,check,initialAnchors,completedAt}){
 const expected=planScope(control),at=check();
 const historical=completedAt!==undefined;
 if(at<expected.startAt||(!historical&&at>=expected.readBefore)||
    (historical&&(!time(completedAt)||completedAt<expected.startAt||completedAt>at||completedAt>=expected.readBefore)))fail();
 const ack=await storage.transaction(async tx=>{
  const r=readAuthorization(await tx.get(authKey(expected.intentId)));
  const value=validateFiniteReviewPreparationReceipt(r.context,await tx.get(ackKey(expected.intentId)));
  if(!matches(r.context,expected)||value.preparedAt>=r.signBefore||value.preparedAt>check()||
     historical&&value.preparedAt>completedAt)fail();
  await readArm(tx,r.context);
  const handoff=historical&&at>=r.context.originalAlarmAt?
   (await readCommittedPrivateQaFiniteOriginalRecoveryHandoff({tx,control,check}))?.record:
   await readCommittedPrivateQaFiniteOriginalAlarmHandoff({tx,control,check});
  if(handoff){
   if(!matches(r.context,{initialPlanHash:handoff.initialPlanHash,initialStateHash:handoff.initialStateHash,
      originalAlarmAt:handoff.initialC0}))fail();
  }else if(!initialAnchors||!matches(r.context,alarmScope(initialAnchors))||
     initialAnchors.state.recordHash!==r.context.initialStateHash||await tx.getAlarm()!==r.context.originalAlarmAt)fail();
  return value;
 });
 if(check()>=expected.readBefore&&!historical)fail();
 return ack;
}

/** A current receiver read is required immediately before effect-capable work. */
export async function verifyPrivateQaFiniteReviewAck({storage,env,control,check}){
 const receiver=env.AFW_FINITE_DOSSIER_REVIEW_RECEIVER;
 const current=()=>{
  const at=check();
  if(env.AFW_FINITE_DOSSIER_REVIEW_RECEIVER!==receiver||at>=control.plan.C0)fail();
  return at;
 };
 const ack=await readPrivateQaFiniteReviewAck({storage,control,check:current});
 const primary=await call(current,()=>receiver.readPreparationAck({eventId:ack.eventId,controlHash:ack.controlHash}));
 if(!same(primary,ack)||!same(ack,await readPrivateQaFiniteReviewAck({storage,control,check:current})))fail();
 return ack;
}
