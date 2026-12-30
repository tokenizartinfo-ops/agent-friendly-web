// Only protected Node steps receive the record. The QA compiler replaces this
// whole module with the verified projection. Workers never select environment data.
import receipt from '../scripts/mcp-qa-finite-custody-receipt.json' with {type:'json'};
import {loadPrivatePair} from './mcp-qa-private-renewal.mjs';

const approvedDigest='307d853abcd9d97f297921d726954a98a616d511204ca1476ad3b11a098568a2';
const nextDigest='6ab9439a04107b8f58902a035e15b674dcd1b4d315ec28553c66a2baefec0faf';
export function privateExtension(profiles){
 const env=globalThis.process?.env;
 if(!env||!Object.hasOwn(env,'AFW_QA_PRIVATE_RENEWAL'))return null;
 const text=env.AFW_QA_PRIVATE_RENEWAL;
 delete env.AFW_QA_PRIVATE_RENEWAL;
 if(env.GITHUB_ACTIONS!=='true'||env.GITHUB_REPOSITORY!=='tokenizartinfo-ops/agent-friendly-web'||
    env.GITHUB_REPOSITORY_ID!=='1347578006'||env.GITHUB_ACTOR_ID!=='290715446'||
    env.GITHUB_REF!=='refs/heads/main'||env.GITHUB_RUN_ATTEMPT!=='1'||
    !['workflow_dispatch','issue_comment'].includes(env.GITHUB_EVENT_NAME))throw Error('Unexpected QA context');
 const pair=text?.split('|');
 if(pair?.length!==2)throw Error('Incomplete QA context');
 return loadPrivatePair(pair[0],pair[1],[approvedDigest,nextDigest],{receipt,profiles});
}
