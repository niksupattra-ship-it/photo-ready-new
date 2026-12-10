import {FEMALE_55_LAB_PROMPT} from './female-55-lab-prompt.js';
import {currentFemaleCompositePayload} from './female-current-composite.js';
import {registerFemaleGuidePreview} from './female-production-lab.js';
import {registerFemaleLabTransport} from './female-full-lab-transport.js';
import {completeGuideEditLabResult} from './female-guide-edit-lab-frame.js';
import {academicUniformTemplateForLab} from './academic-uniform-details.js';

// Guide-only request shared with current Thai female production.
export {FEMALE_55_LAB_PROMPT as FEMALE_GUIDE_EDIT_LAB_PROMPT} from './female-55-lab-prompt.js';

export const guideEditLabPayload=currentFemaleCompositePayload;

export function registerFemaleGuideEditLab(app,{removeBackground,...options}={}){
 const route='/api/female-guide-edit-lab';
 app.get(route+'/prompt',(_req,res)=>res.set('Cache-Control','no-store').type('text').send(FEMALE_55_LAB_PROMPT));
 registerFemaleGuidePreview(app,route,removeBackground);
 registerFemaleLabTransport(app,{...options,route,fieldLimit:5,extraFiles:['guide'],payloadFor:guideEditLabPayload,
  processResult:(png,context)=>completeGuideEditLabResult(png,removeBackground,academicUniformTemplateForLab(context))});
}
