import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {operationsDb} from './fixtures/operations-db.mjs';
import {finiteReviewActorHash, signFiniteReviewPreparation, prepareFiniteDossierReview, readPreparedFiniteDossierReview} from '../lib/mcp-finite-review-preparation.mjs';

const h=x=>x.repeat(64),uuid='11111111-1111-4111-8111-111111111111';
function fixture(){
 const f=operationsDb(), at=Date.now();
 f.sqlite.exec(readFileSync('worker/operations/dossier-supervision-finite-preparation.sql','utf8'));
 f.db.withSession=name=>{assert.equal(name,'first-primary');return f.db;};
 const pins={purpose:'afw.finite-dossier-review-admission.v1',sourceRevision:'a'.repeat(40),qaActorId:h('b'),canaryActorId:h('c')};
 const config={teamDomain:'fixture.cloudflareaccess.com',audience:'synthetic',clientId:'synthetic.access'};
 const env={OPERATIONS_DB:f.db,AFW_OPERATIONS_CONSUMER_ENABLED:'true',AFW_DOSSIER_FINITE_REVIEW_ISOLATED:'true',
  AFW_DOSSIER_SUPERVISION_ENABLED:'true',AFW_DOSSIER_FINITE_REVIEW_ENABLED:'true',AFW_DOSSIER_FINITE_CALLBACK_ENABLED:'true',
  AFW_DOSSIER_FINITE_REVIEW_POLICY:JSON.stringify(pins),AFW_DOSSIER_PROJECT_REFS:JSON.stringify([h('d')]),
  AFW_DOSSIER_FINITE_CALLBACK_SECRET:'whsec_'+Buffer.alloc(32,9).toString('base64'),
  AFW_OPERATIONS_ACCESS_TEAM_DOMAIN:config.teamDomain,AFW_OPERATIONS_CONSUMER_AUDIENCE:config.audience,
  AFW_OPERATIONS_CONSUMER_CLIENT_ID:config.clientId,AFW_OPERATIONS_WINDOW_EXPIRES_AT:new Date(at+300000).toISOString()};
 const context={purpose:'afw.finite-dossier-review-preparation.v1',recipient:'agent-friendly-web-finite-review-qa',intentId:h('e'),sourceRevision:pins.sourceRevision,
  qaActorId:pins.qaActorId,canaryActorId:pins.canaryActorId,qaVersionId:uuid,canaryVersionId:'22222222-2222-4222-8222-222222222222',
  planHash:h('1'),controlHash:h('2'),initialPlanHash:h('3'),initialStateHash:h('4'),initialArmHash:h('5'),
  eventId:h('6'),projectRef:h('d'),revision:2,actorHash:finiteReviewActorHash(config),
  startAt:at-1000,prepareBefore:at+30000,reviewBefore:at+80000,readBefore:at+120000,originalAlarmAt:at+510000};
 const sign=(patch={})=>signFiniteReviewPreparation({...context,...patch},env.AFW_DOSSIER_FINITE_CALLBACK_SECRET,at);
 const prepare=(value=sign(),now=()=>at)=>prepareFiniteDossierReview({env,value,now});
 const count=()=>f.sqlite.prepare('SELECT count(*) AS n FROM dossier_supervision_finite_preparations').get().n;
 return {...f,env,at,context,sign,prepare,count};
}

test('preparation is read back as one receipt bound to the original control and context',async()=>{
 const f=fixture(),receipt=await f.prepare();
 assert.equal(receipt.intentId,f.context.intentId);
 assert.equal(receipt.controlHash,f.context.controlHash);
 assert.match(receipt.executionHash,/^[a-f0-9]{64}$/);
 assert.deepEqual(await f.prepare(),receipt);
 assert.equal(f.count(),1);
 assert.equal((await readPreparedFiniteDossierReview({env:f.env,now:()=>f.at})).executionHash,receipt.executionHash);
 assert.equal(await f.prepare(f.sign({eventId:h('7')})),null);
 assert.equal(f.count(),1);
});

