import test from 'node:test';
import assert from 'node:assert/strict';
import * as preparation from '../lib/mcp-qa-finite-owner-preparation.mjs';
const request=()=>new Request('https://delegated-canary.agentfriendlyweb.dev/connections/finite-prepare');
test('boundary preserves the spent original request budget across a new local root',t=>{
 assert.equal(typeof preparation.readFiniteOwnerRequestBoundary,'function','registered original boundary export is missing');
 assert.equal(typeof preparation.createFiniteOwnerForwardedRequestLease,'function','translated local lease is missing');
 let wall=100000,mono=100;
 t.mock.method(Date,'now',()=>wall);t.mock.method(performance,'now',()=>mono);
 const original=preparation.createFiniteOwnerRequestLease(request());let received;
 try{
  wall+=29000;mono+=29000;
  const boundary=preparation.readFiniteOwnerRequestBoundary(original.lease);
  assert.deepEqual(boundary,{startedAt:100000,deadline:130000,remainingMs:1000});assert.ok(Object.isFrozen(boundary));
  received=preparation.createFiniteOwnerForwardedRequestLease(request(),boundary);
  assert.notEqual(preparation.readFiniteOwnerRequestContext(received.lease).root,original.lease);
  assert.equal(preparation.readFiniteOwnerRequestDeadline(received.lease),130000);
  mono+=1000;assert.throws(()=>received.lease.assertCurrent());
 }finally{received?.finish();original.finish();}
});
test('boundary cannot serialize a clone or read an expired root',()=>{
 assert.equal(typeof preparation.readFiniteOwnerRequestBoundary,'function');
 const original=preparation.createFiniteOwnerRequestLease(request());
 try{assert.throws(()=>preparation.readFiniteOwnerRequestBoundary({...original.lease}));}
 finally{original.finish();}
 assert.throws(()=>preparation.readFiniteOwnerRequestBoundary(original.lease));
});
test('translated boundary rejects accessors, extras, prototype and inconsistent clocks without reading getters',t=>{
 assert.equal(typeof preparation.createFiniteOwnerForwardedRequestLease,'function');
 t.mock.method(Date,'now',()=>100000);let calls=0;
 const good={startedAt:99000,deadline:129000,remainingMs:29000};
 const getter={...good};Object.defineProperty(getter,'remainingMs',{get(){calls++;return 29000;}});
 for(const bad of [getter,{...good,x:0},{...good,[Symbol('x')]:0},Object.assign(Object.create({x:0}),good),
 {...good,startedAt:100001},{...good,startedAt:98000},{...good,deadline:100000},{...good,remainingMs:0},
 {...good,remainingMs:30001},{...good,deadline:NaN},{...good,remainingMs:1.5}])
 assert.throws(()=>preparation.createFiniteOwnerForwardedRequestLease(request(),bad));
 assert.equal(calls,0);
});
test('translated lease clips wall and monotonic disagreement and links actual incoming abort',t=>{
 assert.equal(typeof preparation.createFiniteOwnerForwardedRequestLease,'function');
 let wall=100000,mono=100;t.mock.method(Date,'now',()=>wall);t.mock.method(performance,'now',()=>mono);
 const controller=new AbortController(),incoming=new Request(request(),{signal:controller.signal});
 const local=preparation.createFiniteOwnerForwardedRequestLease(incoming,{startedAt:90000,deadline:120000,remainingMs:500});
 try{
  assert.equal(preparation.readFiniteOwnerRequestDeadline(local.lease),100500);
  wall+=10;mono+=400;assert.equal(preparation.readFiniteOwnerRequestBoundary(local.lease).remainingMs,100);
  controller.abort();assert.equal(local.lease.signal.aborted,true);assert.throws(()=>local.lease.assertCurrent());
 }finally{local.finish();}
});

test('descendant boundary cannot renew its spent five second monotonic budget when wall time stalls',async t=>{
 let mono=100;t.mock.method(Date,'now',()=>100000);t.mock.method(performance,'now',()=>mono);
 const incoming=request(),parent=preparation.createFiniteOwnerRequestLease(incoming),ctx={storage:{transaction(){}},id:{toString:()=> 'a'.repeat(64)}},env={RELEASE_DB:{withSession(){}}};let boundary;
 try{
  await assert.rejects(preparation.continuePrivateQaFiniteOwnerChoice({ctx,env,request:incoming},parent.lease,child=>{
   mono+=4000;boundary=preparation.readFiniteOwnerRequestBoundary(child);throw Error('SYN stop before source');
  }));
  assert.ok(boundary.remainingMs<=1000,'descendant monotonic budget must not be renewed');
 }finally{parent.finish();}
});

