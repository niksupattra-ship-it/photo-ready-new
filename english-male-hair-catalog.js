// English men's replacement collection from ผมชายอังกฤษ.zip: exactly 66.png–78.png,
// one-to-one with their 66.webp–78.webp previews. Older 64–65 choices are retired.
const styles=[
 [
  "Curly middle-part fringe",
  "short",
  "loose dark curls forming a center opening, rounded soft curly fringe and restrained compact sides"
 ],
 [
  "Neat side sweep",
  "short",
  "short dark soft side-swept layers, angled front strands, modest low crown and short neat sides"
 ],
 [
  "Soft curtain waves",
  "short",
  "medium-short smooth wavy center-parted curtains with wide rounded side sections and a clean forehead opening"
 ],
 [
  "Airy wavy middle part",
  "short",
  "loose wavy middle part with airy natural top volume, curved front locks and tidy side hair"
 ],
 [
  "Textured straight fringe",
  "short",
  "forward textured layered straight dark fringe with a soft diagonal front and close tapered sides"
 ],
 [
  "Classic slicked back",
  "short",
  "glossy dark hair brushed backward into clean controlled ridges with a fully open forehead and close sides"
 ],
 [
  "Very short textured crop",
  "short",
  "short even dark cropped top with fine uneven frontal fringe and neatly tapered sides"
 ],
 [
  "Wavy side-swept curls",
  "short",
  "defined tousled dark brown waves swept across one forehead side, irregular wave texture and short sides"
 ],
 [
  "Compact curly crop",
  "short",
  "short tightly defined dark curly top, raised textured curly front and trimmed close sides"
 ],
 [
  "Polished business sweep",
  "short",
  "smooth brown side-swept front with restrained rounded high wave, clean open forehead and neat tapered temples"
 ],
 [
  "Glossy formal side part",
  "short",
  "neatly combed glossy black formal side part, visible backward ridges, open forehead and compact sides"
 ],
 [
  "Light blond textured quiff",
  "short",
  "sandy blond textured hair with softly raised airy front, lifted separated strands and close tapered sides"
 ],
 [
  "Classic brown side part",
  "short",
  "polished dark brown medium-short side part, soft backward swept front and clean restrained side volume"
 ]
];
const historicalMaleStyles=styles.map(([name,kind,description],i)=>({
 id:'seedream-'+String(66+i),gender:'male',interfaceLanguage:'en',hidden:true,
 name,kind,description,file:String(66+i)+'.png',
 src:'/assets/seedream-hairstyles/previews/'+String(66+i)+'.webp'
}));
export const COMPACT_MALE_HAIR_CATALOG=[
 [200,'close-cropped hair with a short low top and a nearly straight front edge'],
 [201,'short side-parted hair brushed to one side with its original open forehead and short sides'],
 [202,'short textured hair with its original close forward fringe and short sides'],
].map(([number,description])=>({
 id:`seedream-${number}`,gender:'male',name:`ทรงผม ${number}`,kind:'short',description,
 file:`${number}.png`,src:`/assets/male-hairstyles/previews/${number}.webp`,sharedMale:true,
}));
export const compactMaleHairForId=id=>COMPACT_MALE_HAIR_CATALOG.find(item=>item.id===id);
const FEATURED_MALE_HAIR_IDS=['seedream-200','seedream-201','seedream-202','seedream-86'];

export function orderMaleHairPicker(options,leadingIds=[]){
 const priority=[...new Set([...FEATURED_MALE_HAIR_IDS,...leadingIds])];
 const rank=new Map(priority.map((id,index)=>[id,index]));
 return [...options].sort((a,b)=>(rank.get(a.id)??priority.length)-(rank.get(b.id)??priority.length));
}

