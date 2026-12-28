import test from 'node:test';
import assert from 'node:assert/strict';

// Missing-feature RED is deliberately separate from a native pending-operation
// RED: absence of these modules does not claim that an SDK call was entered.
async function feature(path,names){
 const m=await import(path).catch(error=>{if(error.code==='ERR_MODULE_NOT_FOUND'&&error.message.includes(path.split('/').at(-1)))return {};throw error;});
 for(const name of names)assert.equal(typeof m[name],'function','missing D0.2 helper: '+name);
 return m;
}
test('D0.2 local resolved result has a strict domain and rejects the removed reported ACK',async()=>{
 const {sealFiniteOwnerIssuerProvenanceRecord:seal,encodeFiniteOwnerIssuerProvenanceRecord:encode,decodeFiniteOwnerIssuerProvenanceRecord:decode}=await feature('../lib/mcp-qa-finite-owner-issuer-provenance-records.mjs',['sealFiniteOwnerIssuerProvenanceRecord','encodeFiniteOwnerIssuerProvenanceRecord','decodeFiniteOwnerIssuerProvenanceRecord']);
 const input={purpose:'afw.finite-owner-sdk-observed.v1',sendHash:'a'.repeat(64),resultHash:'b'.repeat(64),observedAt:100,outcome:'resolved'};
 const record=seal('SdkObserved',input),raw=encode('SdkObserved',record);
 assert.deepEqual(decode('SdkObserved',raw),record);
 for(const extra of [{reported:true},{code:'never durable'},{operation:'sdk_complete'},{outcome:'reported'}])assert.throws(()=>seal('SdkObserved',{...input,...extra}));
 assert.throws(()=>seal('SdkAck',input));
 assert.throws(()=>decode('SdkObserved',raw+' '));
 assert.throws(()=>seal('SdkObserved',Object.defineProperty({...input},'resultHash',{enumerable:true,get(){throw Error('accessor ran');}})),error=>!error.message.includes('accessor ran'));
});
test('D0.2 fixed original authorization grammar denies old result paths and payloads',async()=>{
 const {qualifyFiniteOwnerOAuthRequest:qualify}=await feature('../lib/mcp-qa-finite-owner-oauth-wire.mjs',['qualifyFiniteOwnerOAuthRequest']);
 const origin='https://delegated-canary.agentfriendlyweb.dev';
 const url=origin+'/authorize?client_id=c&redirect_uri=https%3A%2F%2Fclient.example%2Fcb&response_type=code&resource='+encodeURIComponent(origin+'/mcp')+'&scope=afw%3Aproject%3Aread&state=s&code_challenge='+'a'.repeat(43)+'&code_challenge_method=S256';
 const localized=url.replace('afw%3Aproject%3Aread','afw%3Aevidence%3Aread+afw%3Aproject%3Aread')+'&ui_locales=es-419';
 const normalized=new URL(qualify(new Request(localized),new Uint8Array()).url);
 assert.equal(normalized.searchParams.has('ui_locales'),false);
 assert.equal(normalized.searchParams.get('scope'),'afw:project:read afw:evidence:read');
 for(const [k,v] of new URL(url).searchParams)if(k!=='scope')assert.equal(normalized.searchParams.get(k),v);
 for(const extra of ['&ui_locales=en','&scope=afw%3Aproject%3Aread','&resultHash=fake'])assert.throws(()=>qualify(new Request(localized+extra),new Uint8Array()));
 for(const invalid of ['','%20','%3Ctag%3E','es%0A','a'.repeat(129)])assert.throws(()=>qualify(new Request(url+'&ui_locales='+invalid),new Uint8Array()));
 for(const invalid of ['afw:evidence:read','afw:project:read afw:project:read','afw:write afw:project:read'])assert.throws(()=>qualify(new Request(url.replace('afw%3Aproject%3Aread',encodeURIComponent(invalid))),new Uint8Array()));
 const get=new Request(url);assert.equal(qualify(get,new Uint8Array()).method,'GET');
 for(const path of ['/read-grant','/sdk-completed','/sdk-complete','/sdk-begin','/sdk-approve'])assert.throws(()=>qualify(new Request(origin+path),new Uint8Array()));
 assert.throws(()=>qualify(new Request(url+'&resultHash='+'b'.repeat(64)),new Uint8Array()));
 assert.throws(()=>qualify(new Request(url+'&client_id=c'),new Uint8Array()));
 const headers={Origin:origin,'Content-Type':'application/x-www-form-urlencoded'};
 const post=new Request(origin+'/authorize',{method:'POST',headers});
 const form='handle='+'a'.repeat(43)+'&decision=approve&scope=afw%3Aproject%3Aread';
 assert.equal(qualify(post,new TextEncoder().encode(form)).method,'POST');
 for(const suffix of ['&sdkCompleted=true','&resultHash=x','&decision=approve'])assert.throws(()=>qualify(post,new TextEncoder().encode(form+suffix)));
 assert.throws(()=>qualify(post,new Uint8Array(16385)));
});

test('strict local provenance records preserve exact bounded DATA-only fields',async()=>{
 const {sealFiniteOwnerIssuerProvenanceRecord:seal,encodeFiniteOwnerIssuerProvenanceRecord:encode,decodeFiniteOwnerIssuerProvenanceRecord:decode}=await import('../lib/mcp-qa-finite-owner-issuer-provenance-records.mjs');
 const h='a'.repeat(64),uuid='11111111-1111-4111-8111-111111111111',I0=1000;
 const values={
  Root:{purpose:'afw.finite-owner-issuer-root.v1',preconnectionId:h,capsuleHash:h,enrollmentHash:h,sourceRevision:'a'.repeat(40),actorId:h,qaVersionId:uuid,mVersionId:uuid,originalConnectionReceiptHash:h,I0,C0:I0+900000,C1:I0+1080000,createdAt:I0},
  SdkSend:{purpose:'afw.finite-owner-sdk-send.v1',rootHash:h,operation:'sdk_begin',originalRequestId:uuid,originalRequestHash:h,issuedAt:I0,deadline:I0+30000,bindingHash:h},
  ExpectedGrant:{purpose:'afw.finite-owner-expected-grant.v1',rootHash:h,identityHash:h,reservationHash:h,authorizationHash:h,grantId:uuid,approvedRequestHash:h,scopes:['afw:project:read'],createdAt:'2026-11-05T00:00:00.000Z',expiresAt:'2026-11-05T00:01:00.000Z'}
 };
 for(const [kind,value]of Object.entries(values)){
  const sealed=seal(kind,value),raw=encode(kind,sealed);assert.deepEqual(decode(kind,raw),sealed);
  for(const bad of [{...value,extra:true},{...value,[Symbol('unknown')]:true},Object.assign(Object.create({}),value),Object.defineProperty({...value},'purpose',{enumerable:true,get(){throw Error('executed accessor');}})])assert.throws(()=>seal(kind,bad),e=>!e.message.includes('executed accessor'));
  assert.throws(()=>decode(kind,raw+' '));assert.throws(()=>decode(kind,' '.repeat(16385)));
 }
 assert.throws(()=>seal('Root',{...values.Root,C0:values.Root.C0+1}));
 assert.throws(()=>seal('SdkSend',{...values.SdkSend,operation:'sdk-completed'}));
 assert.throws(()=>seal('SdkSend',{...values.SdkSend,deadline:I0+30001}));
 assert.throws(()=>seal('ExpectedGrant',{...values.ExpectedGrant,grantId:'substitute'}));
 assert.throws(()=>seal('ExpectedGrant',{...values.ExpectedGrant,scopes:['afw:write']}));
});

test('legacy pair predicate rejects expiry with its original 503 status',async()=>{
 const {qualifyFiniteOwnerConnectionPair:qualify}=await import('../lib/mcp-qa-finite-owner-approved-ticket-facts.mjs');
 const {createHash}=await import('node:crypto'),h='a'.repeat(64),ref='b'.repeat(64),grantId='11111111-1111-4111-8111-111111111111',grantHash=createHash('sha256').update(grantId).digest('hex'),resource='https://delegated-canary.agentfriendlyweb.dev/mcp';
 const value={source:{clientId:'client',resource,project:{projectId:'project'}},identity:{subject:'owner'},pre:{preconnectionId:h,expiresAt:2000,owner:{accessExpiresAt:2000}},link:{grantHash,acceptedAt:1000},grant:{grantId,expiresAt:'1970-01-01T00:00:02.000Z'},relation:{preconnectionId:h,connectionRef:ref,grantHash,linkedAt:1000},connection:{connectionRef:ref,subject:'owner',grantId,clientId:'client',projectId:'project',resource,issuedAt:1000,expiresAt:2000},observedAt:1500};
 assert.doesNotThrow(()=>qualify(value));
 assert.throws(()=>qualify({...value,observedAt:2000}),error=>error.status===503);
});

import {initialEntryHarness} from './fixtures/finite-initial-entry-world.mjs';
import {seedFiniteOwnerSdkClient,readSyntheticIssuedGrantProps} from './fixtures/finite-owner-qa-sdk.mjs';
async function plain(p){const r=await p;try{return JSON.parse(JSON.stringify(r));}finally{r?.[Symbol.dispose]?.();}}

