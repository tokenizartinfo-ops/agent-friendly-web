// Read-only diagnostic for an expired upload with a sealed arm but no
// activation records. This is neither a closure receipt nor permission to retry.
import {sealFiniteInitialCleanupRecord as seal} from './mcp-qa-finite-initial-cleanup-records.mjs';

export function describeSpentArm(entry,p,state,arm,receipt,at){
 const fail=()=>{throw Error('Spent arm unavailable');};
 const planHash=p.recordHash;
 if(!Number.isSafeInteger(at)||at<=p.C1||p.forwardDeadline!==entry.operationDeadline||
    ['entryHash','commandId','sourceRevision','sourceTree','qaVersionId','initialInstanceId','I0','initialDeadline'].some(k=>p[k]!==entry[k])||
    ['materialHash','moduleHash','configurationHash','manifestHash','baselineVersionId','baselineDeploymentId'].some(k=>p[k]!==receipt[k])||
    p.candidateVersionId!==receipt.uploadedVersionId||receipt.authorizesEffects!==false||
    receipt.completePackage!==false||receipt.operationalReadiness!==false||
    arm.planHash!==planHash||arm.alarmAt!==p.C0||arm.acknowledgedAt<receipt.recordedAt||
    arm.acknowledgedAt>=p.forwardDeadline||state.planHash!==planHash||state.nextAt!==null||
    state.status!=='admin_pending'||state.deliveries!==3)fail();
 const initial=seal('State',{planHash,deliveries:0,status:'pending',nextAt:p.C0,previousHash:null});
 if(arm.stateHash!==initial.recordHash)fail();
 // The alarm may skip elapsed minutes. Check only reachable predecessors.
 const links=[initial.recordHash];
 for(let n=1;n<=2;n++){
  for(const previousHash of [...links])links.push(seal('State',{planHash,deliveries:n,
   status:'processing',nextAt:p.C0+60000*n,previousHash}).recordHash);
 }
 if(!links.includes(state.previousHash))fail();
 return {planHash,stateHash:state.recordHash,armHash:arm.recordHash};
}
