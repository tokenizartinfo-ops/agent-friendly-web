import {decodeFiniteInitialCleanupRecord as decode,FINITE_INITIAL_CLEANUP_PREFIX as P} from './mcp-qa-finite-initial-cleanup-records.mjs';
import {decodeFiniteInitialEntry,encodeFiniteInitialEntry} from './mcp-qa-finite-initial-entry-records.mjs';
const fail=()=>{throw Error('Finite initial armed closure unavailable');};
/** Independent native read of one transaction snapshot. Factual only: callers
 * retain the original admission, lease, SEND journal and effect capability. */
export async function readFiniteInitialArmedClosure({storage,entry,materialHash,candidateVersionId,manifestHash,check}){
 const e=decodeFiniteInitialEntry(encodeFiniteInitialEntry(entry)),transaction=storage?.transaction;
 if(typeof transaction!=='function'||typeof check!=='function')fail();
 const current=()=>{const at=check();if(storage.transaction!==transaction||!Number.isSafeInteger(at)||at<e.I0||at>=e.operationDeadline)fail();};
 current();
 const observed=await Reflect.apply(transaction,storage,[async tx=>{
  const get=tx.get,list=tx.list,getAlarm=tx.getAlarm;
  if([get,list,getAlarm].some(x=>typeof x!=='function'))fail();
  const guard=()=>{current();if(tx.get!==get||tx.list!==list||tx.getAlarm!==getAlarm)fail();};
  guard();
  const rows=await Reflect.apply(list,tx,[{prefix:P,limit:16}]);guard();
  const head=await Reflect.apply(get,tx,['afw.qa-finite-trial.v1:head']);guard();
  const alarm=await Reflect.apply(getAlarm,tx,[]);guard();
  if(!(rows instanceof Map)||rows.size!==3||head!==undefined)fail();
  const plan=decode('Plan',rows.get(P+'plan')),state=decode('State',rows.get(P+'state')),arm=decode('ArmAck',rows.get(P+'arm-ack'));
  if(['entryHash','sourceRevision','sourceTree','qaVersionId','initialInstanceId','commandId','I0','initialDeadline'].some(k=>plan[k]!==e[k])||
     plan.forwardDeadline!==e.operationDeadline||plan.materialHash!==materialHash||plan.candidateVersionId!==candidateVersionId||plan.manifestHash!==manifestHash||
     state.planHash!==plan.recordHash||state.status!=='pending'||state.deliveries!==0||state.nextAt!==plan.C0||state.previousHash!==null||
     arm.planHash!==plan.recordHash||arm.stateHash!==state.recordHash||arm.alarmAt!==plan.C0||arm.acknowledgedAt<plan.I0||
     arm.acknowledgedAt>=plan.forwardDeadline||alarm!==plan.C0)fail();
  return Object.freeze({plan,state,arm});
 }]);current();return observed;
}