test('preparation rejects absent approval, foreign issuer, project, reviewer, expiry and tampered signature before writing',async()=>{
 const f=fixture();
 for(const patch of [{qaActorId:h('7')},{sourceRevision:'b'.repeat(40)},{projectRef:h('7')},{actorHash:h('7')}])
  assert.equal(await f.prepare(f.sign(patch)),null);
 assert.equal(await f.prepare(f.sign(),()=>f.context.prepareBefore),null);
 const envelope=f.sign();
 assert.equal(await f.prepare({...envelope,body:envelope.body.replace(f.context.controlHash,h('0'))}),null);
 f.env.AFW_DOSSIER_FINITE_REVIEW_ENABLED='false';
 assert.equal(await f.prepare(),null);
 assert.equal(f.count(),0);
});

test('a different occurrence cannot overlap the original preparation window',async()=>{
 const f=fixture();
 assert.ok(await f.prepare());
 assert.equal(await f.prepare(f.sign({intentId:h('7'),eventId:h('8')})),null);
 assert.equal(f.count(),1);
});

test('acknowledgement and later review must match the original execution and preparation time',async()=>{
 const {validateFiniteReviewPreparationReceipt}=await import('../lib/mcp-finite-review-preparation.mjs');
 const {correlateFiniteDossierReview}=await import('../lib/mcp-finite-dossier-review-receipt.mjs');
 const f=fixture(),preparation=validateFiniteReviewPreparationReceipt(f.context,await f.prepare());
 assert.throws(()=>validateFiniteReviewPreparationReceipt(f.context,{...preparation,executionHash:h('9')}));
 assert.throws(()=>f.sign({originalAlarmAt:f.context.readBefore}));
 assert.throws(()=>f.sign({recipient:'foreign'}));
 const {eventId,controlHash,actorHash,executionHash,revision,preparedAt}=preparation;
 const review={purpose:'afw.finite-dossier-review.v1',eventId,controlHash,actorHash,executionHash,revision,
  runId:uuid,resultHash:h('8'),receivedAt:preparedAt+1,reviewedAt:preparedAt+2};
 const scope={controlHash,startAt:f.context.startAt,closeAt:f.context.reviewBefore,preparation,
  notice:{eventId,withdrawn:true,httpReceipt:{httpReceivedAt:preparedAt+5}}};
 assert.deepEqual(correlateFiniteDossierReview(review,scope),review);
 for(const change of [{executionHash:h('9')},{actorHash:h('9')},{receivedAt:preparedAt-1}])
  assert.throws(()=>correlateFiniteDossierReview({...review,...change},scope));
});

test('an event retained before preparation cannot be listed or claimed for this execution',async()=>{
 const {recordDossierEvent,listDossierSignals,claimDossierSignal}=await import('../lib/dossier-supervision.mjs');
 const f=fixture();
 f.sqlite.exec(readFileSync('worker/operations/dossier-supervision.sql','utf8'));
 const {eventId,projectRef,revision}=f.context;
 await recordDossierEvent(f.db,{version:'afw-dossier-event-v1',eventId,projectRef,revision,
  kind:'project_updated',observedAt:new Date(f.at-1).toISOString()},f.at-1);
 const receipt=await f.prepare();
 assert.ok(receipt);
 const scope=await readPreparedFiniteDossierReview({env:f.env,now:()=>f.at});
 assert.deepEqual(await listDossierSignals(f.db,[projectRef],scope),[]);
 assert.equal(await claimDossierSignal(f.db,eventId,uuid,f.at,{scope}),null);
 assert.equal(await readPreparedFiniteDossierReview({env:f.env,now:()=>f.context.reviewBefore}),null);
 assert.equal((await readPreparedFiniteDossierReview({env:f.env,now:()=>f.context.reviewBefore,receiptRead:true})).executionHash,receipt.executionHash);
});
