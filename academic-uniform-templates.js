// Detail bounds measured on each native garment, in thousandths of its width
// and height. Each rectangle includes enough surrounding fabric to blend it.
const gowns = '/assets/gown-uniforms/';
const students = '/assets/student-uniforms/';
const government = '/assets/government-uniforms/';
const templates = [
 [government+'female-government-employee.png','74c9b9d1b23b9b4304ef000ba1440d03680f57632534e7ead31db1b57e8d9cbb',[
  [38,226,329,426], [679,228,960,428], [448,852,525,948]
 ]],
 [government+'male-government-employee.png','0b813ff4fdcd5cb45dde566c6fa4511cfc41d7e0b5c803537922e94c3dbd249a',[
  [34,168,346,384], [651,168,964,384],
  [473,338,542,417], [475,581,544,660], [477,843,544,921]
 ]],
 [gowns+'khon-kaen-female.png','9055df3136a50eb854b9b342eecbe87893aca52efaa8d5dccf04e53701f825bf',[
  [473,222,540,282], [470,405,522,467], [466,618,522,683], [476,828,535,895],
  [263,476,331,605], [673,470,741,605]
 ]],
 [gowns+'khon-kaen-male.png','51aa0f99003c4f9a64934ec53abbd91767ff12b9beb7227308ad15b3b42dc9e6',[
  [438,188,492,280], [528,187,587,280], [477,305,570,392], [484,529,572,601], [478,763,580,838],
  [253,455,336,610], [697,463,787,617]
 ]],
 [gowns+'kmitl-female.png','1dc8c143d541bd4556fbbff07baec3a9d3b021b4d672b67c5997c4ad578a9252',[
  [474,310,533,375], [468,532,524,604], [465,779,520,851],
  [256,576,325,757], [662,582,751,767]
 ]],
 [gowns+'kmitl-male.png','70e7bf1cec2609cb3d343048493749ac585e809041c9c56de9e3cfdc47285f57',[
  [438,264,492,356], [519,267,575,356], [470,388,551,464], [470,588,553,669], [470,807,553,886],
  [277,523,359,715], [656,525,736,719]
 ]],
 [gowns+'stou-operational.png','b6a3cc1f5ebc091ffe9dd9260a11da51d541145dfa489fb80db28c7417045137',[
  [116,236,329,390], [691,240,880,382], [468,718,541,794], [468,927,542,999],
  [238,550,425,791], [583,556,783,810]
 ]],
 [gowns+'thai-bar-female.png','7dc615bec190211de0b564b3eb3f86773f29c5d1dc4ef29c924aeb2139fd3a5c',[
  [479,330,529,400], [477,537,518,633], [619,241,856,936]
 ]],
 [gowns+'thai-bar-male.png','469a4020e91fb39a4b4a2f24049c0ff071240a40e2169349be7e022e0ac1674d',[
  [665,193,872,904], [476,947,544,999]
 ]],
 [students+'female-01.png','bf5c4b082fcc520238167cbfe4396e720c96f66ca9a5bee2eb05a2c035fb7e9c',[
  [479,619,550,716], [480,854,550,947]
 ]],
 [students+'female-02.png','2a8f92db48faa2d3096bbc10f0c88c31e55523ca458617b5fc9df62a310c7e08',[
  [457,533,534,636], [463,770,537,873]
 ]],
 [students+'female-msu.png','83557d8b1c95280226c89bcf33d53dec6ab04b49c80b8d3b73883a173c9152b3',[
  [614,358,677,593], [713,566,793,690], [468,586,531,674], [470,938,542,999]
 ]],
 [students+'female-rajabhat.png','4470a46ae305d79e3cadc3f874c2196c5ebfcacbd3aefd66905814c2b396754d',[
  [619,356,684,614], [700,632,770,739], [461,585,538,678], [473,927,550,999]
 ]],
 [students+'female-rajamangala.png','6b17a968381a3bce18739ed7055bbd3e9e792b9da0f6b8529e195c0994d45990',[
  [624,352,681,616], [714,540,795,692], [471,586,536,680], [478,928,548,999]
 ]],
 [students+'male-01.png','886dbf2a811b42cae48b9971a036faddd364d927a7355c25e34763db20dc67e6',[
  [479,403,519,466], [480,619,520,682], [480,836,520,892]
 ]]
];

export const academicUniformTemplates = new Map(templates.map(([path,sha256,regions])=>[path,{sha256,regions}]));
export const academicUniformDetailsRevision = template => academicUniformTemplates.has(template)?['academic-uniform-details-v1']:[];
