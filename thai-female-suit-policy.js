// Shared Thai job-outfit ordering and eligibility: two free choices per gender.
export const THAI_FREE_FEMALE_SUIT_IDS=Object.freeze(['female-job-navy-notch-white-shirt','female-job-navy-white-collar']);
export const THAI_FREE_FEMALE_SUIT_PATHS=Object.freeze(THAI_FREE_FEMALE_SUIT_IDS.map(id=>'/assets/job-uniforms/'+id+'.png'));
export const isThaiPremiumFemaleSuit=template=>typeof template==='string'&&/^\/assets\/job-uniforms\/female[^/]*\.(png|webp)$/.test(template)&&!THAI_FREE_FEMALE_SUIT_PATHS.includes(template);
export function orderThaiFemaleSuits(options){
 const freePaths=[...THAI_FREE_FEMALE_SUIT_PATHS,...THAI_FREE_MALE_SUIT_PATHS];
 const freeRank=option=>{const index=freePaths.indexOf(option.template);return index<0?freePaths.length:index};
 const pickerRank=option=>option.jobPickerOrder??Number.MAX_SAFE_INTEGER;
 return [...options].sort((a,b)=>pickerRank(a)-pickerRank(b)||freeRank(a)-freeRank(b));
}
export const THAI_FREE_MALE_SUIT_PATHS=Object.freeze(['/assets/job-uniforms/male-job-charcoal-patterned-tie.webp','/assets/job-uniforms/male-job-navy-solid-tie.webp']);
export const isThaiPremiumMaleSuit=template=>typeof template==='string'&&/^\/assets\/job-uniforms\/(?:male[^/]*|female-navy-suit-[67])\.(png|webp)$/.test(template)&&!THAI_FREE_MALE_SUIT_PATHS.includes(template);
export const isThaiPremiumJobSuit=template=>isThaiPremiumFemaleSuit(template)||isThaiPremiumMaleSuit(template);
