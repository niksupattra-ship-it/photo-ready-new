import {isThaiOutfitPath} from '../thai-outfit-ai-policy.js';
export function currentGuideOutfit(layers=[],placement,head,requestedTemplate=''){
 const visibleSuits=layers.filter(l=>l.kind==='suit'&&l.templatePath&&l.visible!==false);
 if(requestedTemplate&&visibleSuits.some(l=>l.templatePath===requestedTemplate))return requestedTemplate;
 return visibleSuits.at(-1)?.templatePath||head?.generatedOutfitTemplate||placement?.templatePath||'';
}
export function femaleOutfitGuideRequest({englishFlow,option,head,sourcePhoto,pendingSource=false,aiSetup=false,manualOverride=false}){
 if(englishFlow||!sourcePhoto||pendingSource||aiSetup||manualOverride||!head?.jobId||(head.portraitMode||sourcePhoto.idpromPortraitMode)!=='female'||!isThaiOutfitPath(option?.template)||option.template===head.generatedOutfitTemplate)return null;
 return {template:option.template,portraitMode:'female',hairId:head.hairId||''};
}
