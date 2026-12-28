import {englishProfessionalDefaultHair} from './english-auto-hair.js';
import {SOURCE_ORIGINAL_HAIR_ID} from './source-original-hair.js';
import {ENGLISH_FEMALE_HAIR_CATALOG,englishFemaleHairInstruction} from './english-female-hair-catalog.js';
import {ENGLISH_MALE_HAIR_CATALOG,RETIRED_ENGLISH_MALE_HAIR_CATALOG,englishMaleHairInstruction} from './english-male-hair-catalog.js';
// Current hairstyle choices; reference PNGs are never replaced by face previews.
export const PRODUCTION_HAIR_CATALOG=[
 {"id":"seedream-100","gender":"female","name":"รวบผมแสกกลาง","file":"100.png","src":"/assets/seedream-hairstyles/previews/100.webp","nativeFemaleGuide":true,"referenceSha256":"6729c0c4122573d5583d8b216d6e70614b1516f97cef56eea52c9f7206e9c354"},
 {"id":"seedream-101","gender":"female","name":"รวบผมแสกข้าง","file":"101.png","src":"/assets/seedream-hairstyles/previews/101.webp","nativeFemaleGuide":true,"referenceSha256":"3427cf7a44698efe73069a59861b816d348809df405a60f8eb07dee3e0ef448b"},
 {"id":"seedream-102","gender":"female","name":"ถักเปียคาดศีรษะ","file":"102.png","src":"/assets/seedream-hairstyles/previews/102.webp","nativeFemaleGuide":true,"referenceSha256":"5d270f1431b07fb5ba117fdc3f53650a66d3447635c9b4bdc7af70dde5795d43"},
 {"id":"seedream-103","gender":"female","name":"ผมยาวตรงแสกข้าง","file":"103.png","src":"/assets/seedream-hairstyles/previews/103.webp","nativeFemaleGuide":true,"referenceSha256":"5ceefafebdbb32310106b2ca3e5eadfe411704477cabf46e2102e8de722cc328"},
 {id:'seedream-80',gender:'female',name:'ผมยาวแสกกลางใหม่',file:'80.png',src:'/assets/seedream-hairstyles/previews/80.webp'},
 {id:'seedream-81',gender:'female',name:'ผมสั้นรวบเรียบใหม่',file:'81.png',src:'/assets/seedream-hairstyles/previews/81.webp'},
 {"id": "thai-male-auto", "gender": "male", "hidden": true, "name": "ผมชายอัตโนมัติ", "promptOnly": true, "autoHair": "english-male", "src": "/assets/seedream-hairstyles/previews/thai-male-auto-formal.webp"},
 {"id": "seedream-40", "gender": "female", "name": "ทรงผมหญิง 1", "file": "40.png", "src": "/assets/seedream-hairstyles/previews/40.webp"},
 {"id": "seedream-79", "gender": "female", "name": "ผมรวบเรียบ", "file": "79.png", "src": "/assets/seedream-hairstyles/previews/79.webp"},
 {"id": "seedream-42", "gender": "female", "name": "ทรงผมหญิง 3", "file": "42.png", "src": "/assets/seedream-hairstyles/previews/42.webp"},
 {"id": "seedream-43", "gender": "female", "name": "ทรงผมหญิง 4", "file": "43.png", "src": "/assets/seedream-hairstyles/previews/43.webp"},
 {"id": "seedream-07", "gender": "female", "hidden": true, "name": "ทรงผม 7", "file": "7.png", "src": "/assets/seedream-hairstyles/previews/7.webp"},
 {"id": "seedream-14", "gender": "female", "name": "ทรงผม 14", "file": "14.png", "src": "/assets/seedream-hairstyles/previews/14.webp"},
 {"id": "seedream-03", "gender": "female", "name": "ทรงผม 3", "file": "3.png", "src": "/assets/seedream-hairstyles/previews/3.webp"},
 {"id": "seedream-05", "gender": "female", "name": "ทรงผม 5", "file": "5.png", "src": "/assets/seedream-hairstyles/previews/5.webp"},
 {"id": "seedream-15", "gender": "female", "name": "ทรงผม 15", "file": "15.png", "src": "/assets/seedream-hairstyles/previews/15.webp"},
 {"id": "seedream-16", "gender": "female", "name": "ทรงผม 16", "file": "16.png", "src": "/assets/seedream-hairstyles/previews/16.webp"},
 {"id": "seedream-18", "gender": "female", "hidden": true, "name": "ทรงผม 18", "file": "18.png", "src": "/assets/seedream-hairstyles/previews/18.webp"},
 {"id": "seedream-20", "gender": "female", "name": "ทรงผม 20", "file": "20.png", "src": "/assets/seedream-hairstyles/previews/20.webp"},
 {"id": "seedream-10", "gender": "female", "name": "ทรงผม 10", "file": "10.png", "src": "/assets/seedream-hairstyles/previews/10.webp"},
 {"id": "seedream-02", "gender": "female", "name": "ทรงผม 2", "file": "2.png", "src": "/assets/seedream-hairstyles/previews/2.webp"},
 {"id": "seedream-04", "gender": "female", "name": "ทรงผม 4", "file": "4.png", "src": "/assets/seedream-hairstyles/previews/4.webp"},
 {"id": "seedream-06", "gender": "female", "name": "ทรงผม 6", "file": "6.png", "src": "/assets/seedream-hairstyles/previews/6.webp"},
 {"id": "seedream-23", "gender": "female", "name": "ทรงผม 23", "file": "23.png", "src": "/assets/seedream-hairstyles/previews/23.webp"},
 {"id": "seedream-24", "gender": "female", "name": "ทรงผม 24", "file": "24.png", "src": "/assets/seedream-hairstyles/previews/24.webp"},
 {"id": "seedream-39", "gender": "female", "name": "ทรงผม 39", "file": "39.png", "src": "/assets/seedream-hairstyles/previews/39.webp"},
 ...ENGLISH_FEMALE_HAIR_CATALOG,
 ...RETIRED_ENGLISH_MALE_HAIR_CATALOG,
 ...ENGLISH_MALE_HAIR_CATALOG
];
export const FREE_PNG_HAIR_CATALOG=[21,25,26].map(number=>({id:'hair-'+number,gender:'female',name:'ทรงผม '+number,file:'hair-'+number+'.png',referenceDirectory:'hair',src:'/assets/hairstyle-previews/hair-'+number+'.png'}));
export function productionHair(id){return PRODUCTION_HAIR_CATALOG.find(item=>item.id===id)||FREE_PNG_HAIR_CATALOG.find(item=>item.id===id)||null}

