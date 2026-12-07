import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import {encodeFiniteInitialEntry,hashFiniteInitialEntry} from '../lib/mcp-qa-finite-initial-entry-records.mjs';
import {encodeFiniteInitialMaterialRecord,hashFiniteInitialMaterialRecord,initialInstanceId}
 from '../lib/mcp-qa-finite-initial-material-records.mjs';
import * as history from '../lib/mcp-qa-finite-initial-history.mjs';

const prefix='afw.finite-initial-preparation.v1:';
const I0=Date.parse('2026-12-07T17:00:00.000Z');

function fixture(){
 const identity={commandId:123,sourceRevision:'a'.repeat(40),qaVersionId:'11111111-1111-4111-8111-111111111111'};
 const initial={purpose:'afw.finite-initial-entry.v1',...identity,sourceTree:'b'.repeat(40),commandHash:'c'.repeat(64),
  initialInstanceId:initialInstanceId(identity),workflowName:'afw-own-qa-private-bootstrap',createdAt:I0+1000,I0,
  initialDeadline:I0+300000,operationDeadline:I0+31000};
 const entryHash=hashFiniteInitialEntry(initial);
 const previousEntry=encodeFiniteInitialEntry({...initial,entryHash});
 const intent={purpose:'afw.finite-initial-intent.v1',repository:'tokenizartinfo-ops/agent-friendly-web',
  ...identity,sourceTree:initial.sourceTree,initialInstanceId:initial.initialInstanceId,I0,initialDeadline:I0+300000,goal:'content'};
 const claim={purpose:'afw.finite-initial-claim.v1',intent,commandHash:initial.commandHash,
  ids:{preconnectionId:'d'.repeat(64),trialId:'e'.repeat(64),activationKey:'f'.repeat(64),
   withdrawalRequestId:'22222222-2222-4222-8222-222222222222',saveIdempotencyKey:'33333333-3333-4333-8333-333333333333'},
  claimedAt:I0+1500,deadline:I0+30000};
 const claimHash=hashFiniteInitialMaterialRecord('InitialClaim',claim);
 const oldClaim=encodeFiniteInitialMaterialRecord('InitialClaim',{...claim,claimHash});
 const fingerprint=createHash('sha256').update(['afw.finite-interrupted-records.v1',entryHash,claimHash].join('\n')).digest('hex');
 const rows=new Map([[prefix+'entry',previousEntry],[prefix+'once',oldClaim],['unrelated','keep']]);
 const writes=[];
 let alarm=null;
 const tx={
  get:async k=>rows.get(k),
  list:async({prefix:search,limit})=>new Map([...rows].filter(([k])=>k.startsWith(search)).slice(0,limit)),
  getAlarm:async()=>alarm,
  put:async(k,v)=>{writes.push(k);rows.set(k,v);},
  delete:async k=>{writes.push(k);return rows.delete(k);}
 };
 return {entryHash,oldClaim,rows,writes,setAlarm:value=>{alarm=value;},options:{tx,check(){},previousEntry,fingerprint,
  successor:{commandId:124,I0:I0+1080001,initialInstanceId:'afw-finite-initial-'+'3'.repeat(64)}}};
}

test('interrupted preparation archives both exact records before releasing the active claim',async()=>{
 const f=fixture(),archive='afw.finite-initial-history.v1:'+f.entryHash+':';
 await history.archiveInterruptedInitialEntry(f.options);
 assert.deepEqual(f.writes,[archive+'entry',archive+'once',prefix+'once']);
 assert.equal(f.rows.get(archive+'entry'),f.options.previousEntry);
 assert.equal(f.rows.get(archive+'once'),f.oldClaim);
 assert.equal(f.rows.get(prefix+'entry'),f.options.previousEntry);
 assert.equal(f.rows.get('unrelated'),'keep');
 assert.equal(f.rows.has(prefix+'once'),false);
});

test('new entry reconciliation rejects conflicts without writing',async()=>{
 for(const change of [
  f=>{f.options.fingerprint='0'.repeat(64);},
  f=>{f.options.successor.commandId=123;},
  f=>{f.options.successor.I0=I0+300000;},
  f=>{f.rows.delete(prefix+'once');},
  f=>{f.rows.set(prefix+'material:blocked','retained');},
  f=>{f.rows.set(prefix+'selector','retained');},
  f=>{f.rows.set(prefix+'ack','retained');},
  f=>{f.rows.set(prefix+'capsule','retained');},
  f=>{f.rows.set('afw.qa-finite-trial.v1:head','retained');},
  f=>{f.rows.set('afw.finite-initial-upload.v1:sent','retained');},
  f=>{f.rows.set('afw.finite-initial-cleanup.v1:arm-ack','retained');},
  f=>{f.rows.set('afw.finite-initial-history.v1:'+f.entryHash+':once','retained');},
  f=>{f.setAlarm(I0+1000);}
 ]){
  const f=fixture();
  change(f);
  const original=[...f.rows];
  await assert.rejects(()=>history.archiveInterruptedInitialEntry(f.options),/interrupted finite preparation/i);
  assert.deepEqual(f.writes,[]);
  assert.deepEqual([...f.rows],original);
 }
});

test('native storage retains both originals when a successor transaction aborts',async()=>{
 const result=await build({bundle:true,write:false,format:'esm',platform:'neutral',target:'es2022',external:['node:*','cloudflare:*'],
  stdin:{resolveDir:process.cwd(),contents:`
   import {DurableObject} from 'cloudflare:workers';
   import {archiveInterruptedInitialEntry} from './lib/mcp-qa-finite-initial-history.mjs';
   export class HistoryActor extends DurableObject {
    async seed(rows){for(const [key,value] of rows)await this.ctx.storage.put(key,value);}
    async replace(options,abort){
     try{
      await this.ctx.storage.transaction(async tx=>{
       await archiveInterruptedInitialEntry({...options,tx,check(){}});
       await tx.put('${prefix}entry','next entry of the caller');
       if(abort)throw Error('test transaction abort');
      });
      return true;
     }catch{return false;}
    }
    async snapshot(){return JSON.stringify([...await this.ctx.storage.list()]);}
   }
   export default {fetch(){return new Response(null,{status:404});}};
  `}});
 const mf=new Miniflare(convertV4MiniflareOptions({modules:true,script:result.outputFiles[0].text,
  compatibilityDate:'2026-09-07',compatibilityFlags:['nodejs_compat'],
  durableObjects:{HISTORY:{className:'HistoryActor',useSQLite:true}}}));
 try{
  const ns=await mf.getDurableObjectNamespace('HISTORY');
  const stub=ns.get(ns.idFromName('interrupted-entry'));
  const f=fixture(),archive='afw.finite-initial-history.v1:'+f.entryHash+':';
  const {previousEntry,successor,fingerprint}=f.options,options={previousEntry,successor,fingerprint};
  await stub.seed([...f.rows]);
  const original=await stub.snapshot();
  assert.equal(await stub.replace(options,true),false);
  assert.equal(await stub.snapshot(),original);
  assert.equal(await stub.replace(options,false),true);
  const rows=new Map(JSON.parse(await stub.snapshot()));
  assert.equal(rows.get(archive+'entry'),previousEntry);
  assert.equal(rows.get(archive+'once'),f.oldClaim);
  assert.equal(rows.get(prefix+'entry'),'next entry of the caller');
  assert.equal(rows.has(prefix+'once'),false);
  assert.equal(rows.get('unrelated'),'keep');
  assert.equal(await stub.replace(options,false),false);
  assert.deepEqual(new Map(JSON.parse(await stub.snapshot())),rows);
 }finally{
  await mf.dispose();
 }
});
