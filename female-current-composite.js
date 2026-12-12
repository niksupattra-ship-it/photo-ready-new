import sharp from 'sharp';
import {createFixedFemaleLabBase,fitLabHairBehindFace,fitLabRegisteredHairV2} from './female-lab-fixed-guide.js';
import {fitFemaleTrialNativeHair} from './female-trial-native-hair.js';
import {makeAdaptiveLongHairFitter} from './female-adaptive-long-hair.js';
import {productionHair,selectedHairDesign} from './hairstyle-catalog.js';
import {prepareFemaleFace} from './female-preplaced-face.js';
import {FEMALE_55_LAB_PROMPT,female55LabPayloadFrom} from './female-55-lab-prompt.js';
import {FEMALE_GUIDE_HEAD_MULTIPLIER,FEMALE_GUIDE_NECK_RISE} from './female-guide-settings.js';

// The lab aliases refer to the same assets as the production catalogue IDs.
function femaleGuideHairFitter(hairId,onFit){
 const id=String(hairId??'').replace(/^female-trial-(10[0-3])$/,'seedream-$1');
 const selected=productionHair(id);
 const design=selected?.gender==='female'?selectedHairDesign(selected):null;
 if(id==='upload-long'||design?.kind==='long'){
  return makeAdaptiveLongHairFitter({fringe:/fringe|bangs|wisps/.test(design?.description||''),onFit});
 }
 return fitFemaleTrialNativeHair;
}

// MODNet returns a new raster without the upload's EXIF tag. Align it to
// the same display orientation as the face crop before extracting ear pixels.
export async function prepareFemaleGuideEarSource(person,removeBackground){
 const input=sharp(person);
 const {orientation}=await input.metadata();
 return removeBackground(orientation>1?await input.rotate().png().toBuffer():person);
}

// Shared female guide for production and the two built-in lab pages.
export async function createCurrentFemaleGuide({files,fields},guideHeadMultiplier=FEMALE_GUIDE_HEAD_MULTIPLIER,hairDownOffset=0,hairScaleMultiplier=1,neckRise=FEMALE_GUIDE_NECK_RISE,hairFitter,guideOptions){
 const person=files?.person?.[0]?.buffer,outfit=files?.outfit?.[0]?.buffer,hair=files?.hair?.[0]?.buffer;
 if(!person?.length||!outfit?.length)throw Error('Missing composite references');
 if(guideOptions?.originalHairMask&&(!guideOptions.earSource?.length||hair?.length))throw Error('เตรียมขอบทรงผมเดิมไม่สำเร็จ กรุณาลองใหม่');
 const face=files?.face?.[0]?.buffer||await prepareFemaleFace(person,fields?.femalePreplacedFace);
 const labV2=guideOptions?.labAdaptiveRegistration===true;
 const fitter=labV2?((...args)=>fitLabRegisteredHairV2(...args,guideOptions.onHairFit,fields?.labHairReference,fields?.hairId)):hairFitter??(guideOptions?.matchOutfitHead?fitLabHairBehindFace:femaleGuideHairFitter(fields?.hairId,guideOptions?.onHairFit));
 return createFixedFemaleLabBase(outfit,face,hair||null,fields?.femalePreplacedFace,2,labV2?1:1.045,hairScaleMultiplier,labV2?0:.162,labV2?1:guideHeadMultiplier,labV2?0:hairDownOffset,labV2?0:neckRise,face,fitter,{...guideOptions,labSkinSource:guideOptions?.earSource||(labV2?person:undefined),layerHairAtEars:!guideOptions?.matchOutfitHead,templatePath:fields?.neckOutfitReferencePath,uploadName:files?.outfit?.[0]?.originalname});
}
const fromGuide=female55LabPayloadFrom(()=>{throw Error('Missing complete guide');},FEMALE_55_LAB_PROMPT);
export async function currentFemaleCompositePayload(options,guideOptions){
 const prompt=typeof options.prompt==='string'?options.prompt.replace(/\r\n/g,'\n'):options.prompt;
 if(prompt!==undefined&&prompt!==FEMALE_55_LAB_PROMPT)throw Error('Prompt does not match current 5.5 experiment');
 if(options.files?.guide?.length)return fromGuide(options);
 if(!options.files?.hair?.[0]?.buffer?.length&&!options.originalHairMask?.length)throw Error('Missing selected hair');
 const guide=await createCurrentFemaleGuide(options,undefined,undefined,undefined,undefined,undefined,{...guideOptions,earSource:options.earSource,originalHairMask:options.originalHairMask});
 return fromGuide({files:{guide:[{buffer:guide}]},prompt:FEMALE_55_LAB_PROMPT});
}