// Shared current Thai/English male collection, exact uploaded hair PNGs.
export const ENGLISH_MALE_HAIR_CATALOG=[
  {
    "id": "seedream-28",
    "gender": "male",
    "name": "ทรงผม 28",
    "kind": "short",
    "description": "the exact selected short hairstyle reference",
    "file": "28.png",
    "src": "/assets/male-hairstyles/previews/28.webp",
    "sharedMale": true
  },
  {
    "id": "seedream-29",
    "gender": "male",
    "name": "ทรงผม 29",
    "kind": "short",
    "description": "the exact selected short hairstyle reference",
    "file": "29.png",
    "src": "/assets/male-hairstyles/previews/29.webp",
    "sharedMale": true
  },
  {
    "id": "seedream-30",
    "gender": "male",
    "name": "ทรงผม 30",
    "kind": "short",
    "description": "the exact selected short hairstyle reference",
    "file": "30.png",
    "src": "/assets/male-hairstyles/previews/30.webp",
    "sharedMale": true
  },
  {
    "id": "seedream-31",
    "gender": "male",
    "name": "ทรงผม 31",
    "kind": "short",
    "description": "the exact selected short hairstyle reference",
    "file": "31.png",
    "src": "/assets/male-hairstyles/previews/31.webp",
    "sharedMale": true
  },
  {
    "id": "seedream-32",
    "gender": "male",
    "name": "ทรงผม 32",
    "kind": "short",
    "description": "the exact selected short hairstyle reference",
    "file": "32.png",
    "src": "/assets/male-hairstyles/previews/32.webp",
    "sharedMale": true
  },
  {
    "id": "seedream-33",
    "gender": "male",
    "name": "ทรงผม 33",
    "kind": "short",
    "description": "the exact selected short hairstyle reference",
    "file": "33.png",
    "src": "/assets/male-hairstyles/previews/33.webp",
    "sharedMale": true
  },
  {
    "id": "seedream-34",
    "gender": "male",
    "name": "ทรงผม 34",
    "kind": "short",
    "description": "the exact selected short hairstyle reference",
    "file": "34.png",
    "src": "/assets/male-hairstyles/previews/34.webp",
    "sharedMale": true
  },
  {
    "id": "seedream-36",
    "gender": "male",
    "name": "ทรงผม 36",
    "kind": "short",
    "description": "the exact selected short hairstyle reference",
    "file": "36.png",
    "src": "/assets/male-hairstyles/previews/36.webp",
    "sharedMale": true
  },
  {
    "id": "seedream-37",
    "gender": "male",
    "name": "ทรงผม 37",
    "kind": "short",
    "description": "the exact selected short hairstyle reference",
    "file": "37.png",
    "src": "/assets/male-hairstyles/previews/37.webp",
    "sharedMale": true
  },
  {
    "id": "seedream-67",
    "gender": "male",
    "name": "ทรงผม 67",
    "kind": "short",
    "description": "textured side-swept fringe with a soft diagonal part",
    "file": "67.png",
    "src": "/assets/male-hairstyles/previews/67.webp",
    "sharedMale": true
  },
  {
    "id": "seedream-68",
    "gender": "male",
    "name": "ทรงผม 68",
    "kind": "short",
    "description": "soft wavy centre-parted curtains with short sides",
    "file": "68.png",
    "src": "/assets/male-hairstyles/previews/68.webp",
    "sharedMale": true
  },
  {
    "id": "seedream-69",
    "gender": "male",
    "name": "ทรงผม 69",
    "kind": "short",
    "description": "lifted tousled waves with an open centre part and short sides",
    "file": "69.png",
    "src": "/assets/male-hairstyles/previews/69.webp",
    "sharedMale": true
  },
  {
    "id": "seedream-70",
    "gender": "male",
    "name": "ทรงผม 70",
    "kind": "short",
    "description": "textured forward curtain fringe with an off-centre part",
    "file": "70.png",
    "src": "/assets/male-hairstyles/previews/70.webp",
    "sharedMale": true
  },
  {
    "id": "seedream-82",
    "gender": "male",
    "name": "ทรงผม 82",
    "kind": "short",
    "description": "neat centre-parted brushed-back short hair with a gently swept crown and close sides",
    "file": "82.png",
    "src": "/assets/male-hairstyles/previews/82.webp",
    "sharedMale": true
  },
  {
    "id": "seedream-83",
    "gender": "male",
    "name": "ทรงผม 83",
    "kind": "short",
    "description": "layered short hair with natural textured forward fringe and close sides",
    "file": "83.png",
    "src": "/assets/male-hairstyles/previews/83.webp",
    "sharedMale": true
  },
  {
    "id": "seedream-84",
    "gender": "male",
    "name": "ทรงผม 84",
    "kind": "short",
    "description": "wavy centre-parted curtain hairstyle with softly curled front pieces and short sides",
    "file": "84.png",
    "src": "/assets/male-hairstyles/previews/84.webp",
    "sharedMale": true
  },
  {
    "id": "seedream-85",
    "gender": "male",
    "name": "ทรงผม 85",
    "kind": "short",
    "description": "neat short side-parted hair with smooth combed crown and close sides",
    "file": "85.png",
    "src": "/assets/male-hairstyles/previews/85.webp",
    "sharedMale": true
  },
  {
    "id": "seedream-86",
    "gender": "male",
    "name": "ทรงผม 86",
    "kind": "short",
    "description": "classic swept side part with raised swept front, tidy sides and open forehead",
    "file": "86.png",
    "src": "/assets/male-hairstyles/previews/86.webp",
    "sharedMale": true
  },
  {
    "id": "seedream-87",
    "gender": "male",
    "name": "ทรงผม 87",
    "kind": "short",
    "description": "smooth centre-parted curtains with rounded side sections and short tapered sides",
    "file": "87.png",
    "src": "/assets/male-hairstyles/previews/87.webp",
    "sharedMale": true
  },
  ...COMPACT_MALE_HAIR_CATALOG,
];
export const RETIRED_ENGLISH_MALE_HAIR_CATALOG=historicalMaleStyles.filter(item=>!ENGLISH_MALE_HAIR_CATALOG.some(active=>active.id===item.id));
export function englishMaleHairInstruction(selected){
 if(selected?.interfaceLanguage!=='en'||selected.gender!=='male')return '';
 return `SELECTED ENGLISH MALE HAIRSTYLE ${selected.id}: ${selected.description}. Image 2 is exactly the hairstyle selected in the numbered picker and is the sole hairstyle authority. Copy the recognizable selected parting, forehead opening and bangs, curl/wave texture, flow direction, crown shape and side taper; do not substitute any other similar curtain, short crop, quiff or slick cut from the menu. Preserve the uploaded customer's face, eyes, ears, skull size, expression and natural skin; Image 2 supplies hairstyle only, never the reference model's facial features or body. Fit the hair roots naturally to the customer without making the head larger. Keep a tidy short male nape without added strands running behind the ears, down the neck or onto the collar; do not cut away deliberate front/side curls shown in the chosen hair. No mullet or long rear hair absent from this reference. Selected hairstyle specifics override generic neat-hair cleanup or default side-part instructions.`;
}
