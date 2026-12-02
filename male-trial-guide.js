import {createExperimentalMaleGuide} from './male-lab-forehead-guide.js';
import {MALE_GUIDE_REVISION} from './male-lab-contract.js';
import {fitMaleLandmarkHair} from './male-trial-landmark-fit.js';

// BYOK male lab only. Production keeps its approved hair placement.
export const MALE_TRIAL_GUIDE_REVISION=MALE_GUIDE_REVISION+'-lab-landmark-fit-v5';
export const createMaleTrialGuide=options=>createExperimentalMaleGuide(options,{
 hairScale:1,hairDownOffset:.142,fillNeck:false,
 hairFitter:async(...args)=>{const layer=await fitMaleLandmarkHair(...args);options.onHairFit?.(layer.fitReport);return layer;}
});
