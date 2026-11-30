import {prepareFemaleLabForeground,compositeFemaleLabBackground} from './female-lab-output.js';
import {frameGuideEditLabForeground} from './female-guide-edit-lab-frame.js';

// Flatten only the lab's displayed/exported viewport. Production keeps the full
// matted source and places it with a single Studio layer transform in the client.
export async function frameProductionLabFinal(foreground){return frameGuideEditLabForeground(foreground);}
export async function prepareCurrentFemaleForeground(png,removeBackground){return prepareFemaleLabForeground(png,removeBackground);}
export async function completeCurrentFemaleResult(png,removeBackground){return compositeFemaleLabBackground(await frameProductionLabFinal(await prepareCurrentFemaleForeground(png,removeBackground)));}
