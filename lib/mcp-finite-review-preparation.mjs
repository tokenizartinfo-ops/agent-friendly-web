import {finiteFields as fields, finiteHash as hash, finiteHex as hex, finiteTime as time} from './mcp-finite-evidence.mjs';
import {enrolledDossierRefs} from './dossier-supervision-bridge.mjs';
import {operationsWindowOpen} from './operations-window.mjs';
import {signMcpReviewPreparation, verifyMcpSignedEnvelope} from './mcp-signed-envelope.mjs';

const PURPOSE='afw.finite-dossier-review-preparation.v1';
const ADMISSION='afw.finite-dossier-review-admission.v1';
const RECEIPT='afw.finite-dossier-review-prepared.v1';
const HASHES=['intentId','qaActorId','canaryActorId','planHash','controlHash','initialPlanHash','initialStateHash','initialArmHash','eventId','projectRef','actorHash'];
const TIMES=['startAt','prepareBefore','reviewBefore','readBefore','originalAlarmAt'];
const KEYS=['purpose','recipient','sourceRevision','qaVersionId','canaryVersionId',...HASHES,'revision',...TIMES];
const UUID=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const primaryTime="CAST(strftime('%s','now') AS INTEGER)*1000+CAST(substr(strftime('%f','now'),4,3) AS INTEGER)";
const table='dossier_supervision_finite_preparations';
const fail=()=>{throw Error('Finite review preparation unavailable');};

export function finiteReviewActorHash({teamDomain,audience,clientId}){
 if(typeof teamDomain!=='string'||!/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(teamDomain)||
    typeof audience!=='string'||!audience||audience.length>512||
    typeof clientId!=='string'||!clientId||clientId.length>200)fail();
 return hash(['afw.finite-dossier-review-actor.v1',teamDomain,audience,clientId]);
}

export function readFiniteReviewPreparationContext(input){
 const p=fields(input,KEYS);
 if(p.purpose!==PURPOSE||p.recipient!=='agent-friendly-web-finite-review-qa'||!hex(p.sourceRevision,40)||!HASHES.every(k=>hex(p[k]))||
    ![p.qaVersionId,p.canaryVersionId].every(v=>typeof v==='string'&&UUID.test(v))||
    p.qaActorId===p.canaryActorId||p.qaVersionId===p.canaryVersionId||
    !Number.isSafeInteger(p.revision)||p.revision<1||!TIMES.every(k=>time(p[k]))||
    !(p.startAt<p.prepareBefore&&p.prepareBefore<p.reviewBefore&&p.reviewBefore<p.readBefore&&p.readBefore<p.originalAlarmAt)||
    p.prepareBefore-p.startAt>90000||p.reviewBefore-p.startAt>240000||p.readBefore-p.startAt>480000)fail();
 return p;
}
const execution=p=>hash([PURPOSE,p]);

/** Pure signer. The native QA issuer must independently validate and retain the
 * original control and physical alarm before asking the named canary to sign. */
export function signFiniteReviewPreparation(context,secret,issuedAt){
 const p=readFiniteReviewPreparationContext(context),executionHash=execution(p);
 return signMcpReviewPreparation({context:p,executionHash},secret,issuedAt);
}

function configuredAdmission(env){
 const raw=env?.AFW_DOSSIER_FINITE_REVIEW_POLICY;
 if(typeof raw!=='string'||Buffer.byteLength(raw)>2048)return null;
 const parsed=JSON.parse(raw);
 if(parsed?.purpose!==ADMISSION)return null;
 const p=fields(parsed,['purpose','sourceRevision','qaActorId','canaryActorId']);
 if(!hex(p.sourceRevision,40)||!hex(p.qaActorId)||!hex(p.canaryActorId)||p.qaActorId===p.canaryActorId)fail();
 return p;
}

export function usesPreparedFiniteDossierReview(env){
 return configuredAdmission(env)!==null;
}

