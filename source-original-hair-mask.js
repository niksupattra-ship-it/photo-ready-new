import {SOURCE_HAIR_MASK_MAX_BYTES} from './source-original-hair.js';

const pngSignature=Buffer.from([137,80,78,71,13,10,26,10]);

export function readSourceOriginalHairMask(value){
 const invalid=()=>Error('ข้อมูลทรงผมเดิมไม่ถูกต้อง กรุณาเลือกรูปและลองใหม่');
 if(typeof value!=='string'||value.length>SOURCE_HAIR_MASK_MAX_BYTES/3*4||!(/^[A-Za-z0-9+/]+={0,2}$/).test(value))throw invalid();
 const png=Buffer.from(value,'base64');
 if(png.length<33||!png.subarray(0,8).equals(pngSignature)||png.toString('ascii',12,16)!=='IHDR')throw invalid();
 const width=png.readUInt32BE(16),height=png.readUInt32BE(20);
 if(!width||!height||width*height>1048576)throw invalid();
 return png;
}
