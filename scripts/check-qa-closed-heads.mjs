// Compare two GET /deployments?per_page=1 snapshots against this checkout.
// Input: a JSON array of two objects, each keyed by the four Worker names.
// Values are the corresponding response.result objects. No token or API call.
// Run before requesting custody, then let the native observation verify again.
import {pathToFileURL} from 'node:url';
import {QA_CLOUD_CLOSED_PINS as pins} from '../lib/mcp-qa-cloud-runtime-pins.mjs';

import {QA_PUBLISHER_RECEIVER_PIN as receiver} from '../lib/mcp-qa-first-publisher-resource-pins.mjs';

const roles={qa:pins.qaClosed,canary:pins.canary,operator:pins.operator,
 receiver:{name:receiver.name,id:receiver.versionId,deploymentId:receiver.deploymentId}};
const uuid=v=>typeof v==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(v);
const result=(reason,role=null)=>Object.freeze({matched:reason==='matched',reason,role,
 authorizesEffects:false,operationalReadiness:false});

export function checkQaClosedHeads(input){
 if(!Array.isArray(input)||input.length!==2)return result('missing_pair');
 const seen={};
 for(const frame of input){
  if(!frame||typeof frame!=='object'||Array.isArray(frame)||Object.keys(frame).length!==Object.keys(roles).length)return result('invalid_snapshot');
  for(const [role,pin] of Object.entries(roles)){
   if(!Object.hasOwn(frame,pin.name))return result('missing_worker',role);
   const rows=frame[pin.name]?.deployments,d=rows?.[0],v=d?.versions?.[0];
   if(!Array.isArray(rows)||rows.length!==1||!uuid(d?.id)||d.strategy!=='percentage'||
      !Array.isArray(d.versions)||d.versions.length!==1||v?.percentage!==100||!uuid(v.version_id))return result('invalid_head',role);
   if(v.version_id!==pin.id)return result('version_mismatch',role);
   if((role==='receiver'||pin.deploymentId)&&d.id!==pin.deploymentId)return result('deployment_mismatch',role);
   if(seen[role]&&seen[role]!==d.id)return result('deployment_changed',role);
   seen[role]=d.id;
  }
 }
 return result('matched');
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 let answer;
 try{
  const parts=[];let length=0;
  for await(const part of process.stdin){
   length+=part.length;
   if(length>65536)throw Error();
   parts.push(part);
  }
  answer=checkQaClosedHeads(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(parts))));
 }catch{answer=result('invalid_input');}
 console.log(JSON.stringify(answer));
 if(!answer.matched)process.exitCode=1;
}
