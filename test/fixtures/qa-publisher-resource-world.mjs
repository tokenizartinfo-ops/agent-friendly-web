import {createHash} from 'node:crypto';
import {QA_PUBLISHER_RECEIVER_PIN} from '../../lib/mcp-qa-first-publisher-resource-pins.mjs';
import {AFW_FIXED_WORKFLOWS} from '../../lib/mcp-fixed-terminal-workflows.mjs';
export function qaPublisherResourceWorld(){
 const bytes=Buffer.from("throw new Error('PINNED_RECEIVER_MUST_NOT_EXECUTE');\nexport class FiniteDossierReviews {}\nexport default {};\n");
 const pin={...QA_PUBLISHER_RECEIVER_PIN,module:{name:'index.mjs',bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}};
 const version={id:pin.versionId,main_module:'index.mjs',urls:[],exports:{},modules:[{name:'index.mjs',content_type:'application/javascript+module',content_base64:bytes.toString('base64')}],bindings:['AFW_OPERATIONS_CONSUMER_ENABLED','AFW_DOSSIER_FINITE_REVIEW_ENABLED','AFW_DOSSIER_SUPERVISION_ENABLED','AFW_DOSSIER_FINITE_CALLBACK_ENABLED'].map(name=>({name,type:'plain_text',text:'false'}))};
 const spec=AFW_FIXED_WORKFLOWS[1],requests=[],state={mode:'normal',reads:0};
 const read=async(path,query)=>{
  requests.push({path,query});state.reads++;let value,info;
  if(path==='/workers/scripts/'+pin.name+'/deployments')value={deployments:[{id:pin.deploymentId,strategy:'percentage',versions:[{version_id:pin.versionId,percentage:100}]}]};
  else if(path==='/workers/workers/'+pin.name+'/versions/'+pin.versionId)value=structuredClone(version);
  else if(path==='/workers/scripts/'+pin.name+'/schedules')value={schedules:[]};
  else if(path==='/workers/scripts/'+pin.name+'/tails')value=[];
  else if(path==='/workers/scripts/'+pin.name+'/subdomain')value={enabled:false,previews_enabled:false};
  else if(path==='/workflows/'+spec.name)value={id:spec.id,name:spec.name,script_name:spec.script,class_name:spec.className,script_deleted:false,schedules:[]};
  else if(path==='/workflows/'+spec.name+'/instances'){value=[];info={per_page:100,count:0,total_count:0};}
  else throw Error('SYN unexpected resource path');
  const mode=state.mode;
  if(path.endsWith('/deployments')&&mode==='receiver-pointer')value.deployments[0].versions[0].version_id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  if(path.includes('/versions/')){
   if(mode==='receiver-env'){value.env=Object.fromEntries(value.bindings.map(({name,...b})=>[name,b]));value.env.AFW_DOSSIER_FINITE_REVIEW_ENABLED.text='true';}
   if(mode==='receiver-export')value.exports={AnotherEntrypoint:{type:'worker'}};
   if(mode==='receiver-module')value.modules[0].content_base64=Buffer.alloc(bytes.length,32).toString('base64');
   if(mode==='receiver-active')value.bindings[1].text='true';
   if(mode==='receiver-window')value.bindings.push({name:'AFW_OPERATIONS_WINDOW_EXPIRES_AT',type:'plain_text',text:new Date(Date.now()+60000).toISOString()});
  }
  if(path==='/workflows/'+spec.name){if(mode==='workflow-script')value.script_name='another-worker';if(mode==='workflow-class')value.class_name='AnotherWorkflow';if(mode==='workflow-id')value.id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';}
  if(path.endsWith('/instances')&&['workflow-active','workflow-terminal','workflow-hidden'].includes(mode)){
   if(mode!=='workflow-hidden')value=[{id:'SYN-instance',workflow_id:spec.id,status:mode==='workflow-active'?'running':'complete'}];
   info={per_page:100,count:value.length,total_count:1};
  }
  if(path.endsWith('/tails')&&mode==='receiver-tail')value=[{id:'SYN-tail'}];
  return {value,info};
 };
 return {pin,version,read,state,requests};
}
