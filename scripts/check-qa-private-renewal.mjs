// No provider credentials or R2 input. Do not emit even a partial profile.
import {finiteInitialCustodyAt,privateQaExtension} from '../lib/mcp-qa-finite-initial-custody-profile.mjs';
import {finiteGhaCustody} from '../lib/mcp-qa-finite-custody.mjs';
import {compileFiniteNativeStaging} from './build-finite-native-package.mjs';

try{
 const at=Date.now(),current=finiteInitialCustodyAt(at),controller=finiteGhaCustody();
 if(!privateQaExtension||Object.hasOwn(process.env,'AFW_QA_PRIVATE_RENEWAL')||
    finiteInitialCustodyAt(privateQaExtension.history.endAt-1).reader.id!==privateQaExtension.history.reader.id||
    current.endAt-at<=1080000||controller.expiresAt!==current.endAt||
    current.reader.id!==privateQaExtension.profile.reader.id||
    current.publisher.id!==privateQaExtension.profile.publisher.id||
    controller.id!==privateQaExtension.controller)throw Error();
 const staged=await compileFiniteNativeStaging({cwd:process.cwd(),sourceRevision:process.env.GITHUB_SHA});
 if(staged.completePackage!==false||staged.operationalReadiness!==false||
    finiteInitialCustodyAt(Date.now())!==current||current.endAt-Date.now()<=1080000)throw Error();
 console.log('Private QA input and isolated compiler projections verified');
}catch{
 console.error('Private QA check unavailable');
 process.exitCode=1;
}
