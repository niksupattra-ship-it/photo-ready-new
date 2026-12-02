import {createExperimentalMaleGuide} from './male-lab-forehead-guide.js';
import {MALE_GUIDE_REVISION,MALE_LAB_GUIDE_SCALE} from './male-lab-contract.js';
import {fitMaleLandmarkHair} from './male-trial-landmark-fit.js';

// BYOK male lab only. Production keeps its approved hair placement.
export const MALE_TRIAL_GUIDE_REVISION=MALE_GUIDE_REVISION+'-lab-landmark-fit-v6';
export const createMaleTrialGuide=options=>createExperimentalMaleGuide(options,{
 guideHeadMultiplier:MALE_LAB_GUIDE_SCALE*.97,hairScale:.95/.97,hairDownOffset:.142,fillNeck:false,
 hairFitter:async(...args)=>{const layer=await fitMaleLandmarkHair(...args);options.onHairFit?.(layer.fitReport);return layer;}
});
