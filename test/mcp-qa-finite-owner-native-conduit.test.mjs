import {forwardPrivateFiniteOwnerOAuth} from '../lib/mcp-qa-finite-owner-oauth-forward.mjs';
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

const oauthEndpoint=origin+'/authorize';
const oauthReceiver='https://afw-private.invalid/_finite-owner/authorize';
const oauthQuery=new URLSearchParams({
 client_id:'SYN-app',redirect_uri:'https://client.invalid/callback',response_type:'code',resource:origin+'/mcp',
 scope:'afw:evidence:read afw:project:read',state:'SYN-state',code_challenge:'x'.repeat(43),code_challenge_method:'S256',ui_locales:'es-419'
});
const oauthPage=oauthEndpoint+'?'+oauthQuery;
const ownerHeaders={Cookie:'__Host-afw-finite-prepare='+'b'.repeat(64),'Cf-Access-Jwt-Assertion':'SYN-access'};
const navigation={...ownerHeaders,'Sec-Fetch-Site':'same-origin','Sec-Fetch-Dest':'document','Sec-Fetch-Mode':'navigate',Accept:'text/html,application/xhtml+xml'};
const viaOwner=(url,overrides={},target=oauthReceiver)=>new Request(target,{method:'POST',headers:{
 ...ownerHeaders,'x-afw-finite-original-method':'GET','x-afw-finite-original-url':url,...overrides
}});

test('prepared OAuth navigation can finish the final read at 31s without renewing its original deadline',t=>{
 let wall=100000,mono=20;
 t.mock.method(Date,'now',()=>wall);t.mock.method(performance,'now',()=>mono);
 const page=new Request(oauthPage,{headers:navigation});
 const root=preparation.createFiniteOwnerTransportLease(page);
 const direct=preparation.createFiniteOwnerRequestLease(page);
 let qa;
 try{
  wall+=500;mono+=700;
  const boundary=preparation.readFiniteOwnerRequestBoundary(root.lease);
  assert.deepEqual(boundary,{startedAt:100000,deadline:160000,remainingMs:59300});
  const canonical=new URL(oauthPage);
  canonical.searchParams.delete('ui_locales');canonical.searchParams.set('scope','afw:project:read afw:evidence:read');
  const incoming=viaOwner(canonical.href);
  qa=preparation.createFiniteOwnerForwardedRequestLease(incoming,boundary);
  wall+=31000;mono+=31000;
  assert.throws(()=>direct.lease.assertCurrent());
  assert.equal(preparation.readFiniteOwnerRequestDeadline(qa.lease),159800);
  assert.equal(preparation.readFiniteOwnerRequestBoundary(qa.lease).remainingMs,28300);
  assert.throws(()=>preparation.createFiniteOwnerForwardedRequestLease(incoming,{...boundary,deadline:160001}));
  mono+=28300;
  assert.throws(()=>qa.lease.assertCurrent());
  assert.throws(()=>root.lease.assertCurrent());
 }finally{qa?.finish();root.finish();direct.finish();}
});
test('unprepared, cross-site, malformed and non-document OAuth reads remain at 30s',t=>{
 t.mock.method(Date,'now',()=>100000);
 const tooLong={startedAt:100000,deadline:130001,remainingMs:30001};
 const bad=[oauthEndpoint,oauthPage+'&scope=other',oauthPage+'&state=again',oauthPage.replace('S256','plain'),
  oauthPage.replace('/authorize?','/monitoring?'),oauthPage.replace(origin,'https://foreign.invalid')];
 for(const url of bad)assert.throws(()=>preparation.createFiniteOwnerForwardedRequestLease(viaOwner(url),tooLong));
 for(const incoming of [viaOwner(oauthPage,{Cookie:'SYN=x'}),viaOwner(oauthPage,{'Cf-Access-Jwt-Assertion':''}),
  viaOwner(oauthPage,{},receiver),viaOwner(oauthPage,{'x-afw-finite-original-method':'POST'})])
  assert.throws(()=>preparation.createFiniteOwnerForwardedRequestLease(incoming,tooLong));
 for(const req of [...bad.map(url=>new Request(url,{headers:navigation})),
  ...[{Cookie:''},{'Cf-Access-Jwt-Assertion':''},{'Sec-Fetch-Site':'cross-site'},{'Sec-Fetch-Mode':'cors'},
      {'Sec-Fetch-Dest':'iframe'},{Accept:'application/json'}].map(extra=>new Request(oauthPage,{headers:{...navigation,...extra}}))]){
  const root=preparation.createFiniteOwnerTransportLease(req);
  try{assert.equal(preparation.readFiniteOwnerRequestDeadline(root.lease),130000);}
  finally{root.finish();}
 }
});

test('OAuth page forwarding accepts one 31s response but never releases late or malformed HTML',async t=>{
 let wall=100000,mono=0;
 t.mock.method(Date,'now',()=>wall);t.mock.method(performance,'now',()=>mono);
 for(const [delay,extra,code] of [[31000,false,null],[60000,false,'R6'],[100,true,'R7']]){
  const request=new Request(oauthPage,{headers:navigation});
  const parent=preparation.createFiniteOwnerTransportLease(request);
  const pending=[];
  let calls=0;
  const id={toString:()=>'a'.repeat(64)};
  const stub={fetch:async forwarded=>{
   calls++;
   const boundary=JSON.parse(forwarded.headers.get('x-afw-finite-boundary'));
   const qa=preparation.createFiniteOwnerForwardedRequestLease(forwarded,boundary);
   try{
    wall+=delay;mono+=delay;
    if(delay<60000)qa.lease.assertCurrent();
    const headers={'Content-Type':'text/html','Set-Cookie':'test=SYN-only'};
    if(extra)headers['x-unexpected']='SYN-rejected';
    return new Response('<form>SYN-consent</form>',{headers});
   }finally{qa.finish();}
  }};
  const env={AFW_FINITE_TRIAL_VERSION:{id:'11111111-1111-4111-8111-111111111111'},
   AFW_FINITE_TRIAL_CONTROL:{idFromName:()=>id,get:()=>stub}};
  try{
   const response=await forwardPrivateFiniteOwnerOAuth({request,env,ctx:{waitUntil:p=>pending.push(p)}},parent.lease);
   const html=await response.text();
   assert.equal(calls,1);
   if(!code){assert.equal(response.status,200);assert.equal(html,'<form>SYN-consent</form>');}
   else{
    assert.equal(response.status,503);assert(html.includes('Referencia para AFW · '+code));
    assert.doesNotMatch(html,/SYN-|<form|client_id|state=|<script/i);
    for(const key of ['Set-Cookie','Location','x-unexpected'])assert.equal(response.headers.get(key),null);
   }
  }finally{parent.finish();await Promise.allSettled(pending);}
 }
});