function admittedReceiver(env,now){
 const settings=['AFW_DOSSIER_FINITE_REVIEW_POLICY','AFW_DOSSIER_PROJECT_REFS','AFW_DOSSIER_FINITE_CALLBACK_SECRET',
  'AFW_OPERATIONS_WINDOW_EXPIRES_AT','AFW_OPERATIONS_ACCESS_TEAM_DOMAIN','AFW_OPERATIONS_CONSUMER_AUDIENCE',
  'AFW_OPERATIONS_CONSUMER_CLIENT_ID'];
 const values=settings.map(key=>env[key]);
 const flags=['AFW_OPERATIONS_CONSUMER_ENABLED','AFW_DOSSIER_SUPERVISION_ENABLED','AFW_DOSSIER_FINITE_REVIEW_ISOLATED',
  'AFW_DOSSIER_FINITE_REVIEW_ENABLED','AFW_DOSSIER_FINITE_CALLBACK_ENABLED'];
 const pin=configuredAdmission(env),projects=enrolledDossierRefs(env),db=env.OPERATIONS_DB,session=db?.withSession;
 if(!pin||projects.length!==1||typeof session!=='function')fail();
 const actorHash=finiteReviewActorHash({teamDomain:values[4],audience:values[5],clientId:values[6]});
 const expiry=Date.parse(values[3]);
 // Validate the configured deadline without requiring it to still be open for receipt reads.
 if(!operationsWindowOpen(env,0))fail();
 let last=now();
 const check=()=>{
  const at=now();
  if(!time(at)||at<last||env.OPERATIONS_DB!==db||db.withSession!==session||
     flags.some(key=>env[key]!=='true')||settings.some((key,i)=>env[key]!==values[i]))fail();
  last=at;return at;
 };
 const authorize=p=>{
  if(p.sourceRevision!==pin.sourceRevision||p.qaActorId!==pin.qaActorId||p.canaryActorId!==pin.canaryActorId||
     p.actorHash!==actorHash||p.projectRef!==projects[0]||p.reviewBefore>expiry)fail();
 };
 check();return {check,authorize,actorHash,secret:values[2],primary:()=>{check();return session.call(db,'first-primary');}};
}

/** Private discovery of the configured reviewer for the exact admitted occurrence scope. */
export function readFiniteDossierPreparationReviewer({env,refs,now=Date.now}){
 try{
  const {check,authorize,actorHash}=admittedReceiver(env,now);
  const scope=fields(refs,['sourceRevision','qaActorId','canaryActorId','projectRef','reviewBefore']);
  if(!time(scope.reviewBefore)||check()>=scope.reviewBefore)return null;
  authorize({...scope,actorHash});
  return {actorHash};
 }catch{return null;}
}

function readRow(row,authorize){
 if(!row)return null;
 const p=readFiniteReviewPreparationContext(JSON.parse(row.context)),executionHash=execution(p);
 authorize(p);
 if(JSON.stringify(p)!==row.context||executionHash!==row.execution_hash||p.intentId!==row.intent_id||
    p.eventId!==row.event_id||p.startAt!==row.start_at||p.readBefore!==row.read_before||
    !time(row.prepared_at)||row.prepared_at<p.startAt||row.prepared_at>=p.prepareBefore)fail();
 return {context:p,receipt:Object.freeze({purpose:RECEIPT,intentId:p.intentId,eventId:p.eventId,controlHash:p.controlHash,
  executionHash,actorHash:p.actorHash,revision:p.revision,preparedAt:row.prepared_at})};
}