const PREP='__Host-afw-finite-prepare='+'a'.repeat(64);
async function world(fn,{observed=true,restart=false,io=false}={}){
 const f=await initialEntryHarness(io?'phase-context-sdk-io':'phase-context-sdk'+(observed?'-observed':'')+(restart?'-restart':''));
 try{
  await f.stub.configure('normal');assert.equal((await plain(f.stub.invoke(f.refs))).status,'material_recorded');await f.stub.restoreMethods();
  f.phaseCurrent=await plain(f.stub.seedPhaseFacts('settled',null));assert.equal(f.phaseCurrent.fixtureError,undefined,JSON.stringify(f.phaseCurrent));
  const context=await plain(f.stub.sdkReadCurrent());assert.equal(context.source?.phase,'read_consent');
  f.source=context.source;f.token=await f.enrollmentToken(f.source);f.headers={'Cf-Access-Jwt-Assertion':f.token,Cookie:PREP};
  await seedFiniteOwnerSdkClient(f.mf,f.source);
  f.query=new URLSearchParams({client_id:f.source.clientId,redirect_uri:'https://client.example/cb',response_type:'code',resource:f.source.resource,scope:'afw:project:read',state:'SYN-state',code_challenge:'a'.repeat(43),code_challenge_method:'S256'});
  f.timings={};f.get=async extra=>{const start=Date.now();try{return await f.mf.dispatchFetch(f.source.origin+'/authorize?'+f.query,{redirect:'manual',headers:{...f.headers,...extra}});}finally{f.timings.get=Date.now()-start;}};
  f.post=async (form,extra={})=>{const start=Date.now();try{return await f.mf.dispatchFetch(f.source.origin+'/authorize',{method:'POST',redirect:'manual',headers:{Origin:f.source.origin,'Content-Type':'application/x-www-form-urlencoded',...f.headers,Cookie:PREP+'; '+form.cookie,...extra},body:new URLSearchParams({handle:form.handle,decision:'approve',scope:'afw:project:read'})});}finally{f.timings.post=Date.now()-start;}};
  f.history=await plain(f.stub.sdkGrants());
  if(observed){await f.stub.sdkConfigure();await f.stub.sdkPrimaryObserve();}
  await fn(f);
  const after=await plain(f.stub.sdkGrants());
  for(const row of f.history)assert.deepEqual(after.find(r=>r.id===row.id),row,'original historical D1 grant unchanged');
 }finally{if(io){await f.stub.ioRelease('all');await ioWait(f,s=>s.active===0);}await f.stub.sdkReleaseHeld().catch(()=>{});await f.mf.dispose();await f.cleanup();}
}
async function consent(f){
 const response=await f.get();assert.equal(response.status,200);
 const html=await response.text(),handle=/name="handle" value="([^"]+)"/.exec(html)?.[1];assert(handle);
 const cookie=response.headers.getSetCookie().map(v=>v.split(';')[0]).join('; ');assert(cookie);
 const rows=await plain(f.stub.snapshot()),reservation=JSON.parse(rows.find(([k])=>k.startsWith('afw.finite-preparation-issuer.v1:')&&k.endsWith(':reservation'))[1]);
 assert(html.includes('<time datetime="'+new Date(reservation.identity.C0-510000).toISOString()+'">'));
 assert(html.includes('Expediente de prueba de AFW'));
 assert.equal(html.includes('Compartir observaciones'),reservation.identity.requestedScopes.includes('afw:evidence:read'));
 assert.doesNotMatch(html,/<script|autofocus|<input[^>]* checked/i);
 assert.equal(await plain(f.stub.sdkGrant(reservation.identity.grantId)),null);
 return {handle,cookie,identity:reservation.identity};
}
async function status(p){const r=await p;await r.body?.cancel();return r.status;}
async function observe(f){return plain(f.stub.sdkObservation());}
async function held(f){for(let n=0;n<200;n++){const state=await observe(f);if(state.held)return state;await new Promise(r=>setTimeout(r,20));}assert.fail('actual SDK KV hold did not enter');}
function has(s,suffix){return s.rows.some(([key])=>key.endsWith(suffix));}
async function oldPaths(f,form={handle:'a'.repeat(43),cookie:'SYN'}){
 const before=await observe(f),rows=await plain(f.stub.snapshot()),grants=await plain(f.stub.sdkGrants());
 for(const path of ['/read-grant','/sdk-completed','/sdk-complete','/sdk-begin','/sdk-approve']){
  assert.equal(await f.stub.sdkOldPath(path,{...f.headers,Cookie:PREP+'; '+form.cookie},JSON.stringify({handle:form.handle,resultHash:'a'.repeat(64),sdkCompleted:true})),404);
  assert.equal(await status(f.mf.dispatchFetch(f.source.origin+path,{method:'POST',headers:f.headers,body:'resultHash='+ 'b'.repeat(64)})),503);
 }
 assert.deepEqual(await plain(f.stub.snapshot()),rows);assert.deepEqual(await plain(f.stub.sdkGrants()),grants);const after=await observe(f);assert.deepEqual(after.rows,before.rows);assert.deepEqual(after.calls,before.calls);assert.deepEqual(after.probes,before.probes);
}
async function issued(f,form,response){
 assert.equal(response.status,302);const code=new URL(response.headers.get('Location')).searchParams.get('code');assert(code);
 const app=await plain(f.stub.sdkGrant(form.identity.grantId));
 assert.equal(app.id,form.identity.grantId);assert.equal(app.revoked_at,'');
 const [subject,sdkId]=code.split(':'),kv=await f.mf.getKVNamespace('OAUTH_KV','m-sdk'),grant=await kv.get('grant:'+subject+':'+sdkId,{type:'json'});
 assert(grant,'M fixture alias observes actual SDK grant');assert.equal(grant.userId,form.identity.subject);assert.equal(grant.clientId,form.identity.clientId);assert.equal(grant.resource,form.identity.resource);assert.deepEqual(grant.scope,['afw:project:read']);assert(grant.encryptedProps);assert(grant.authCodeId);
 assert.deepEqual(await readSyntheticIssuedGrantProps(code,grant),{applicationGrantId:form.identity.grantId,userId:form.identity.subject,projectId:form.identity.projectId});
 const final=await observe(f);
 const journalSuffixes=final.rows.map(([key])=>key.split(':').slice(2).join(':')).sort();
 assert.deepEqual(journalSuffixes,['root','grant','reference',...['sdk_begin','sdk_approve','sdk_complete'].flatMap(name=>[name+':send',name+':observed'])].sort());
 const reference=JSON.parse(final.rows.find(([key])=>key.endsWith(':reference'))[1]);
 assert.equal(reference.sdkGrantId,sdkId,'the native reference identifies the actual SDK grant');
 const journal=await plain(f.stub.snapshot()),read=suffix=>JSON.parse(journal.find(([k])=>k.startsWith('afw.finite-preparation-issuer.v1:')&&k.endsWith(suffix))[1]),consume=read(':consume:send'),ack=read(':grant:ack');assert(ack.observedAt<consume.deadline);console.info('D02 native timing',JSON.stringify({...f.timings,consumeSendToGrantAckMs:ack.observedAt-consume.issuedAt,childRemainingAtGrantAckMs:consume.deadline-ack.observedAt,consumeIssuedAt:consume.issuedAt,grantAckObservedAt:ack.observedAt,mockedProviderGetObservations:(f.observationTimes??[]).filter(v=>v.kind==='provider'&&v.method==='GET'&&v.at>=consume.issuedAt&&v.at<=ack.observedAt).length,mockedLedgerGetObservations:(f.observationTimes??[]).filter(v=>v.kind==='ledger'&&v.method==='GET'&&v.at>=consume.issuedAt&&v.at<=ack.observedAt).length}));
 return {app,code,sdkId,grant};
}
test('uninstrumented actual native source/SDK/Unit2a GET POST returns one original grant and code',()=>world(async f=>{
 await oldPaths(f);
 const form=await consent(f),racing=await Promise.all([f.post(form),f.post(form)]);assert.deepEqual(racing.map(r=>r.status).sort(),[302,503]);const winner=await issued(f,form,racing.find(r=>r.status===302));await racing.find(r=>r.status===503).body?.cancel();
 const before=await plain(f.stub.snapshot());
 assert.equal(await status(f.post(form)),503);assert.equal(await status(f.get()),503);
 assert.deepEqual(await plain(f.stub.snapshot()),before);
 assert.deepEqual(await plain(f.stub.sdkGrant(form.identity.grantId)),winner.app);
 // This fixture uses the actual transport entry. Neither SDK call may
 // inherit the entire form lifetime, even on an otherwise idle worker.
 const sdk=(await observe(f)).rows;
 for(const op of ['sdk_approve','sdk_complete']){
  const entry=JSON.parse(sdk.find(([key])=>key.endsWith(':'+op+':send'))[1]);
  const ack=JSON.parse(sdk.find(([key])=>key.endsWith(':'+op+':observed'))[1]);
  assert.equal(entry.deadline-entry.issuedAt,30000);
  assert(ack.observedAt<entry.deadline);
 }
 assert.equal((await observe(f)).calls.length,0,'positive uses unwrapped native KV methods');
},{observed:false}));
test('held actual approve denies fabricated results and concurrent complete bearer replay; one original winner',()=>world(async f=>{
 const form=await consent(f);await oldPaths(f,form);await f.stub.sdkConfigure('hold-get');const pending=f.post(form);
 let s=await held(f);assert(has(s,'sdk_approve:send'));assert(!has(s,'sdk_approve:observed'));assert(!has(s,'sdk_complete:send'));
 assert.equal(await plain(f.stub.sdkGrant(form.identity.grantId)),null);
 const [replay,current]=await Promise.all([status(f.post(form)),plain(f.stub.sdkReadCurrent())]);
 assert.equal(replay,503);assert.equal(current.status,'unavailable');
 await f.stub.sdkReleaseHeld();
 const original=await pending;
 if(original.status!==302){
  const denied=await observe(f);
  console.info('D02 SYN held result',JSON.stringify({status:original.status,elapsed:f.timings.post,calls:denied.calls,probes:denied.probes,rows:denied.rows.map(([key])=>key.split(':').slice(-2).join(':'))}));
 }
 await issued(f,form,original);
 s=await observe(f);
 assert(s.calls.some(c=>c.method==='get'&&c.prefix==='transaction'));
 assert.equal(s.calls.filter(c=>c.method==='put'&&c.prefix==='grant'&&c.actualGrantAck).length,1);
 assert.deepEqual(s.calls.filter(c=>c.completedGrantRead).map(c=>c.method),['list','get'],'one scoped verification of the actual issued grant');
 assert(s.calls.every(c=>c.completedGrantRead||c.method==='get'&&['client','transaction'].includes(c.prefix)||c.method==='put'&&c.prefix==='grant'&&c.actualGrantAck||c.method==='delete'&&c.prefix==='transaction'),'no other SDK grant/token mutation');
 for(const p of s.probes.filter(p=>p.strictUnavailable!==undefined))assert.equal(p.strictUnavailable,true,'strict public reader denied same ambient unresolved SEND');
 for(const op of ['consume','grant'])assert(s.probes.some(p=>p.kind==='issuer'&&p.op===op&&p.strictUnavailable));for(const op of ['sdk_approve','sdk_complete'])assert(s.probes.some(p=>p.kind==='sdk'&&p.op===op&&p.strictUnavailable));
 const consumed=s.probes.find(p=>p.kind==='consumption');assert(consumed.sameStore&&consumed.sameChild);assert(consumed.windowMs<=5000&&consumed.remainingMs>0);
 const writes=[];let readCount=0;for(const session of s.primary){assert.equal(session.constraint,'first-primary');if(session.queries.length>1){assert.equal(session.queries.length,8,'exact unchanged Unit2a preflight');assert.equal(session.queries[0],"SELECT type,name,sql FROM sqlite_schema WHERE tbl_name='finite_preparation_issuer_fences' AND type IN ('table','trigger') ORDER BY type,name");assert.match(session.queries[1],/^SELECT CAST\(unixepoch\('subsec'\)\*1000 AS INTEGER\) AS ms,/);for(const [index,table]of [[2,'delegated_consent_sessions'],[3,'delegated_access_grants'],[4,'site_projects']])assert(session.queries[index].startsWith('SELECT ')&&session.queries[index].endsWith(' FROM '+table+' LIMIT 0'));assert.deepEqual(session.queries.slice(5),['PRAGMA table_info(delegated_consent_sessions)','PRAGMA table_info(delegated_access_grants)','PRAGMA table_info(site_projects)']);continue;}const sql=session.queries[0];if(/^SELECT\b/i.test(sql)){readCount++;continue;}assert.match(sql,/^WITH q\(preconnection_id,authorization_hash,grant_id,enrollment_hash,identity_hash,/);assert(sql.includes("n(ms) AS (SELECT CAST(unixepoch('subsec')*1000 AS INTEGER))"));const kind=['INSERT INTO finite_preparation_issuer_fences','INSERT INTO delegated_consent_sessions','UPDATE delegated_consent_sessions AS c SET consumed_at=','INSERT INTO delegated_access_grants'].find(k=>sql.includes(k));assert(kind,'only exact original Unit2a atomic writer');writes.push(kind);}assert(readCount>20);assert.equal(new Set(writes).size,4);assert.equal(writes.length,4);
}));
test('missing actual SDK binding cookie denies copied public form before original consume',()=>world(async f=>{
 const form=await consent(f);assert.equal(await status(f.post(form,{Cookie:PREP})),503);
 const s=await observe(f);assert(has(s,'sdk_approve:send'));assert(!has(s,'sdk_approve:observed'));assert(!has(s,'sdk_complete:send'));
 assert.equal(await plain(f.stub.sdkGrant(form.identity.grantId)),null);
 assert.equal(await status(f.post(form)),503,'unknown approve claim cannot be retried with later credentials');
}));
test('stale actual native KV transaction remains unavailable and cannot allocate another attempt',()=>world(async f=>{
 const form=await consent(f);await f.stub.sdkConfigure('stale');assert.equal(await status(f.post(form)),503);
 const before=await observe(f);assert(has(before,'sdk_approve:send'));assert(!has(before,'sdk_approve:observed'));assert.equal(await status(f.post(form)),503);const after=await observe(f);assert.deepEqual(after.rows,before.rows);assert.deepEqual(after.calls,before.calls);assert.deepEqual(after.probes,before.probes);
}));
test('real KV client miss/error, wrong actual alias profile and missing holder deny before SDK claim',()=>world(async f=>{
 const original=await plain(f.stub.snapshot());
 for(const fault of ['sdk-alias','sdk-extra','qa-module']){f.ownerFault=fault;assert.equal(await status(f.get()),503,fault);assert.deepEqual(await plain(f.stub.snapshot()),original);}f.ownerFault=null;
 await f.stub.sdkAliasAbsent(true);assert.equal(await status(f.get()),503);await f.stub.sdkAliasAbsent(false);
 for(const mode of ['miss','error']){await f.stub.sdkConfigure(mode);assert.equal(await status(f.get()),503,mode);assert.deepEqual(await plain(f.stub.snapshot()),original);assert.equal((await observe(f)).rows.length,0);}
}));
test('actual begin native abort retains SDK uncertainty; late resolution creates no reservation or form',()=>world(async f=>{
 await f.stub.sdkConfigure('hold-put');const pending=f.get();await held(f);
 assert(!has(await observe(f),'sdk_begin:observed'));await status(f.mf.dispatchFetch(f.source.origin+'/fixture/abort'));
 assert.equal(await status(pending),503);assert.equal((await observe(f)).held,true);
 assert.equal(await status(f.get()),503);await f.stub.sdkReleaseHeld();await new Promise(r=>setTimeout(r,100));
 const s=await observe(f);assert(!has(s,'sdk_begin:observed'));assert(!(await plain(f.stub.snapshot())).some(([k])=>k.startsWith('afw.finite-preparation-issuer.v1:')));
 assert.equal(await status(f.get()),503,'unresolved original begin SEND never reissues');
}));
test('actual begin holder replacement while pending denies actual settled result',()=>world(async f=>{
 await f.stub.sdkConfigure('hold-put');const pending=f.get();await held(f);await f.stub.sdkReplaceHolder();await f.stub.sdkReleaseHeld();assert.equal(await status(pending),503);
 assert(!has(await observe(f),'sdk_begin:observed'));assert.equal(await status(f.get()),503);
}));
test('held actual complete times out at original parent; late KV settlement and actor restart cannot ACK or reissue',{timeout:55000},()=>world(async f=>{
 const form=await consent(f);await f.stub.sdkConfigure('hold-put');const start=Date.now(),pending=f.post(form);
 const s=await held(f);assert(has(s,'sdk_complete:send'));assert(!has(s,'sdk_complete:observed'));assert(s.calls.some(c=>c.prefix==='grant'&&c.actualGrantAck));
 await oldPaths(f,form);assert.equal(await status(f.post(form)),503);
 assert.equal(await status(pending),503);assert(Date.now()-start<32000);assert.equal((await observe(f)).held,true);
 const frozen=await plain(f.stub.snapshot());await f.stub.sdkReleaseHeld();await new Promise(r=>setTimeout(r,100));
 assert.deepEqual(await plain(f.stub.snapshot()),frozen);assert(!has(await observe(f),'sdk_complete:observed'));
 await f.restart();assert.equal(await status(f.post(form)),503);assert.deepEqual(await plain(f.stub.snapshot()),frozen);
},{restart:true}));
test('29 seconds of actual original request lifetime leaves at most one second for held SDK begin',{timeout:42000},()=>world(async f=>{
 await f.stub.sdkConfigure('hold-put');await status(f.mf.dispatchFetch(f.source.origin+'/fixture/elapsed'));const start=Date.now(),pending=f.get();
 const response=await pending;assert.equal(response.status,503);await response.body?.cancel();assert(Date.now()-start<32000);
 const s=await observe(f);if(s.held){assert(!has(s,'sdk_begin:observed'));await f.stub.sdkReleaseHeld();await new Promise(r=>setTimeout(r,100));}
 assert(!has(await observe(f),'sdk_begin:observed'));assert(!(await plain(f.stub.snapshot())).some(([k])=>k.startsWith('afw.finite-preparation-issuer.v1:')));
}));

for(const boundary of ['controller','root-finish','dispatch-signal'])test('abort boundary diagnostic '+boundary,{timeout:45000},()=>world(async f=>{
 await f.stub.sdkConfigure('hold-put');const control=new AbortController(),pending=(boundary==='dispatch-signal'?f.mf.dispatchFetch(f.source.origin+'/authorize?'+f.query,{redirect:'manual',headers:f.headers,signal:control.signal}):f.get()).then(async r=>({status:await status(Promise.resolve(r))}),()=>({rejected:true}));
 await held(f);
 if(boundary==='dispatch-signal')control.abort();else await status(f.mf.dispatchFetch(f.source.origin+(boundary==='controller'?'/fixture/abort':'/fixture/abort-root')));
 await new Promise(r=>setTimeout(r,100));
 const before=await observe(f),m=await (await f.mf.dispatchFetch(f.source.origin+'/fixture/signal-state')).json();
 await f.stub.sdkReleaseHeld();const response=await pending;await new Promise(r=>setTimeout(r,100));const after=await observe(f);
 for(const key of ['incomingEntryAborted','incomingAbortObserved','rootAbortObserved','rootEntryAborted','outgoingEntryAborted','outgoingAbortObserved'])assert.equal(typeof m[key],'boolean','missing actual signal observation '+key);
 if(boundary!=='dispatch-signal'||m.incomingAbortObserved){assert.equal(m.rootAbortObserved,true);assert.equal(m.outgoingAbortObserved,true);assert.equal(before.signals.abortObserved,true);assert.equal(before.leaseSignals.abortObserved,true);assert.equal(after.leaseSignals.sdkSettledAborted,true);assert.equal(has(after,'sdk_begin:observed'),false,'actual native QA abort must deny late observed ACK');}
 console.info('D02 abort boundary diagnostic',JSON.stringify({boundary,sender:m,qaBefore:before.signals,qaLeaseBefore:before.leaseSignals,qaAfter:after.signals,qaLeaseAfter:after.leaseSignals,response,lateObserved:has(after,'sdk_begin:observed'),profiles:f.sdkProfiles}));
}));

for(const snapshot of ['first','second'])test('actual current publication drift denies owned SDK result at '+snapshot+' observation',()=>world(async f=>{
 await f.stub.sdkConfigure('hold-put');const pending=f.get();await held(f);
 if(snapshot==='first')f.phaseFault='configuration';else{f.phaseObservation=0;f.phaseDrift='configuration';}
 await f.stub.sdkReleaseHeld();assert.equal(await status(pending),503);assert(!has(await observe(f),'sdk_begin:observed'));
 assert(!(await plain(f.stub.snapshot())).some(([k])=>k.startsWith('afw.finite-preparation-issuer.v1:')));
}));
test('actual verified owner expiry during held SDK begin cannot extend original access',()=>world(async f=>{
 f.headers['Cf-Access-Jwt-Assertion']=await f.enrollmentToken(f.source,Math.floor(Date.now()/1000)+8);
 await f.stub.sdkConfigure('hold-put');const pending=f.get();await held(f);assert.equal(await status(pending),503);assert.equal((await observe(f)).held,true);
 await f.stub.sdkReleaseHeld();await new Promise(r=>setTimeout(r,100));assert(!has(await observe(f),'sdk_begin:observed'));
 assert(!(await plain(f.stub.snapshot())).some(([k])=>k.startsWith('afw.finite-preparation-issuer.v1:')));
}));

for(const fault of ['sdk-extra','sdk-observed','issuer-extra','policy-send','backup','module','pointer','owner-revision'])test('owned begin recheck rejects actual foreign delta '+fault,()=>world(async f=>{
 await f.stub.sdkConfigure('hold-put');const pending=f.get();await held(f);
 if(['sdk-extra','sdk-observed','issuer-extra','policy-send'].includes(fault))await f.stub.sdkCorrupt(fault);
 else if(fault==='backup')await f.stub.phaseCorrupt('tamper-backup');
 else if(fault==='module')f.phaseFault='module';
 else {f.phaseObservation=0;f.phaseDrift=fault==='pointer'?'pointer':'revision';}
 const before=await plain(f.stub.snapshot());await f.stub.sdkReleaseHeld();assert.equal(await status(pending),503);assert.deepEqual(await plain(f.stub.snapshot()),before,'actual SDK result cannot adopt foreign ledger facts');
 assert(!(await plain(f.stub.snapshot())).some(([k])=>k.startsWith('afw.finite-preparation-issuer.v1:')&&k.endsWith(':reservation')));
}));
for(const fault of ['issuer-freeze','issuer-ack'])test('owned approve recheck rejects original issuer '+fault,()=>world(async f=>{
 const form=await consent(f);await f.stub.sdkConfigure('hold-get');const pending=f.post(form);await held(f);
 if(fault==='issuer-freeze')await f.stub.sdkCorrupt(fault);else await f.stub.phaseCorrupt(fault);
 const before=await plain(f.stub.snapshot());await f.stub.sdkReleaseHeld();assert.equal(await status(pending),503);assert.deepEqual(await plain(f.stub.snapshot()),before);assert.equal(await plain(f.stub.sdkGrant(form.identity.grantId)),null);assert(!has(await observe(f),'sdk_approve:observed'));
}));
for(const snapshot of ['first','second'])test('owned recheck still requires original CLOSED configuration in '+snapshot+' snapshot',()=>world(async f=>{
 await f.stub.sdkConfigure('hold-put');const pending=f.get();await held(f);
 if(snapshot==='first')f.ownerFault='original-open';else{f.phaseObservation=0;f.phaseDrift='original-open';}
 await f.stub.sdkReleaseHeld();assert.equal(await status(pending),503);assert(!has(await observe(f),'sdk_begin:observed'));
}));
test('a changed QA module during SDK begin prevents its ACK and the consent form',()=>world(async f=>{
 await f.stub.sdkConfigure('hold-put');const pending=f.get();await held(f);
 f.ownerFault='qa-module';
 await f.stub.sdkReleaseHeld();assert.equal(await status(pending),503);assert(!has(await observe(f),'sdk_begin:observed'));
}));
test('absent original issuer schema denies handler before any actual SDK lookup or claim',()=>world(async f=>{
 await f.stub.sdkCorrupt('absent-schema');assert.equal(await status(f.get()),503);const s=await observe(f);assert.equal(s.calls.length,0);assert.equal(s.rows.length,0);
}));
for(const operation of ['open','grant'])test('actual handler original child cannot authorize SQL queued beyond five seconds: '+operation,{timeout:35000},()=>world(async f=>{
 const form=operation==='grant'?await consent(f):null;
 await f.stub.sdkConfigure('queue-'+operation);
 assert.equal(await status(form?f.post(form):f.get()),503);
 let s;for(let n=0;n<100;n++){s=await observe(f);if(s.queue?.returned)break;await new Promise(r=>setTimeout(r,20));}
 assert.equal(s.queue?.entered,true);assert.equal(s.queue?.returned,true);assert.equal(s.queue?.rowAbsent,true,'original SQL clock rejected actual delayed execution');
 assert(!has(s,'sdk_complete:send'));
 if(form){assert.equal(await plain(f.stub.sdkGrant(form.identity.grantId)),null);const rows=await plain(f.stub.snapshot());assert(rows.some(([k])=>k.endsWith(':consume:ack')));assert(!rows.some(([k])=>k.startsWith('afw.finite-preparation-issuer.v1:')&&k.endsWith(':grant:ack')));}
 else {assert(has(s,'sdk_begin:observed'));assert(!(await plain(f.stub.snapshot())).some(([k])=>k.endsWith(':authorization:ack')));}
 const beforeCalls=s.calls.length;assert.equal(await status(form?f.post(form):f.get()),503);assert.equal((await observe(f)).calls.length,beforeCalls,'incomplete first GET/POST never restarts SDK');
}));


async function fanoutMetrics(f,form,response,{peak}){
 const state=await plain(f.stub.ioObservation()),rows=await plain(f.stub.snapshot());
 const read=suffix=>{const raw=rows.find(([k])=>k.startsWith('afw.finite-preparation-issuer.v1:')&&k.endsWith(suffix))?.[1];return raw?JSON.parse(raw):null;};
 const send=read(':consume:send'),ack=read(':grant:ack'),child=state.child;
 const full=child?state.rows.slice(child.first,child.last):[];
 const narrow=send&&ack?full.filter(r=>r.startedAt>=send.issuedAt&&r.startedAt<=ack.observedAt):[];
 const counts={};for(const row of full)counts[row.category]=(counts[row.category]??0)+1;
 console.info('fanout actual lifecycle',JSON.stringify({status:response.status,peak:state.peak,active:state.active,child,elapsed:child?child.endMono-child.startMono:null,tail:child&&ack?child.endedAt-ack.observedAt:null,full:full.length,narrow:narrow.length,counts,sql:state.sql,delayMinimum:f.ioWaits?.length?Math.min(...f.ioWaits):0,sendPresent:!!send,ackPresent:!!ack}));
 assert.equal(response.status,302,'genuine original POST must issue code before original child expiry');
 assert(child);assert(child.endMono-child.startMono<5000);assert(child.endedAt<child.deadline);
 // One original child encloses both SEND / D1 / ACK sequences. The
 // fresh pairs directly before the first SEND and after the last ACK
 // run on the parent. Only the five intervening pairs spend child time.
 assert.equal(full.length,40);assert.equal(narrow.length,40);
 // Each sealed POST observation has returned both complete D1 lanes by
 // the time we consume the provider results. Two consecutive joins must
 // be exactly four fresh first() and three fresh all() reads apart.
 assert.deepEqual(state.postJoins.map(s=>s.snapshot),[15,16,17,18,19,20,21,22,23,24]);
 for(let i=1;i<state.postJoins.length;i++){
  const here=state.postJoins[i],prior=state.postJoins[i-1];
  assert.equal(here.first-prior.first,4);
  assert.equal(here.all-prior.all,3);
 }
 assert.deepEqual(counts,Object.fromEntries(['verify-reader','verify-publisher','qa-deployment','m-deployment'].map(k=>[k,10])));
 assert.deepEqual(state.sql,{factual:80,preflight:16,writes:2});
 const grantSend=read(':grant:send'),consumeAck=read(':consume:ack');
 assert.equal(send.deadline,child.deadline);assert.equal(grantSend.deadline,send.deadline);
 assert(consumeAck.observedAt<=grantSend.issuedAt&&ack.observedAt<child.deadline);
 const observed=state.rows.filter(r=>r.category==='qa-deployment');
 assert.deepEqual(observed.filter(r=>full.includes(r)).map(r=>r.snapshot),[15,16,17,18,19,20,21,22,23,24]);
 assert(observed[13].endMono<=child.startMono&&observed[24].startMono>=child.endMono);
 assert.equal(state.peak,peak);assert.equal(state.active,0);assert.deepEqual(state.same,{child:true,store:true});assertIoOrder(state.rows);
 assert(full.every(r=>r.outcome==='fulfilled'&&r.endMono>=r.cancelSettledAt&&r.cancelSettledAt>=r.cancelStartedAt&&r.bytes>0));
 if(f.ioDelay)assert(f.ioWaits.every(ms=>ms>=50));
 await issued(f,form,response);
 assert.equal((await observe(f)).calls.length,0,'I/O-only mode leaves actual SDK KV unwrapped');
 assert.equal((await observe(f)).probes.length,0,'I/O-only mode never probes source');
 return state;
}
test('fanout causal control delay0 preserves complete native child and original reads',{timeout:120000},()=>world(async f=>{
 const form=await consent(f);await f.stub.ioConfigure();
 await fanoutMetrics(f,form,await f.post(form),{peak:4});
},{observed:false,io:true}));
test('fanout 50ms preserves original five second child and actual grant',{timeout:120000},()=>world(async f=>{
 const form=await consent(f);await f.stub.ioConfigure();f.ioDelay=50;
 await fanoutMetrics(f,form,await f.post(form),{peak:4});
},{observed:false,io:true}));
test('sealed POST overlaps four mutable reads while retaining SDK and redirect module checks',{timeout:120000},()=>world(async f=>{
 const form=await consent(f);await f.stub.ioConfigure();
 await fanoutMetrics(f,form,await f.post(form),{peak:4});
},{observed:false,io:true}));


async function ioWait(f,predicate){
 for(let n=0;n<400;n++){const s=await plain(f.stub.ioObservation());if(!s||predicate(s))return s;await new Promise(resolve=>setTimeout(resolve,20));}
 assert.fail('native I/O barrier did not settle within 8s');
}
function assertIoOrder(rows){
 // Four byte-verified pairs. The two independent pairs around KV still
 // observe both credentials and deployments on each side of the lookup.
 const modules=rows.filter(r=>r.category==='qa-version').map(r=>r.snapshot);
 const last=rows.at(-1).snapshot;
 assert.equal(last,46);
 assert.deepEqual(modules,[1,2,9,10,35,36,45,46]);
 assert.deepEqual(rows.filter(r=>r.category==='qa-deployment').map(r=>r.snapshot),
  Array.from({length:46},(_,n)=>n+1));
 for(const k of ['m-initial-version','m-current-version']){
  assert.deepEqual(rows.filter(r=>r.category===k).map(r=>r.snapshot),modules,k);
 }
 assert.deepEqual(modules.slice(0,2),[1,2]);
 assert.deepEqual(modules.slice(-2),[last-1,last]);
 for(let n=0;n<modules.length;n+=2)assert.equal(modules[n]+1,modules[n+1]);
 let priorEnd=0;
 for(const snapshot of [...new Set(rows.map(r=>r.snapshot))]){
  const group=rows.filter(r=>r.snapshot===snapshot),by=k=>group.find(r=>r.category===k);
  assert.equal(group.length,modules.includes(snapshot)?7:4,'only immutable bytes may be reused');
  const reader=by('verify-reader'),publisher=by('verify-publisher'),qa=by('qa-deployment'),m=by('m-deployment');
  assert(Math.min(reader.startMono,publisher.startMono,qa.startMono,m.startMono)>=priorEnd,'no primary snapshot overlap');
  assert.equal(new Set(group.map(r=>r.category)).size,group.length);
  if(!modules.includes(snapshot)){
   priorEnd=Math.max(...group.map(r=>r.endMono));
   continue;
  }
  assert(Math.min(qa.startMono,m.startMono)>=Math.max(reader.endMono,publisher.endMono),'both credentials fully settled before descriptors');
  assert(by('qa-version').startMono>=qa.endMono);
  assert(by('m-initial-version').startMono>=m.endMono);
  assert(by('m-current-version').startMono>=by('m-initial-version').endMono);
  priorEnd=Math.max(...group.map(r=>r.endMono));
 }
 const events=rows.flatMap(r=>[[r.startMono,1],[r.endMono,-1]]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let active=0;
 // Native workerd timestamps can tie; strict positive intervals carry the peak
 // assertion separately from the in-lifecycle increment/decrement counter.
 for(const [,delta]of events){active+=delta;assert(active<=4,'physical body/cancel concurrency bound');}
}
async function ioDeny(f,response){
 assert.equal(response.status,503);assert.doesNotMatch(await response.text(),/<form|name="handle"/);assert.equal(response.headers.get('Location'),null);
 const s=await observe(f);assert.equal(s.rows.length,0,'no actual SDK operation/receipt');assert.equal(s.calls.length,0);assert.equal(s.probes.length,0);
 assert.equal((await plain(f.stub.sdkGrants())).length,f.history.length,'no new grant');
 const rows=await plain(f.stub.snapshot());assert(!rows.some(([k])=>k.startsWith('afw.finite-preparation-issuer.v1:')),'no issuer SEND or ACK');
}
async function ioPhysicalRelease(f,{replace=false}={}){
 const held=await ioWait(f,s=>s.held?.phase==='body');assert.equal(held.active,1);
 assert.deepEqual(await plain(f.stub.ioProbe()),{allowed:false},'original native request remains occupied');
 if(replace)await f.stub.sdkReplaceHolder();
 await f.stub.ioRelease('body');
 const cancelling=await ioWait(f,s=>s.held?.phase==='cancel');assert.equal(cancelling.active,1);
 assert.deepEqual(await plain(f.stub.ioProbe()),{allowed:false},'cancellation Promise retains occupancy');
 await f.stub.ioRelease('cancel');
 const done=await ioWait(f,s=>s.active===0);assert(done.rows.some(r=>r.cancelReleasedAt>=r.cancelHeldAt));assert(done.peak<=2);
 for(let n=0;n<100;n++){if((await plain(f.stub.ioProbe())).allowed)return done;await new Promise(resolve=>setTimeout(resolve,20));}
 assert.fail('native request did not release after actual physical settlement');
}
for(const [fail,hold]of [['verify-reader','verify-publisher'],['verify-publisher','verify-reader'],['qa-deployment','m-deployment'],['m-deployment','qa-version']]){
 test('fanout failed '+fail+' retains sibling actual body and cancellation',{timeout:60000},()=>world(async f=>{
  await f.stub.ioConfigure({fail,hold});const pending=f.get();await ioWait(f,s=>s.held?.phase==='body');
  await ioDeny(f,await pending);const failed=await plain(f.stub.ioObservation());assert.equal(failed.snapshots,1);assert.equal(failed.peak,2);
  if(fail.startsWith('verify-'))assert(failed.rows.every(r=>r.branch==='credentials'),'no descriptors after credential failure');
  await ioPhysicalRelease(f);
  const done=await plain(f.stub.ioObservation());assert.equal(done.snapshots,1,'failed join never starts next snapshot');
  console.info('fanout retained failure',JSON.stringify({fail,hold,activeAtDenial:failed.active,settled:done.active,peak:done.peak,categories:done.rows.map(r=>r.category)}));
 },{observed:false,io:true}));
}
for(const boundary of ['controller','root-finish']){
 test('fanout native '+boundary+' abort retains actual body and cancel',{timeout:60000},()=>world(async f=>{
  await f.stub.ioConfigure({hold:'qa-version'});const pending=f.get();await ioWait(f,s=>s.held?.phase==='body');
  await status(f.mf.dispatchFetch(f.source.origin+(boundary==='controller'?'/fixture/abort':'/fixture/abort-root')));
  await ioDeny(f,await pending);assert.equal((await plain(f.stub.ioObservation())).parentAborted,true,'accepted actual native QA boundary received abort');
  await ioPhysicalRelease(f);
  assert.equal((await observe(f)).rows.length,0,'no late SDK receipt');
 },{observed:false,io:true}));
}
test('fanout sibling beyond original child cannot renew its deadline',{timeout:60000},()=>world(async f=>{
 await f.stub.ioConfigure({hold:'verify-publisher'});const start=performance.now(),pending=f.get();await ioWait(f,s=>s.held?.phase==='body');
 await ioDeny(f,await pending);const elapsed=performance.now()-start;assert(elapsed>=4900&&elapsed<15000);
 await ioPhysicalRelease(f);assert.equal((await plain(f.stub.ioObservation())).snapshots,1);
 console.info('fanout native sibling expiry',JSON.stringify({elapsed,renewed:false}));
},{observed:false,io:true}));
for(const checkpoint of ['joined-before-consumption','after-first','between'])for(const drift of ['owner','pointer','module','configuration']){
 test('fanout '+drift+' drift at causal '+checkpoint+' denies at original following checkpoint',{timeout:60000},()=>world(async f=>{
  await f.stub.ioConfigure({checkpoint});const pending=f.get();const at=await ioWait(f,s=>s.checkpointHeld===checkpoint);
  if(checkpoint==='joined-before-consumption'){assert.deepEqual(at.branches,{qa:'settled',m:'settled'});assert.equal(at.active,0);}
  if(drift==='owner')await f.db.prepare("UPDATE site_projects SET user_id='SYN drift'").run();
  if(drift==='pointer')f.phaseCurrent.receipt.deploymentId='99999999-9999-4999-8999-999999999999';
  if(drift==='module')f.phaseFault='module';
  if(drift==='configuration')f.phaseFault='configuration';
  await f.stub.ioRelease('checkpoint');await ioDeny(f,await pending);
  const s=await ioWait(f,s=>s.active===0);assert(s.snapshots<=2);assert(s.peak<=2);
 },{observed:false,io:true}));
}

test('fanout completed sibling cannot hide live holder replacement',{timeout:60000},()=>world(async f=>{
 await f.stub.ioConfigure({hold:'verify-publisher'});const start=performance.now(),pending=f.get();
 await ioWait(f,s=>s.held?.phase==='body'&&s.rows.some(r=>r.category==='verify-reader'&&r.outcome==='fulfilled'));
 await f.stub.sdkReplaceHolder();await f.stub.ioRelease('body');
 await ioWait(f,s=>s.held?.phase==='cancel');assert(performance.now()-start<4500,'replacement precedes original child expiry');
 await f.stub.ioRelease('cancel');await ioDeny(f,await pending);
 const s=await ioWait(f,s=>s.active===0);assert.equal(s.snapshots,1);assert.equal(s.peak,2);
},{observed:false,io:true}));


for(const drift of ['owner','pointer','module','configuration']){
 test('fanout pending branch '+drift+' drift before original fact read denies',{timeout:60000},()=>world(async f=>{
  const category=['owner','pointer'].includes(drift)?'m-deployment':'m-current-version';
  await f.stub.ioConfigure({checkpoint:'before-join',pendingCategory:category});const pending=f.get();
  try{
   const at=await ioWait(f,s=>s.checkpointHeld==='before-join'),row=at.rows.find(r=>r.snapshot===1&&r.category===category);
   console.info('fanout pending branch barrier',JSON.stringify({drift,category,branches:at.branches,fetchStarted:row?.fetchStarted,outcome:row?.outcome,active:at.active,snapshot:at.snapshots}));
   assert.equal(at.branches.m,'pending','original M branch must still be unfinished at mutation barrier');
   assert(row,'actual affected request callback entered');assert.equal(row.fetchStarted,false,'mutated fact has not yet been fetched');
   assert.equal(row.outcome,'pending');assert.equal(row.endMono,undefined);assert.equal(at.snapshots,1);assert(at.active>=1&&at.peak<=2);
   if(drift==='owner')await f.db.prepare("UPDATE site_projects SET user_id='SYN drift'").run();
   if(drift==='pointer')f.phaseCurrent.receipt.deploymentId='99999999-9999-4999-8999-999999999999';
   if(drift==='module')f.phaseFault='module';
   if(drift==='configuration')f.phaseFault='configuration';
   await f.stub.ioRelease('checkpoint');await ioDeny(f,await pending);
   const done=await ioWait(f,s=>s.active===0),read=done.rows.find(r=>r.snapshot===1&&r.category===category);
   assert.equal(read.fetchStarted,true);assert(read.cancelSettledAt<=read.endMono);assert.equal(done.branches.m,'settled');assert(done.snapshots<=2&&done.peak<=2);
   console.info('fanout pending branch denial',JSON.stringify({drift,status:503,active:done.active,branches:done.branches,snapshots:done.snapshots,peak:done.peak}));
  }finally{
   await f.stub.ioRelease('all');
   await pending.then(async response=>{if(response.body&&!response.body.locked)await response.body.cancel();},()=>{});
  }
 },{observed:false,io:true}));
}

for(const scope of ['afw:evidence:read afw:project:read','afw:project:read afw:evidence:read'])
test('cross-site localized GET waits for Strict cookie and issues only the approved scope for '+scope,()=>world(async f=>{
 f.query.set('scope',scope);
 f.query.set('ui_locales','es-419');
 const before=await plain(f.stub.snapshot());
 const first=await f.get({'Sec-Fetch-Site':'cross-site','X-SYN-Navigation':'document','Sec-Fetch-Dest':'document',Cookie:'other=1'});
 assert.equal(first.status,200);
 const html=await first.text();
 assert.match(html,/<a href="">Continuar en AFW<\/a>/);
 assert.doesNotMatch(html,/SYN-state|client_id|<form|<script/);
 assert.equal(first.headers.get('cache-control'),'no-store');
 assert.equal(first.headers.get('set-cookie'),null);
 assert.deepEqual(await plain(f.stub.snapshot()),before);
 const form=await consent(f);
 assert.deepEqual(form.identity.requestedScopes,['afw:project:read','afw:evidence:read']);
 await issued(f,form,await f.post(form));
},{observed:false}));

test('localized OAuth GET rereads active state, reuses only twice-verified immutable versions and forgets them on return',{timeout:120000},()=>world(async f=>{
 f.query.set('scope','afw:project:read afw:evidence:read');
 f.query.set('ui_locales','es-419');
 await f.stub.ioConfigure();
 const form=await consent(f);
 assert.deepEqual(form.identity.requestedScopes,['afw:project:read','afw:evidence:read']);
 const state=await plain(f.stub.ioObservation());
 const count=category=>state.rows.filter(row=>row.category===category).length;
 const primaries=count('qa-deployment');
 assert(primaries>6&&primaries%2===0);
 for(const key of ['verify-reader','verify-publisher','m-deployment'])assert.equal(count(key),primaries,key);
 // Two full reads at entry, after SDK begin, and before form rendering.
 const full=state.rows.filter(r=>r.category==='qa-version').map(r=>r.snapshot);
 assert.equal(full.length,6);
 assert.equal(state.batches,primaries,'every primary still fetches all backup chunks');
 assert.equal(state.decodes,full.length,'both opening reads, SDK resolution and final form fully validate the backup');
 assert.deepEqual(full.slice(0,2),[1,2]);
 assert.deepEqual(full.slice(-2),[primaries-1,primaries]);
 assert(full[2]>2&&full[3]===full[2]+1&&full[3]<primaries-1);
 for(const key of ['m-initial-version','m-current-version'])assert.deepEqual(state.rows.filter(r=>r.category===key).map(r=>r.snapshot),full,key);
 assert(state.peak>=3&&state.peak<=4,'fresh credential and deployment reads overlap only after the opening pair');
 assert.equal(state.active,0);
 assert(state.rows.every(r=>r.outcome==='fulfilled'));
 const prior=await plain(f.stub.snapshot());
 await f.stub.ioConfigure();
 f.ownerFault='qa-module';
 assert.equal(await status(f.get()),503);
 const fresh=await plain(f.stub.ioObservation());
 assert(fresh.rows.some(r=>r.category==='qa-version'));
 assert.equal(fresh.decodes,1,'a subsequent request cannot borrow the prior seal');
 assert.deepEqual(await plain(f.stub.snapshot()),prior);
},{observed:false,io:true}));

test('OAuth GET separates reservation and authorization from the original paired SQL deadlines',{timeout:90000},()=>world(async f=>{
 await f.stub.ioConfigure();f.ioDelay=50;
 const {identity}=await consent(f);
 const state=await plain(f.stub.ioObservation());
 const rows=await plain(f.stub.snapshot()),prefix='afw.finite-preparation-issuer.v1:'+identity.preconnectionId+':';
 const read=k=>JSON.parse(rows.find(([key])=>key===prefix+k)[1]);
 let prior=read('reservation').issuedAt;
 for(const op of ['open_fence','authorization']){
  const send=read(op+':send'),ack=read(op+':ack');
  assert(send.issuedAt>=prior&&send.deadline-send.issuedAt<=5000);
  assert.equal(ack.sendHash,send.recordHash);assert.equal(ack.outcome,'applied');
  assert(ack.observedAt<send.deadline);prior=ack.observedAt;
 }
 assert.equal(state.active,0);
 assert.equal(state.rows.filter(row=>row.category==='qa-deployment').length,32);
 // Every primary reads schema + fence and the notice schema. After the
 // reservation, each must also read consent, grant, tickets and events.
 assert(state.overlappedFences>0,'sealed GET overlaps fresh D1 reads with provider reads');
 assert.equal(state.factualFirst,96);
 assert.equal(state.factualAll,64);
 assert(!rows.some(([k])=>k.startsWith(prefix+'grant:')));
},{observed:false,io:true}));

for(const [fail,failAt] of [['verify-reader',3],['verify-publisher',4],['qa-deployment',3],['m-deployment',4],['m-current-version',31],['m-current-version',32]]){
 test('consent GET refuses '+fail+' failure at primary '+failAt+' without a form or a grant',{timeout:60000},()=>world(async f=>{
  await f.stub.ioConfigure({fail,failAt});
  const response=await f.get();
  assert.equal(response.status,503);
  assert.equal(response.headers.get('Location'),null);
  assert.doesNotMatch(await response.text(),/<form|name="handle"/);
  const s=await ioWait(f,state=>state.active===0);
  assert.equal(s.snapshots,failAt);
  assert(s.rows.some(r=>r.snapshot===failAt&&r.category===fail&&r.outcome==='rejected'));
  assert.equal((await plain(f.stub.sdkGrants())).length,f.history.length);
  const rows=await plain(f.stub.snapshot());
  assert(!rows.some(([k])=>k.endsWith(':grant:send')||k.endsWith(':sdk_approve:send')));
  if(failAt<=4)assert(!rows.some(([k])=>k.startsWith('afw.finite-preparation-issuer.v1:')));
 },{observed:false,io:true}));
}

test('sealed consent GET declines deployment drift on the same immutable version before SDK begin',{timeout:60000},()=>world(async f=>{
 await f.stub.ioConfigure({checkpoint:'before-join',checkpointAt:3,pendingCategory:'m-deployment'});
 const pending=f.get();
 try{
  const at=await ioWait(f,s=>s.checkpointHeld==='before-join');
  assert.equal(at.snapshots,3);
  assert.equal(at.rows.filter(r=>r.category==='m-current-version'&&r.outcome==='fulfilled').length,2);
  f.phaseCurrent.receipt.deploymentId='99999999-9999-4999-8999-999999999999';
  await f.stub.ioRelease('checkpoint');
  await ioDeny(f,await pending);
  const done=await ioWait(f,s=>s.active===0);
  assert.equal(done.snapshots,3);
  assert.equal(done.rows.filter(r=>r.category==='m-current-version').length,2);
 }finally{
  await f.stub.ioRelease('all');
  await pending.then(async r=>{if(r.body&&!r.body.locked)await r.body.cancel();},()=>{});
 }
},{observed:false,io:true}));

for(const failedRead of ['fence','events']){
 test('sealed GET refuses failed '+failedRead+' read after SQL consent and drains the provider pair',{timeout:60000},()=>world(async f=>{
  // Primaries 29 and 30 follow the authorization ACK. No form may escape
  // even if the active deployment and both credentials were verified.
  await f.stub.ioConfigure({fail:failedRead,failAt:30});
  const response=await f.get();
  assert.equal(response.status,503);
  assert.equal(response.headers.get('Location'),null);
  assert.doesNotMatch(await response.text(),/<form|name="handle"/);
  const state=await ioWait(f,s=>s.active===0);
  assert.equal(state.snapshots,30);
  assert.equal(state.rows.filter(r=>r.snapshot===30&&r.outcome==='fulfilled').length,4);
  const rows=await plain(f.stub.snapshot());
  assert(rows.some(([key])=>key.endsWith(':authorization:ack')));
  assert(!rows.some(([key])=>key.startsWith('connection-authorization:')||key.endsWith(':sdk_approve:send')||key.endsWith(':grant:send')));
  assert.equal((await plain(f.stub.sdkGrants())).length,f.history.length);
 },{observed:false,io:true}));
}

test('POST cannot reuse a GET proof after a QA module change',()=>world(async f=>{
 const form=await consent(f),before=await plain(f.stub.snapshot());
 f.ownerFault='qa-module';
 assert.equal(await status(f.post(form)),503);
 assert.deepEqual(await plain(f.stub.snapshot()),before);
 assert.equal(await plain(f.stub.sdkGrant(form.identity.grantId)),null);
}));
test('POST rechecks complete QA bytes after SDK approval before consuming the consent',()=>world(async f=>{
 const form=await consent(f);await f.stub.sdkConfigure('hold-get');
 const pending=f.post(form);await held(f);
 f.ownerFault='qa-module';await f.stub.sdkReleaseHeld();
 assert.equal(await status(pending),503);
 assert(!has(await observe(f),'sdk_approve:observed'));
 const rows=await plain(f.stub.snapshot());
 assert(!rows.some(([k])=>k.endsWith(':consume:send')||k.endsWith(':grant:send')));
 assert.equal(await plain(f.stub.sdkGrant(form.identity.grantId)),null);
}));
test('sealed POST rejects loss of either mutable observation before approval',async()=>{
 for(const [fail,failAt] of [['qa-deployment',3],['verify-publisher',4]])await world(async f=>{
  const form=await consent(f);await f.stub.ioConfigure({fail,failAt});
  const before=await plain(f.stub.snapshot());
  assert.equal(await status(f.post(form)),503);
  assert.deepEqual(await plain(f.stub.snapshot()),before);
  const state=await plain(f.stub.ioObservation());
  assert.equal(state.active,0);assert.equal(state.snapshots,failAt);
  assert.equal(await plain(f.stub.sdkGrant(form.identity.grantId)),null);
 },{observed:false,io:true});
});

for(const [fail,failAt] of [['events',23],['fence',24]]){
 test('sealed POST releases no code after a failed fresh '+fail+' read at '+failAt,{timeout:60000},()=>world(async f=>{
  const form=await consent(f);
  await f.stub.ioConfigure({fail,failAt});
  const response=await f.post(form);
  assert.equal(response.headers.get('Location'),null);
  assert.equal(await status(response),503);
  const state=await plain(f.stub.ioObservation()),rows=await plain(f.stub.snapshot());
  assert.equal(state.active,0);assert.equal(state.snapshots,failAt);
  const keys=rows.map(([key])=>key);
  assert(keys.some(k=>k.endsWith(':grant:send')));
  assert(!keys.some(k=>k.endsWith(':grant:ack')||k.endsWith(':sdk_complete:send')));
  assert(await plain(f.stub.sdkGrant(form.identity.grantId)),'D1 mutation is distinct from a grant acknowledgement');
  assert.equal(await status(f.post(form)),503);
  assert.deepEqual(await plain(f.stub.snapshot()),rows);
 },{observed:false,io:true}));
}

// Fail the second observation at each boundary in the original POST.
// A durable consume is never a reason to adopt an unfinished grant.
for(const [boundary,failAt,progress] of [
 ['expected grant',14,0],['consume SEND',16,1],['consume result',18,1],
 ['consume ACK',20,2],['grant SEND',22,3],['grant result',24,3],['grant ACK',26,4]
]){
 test('POST stops on failed QA read after '+boundary,{timeout:60000},()=>world(async f=>{
  const form=await consent(f);
  await f.stub.ioConfigure({fail:'qa-deployment',failAt});
  assert.equal(await status(f.post(form)),503);
  const state=await plain(f.stub.ioObservation()),rows=await plain(f.stub.snapshot());
  assert.equal(state.active,0);assert.equal(state.snapshots,failAt);
  assert(state.rows.some(r=>r.snapshot===failAt&&r.category==='qa-deployment'&&r.outcome==='rejected'));
  const issuer=rows.map(([key])=>key).filter(k=>k.startsWith('afw.finite-preparation-issuer.v1:'));
  for(const [n,suffix] of [':consume:send',':consume:ack',':grant:send',':grant:ack'].entries()){
   assert.equal(issuer.some(k=>k.endsWith(suffix)),n<progress,suffix);
  }
  assert.equal(!!(await plain(f.stub.sdkGrant(form.identity.grantId))),failAt>=24);
  assert(!rows.some(([key])=>key.startsWith('connection-preparation:')&&key.endsWith(':grant')||key.endsWith(':sdk_complete:send')));
  assert.equal(await status(f.post(form)),503);
  assert.deepEqual(await plain(f.stub.snapshot()),rows);
 },{observed:false,io:true}));
}

test('the second sealed OAuth observation independently rejects altered backup bytes',{timeout:60000},()=>world(async f=>{
 await f.stub.ioConfigure({checkpoint:'after-first',checkpointAt:3});
 const pending=f.get();
 try{
  const checkpoint=await ioWait(f,s=>s.checkpointHeld==='after-first');
  assert.equal(checkpoint.snapshots,3);
  assert.equal(checkpoint.batches,3);
  assert.equal(checkpoint.decodes,2);
  await f.stub.phaseCorrupt('tamper-chunk');
  await f.stub.ioRelease('checkpoint');
  await ioDeny(f,await pending);
  const done=await ioWait(f,s=>s.active===0);
  assert.equal(done.batches,4);
  assert.equal(done.decodes,2);
  assert.equal(done.snapshots,4);
 }finally{
  await f.stub.ioRelease('all');
  await pending.then(async response=>{if(response.body&&!response.body.locked)await response.body.cancel();},()=>{});
 }
},{observed:false,io:true}));

test('first OAuth GET checks the two schemas during the active read without issuing anything',{timeout:60000},()=>world(async f=>{
 const prior=await plain(f.stub.snapshot());
 await f.stub.ioConfigure({hold:'m-current-version'});
 const pending=f.get();
 try{
  const held=await ioWait(f,s=>s.held?.phase==='body'&&s.factualFirst===2&&s.factualAll===1);
  assert.equal(held.snapshots,1);
  assert.equal(held.held.category,'m-current-version');
  assert.deepEqual(await plain(f.stub.snapshot()),prior);
  await f.stub.ioRelease('all');
  const response=await pending;
  assert.equal(response.status,200);
  await response.body.cancel();
 }finally{
  await f.stub.ioRelease('all');
  await pending.then(async r=>{if(r.body&&!r.body.locked)await r.body.cancel();},()=>{});
 }
},{observed:false,io:true}));
for(const failAt of [1,2]){
 test('the opening OAuth GET cannot hide a failed fence in observation '+failAt,{timeout:60000},()=>world(async f=>{
  const prior=await plain(f.stub.snapshot());
  await f.stub.ioConfigure({fail:'fence',failAt});
  await ioDeny(f,await f.get());
  const done=await ioWait(f,s=>s.active===0);
  assert.equal(done.snapshots,failAt);
  assert.equal(done.factualFirst,2*failAt-1);
  assert.equal(done.factualAll,failAt);
  assert.equal(done.rows.filter(row=>row.category==='m-current-version'&&row.outcome==='fulfilled').length,failAt);
  assert.deepEqual(await plain(f.stub.snapshot()),prior);
 },{observed:false,io:true}));
}

test('OAuth browser continuation without its preparation stops before any provider read',{timeout:60000},()=>world(async f=>{
 await f.stub.ioConfigure();
 const prior=await plain(f.stub.snapshot());
 for(const Cookie of ['other=1','__Host-afw-finite-prepare=invalid']){
  const denied=await f.get({'Sec-Fetch-Site':'same-origin','X-SYN-Navigation':'document','Sec-Fetch-Dest':'document',Accept:'text/html',Cookie});
  assert.equal(denied.status,403);
  assert.equal(denied.headers.get('cache-control'),'no-store');
  assert.equal(denied.headers.get('referrer-policy'),'no-referrer');
  assert.equal(denied.headers.get('Location'),null);
  assert.equal(denied.headers.get('set-cookie'),null);
  assert.match(denied.headers.get('content-type'),/^text\/html/);
  const body=await denied.text();
  assert.match(body,/Falta la preparación de lectura/);
  assert.doesNotMatch(body,/SYN-state|client_id|handle|Cookie|invalid|<a |<form|<script/i);
 }
 assert.equal((await plain(f.stub.ioObservation())).snapshots,0);
 assert.deepEqual(await plain(f.stub.snapshot()),prior);
},{observed:false,io:true}));

test('OAuth page distinguishes a failed private read and keeps the API failure closed',{timeout:60000},()=>world(async f=>{
 const prior=await plain(f.stub.snapshot());
 const navigation={'Sec-Fetch-Site':'same-origin','X-SYN-Navigation':'document','Sec-Fetch-Dest':'document'};
 f.ownerFault='qa-module';
 const denied=await f.get({...navigation,Accept:'text/html,application/xhtml+xml'});
 assert.equal(denied.status,503);
 assert.equal(denied.headers.get('cache-control'),'no-store');
 assert.equal(denied.headers.get('set-cookie'),null);
 assert.equal(denied.headers.get('Location'),null);
 const body=await denied.text();
 assert.match(body,/No pudimos comprobar la lectura/);
 assert.match(body,/Referencia para AFW[ ·]+R3/);
 assert.equal(denied.headers.has('x-afw-read-check'),false);
 assert.doesNotMatch(body,/SYN-state|client_id|handle|Bearer|Cookie|<form|<script|<a /i);
 const api=await f.get({...navigation,Accept:'application/json'});
 assert.equal(api.status,503);
 assert.equal(api.headers.has('x-afw-read-check'),false);
 assert.deepEqual(await api.json(),{status:'admin_pending',mayRetry:false,operationalReadiness:false});
 assert.deepEqual(await plain(f.stub.snapshot()),prior);
},{observed:false,io:true}));

for(const [fail,failAt,reference] of [
 ['qa-deployment',39,false],['verify-reader',40,false],
 ['verify-publisher',41,false],['m-deployment',42,false],
 ['m-current-version',46,true]
]){
 test('grant lookup stops on '+fail+' drift at '+failAt+' and never repeats completion',{timeout:60000},()=>world(async f=>{
  const form=await consent(f);
  await f.stub.ioConfigure({fail,failAt});
  const denied=await f.post(form);
  assert.equal(denied.status,503);assert.equal(denied.headers.get('Location'),null);await denied.body?.cancel();
  const state=await plain(f.stub.ioObservation()),rows=await plain(f.stub.snapshot());
  assert.equal(state.active,0);assert.equal(state.snapshots,failAt);
  assert(state.rows.some(r=>r.snapshot===failAt&&r.category===fail&&r.outcome==='rejected'));
  const keys=rows.map(([k])=>k).filter(k=>k.startsWith('afw.finite-owner-issuer-provenance.v1:'));
  assert.equal(keys.filter(k=>k.endsWith(':sdk_complete:observed')).length,1);
  assert.equal(keys.some(k=>k.endsWith(':reference')),reference);
  assert.equal(await status(f.post(form)),503);assert.deepEqual(await plain(f.stub.snapshot()),rows);
 },{observed:false,io:true}));
}

test('only the opening GET can finish a slow verified module body within the original request',{timeout:60000},()=>world(async f=>{
 await f.stub.ioConfigure({hold:'qa-version'});
 const pending=f.get();
 try{
  await ioWait(f,s=>s.held?.phase==='body'&&s.factualAll===1);
  await new Promise(resolve=>setTimeout(resolve,5250));
  const paused=await plain(f.stub.ioObservation());
  assert.equal(paused.snapshots,1);
  assert.equal(paused.active,1);
  assert.equal((await observe(f)).calls.length,0);
  assert.equal((await plain(f.stub.sdkGrants())).length,f.history.length);
  await f.stub.ioRelease('all');
  const r=await pending;
  assert.equal(r.status,200);
  assert.match(await r.text(),/name="handle"/);
  const rows=(await plain(f.stub.ioObservation())).rows.filter(x=>x.category==='qa-version');
  assert.equal(rows.filter(x=>x.snapshot===1).length,1);
  assert.deepEqual(rows.slice(0,2).map(x=>x.snapshot),[1,2]);
  assert(rows[0].endMono-rows[0].startMono>=5000);
  assert(rows.every(x=>x.outcome==='fulfilled'));
 }finally{
  await f.stub.ioRelease('all');
  await pending.then(async r=>{if(r.body&&!r.body.locked)await r.body.cancel();},()=>{});
 }
},{observed:false,io:true}));

test('a stalled opening module cannot outlive the transfer deadline, create a grant or release the actor early',{timeout:60000},()=>world(async f=>{
 await f.stub.ioConfigure({hold:'m-current-version'});
 const pending=f.get();
 try{
  await ioWait(f,s=>s.held?.phase==='body');
  await ioDeny(f,await pending);
  const s=await plain(f.stub.ioObservation());
  assert.equal(s.snapshots,1);
  assert.equal(s.rows.filter(x=>x.category==='m-current-version').length,1);
  await ioPhysicalRelease(f);
 }finally{
  await f.stub.ioRelease('all');
  await pending.then(async r=>{if(r.body&&!r.body.locked)await r.body.cancel();},()=>{});
 }
},{observed:false,io:true}));
