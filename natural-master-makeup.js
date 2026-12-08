import {thaiPortraitSkinInstruction} from './thai-portrait-polish.js';
import {thaiSoftEyeMakeupInstruction} from './thai-soft-eye-makeup.js';
import {usesThaiBodyGeometry} from './thai-body-geometry-policy.js';
import {createAiMakeupVariant} from './ai-portrait-makeup.js';
import {requestRunwayCompositePortrait} from './runway-composite-provider.js';
import {isEnglishBodyPortrait} from './male-portrait-prompt.js';
import {usesEnglishStudioFinish} from './english-studio-finish-policy.js';
import {isEnglishHeadPortrait} from './english-head-portrait.js';
import {isEnglishTemplateBody} from './english-template-body-policy.js';

// The original studio makeup is a SECOND IMAGE EDIT on the approved Natural
// image, not a joint hair+makeup generation prompted from the untouched upload.
// Reusing the existing Natural AI pixels makes a Natural -> Makeup switch only
// ONE additional provider request and preserves the original complexion,
// hairstyle, framing and garment. Its Makeup appearance uses the same canonical
// finish as a direct Makeup request, while the approved Natural pixels remain
// the conditioning image and completed stored alternates remain reusable.
export {NATURAL_MASTER_MAKEUP_VERSION} from './female-single-finish-policy.js';
export const shouldUseNaturalMasterMakeup=(fields,finish)=>
 fields?.portraitMode==='female'&&fields?.femaleFinishSingleVersion==='female-single-finish-v1'&&
 fields?.femaleEyeStyle==='natural'&&finish==='makeup';

export async function generateMakeupFromCompletedNatural({natural,fields,key,requestPortrait=requestRunwayCompositePortrait}){
 if(!shouldUseNaturalMasterMakeup(fields,'makeup')||!Buffer.isBuffer(natural)||natural.length===0)throw Error('Natural master is unavailable for AI makeup');
 const english=usesEnglishStudioFinish(fields)||isEnglishHeadPortrait(fields)||isEnglishBodyPortrait(fields);
 const headOnly=english&&isEnglishHeadPortrait(fields);
 const templateBody=english&&isEnglishTemplateBody(fields);
 return createAiMakeupVariant(natural,{
  key,requestPortrait:options=>requestPortrait({...options,...(usesThaiBodyGeometry(fields)?{singleAttempt:true}:{}),prompt:options.prompt+thaiPortraitSkinInstruction({...fields,femaleEyeStyle:'makeup'})+thaiSoftEyeMakeupInstruction({...fields,femaleEyeStyle:'makeup'})}),
  preserveOutfit:english&&!headOnly,
  englishReferenceFinish:english&&!headOnly&&!templateBody,
  englishHeadFinish:headOnly,
  englishTemplateFinish:templateBody
 });
}