export async function prepareFiniteDossierReview({env,value,now=Date.now}){
 try{
  const {check,authorize,secret,primary}=admittedReceiver(env,now);
  const {body,headers:raw}=fields(value,['body','headers']);
  if(typeof body!=='string'||Buffer.byteLength(body)>3072)fail();
  const {context,executionHash}=fields(JSON.parse(body),['context','executionHash']);
  const p=readFiniteReviewPreparationContext(context);
  authorize(p);
  const headers=fields(raw,['Content-Type','webhook-id','webhook-timestamp','webhook-signature','X-MCP-Subscription-Id']);
  const id='prep_'+executionHash,sub='sub_'+executionHash,timestamp=headers['webhook-timestamp'],signedAt=Number(timestamp)*1000;
  const at=check();
  if(executionHash!==execution(p)||body!==JSON.stringify({context:p,executionHash})||headers['Content-Type']!=='application/json'||
     headers['webhook-id']!==id||headers['X-MCP-Subscription-Id']!==sub||
     at<p.startAt||at>=p.prepareBefore||!time(signedAt)||signedAt+999<p.startAt||signedAt>at||at-signedAt>=5000||
     !verifyMcpSignedEnvelope({body,id,subscriptionId:sub,timestamp,signature:headers['webhook-signature'],secret}))fail();
  const db=primary(),read=async()=>{
   const result=readRow(await db.prepare('SELECT * FROM '+table+' WHERE intent_id=?').bind(p.intentId).first(),authorize);
   if(check()>=p.prepareBefore)fail();return result;
  };
  let current=await read();
  if(!current){
   const preparedAt=check();
   if(preparedAt>=p.prepareBefore)fail();
   const inserted=await db.prepare(`INSERT OR IGNORE INTO ${table}
    (intent_id,event_id,execution_hash,context,prepared_at,start_at,read_before)
    SELECT ?,?,?,?,?,?,? WHERE ${primaryTime}>=? AND ${primaryTime}<? AND NOT EXISTS
    (SELECT 1 FROM ${table} WHERE start_at<? AND read_before>?)`)
    .bind(p.intentId,p.eventId,executionHash,JSON.stringify(p),preparedAt,p.startAt,p.readBefore,
     p.startAt,p.prepareBefore,p.readBefore,p.startAt).run();
   if(inserted?.success===false||![0,1].includes(inserted?.meta?.changes)||check()>=p.prepareBefore)fail();
   current=await read();
  }
  return current?.receipt.executionHash===executionHash?current.receipt:null;
 }catch{return null;}
}

/** Reconcile a receiver acknowledgement with the original signed context. */
export function validateFiniteReviewPreparationReceipt(context,value){
 const p=readFiniteReviewPreparationContext(context);
 const r=fields(value,['purpose','intentId','eventId','controlHash','executionHash','actorHash','revision','preparedAt']);
 if(r.purpose!==RECEIPT||r.intentId!==p.intentId||r.eventId!==p.eventId||r.controlHash!==p.controlHash||
    r.executionHash!==execution(p)||r.actorHash!==p.actorHash||r.revision!==p.revision||
    !time(r.preparedAt)||r.preparedAt<p.startAt||r.preparedAt>=p.prepareBefore)fail();
 return r;
}

/** The subscription gate needs a fresh first-primary read of its exact ACK. */
export async function readFiniteDossierPreparationAck({env,refs,now=Date.now}){
 try{
  const x=fields(refs,['eventId','controlHash']);
  if(!hex(x.eventId)||!hex(x.controlHash))return null;
  const {check,authorize,primary}=admittedReceiver(env,now);
  const found=readRow(await primary().prepare('SELECT * FROM '+table+' WHERE event_id=?').bind(x.eventId).first(),authorize);
  const at=check();
  if(!found||found.context.controlHash!==x.controlHash||at<found.receipt.preparedAt||at>=found.context.reviewBefore)return null;
  return found.receipt;
 }catch{return null;}
}

/** GET-only scope for the same isolated receiver. The read window survives
 * work expiry only to let the original observer read a retained receipt. */
export async function readPreparedFiniteDossierReview({env,now=Date.now,receiptRead=false}){
 const {check,authorize,primary}=admittedReceiver(env,now),at=check();
 const rows=await primary().prepare('SELECT * FROM '+table+' WHERE start_at<=? AND read_before>? LIMIT 2').bind(at,at).all();
 if(rows?.success===false||!Array.isArray(rows?.results)||rows.results.length>1)fail();
 const current=readRow(rows.results[0],authorize),readAt=check();
 if(!current||current.receipt.preparedAt>readAt||readAt>=current.context[receiptRead?'readBefore':'reviewBefore'])return null;
 const {eventId,projectRef,controlHash,actorHash,revision,startAt,reviewBefore,readBefore}=current.context;
 return Object.freeze({eventId,projectRef,controlHash,actorHash,revision,startAt,reviewBefore,readBefore,
  preparedAt:current.receipt.preparedAt,executionHash:current.receipt.executionHash});
}
