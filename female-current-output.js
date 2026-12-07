import {prepareFemaleLabForeground,compositeFemaleLabBackground} from './female-lab-output.js';
import {frameGuideEditLabForeground} from './female-guide-edit-lab-frame.js';

// Shared native viewport: new female live jobs and the lab use exactly the same
// framing. Older saved jobs retain their original placement contract.
export async function frameProductionLabFinal(foreground){return frameGuideEditLabForeground(foreground);}
export async function prepareCurrentFemaleForeground(png,removeBackground){return prepareFemaleLabForeground(png,removeBackground);}
export async function completeCurrentFemaleResult(png,removeBackground){return compositeFemaleLabBackground(await frameProductionLabFinal(await prepareCurrentFemaleForeground(png,removeBackground)));}
