import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectOAuthJournalKeys} from '../lib/mcp-qa-finite-oauth-journal-keys.mjs';

test('closed OAuth diagnostics accept only contiguous prefixes and keep cleanup independent',async()=>{
 const id='c'.repeat(64);
 let accepted=0;
 for(let bits=0;bits<8192;bits++){
  const tx={list:async()=>new Map(),get:async keys=>{
   assert.equal(keys.length,29);
   assert.equal(new Set(keys).size,29);
   assert(keys.every(k=>k.includes(':'+id+':')));
   return new Map(keys.flatMap((k,i)=>(bits&(1<<i))?[[k,'private']]:[]));
  }};
  const open=bits&255,close=(bits>>8)&7,owner=bits>>11;
  const contiguous=n=>(n&(n+1))===0;
  if(contiguous(open)&&contiguous(close)&&contiguous(owner)&&(!close||open>=15)){
   const result=await inspectOAuthJournalKeys(tx,id,()=>{});
   assert.equal(result.split('/').length,3);assert.equal(result.split('/')[2],['absent','identity',null,'receipt'][owner]);
   assert(!JSON.stringify(result).includes('private'));accepted++;
  }else await assert.rejects(inspectOAuthJournalKeys(tx,id,()=>{}),/journal observation unavailable/);
 }
 assert.equal(accepted,72);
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

test('closed observation distinguishes a link key after ACK without exposing its key or contents',async()=>{
 const id='a'.repeat(64),key='connection-authorization:'+'b'.repeat(64);
 const inspect=links=>inspectOAuthJournalKeys({
  get:async keys=>new Map(keys.slice(0,13).map(k=>[k,'private'])),
  list:async options=>{
   assert.deepEqual(options,{prefix:'connection-authorization:',limit:2});
   return links;
  }
 },id,()=>{});
 assert.equal(await inspect(new Map()),'authorization_ack/close_ack/receipt');
 assert.equal(await inspect(new Map([[key,'private']])),'authorization_link/close_ack/receipt');
 for(const v of [new Map([['foreign','private']]),new Map([[key,1],[key.replace(/b+$/,'c'.repeat(64)),2]]),[]]){
  await assert.rejects(inspect(v),/journal observation unavailable/);
 }
});

test('closed POST diagnostics report contiguous journal keys, independent of cleanup and without values',async()=>{
 const id='1'.repeat(64),sdk='afw.finite-owner-issuer-provenance.v1:'+id+':';
 const issuer='afw.finite-preparation-issuer.v1:'+id+':';
 const prep='connection-preparation:'+id+':';
 const post=[sdk+'sdk_approve:send',sdk+'sdk_approve:observed',sdk+'grant',
  issuer+'consume:send',issuer+'consume:ack',issuer+'grant:send',issuer+'grant:ack',
  prep+'grant',prep+'connection',sdk+'sdk_complete:send',sdk+'sdk_complete:observed',sdk+'reference'];
 const stages=['authorization_link','approve_send','approve_observed','expected_grant',
  'consume_send','consume_ack','grant_send','grant_ack','grant_link','connection_link',
  'complete_send','complete_observed','sdk_reference'];
 const inspect=(bits,link=true,closed=true,check=()=>{})=>inspectOAuthJournalKeys({
  get:async keys=>{
   assert.deepEqual(keys.slice(13,25),post);
   const prefix=keys.slice(0,closed?13:8);
   const selected=post.filter((k,i)=>bits&(1<<i));
   return new Map([...prefix,...selected].map(k=>[k,'never-expose']));
  },
  list:async()=>new Map(link?[['connection-authorization:'+'2'.repeat(64),'never-expose']]:[])
 },id,check);
 for(let bits=0;bits<(1<<post.length);bits++){
  if((bits&(bits+1))!==0){
   await assert.rejects(inspect(bits),/journal observation unavailable/);
   continue;
  }
  const expected=stages[Math.log2(bits+1)];
  for(const closed of [true,false]){
   const result=await inspect(bits,true,closed);
   assert.equal(result,expected+(closed?'/close_ack/receipt':'/absent/absent'));
   assert(result.length<=40);
  }
  if(bits)await assert.rejects(inspect(bits,false),/journal observation unavailable/);
 }
 let n=0;
 await assert.rejects(inspect(63,true,true,()=>{if(++n===4)throw Error('expired after link read');}),/expired after link read/);
});

test('closed read distinguishes issuer and SDK cleanup keys in the same transaction without returning values',async()=>{
 const id='e'.repeat(64),tag='complete_observed/close_ack/identity';
 const read=async(a,b)=>{
  let gets=0;
  const result=await inspectOAuthJournalKeys({
   get:async keys=>{
    assert.equal(++gets,1);
    assert.deepEqual(keys.slice(25),[
     ...['send','ack'].map(k=>'afw.finite-preparation-issuer.v1:'+id+':revoke_grant:'+k),
     ...['send','observed'].map(k=>'afw.finite-owner-cleanup.v1:'+id+':sdk_revoke:'+k)
    ]);
    return new Map([...keys.slice(0,12),...keys.slice(13,24),
     ...keys.slice(25,25+a),...keys.slice(27,27+b)].map(k=>[k,'never-expose']));
   },
   list:async()=>new Map([['connection-authorization:'+'c'.repeat(64),'never-expose']])
  },id,()=>{});
  assert.equal(result,tag+'/'+a+b+(a===2&&b===0?'P':''));
  assert(result.length<=40);
 };
 for(let a=0;a<=2;a++)for(let b=0;b<=2;b++)await read(a,b);
 for(const index of [26,28])await assert.rejects(inspectOAuthJournalKeys({
  get:async keys=>new Map([...keys.slice(0,12),...keys.slice(13,24),keys[index]].map(k=>[k,'never-expose'])),
  list:async()=>new Map([['connection-authorization:'+'c'.repeat(64),'never-expose']])
 },id,()=>{}),/journal observation unavailable/);
});
