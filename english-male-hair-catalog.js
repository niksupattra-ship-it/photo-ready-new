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
export const RETIRED_ENGLISH_MALE_HAIR_CATALOG=styles.map(([name,kind,description],i)=>({
 id:'seedream-'+String(66+i),gender:'male',interfaceLanguage:'en',hidden:true,
 name,kind,description,file:String(66+i)+'.png',
 src:'/assets/seedream-hairstyles/previews/'+String(66+i)+'.webp'
}));
// Shared current Thai/English male collection, exact uploaded hair PNGs.
export const ENGLISH_MALE_HAIR_CATALOG=[
  {
    "id": "seedream-36",
    "hidden": true,
    "gender": "male",
    "name": "ทรงผม 36",
    "kind": "short",
    "description": "the exact selected short hairstyle reference",
    "file": "36.png",
    "src": "/assets/seedream-hairstyles/previews/36.webp",
    "sharedMale": true,
    "styleNumber": 1
  },
  {
    "id": "seedream-28",
    "gender": "male",
    "name": "ทรงผม 28",
    "kind": "short",
    "description": "the exact selected short hairstyle reference",
    "file": "28.png",
    "src": "/assets/seedream-hairstyles/previews/28.webp",
    "sharedMale": true,
    "styleNumber": 2
  },
  {
    "id": "seedream-29",
    "gender": "male",
    "name": "ทรงผม 29",
    "kind": "short",
    "description": "the exact selected short hairstyle reference",
    "file": "29.png",
    "src": "/assets/seedream-hairstyles/previews/29.webp",
    "sharedMale": true,
    "styleNumber": 3
  },
  {
    "id": "seedream-30",
    "gender": "male",
    "name": "ทรงผม 30",
    "kind": "short",
    "description": "the exact selected short hairstyle reference",
    "file": "30.png",
    "src": "/assets/seedream-hairstyles/previews/30.webp",
    "sharedMale": true,
    "styleNumber": 4
  },
  {
    "id": "seedream-31",
    "gender": "male",
    "name": "ทรงผม 31",
    "kind": "short",
    "description": "the exact selected short hairstyle reference",
    "file": "31.png",
    "src": "/assets/seedream-hairstyles/previews/31.webp",
    "sharedMale": true,
    "styleNumber": 5
  },
  {
    "id": "seedream-32",
    "gender": "male",
    "name": "ทรงผม 32",
    "kind": "short",
    "description": "the exact selected short hairstyle reference",
    "file": "32.png",
    "src": "/assets/seedream-hairstyles/previews/32.webp",
    "sharedMale": true,
    "styleNumber": 6
  },
  {
    "id": "seedream-33",
    "gender": "male",
    "name": "ทรงผม 33",
    "kind": "short",
    "description": "the exact selected short hairstyle reference",
    "file": "33.png",
    "src": "/assets/seedream-hairstyles/previews/33.webp",
    "sharedMale": true,
    "styleNumber": 7
  },
  {
    "id": "seedream-34",
    "gender": "male",
    "name": "ทรงผม 34",
    "kind": "short",
    "description": "the exact selected short hairstyle reference",
    "file": "34.png",
    "src": "/assets/seedream-hairstyles/previews/34.webp",
    "sharedMale": true,
    "styleNumber": 8
  },
  {
    "id": "seedream-37",
    "gender": "male",
    "name": "ทรงผม 37",
    "kind": "short",
    "description": "the exact selected short hairstyle reference",
    "file": "37.png",
    "src": "/assets/seedream-hairstyles/previews/37.webp",
    "sharedMale": true,
    "styleNumber": 9
  },
  {
    "id": "seedream-82",
    "gender": "male",
    "thaiHidden": true,
    "name": "ทรงผม 1",
    "kind": "short",
    "description": "neat centre-parted brushed-back short hair with a gently swept crown and close sides",
    "file": "82.png",
    "src": "/assets/male-hairstyles/male-hair-01.webp",
    "sharedMale": true,
    "styleNumber": 1,
    "hidden": true
  },
  {
    "id": "seedream-83",
    "gender": "male",
    "name": "ทรงผม 2",
    "kind": "short",
    "description": "layered short hair with natural textured forward fringe and close sides",
    "file": "83.png",
    "src": "/assets/male-hairstyles/male-hair-02.webp",
    "sharedMale": true,
    "styleNumber": 2,
    "hidden": true
  },
  {
    "id": "seedream-84",
    "gender": "male",
    "name": "ทรงผม 3",
    "kind": "short",
    "description": "wavy centre-parted curtain hairstyle with softly curled front pieces and short sides",
    "file": "84.png",
    "src": "/assets/male-hairstyles/male-hair-03.webp",
    "sharedMale": true,
    "styleNumber": 3,
    "hidden": true
  },
  {
    "id": "seedream-85",
    "gender": "male",
    "name": "ทรงผม 4",
    "kind": "short",
    "description": "neat short side-parted hair with smooth combed crown and close sides",
    "file": "85.png",
    "src": "/assets/male-hairstyles/male-hair-04.webp",
    "sharedMale": true,
    "styleNumber": 4,
    "hidden": true
  },
  {
    "id": "seedream-86",
    "gender": "male",
    "name": "ทรงผม 5",
    "kind": "short",
    "description": "classic swept side part with raised swept front, tidy sides and open forehead",
    "file": "86.png",
    "src": "/assets/male-hairstyles/male-hair-05.webp",
    "sharedMale": true,
    "styleNumber": 5,
    "hidden": true
  },
  {
    "id": "seedream-87",
    "gender": "male",
    "name": "ทรงผม 6",
    "kind": "short",
    "description": "smooth centre-parted curtains with rounded side sections and short tapered sides",
    "file": "87.png",
    "src": "/assets/male-hairstyles/male-hair-06.webp",
    "sharedMale": true,
    "styleNumber": 6,
    "hidden": true
  }
];
export function englishMaleHairInstruction(selected){
 if(selected?.interfaceLanguage!=='en'||selected.gender!=='male')return '';
 return `SELECTED ENGLISH MALE HAIRSTYLE ${selected.id}: ${selected.description}. Image 2 is exactly the hairstyle selected in the numbered picker and is the sole hairstyle authority. Copy the recognizable selected parting, forehead opening and bangs, curl/wave texture, flow direction, crown shape and side taper; do not substitute any other similar curtain, short crop, quiff or slick cut from the menu. Preserve the uploaded customer's face, eyes, ears, skull size, expression and natural skin; Image 2 supplies hairstyle only, never the reference model's facial features or body. Fit the hair roots naturally to the customer without making the head larger. Keep a tidy short male nape without added strands running behind the ears, down the neck or onto the collar; do not cut away deliberate front/side curls shown in the chosen hair. No mullet or long rear hair absent from this reference. Selected hairstyle specifics override generic neat-hair cleanup or default side-part instructions.`;
}
