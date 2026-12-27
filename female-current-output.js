import {prepareFemaleLabForeground,compositeFemaleLabBackground} from './female-lab-output.js';
import {frameGuideEditLabForeground} from './female-guide-edit-lab-frame.js';
import {restoreAcademicUniformDetails} from './academic-uniform-details.js';

// Shared native viewport: new female live jobs and the lab use exactly the same
// framing. Older saved jobs retain their original placement contract.
export async function frameProductionLabFinal(foreground,options){return frameGuideEditLabForeground(foreground,options);}
export async function prepareCurrentFemaleForeground(png,removeBackground,template){
 return restoreAcademicUniformDetails(await prepareFemaleLabForeground(png,removeBackground),template);
}
export async function completeCurrentFemaleResult(png,removeBackground,template){return compositeFemaleLabBackground(await frameProductionLabFinal(await prepareCurrentFemaleForeground(png,removeBackground,template)));}
