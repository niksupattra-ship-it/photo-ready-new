// One explicit selection of each item per AI draft. No default outfit or
// previous result can satisfy the new selection, in either order.
export function studioChoiceNext(draft,kind,value,gender){
 if(!['female','male'].includes(gender)||!['hair','outfit'].includes(kind))throw Error('Invalid Studio choice');
 const base=draft?.gender===gender?draft:{gender,hair:null,outfit:null};
 if(kind==='hair'&&(typeof value!=='string'||!value))throw Error('Select a hairstyle');
 if(kind==='outfit'&&(!value?.template||value.cat!=='gown'&&value.gender&&value.gender!==gender))throw Error('Select an outfit for the selected photo type');
 return {...base,[kind]:value};
}
export function studioChoiceStep(draft){
 if(!draft?.hair)return 'hair';
 if(!draft.outfit?.template)return 'suit';
 return 'ready';
}
