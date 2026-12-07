import {createHash} from 'node:crypto';
import {decodeFiniteInitialEntry} from './mcp-qa-finite-initial-entry-records.mjs';
import {decodeFiniteInitialMaterialRecord} from './mcp-qa-finite-initial-material-records.mjs';
import {FINITE_INITIAL_CLEANUP_PREFIX} from './mcp-qa-finite-initial-cleanup-records.mjs';

const prefix='afw.finite-initial-preparation.v1:';
const claimKey=prefix+'once';
const fail=()=>{throw Error('Interrupted finite preparation could not be archived');};

// An archive fingerprint is evidence only. The caller still owns the fresh
// command, its native actor, and the transaction installing the new entry.
export async function archiveInterruptedInitialEntry({tx,check,previousEntry,successor,fingerprint}){
 const {get,list,getAlarm,put,delete:remove}=tx;
 if([get,list,getAlarm,put,remove].some(method=>typeof method!=='function'))fail();
 const guard=()=>{
  check();
  if(tx.get!==get||tx.list!==list||tx.getAlarm!==getAlarm||tx.put!==put||tx.delete!==remove)fail();
 };
 const call=async(method,...args)=>{
  guard();
  const result=await Reflect.apply(method,tx,args);
  guard();
  return result;
 };
 const old=decodeFiniteInitialEntry(previousEntry);
 if(successor.commandId===old.commandId||successor.initialInstanceId===old.initialInstanceId||
    successor.I0<=old.I0+1080000||await call(get,prefix+'entry')!==previousEntry)fail();
 const rawClaim=await call(get,claimKey);
 if(rawClaim===undefined)fail();
 const claim=decodeFiniteInitialMaterialRecord('InitialClaim',rawClaim);
 const actual=createHash('sha256').update(['afw.finite-interrupted-records.v1',old.entryHash,claim.claimHash].join('\n')).digest('hex');
 if(actual!==fingerprint||claim.commandHash!==old.commandHash||
    ['commandId','sourceRevision','sourceTree','qaVersionId','initialInstanceId','I0','initialDeadline']
     .some(key=>claim.intent[key]!==old[key]))fail();

 const archive='afw.finite-initial-history.v1:'+old.entryHash+':';
 for(const key of [prefix+'selector',prefix+'ack',prefix+'capsule','afw.qa-finite-trial.v1:head',archive+'entry',archive+'once']){
  if(await call(get,key)!==undefined)fail();
 }
 for(const keyPrefix of [prefix+'material:','afw.finite-initial-upload.v1:',FINITE_INITIAL_CLEANUP_PREFIX]){
  const matches=await call(list,{prefix:keyPrefix,limit:1});
  if(!(matches instanceof Map)||matches.size!==0)fail();
 }
 if(await call(getAlarm)!==null)fail();

 // Preserve the original bytes before clearing the active claim. All these
 // operations commit only with the fresh entry in the calling transaction.
 await call(put,archive+'entry',previousEntry);
 await call(put,archive+'once',rawClaim);
 if(await call(get,archive+'entry')!==previousEntry||await call(get,archive+'once')!==rawClaim||
    await call(remove,claimKey)!==true||await call(get,claimKey)!==undefined)fail();
}