// Trial eligibility is catalog-wide; the shared daily reservation controls the count.
export function isTrialHairAllowed(id){return !id||id==='original'||id===SOURCE_ORIGINAL_HAIR_ID||Boolean(productionHair(id))}



// Increment when generated style semantics change; old successful results must not
// be reused under a newly selected silhouette policy.
// Thai first-generation defaults: use the first of the three selectable free cuts.
// Retired non-selectable references are removed; saved completed pixels remain in work history.
export const THAI_FREE_FEMALE_HAIR_IDS=Object.freeze(['seedream-80','seedream-81','seedream-79','seedream-14']);
export const THAI_FREE_MALE_HAIR_IDS=Object.freeze(['seedream-33','seedream-34']);
export const FIRST_GENERATION_FEMALE_HAIR=THAI_FREE_FEMALE_HAIR_IDS[0];
export function firstGenerationHairFor(gender,thaiMale=false){return gender==='female'?FIRST_GENERATION_FEMALE_HAIR:gender==='male'&&thaiMale?THAI_FREE_MALE_HAIR_IDS[0]:''}

export const HAIR_DESIGN_VERSION='selected-silhouette-v29-face-only-compact-source';
export const MALE_BUZZ_CUT_ID='seedream-37';
export const MALE_CREW_CUT_ID='seedream-200';
export function maleHairPolicyVersion(id){
 if(id===MALE_BUZZ_CUT_ID)return HAIR_DESIGN_VERSION+'-buzz-cut-v1';
 if(id===MALE_CREW_CUT_ID)return HAIR_DESIGN_VERSION+'-crew-cut-v1';
 return HAIR_DESIGN_VERSION;
}
const compact={
 "seedream-100":["gathered","compact centre-parted gathered hairstyle; preserve the selected reference silhouette and exact part"],
 "seedream-101":["gathered","compact side-parted gathered hairstyle; preserve the selected reference silhouette and exact part"],
 "seedream-102":["gathered","braided crown hairstyle gathered close to the scalp; preserve the exact braid arrangement and silhouette"],
 'seedream-81':['gathered','sleek dark hair with a soft near-centre side part, smooth compact crown, sides swept behind the ears and fully gathered out of view; no hanging hair, fringe or visible bun'],
 'seedream-79':['gathered','sleek near-centre side part with the exact gentle diagonal crown sweep, dark hair lying close to the scalp and fully gathered invisibly behind the head, open forehead, clear ears and completely bare neck; no braids, fringe, visible bun, ponytail or hanging lengths'],
 'seedream-40':['gathered','sleek centre-parted hair swept close to the scalp, ends tucked invisibly behind the skull above the nape with no neck bun, open forehead, clean visible ears and no hanging rear lengths'],
 'seedream-36':['short','textured centre-parted male haircut with a soft M-shaped forehead opening, integrated short curtain fringe, naturally layered top and short tapered sides; retain the actual reference parting and fringe'],
 'seedream-37':['short','very short uniform male buzz cut close to the skull, fine dark stubble across the top, smoothly short tapered sides and a natural softly squared front hairline; no parting, long top or forehead fringe'],
 'seedream-05':['bob','sleek centre-parted short bob ending at the jaw'],
 'seedream-09':['gathered','fully gathered braided crown updo; no loose side or back lengths'],
 'seedream-10':['bob','side-parted rounded jaw-length bob'],
 'seedream-12':['short','compact side-swept pixie with short tapered sides and nape'],
 'seedream-13':['gathered','fully gathered braided updo, open forehead and clean neck'],
 'seedream-20':['gathered','compact centre-parted hairstyle lying close to the scalp; clean temples and ears, no loose temple pieces, no visible bun and no hanging back curtain'],
 'seedream-22':['short','neck-length layered shag with centre-parted fringe; no extensions below its short ends'],
 'seedream-24':['bob','short textured chin-length bob with a light fringe'],
};
const longDesigns={
 'seedream-103':"long straight side-parted hair; preserve the exact part and straight lengths shown in the reference",
 'seedream-80':'long straight dark hair with a centre part, smooth crown and full rear lengths behind the shoulders, matching the exact selected reference ends',
 "seedream-42": "sleek straight dark hair with a precise centre part, a low compact crown, sides tucked behind both visible ears and long smooth rear panels ending at the exact reference length; no forehead fringe or added volume",
 "seedream-43": "straight dark brown hair with a slightly off-centre side part and a gentle diagonal crown sweep, both ears visible with sides tucked behind them, smooth rear panels and the exact inward-tapered reference ends; no forehead fringe or added volume",
 "seedream-38": "long smooth straight dark brown hair, precise middle part, broad softly swept crown and upper sides, open forehead, fuller side panels with ears partly visible and softly tapered inward-curving lower ends; match Image 2 exactly without extra volume",
 "seedream-39": "sleek straight medium-long dark brown hair, slightly off-centre part, low compact crown, both ears visible with sides tucked behind them, clean shoulder-length angled ends and no fringe; match Image 2 exactly",

 "seedream-03": "straight medium-long hair, centre part, smooth side lengths with inward-curved ends",
 "seedream-07": "long straight dark-brown hair with a near-centre part, low natural crown, fine separated curtain wisps following BOTH forehead sides toward the outer brows, ears visible behind the side sections, and gently flared shoulder-side ends; preserve those reference forehead pieces instead of sweeping the entire forehead clean",
 "seedream-08": "long straight hair with a side part and diagonal upper sweep",
 "seedream-11": "long straight hair with a side part and smooth upper sweep",
 "seedream-14": "long straight hair with a centre part and smooth crown",
 "seedream-17": "long straight hair with a side part and softly swept crown",
 "seedream-25": "long sleek straight hair with a centre part and open forehead",
 "seedream-15": "centre-parted half-up hairstyle with swept-back upper sides and loose long rear lengths",
 "seedream-16": "centre-parted half-up hairstyle with braided upper side detail and loose long rear lengths",
 "seedream-18": "centre-parted braided half-up hairstyle with long loose rear lengths",
 "seedream-26": "half-up swept-back upper sides with long loose rear lengths; no added top bun",
 "seedream-02": "long wavy hair with a full straight forehead fringe",
 "seedream-04": "straight medium-long hair with a full straight forehead fringe",
 "seedream-06": "long wavy hair with a centre-parted curtain fringe",
 "seedream-21": "straight shoulder-length hair with a full straight forehead fringe",
 "seedream-23": "long straight hair with a light centre-parted curtain fringe"
};
export function selectedHairDesign(selected){
 if(!selected?.id)return null;
 if(selected.interfaceLanguage==='en'||selected.sharedMale)return {kind:selected.kind,description:selected.description};
 const freeDesigns={'hair-21':['gathered','smooth side-parted hair gathered close to the head'],'hair-25':['short','short side-swept pixie with the same fringe and silhouette as the reference'],'hair-26':['gathered','centre-parted hair with a flat braid across the crown, gathered close to the head']};
 const pair=compact[selected.id]||freeDesigns[selected.id];
 return pair?{kind:pair[0],description:pair[1],...(selected.id==='seedream-20'?{faceFraming:true}:{})}:{kind:selected.gender==='male'?'short':'long',description:longDesigns[selected.id]||'the exact parting, fringe, texture, silhouette and cut length in Image 2'};
}
export function selectedHairInstruction(selected){
 if(selected?.autoHair==='english-male')return englishProfessionalDefaultHair('male');
 if(selected?.promptOnly){
  const design=selectedHairDesign(selected);
  if(!design)return '';
  return `STANDARD FEMALE HAIR ${selected.id}: The selected built-in text preset is the ONLY hairstyle design authority; NO other model/hairstyle reference photo is supplied. SPECIFIC DESIGN: ${design.description}. Use the customer's original upload as the sole source of face, real skull, forehead, natural hairline, ears, jaw and identity. Replace only the old hairstyle with this precise standard style in the existing single AI generation.
LOW HEAD HEIGHT: Crown lies close to the original skull at its native height, with natural fine hair strands and modest volume. Do not raise the crown, inflate the top, add a quiff, bouffant, backcombing, wig dome, topknot, bun or extra scalp height. Never change head-to-neck or face proportions, original eye/ear positions, forehead size, expression or face geometry.
CENTRE PART + BALANCED FRAMING: Align the part to the original face midline, with similar scalp hair coverage at the left/right temples and no loose cheek/ear strands. Hair styling is symmetrical, NOT facial retouching: preserve the person's own natural asymmetrical facial features, eyes, nose, lips, ears, jaw/chin and true hairline without mirroring or reshaping. Keep BOTH ears open, with no new earrings or strands crossing the face.
${design.kind==='gathered'?'Collect every length invisibly at the back of the head above the nape; leave both neck sides completely free of hair, no visible low bun, tail or dark side patches.':'Keep the connected long hair BEHIND the shoulders and away from shirt, suit, collar and chest; no front drapes or extra invented sections.'} Keep the original face, makeup/Natural choice, skin, neck geometry, background, outfit and framing intact. No face transfer from any catalogue thumbnail, no new processing stage and no second AI request.`;
 }
 if(selected?.interfaceLanguage==='en'&&selected.gender==='male')return englishMaleHairInstruction(selected);
 if(selected?.interfaceLanguage==='en')return englishFemaleHairInstruction(selected);
 const design=selectedHairDesign(selected);if(!design)return '';
 const extent=design.kind==='gathered'
  ?'Keep the compact reference hair close to the scalp. Gathered ends stay fully hidden against the rear skull above the nape: NEVER a visible low bun, side-neck bulge, rear knot, or hair ball at neck level; keep the natural crown silhouette, with no topknot. Keep the neck silhouette clear. NO loose long hair, straight hanging panels, ponytail extensions or curtains behind either ear, jaw, neck or shoulder. Do not interpret a transparent cutout as missing long hair to complete.'
  :design.kind==='short'||design.kind==='bob'
  ?'The selected SHORT cut ends at the exact anatomical level shown in Image 2. Preserve its bob/pixie/shag shape and intended forehead fringe. Never convert a short haircut into an updo. NO additional rear curtain, mullet, long tail, ponytail or shoulder/back extensions beyond those reference ends. A short bob must stay a short bob when tucked behind the ears; never extend it to reach the shoulders.'
  :'Only the long sections actually present in Image 2 may hang behind the ears/neck; never blend source hair or invent extra length. Trim only excess beyond the upper-armpit maximum.';
 return `SELECTED HAIRSTYLE ${selected.id} — ${design.description}. Image 2 is the ONLY hairstyle design authority. This is a fresh replacement from the original uploaded person, never a continuation, blend or variation of any previously generated hairstyle. Match the selected parting, actual forehead fringe, braid structure, texture and cut silhouette together; do not substitute a generic neat hairstyle. Image 2 is a complete hairstyle design, not just a crown overlay. Its transparent regions are intentional absence of hair, not instructions to preserve Image 1 hair there. Replace ALL source scalp hair, including old lengths behind the ears and beside the neck, with this single selected design. ${extent} ${design.kind!=='long'?'NO TOP BUN OR EAR LOCKS: Do not generate any topknot, top bun, high bun, protruding rear bun, piled coil, hair ball or raised knot above the natural skull silhouette. Keep any reference braid flat against the scalp; a braided crown is not a bun. No hanging temple tendrils, curled ear wisps, separate face-framing strands, dangling locks in front of or behind either ear, or thin tails beside the cheeks/neck. Keep both ear attachments and temples clean, with hair integrated into the main selected silhouette. Remove these unwanted additions even if present in Image 1 or the reference. Preserve actual forehead bangs and the continuous bob/shag edge; do not cut rectangular gaps into the side hair, reshape ears or alter the face.':''} Background replaces removed hair outside the unchanged face/ears/neck; reconstruct only newly exposed anatomy naturally. Preserve the original face, ears, jaw, chin, skin and head size. The selected cut length has priority over all generic rear-hair or maximum-length wording. Before finishing inspect both neck sides: no obsolete source hair or invented extensions. Never add volume.`;
}
export function selectedHairPlacement(selected){
 const design=selectedHairDesign(selected);
 if(design&&design.kind!=='long')return `SHORT / GATHERED HAIR PLACEMENT: ${selectedHairInstruction(selected)} Behind-the-ears placement never authorizes extra hair below the selected cut. For short or gathered cuts, keep the entire under-ear and neck-side space hair-free; no preserved tip or sideburn may extend into it. For a bob retain its actual continuous edge without an extra rear layer. Keep the front neck and clavicles clear.`;
 return 'REAR PLACEMENT FOR EXISTING LENGTHS ONLY: Keep only the selected hairstyle lengths (or the original length when no new hairstyle is selected). Move front-draped long sections behind the ears and behind the neck/shoulders without lengthening them. Keep the neck and clavicles unobstructed, preserve crown/fringe and the actual cut length, and never invent extra strands or a rear curtain. The upper-armpit level is a maximum for already-long hair, never a target length.';
}



// Restore the existing full AI catalogue; local free hairstyles stay client-side.
export const DOWNLOAD_HAIR_IDS=new Set([...PRODUCTION_HAIR_CATALOG,...FREE_PNG_HAIR_CATALOG].map(h=>h.id));
export function downloadHairAllowed(id){return !id||id==='original'||id===SOURCE_ORIGINAL_HAIR_ID||DOWNLOAD_HAIR_IDS.has(id)}



