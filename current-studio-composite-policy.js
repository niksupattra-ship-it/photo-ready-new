import {usesFemaleExactPrompt} from './female-portrait-prompt.js';
import {usesMaleLabProcess} from './male-lab-contract.js';
import {isThaiOutfitAi,isThaiOutfitPath} from './thai-outfit-ai-policy.js';

// New AI hair/outfit requests cannot fall through to the retired head-only,
// English multi-reference or single-pass prompt builders. Stored images and
// already accepted jobs are outside this submission guard.
export function requireCurrentStudioComposite(fields={}){
 const relevant=fields.creditKind==='hairstyle'||Boolean(fields.sourceJobId)||isThaiOutfitAi(fields)||fields.portraitComposition==='en-outfit-body-v1';
 if(!relevant)return;
 if(!isThaiOutfitPath(fields.neckOutfitReferencePath)||fields.keepCurrentHair||fields.preserveHairJobId||!(usesFemaleExactPrompt(fields)||usesMaleLabProcess(fields)))throw Error('กรุณารีเฟรชหน้าเว็บและเลือกชุดกับทรงผมจากรายการล่าสุดก่อนสร้างภาพด้วย AI');
}