// The transport budget can cover slow verification of the inactive upload.
// This neither renews a request at the DO nor changes an authorization.
const origin='https://delegated-canary.agentfriendlyweb.dev';
const prepare=origin+'/connections/finite-prepare';
const receiver='https://afw-private.invalid/_finite-owner/choice';
const formHeaders={Origin:origin,'Content-Type':'application/x-www-form-urlencoded'};
const forwardedHeaders={...formHeaders,'x-afw-finite-original-method':'POST','x-afw-finite-original-url':prepare};
test('the finite owner setup POST has time for readback after a slow upload',t=>{
 let wall=100000,mono=100;
 t.mock.method(Date,'now',()=>wall);t.mock.method(performance,'now',()=>mono);
 const controller=new AbortController();
 const request=new Request(prepare,{method:'POST',headers:formHeaders});
 const ordinary=preparation.createFiniteOwnerRequestLease(request);
 try{assert.equal(preparation.readFiniteOwnerRequestDeadline(ordinary.lease),130000);}
 finally{ordinary.finish();}
 const first=preparation.createFiniteOwnerTransportLease(request);
 const incoming=new Request(receiver,{method:'POST',headers:forwardedHeaders,signal:controller.signal});
 let second;
 try{
  wall+=800;mono+=1100;
  const boundary=preparation.readFiniteOwnerRequestBoundary(first.lease);
  assert.deepEqual(boundary,{startedAt:100000,deadline:160000,remainingMs:58900});
  second=preparation.createFiniteOwnerForwardedRequestLease(incoming,boundary);
  const end=preparation.readFiniteOwnerRequestDeadline(second.lease);
  assert.equal(end,159700);
  wall+=31000;mono+=31000;
  assert.equal(preparation.readFiniteOwnerRequestBoundary(second.lease).remainingMs,27900);
  assert.throws(()=>preparation.createFiniteOwnerForwardedRequestLease(incoming,{...boundary,deadline:160001}));
  controller.abort();
  assert.throws(()=>second.lease.assertCurrent());
  mono+=27900;
  assert.throws(()=>first.lease.assertCurrent());
 }finally{second?.finish();first.finish();}
});
test('the private POST envelope of a GET and other routes cannot extend their clock',t=>{
 t.mock.method(Date,'now',()=>100000);
 const tooLong={startedAt:100000,deadline:130001,remainingMs:30001};
 for(const [url,headers] of [
  [prepare+'?extra=1',formHeaders],[origin+'/monitoring',formHeaders],
  [prepare,{...formHeaders,Origin:'https://foreign.invalid'}],[prepare,{...formHeaders,'Content-Type':'text/plain'}],
  [receiver,{...forwardedHeaders,'x-afw-finite-original-method':'GET'}],
  [receiver,{...forwardedHeaders,'x-afw-finite-original-url':origin+'/monitoring'}],
  [receiver,{...forwardedHeaders,Origin:'https://foreign.invalid'}],
  [receiver,forwardedHeaders]
 ]){
  const req=new Request(url,{method:'POST',headers});
  const parent=preparation.createFiniteOwnerTransportLease(req);
  try{assert.equal(preparation.readFiniteOwnerRequestDeadline(parent.lease),130000);}
  finally{parent.finish();}
  if(headers!==forwardedHeaders)assert.throws(()=>preparation.createFiniteOwnerForwardedRequestLease(req,tooLong));
 }
 const fromPublic=new Request(prepare,{method:'POST',headers:forwardedHeaders});
 assert.throws(()=>preparation.createFiniteOwnerForwardedRequestLease(fromPublic,tooLong));
});

test('OAuth approval can finish the paired reads past 30s without renewing the transport clock',t=>{
 let wall=100000,mono=100;
 t.mock.method(Date,'now',()=>wall);t.mock.method(performance,'now',()=>mono);
 const url=origin+'/authorize',target='https://afw-private.invalid/_finite-owner/authorize';
 const request=new Request(url,{method:'POST',headers:formHeaders});
 const direct=preparation.createFiniteOwnerRequestLease(request);
 const sender=preparation.createFiniteOwnerTransportLease(request),abort=new AbortController();
 const headers={...forwardedHeaders,'x-afw-finite-original-url':url};
 const incoming=new Request(target,{method:'POST',headers,signal:abort.signal});
 let qa;
 try{
  assert.equal(preparation.readFiniteOwnerRequestDeadline(direct.lease),130000);
  wall+=500;mono+=900;
  const boundary=preparation.readFiniteOwnerRequestBoundary(sender.lease);
  assert.deepEqual(boundary,{startedAt:100000,deadline:160000,remainingMs:59100});
  qa=preparation.createFiniteOwnerForwardedRequestLease(incoming,boundary);
  wall+=31000;mono+=31000;
  assert.throws(()=>direct.lease.assertCurrent());
  assert.equal(preparation.readFiniteOwnerRequestDeadline(qa.lease),159600);
  assert.equal(preparation.readFiniteOwnerRequestBoundary(qa.lease).remainingMs,28100);
  assert.throws(()=>preparation.createFiniteOwnerForwardedRequestLease(incoming,{...boundary,deadline:160001}));
  abort.abort();assert.throws(()=>qa.lease.assertCurrent());
  mono+=28100;assert.throws(()=>sender.lease.assertCurrent());
 }finally{qa?.finish();sender.finish();direct.finish();}
});
test('only exact same-origin approval POSTs match the longer OAuth processing budget',t=>{
 t.mock.method(Date,'now',()=>100000);
 const url=origin+'/authorize',target='https://afw-private.invalid/_finite-owner/authorize';
 const extended={startedAt:100000,deadline:130001,remainingMs:30001};
 const forwarded={...forwardedHeaders,'x-afw-finite-original-url':url};
 for(const [route,method,headers] of [
  [url,'GET',formHeaders],[url+'?extra=1','POST',formHeaders],
  [url,'POST',{...formHeaders,Origin:'https://unrelated.invalid'}],
  [url,'POST',{...formHeaders,'Content-Type':'text/plain'}],
  [target,'POST',{...forwarded,'x-afw-finite-original-method':'GET'}],
  [receiver,'POST',forwarded],[target,'POST',forwardedHeaders],
  [target,'POST',{...forwarded,'x-afw-finite-original-url':url+'?code=demo'}],
  [target,'POST',{...forwarded,Origin:'https://unrelated.invalid'}]
 ]){
  const req=new Request(route,{method,headers});
  const root=preparation.createFiniteOwnerTransportLease(req);
  try{assert.equal(preparation.readFiniteOwnerRequestDeadline(root.lease),130000);}
  finally{root.finish();}
  assert.throws(()=>preparation.createFiniteOwnerForwardedRequestLease(req,extended));
 }
});
