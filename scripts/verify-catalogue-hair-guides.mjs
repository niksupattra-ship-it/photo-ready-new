import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {PRODUCTION_HAIR_CATALOG} from '../hairstyle-catalog.js';
import {loadCatalogueHairGuide} from '../catalogue-hair-guide.js';
import {fileURLToPath} from 'node:url';
import {HAIR_REFERENCE_VERSION} from '../catalogue-hair-policy.js';
const visibleCatalogue=PRODUCTION_HAIR_CATALOG.filter(item=>!item.hidden&&!item.promptOnly);
const root=new URL('..',import.meta.url),directory=new URL('public/assets/catalogue-hair-guides/v1/',root),manifest=JSON.parse(await readFile(new URL('manifest.json',directory),'utf8')),hash=bytes=>createHash('sha256').update(bytes).digest('hex');
// Retired menu choices retain their verified hair guide so old purchased jobs
// can be recovered. Verify ALL existing manifest entries, not just visible tiles.
const checkedCatalogue=PRODUCTION_HAIR_CATALOG.filter(item=>!item.nativeFemaleGuide&&!item.promptOnly&&(!item.hidden||Object.hasOwn(manifest.entries,item.id)));
if(manifest.version!==HAIR_REFERENCE_VERSION||Object.keys(manifest.entries).length!==checkedCatalogue.length)throw Error('Catalogue hair guide version/count mismatch');
await Promise.all(checkedCatalogue.map(async item=>{
 const entry=manifest.entries[item.id];if(!entry||entry.preview!==item.src)throw Error('Missing picker hair mapping: '+item.id);
 const [preview,guide]=await Promise.all([readFile(new URL('public'+item.src,root)),item.sharedMale?loadCatalogueHairGuide(item.id,fileURLToPath(root)):readFile(new URL(item.id+'.png',directory))]);
 if(hash(preview)!==entry.previewSha256||hash(guide)!==entry.guideSha256)throw Error('Picker/AI hair guide changed without review: '+item.id+'; rebuild and review its hair-only guide');
}));
const native=visibleCatalogue.filter(item=>item.nativeFemaleGuide);
await Promise.all(native.map(async item=>{
 const [preview,guide]=await Promise.all([readFile(new URL('public'+item.src,root)),loadCatalogueHairGuide(item.id,fileURLToPath(root))]);
 if(!preview.length||hash(guide)!==item.referenceSha256)throw Error('Native female hair guide mismatch: '+item.id);
}));
console.log('Verified exact picker hair guides: '+visibleCatalogue.length+' visible, '+(checkedCatalogue.length+native.length-visibleCatalogue.length)+' retired');
