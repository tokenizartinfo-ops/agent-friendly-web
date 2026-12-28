import test from 'node:test';
import assert from 'node:assert/strict';
import {approvedReadRecovery,revokedRead254 as p,installedRead252 as prev,
 isSealedConsent,isRestoredInstallation} from '../lib/mcp-qa-finite-independent-history.mjs';
import {readSpentReservationBarrier,sealedConsentCleanupCopies} from '../lib/mcp-qa-finite-reserved-read.mjs';

const before=p.I0+1080001;
function chain(){
 const deployments=[
  [p.restoredId,p.recoveredAt,p.baselineVersionId,'restore-'+p.planHash],
  [p.connectionId,p.connectionAt,p.connectionVersionId,null],
  [p.activationId,p.activationAt,p.versionId,'activate-'+p.planHash],
  [prev.restoredId,prev.recoveredAt,prev.baselineVersionId,'restore-'+prev.planHash]
 ];
 const rows=deployments.map(([id,created_on,version_id,label])=>({id,created_on,
  annotations:label?{'workers/message':'afw-finite-initial-'+label}:{},strategy:'percentage',
  versions:[{version_id,percentage:100}]}));
 return [rows,{number:254,id:p.connectionVersionId,created_on:p.connectionCreatedOn,urls:[]},before];
}

test('254 is only the restored read after 252 and has no grant ACK or connection',()=>{
 const chosen=approvedReadRecovery({...p});
 assert.equal(chosen.proof,p);assert.equal(chosen.inactiveNumber,253);
 assert.equal(p.forward,'grant_send');
 assert.equal(isSealedConsent(p),true);assert.equal(isRestoredInstallation(p),true);
 assert.equal(isSealedConsent({...p}),false);
 assert.deepEqual(chosen.verify(...chain()),{versionId:p.baselineVersionId,deploymentId:p.restoredId});
 for(const key of ['qaVersionId','sourceRevision','entryHash','initialInstanceId','I0','operationDeadline']){
  assert.throws(()=>approvedReadRecovery({...p,[key]:prev[key]}));
 }
 for(const mutate of [a=>a[1].number--,a=>a[1].urls.push('unexpected'),a=>a[2]--,
    ...[0,1,2,3].map(n=>a=>a[0][n].id='other'),a=>a[0][2].versions[0].percentage=99]){
  const args=chain();mutate(args);assert.throws(()=>chosen.verify(...args));
 }
});

function primary(){
 const iso=new Date(p.alarmAt).toISOString();
 return {reserved_at:p.reservedAt,fenced_at:p.fencedAt,forward_until:p.alarmAt,cleanup_until:p.I0+1080000,
  authorization_hash:'form',grant_id:'example',grants:1,events:0,tickets:0,consents:1,handle_hash:'form',
  scopes_json:'["afw:project:read","afw:evidence:read"]',user_id:'synthetic',project_id:'example',client_id:'local',
  resource:'example',kind:'authorize',expires_at:iso,consumed_at:p.consumedAt,
  issued_id:'example',issued_user_id:'synthetic',issued_project_id:'example',issued_client_id:'local',
  issued_resource:'example',issued_created_at:p.consumedAt,issued_expires_at:iso,issued_revoked_at:p.revokedAt,
  issued_scopes_json:'["afw:project:read"]',issued_exchanged_at:''};
}

async function read(results,occupied=null,proof=p){
 const prefixes=[];
 const db={withSession(mode){
  assert.equal(mode,'first-primary');
  return {prepare(sql){
   assert.match(sql,/LEFT JOIN delegated_access_grants/);
   return {bind(...args){
    assert.deepEqual(args,[p.I0,p.alarmAt]);
    return {async all(){return {success:true,results};}};
   }};
  }};
 }};
 const env={AFW_FINITE_OWNER_OAUTH_KV:{async list({prefix}){
  prefixes.push(prefix);return {keys:prefix.startsWith(occupied)?[{}]:[],list_complete:true};
 }}};
 const barrier=await readSpentReservationBarrier(db,()=>{},proof,env);
 assert.deepEqual(prefixes,['grant:synthetic:','token:synthetic:']);
 return barrier;
}

test('254 requires one spent read grant and two empty owner namespaces, with no downstream effects',async()=>{
 const row=primary(),barrier=await read([row]);
 assert.equal(Object.isFrozen(barrier),true);
 assert.equal(Object.keys(barrier).some(k=>k.startsWith('issued_')),false);
 assert.throws(()=>sealedConsentCleanupCopies({barrier:{...barrier},proof:p}));
 for(const key of ['consents','grants','tickets','events','consumed_at','fenced_at','issued_revoked_at',
  'issued_exchanged_at','issued_id','issued_scopes_json','issued_user_id','issued_resource','issued_client_id',
  'issued_project_id','issued_created_at','issued_expires_at']){
  const altered={...row,[key]:typeof row[key]==='number'?row[key]+1:row[key]?'':'unexpected'};
  await assert.rejects(read([altered]));
 }
 await assert.rejects(read([]));await assert.rejects(read([row,row]));
 await assert.rejects(read([row],null,{...p}));
 for(const type of ['grant:','token:'])await assert.rejects(read([row],type));
});
