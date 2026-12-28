export const FEMALE_GUIDE_HEAD_MULTIPLIER=1.00611504*1.03;
export const FEMALE_GUIDE_NECK_RISE=.02;
export const FEMALE_ADAPTIVE_HAIR_FIT='adaptive-long-v1';
export const FEMALE_GUIDE_LAYER_REVISION='ear-level-hair-v1';
export const FEMALE_CALIBRATED_GUIDE_REVISION='lab-source-ear-skin-v8';
export const FEMALE_CALIBRATED_GUIDE_OPTIONS=Object.freeze({labAdaptiveRegistration:true,alignUpperCollar:true,excludeSourceHair:true});
export const FEMALE_NAVY_BUTTON_UP_TEMPLATE='/assets/job-uniforms/female-job-navy-blazer-white-button-up.png';
export const FEMALE_NAVY_BUTTON_UP_PROPORTIONS={headScale:1.06,neckWidth:1.12};
export const FEMALE_WIDE_ROUND_NECK_TEMPLATES=Object.freeze([
 '/assets/job-uniforms/female-job-light-pink-tweed-pearl-trim.png',
 '/assets/job-uniforms/female-job-dusty-rose-tweed-pearl-buttons.png',
 '/assets/job-uniforms/female-job-ivory-tweed-cream-trim-gold-buttons.png',
 '/assets/job-uniforms/female-job-ivory-tweed-gold-buttons.png',
 '/assets/job-uniforms/female-job-ivory-tweed-burgundy-trim-gold-buttons.webp',
 '/assets/job-uniforms/female-job-powder-blue-knit-peter-pan-collar.webp',
 '/assets/job-uniforms/female-job-taupe-ribbed-round-neck-cardigan.webp',
 '/assets/job-uniforms/female-job-blush-pink-tweed-burgundy-trim.webp',
 '/assets/job-uniforms/female-job-ivory-pleated-round-neck-blouse.webp',
 '/assets/job-uniforms/female-job-rose-pink-tweed-collarless-pockets.webp'
]);
export const FEMALE_WIDE_ROUND_NECK_HEAD_RISE=.10;
export const usesFemaleWideRoundNeckFit=template=>FEMALE_WIDE_ROUND_NECK_TEMPLATES.includes(template);
