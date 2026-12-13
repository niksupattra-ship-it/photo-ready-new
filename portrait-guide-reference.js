import {compactMaleHairForId} from './english-male-hair-catalog.js';
import {isKhakiUniform} from './src/khaki-insignia.js';
import {isPoliceKhaki} from './src/police-insignia.js';

export function usesOpaquePortraitGuide(template, hairId){
 return isPoliceKhaki(template)||isKhakiUniform(template)||Boolean(compactMaleHairForId(hairId));
}
