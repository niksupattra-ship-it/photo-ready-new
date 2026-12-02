import {createExperimentalMaleGuide} from './male-lab-forehead-guide.js';
import {MALE_GUIDE_REVISION} from './male-lab-contract.js';

// Only the BYOK male lab removes the extra 12%. Production keeps its default.
// Match the PNG forehead anchor to the face without the previous 2% lift.
// The existing compositor places hair over the face using one X/Y scale.
export const MALE_TRIAL_GUIDE_REVISION=MALE_GUIDE_REVISION+'-lab-hair100-forehead-v1';
export const createMaleTrialGuide=options=>createExperimentalMaleGuide(options,{hairScale:1,hairDownOffset:.162});
