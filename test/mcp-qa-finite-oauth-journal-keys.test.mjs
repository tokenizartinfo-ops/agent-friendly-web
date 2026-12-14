import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectOAuthJournalKeys} from '../lib/mcp-qa-finite-oauth-journal-keys.mjs';

test('closed OAuth diagnostics accept only contiguous prefixes and keep cleanup independent',async()=>{
 const id='c'.repeat(64);
 let accepted=0;
 for(let bits=0;bits<2048;bits++){
  const tx={get:async keys=>{
   assert.equal(keys.length,11);
   assert.equal(new Set(keys).size,11);
   assert(keys.every(k=>k.includes(':'+id+':')));
   return new Map(keys.flatMap((k,i)=>(bits&(1<<i))?[[k,'private']]:[]));
  }};
  const open=bits&255,close=bits>>8;
  const contiguous=n=>(n&(n+1))===0;
  if(contiguous(open)&&contiguous(close)&&(!close||open>=15)){
   const result=await inspectOAuthJournalKeys(tx,id,()=>{});
   assert.deepEqual(Object.keys(result).sort(),['cleanup','forward']);
   assert(!JSON.stringify(result).includes('private'));accepted++;
  }else await assert.rejects(inspectOAuthJournalKeys(tx,id,()=>{}),/journal observation unavailable/);
 }
 assert.equal(accepted,24);
});

test('closed OAuth diagnostics refuse a changed key set and check the lease after reading',async()=>{
 const id='b'.repeat(64);
 await assert.rejects(inspectOAuthJournalKeys({get:async()=>new Map([['foreign','secret']])},id,()=>{}));
 let checks=0;
 await assert.rejects(inspectOAuthJournalKeys({get:async()=>new Map()},id,()=>{
  if(++checks===2)throw Error('expired');
 }),/expired/);
 assert.equal(checks,2);
});
