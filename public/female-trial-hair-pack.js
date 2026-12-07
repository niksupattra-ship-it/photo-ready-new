// Female owner lab only. The original catalogue and production Studio are untouched.
const $=id=>document.getElementById(id);
const open=$('trial-hair-open'),dialog=$('trial-hair-dialog'),status=$('trial-hair-status'),grid=$('trial-hair-grid'),upload=$('trial-hair-pack');
const hair=document.getElementById('form').elements.hair;
const expected=[
 ['100','รวบผมแสกกลาง','00e322ecbe04fcc127da1532fb89c1d77ebc5c5684757eb0bf414d4c24008bcb','94c33b5cc7ed71304301c794eb56e863a15ee0e79c4ccf40f3ebf1b05080f486'],
 ['101','รวบผมแสกข้าง','d5877fc15c42c82fb07daf8d58186bf6ee19cad837987c10a97949cc50bd7987','2416bb3e3b296dcaed41aabe084bbfcf17b06e97c535e20c9626631b49871e2e'],
 ['102','ถักเปียคาดศีรษะ','c060c74b27ce7b5b0f669fe5dbf6a0c1a212bd2f2920cff1202a782e5f2e041b','c4866bb980d272b0419e87df5b75167858c7d80bfe7330709dc6fccee2f13d9d'],
 ['103','ผมยาวตรงแสกข้าง','5ceefafebdbb32310106b2ca3e5eadfe411704477cabf46e2102e8de722cc328','2acfd4500d72cb381fe1f731f3132c2f9516601298ac8a8564d79bdc4c88b651']
];
const key='idprom-female-trial-pack-100-103-v1';
let items=null,urls=[],loading=false;
function dbOpen(){return new Promise((resolve,reject)=>{const req=indexedDB.open('idprom-female-trial-hair',1);req.onupgradeneeded=()=>req.result.createObjectStore('packs');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function stored(value){const db=await dbOpen();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('packs',value===undefined?'readonly':'readwrite'),store=tx.objectStore('packs'),req=value===undefined?store.get(key):store.put(value,key);tx.oncomplete=()=>resolve(req.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}finally{db.close();}}
function decode(value,type,max){if(typeof value!=='string'||value.length>max*2||!/^[A-Za-z0-9+/]+={0,2}$/.test(value))throw Error('ข้อมูลภาพไม่ถูกต้อง');const bytes=Uint8Array.from(atob(value),c=>c.charCodeAt(0));if(bytes.length>max)throw Error('ไฟล์ภาพใหญ่เกินกำหนด');return new Blob([bytes],{type});}
async function hash(blob){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('');}
async function validate(pack){
 if(pack?.format!=='idprom-female-trial-hair-v1'||!Array.isArray(pack.items)||pack.items.length!==4)throw Error('กรุณาเลือกไฟล์ชุดทรงผม 100–103 ที่จัดเตรียมไว้');
 return Promise.all(expected.map(async([id,name,guideHash,previewHash])=>{
  const item=pack.items.find(i=>i.id===id);if(!item)throw Error('ชุดภาพไม่ครบ');
  const guide=decode(item.guide,'image/png',500000),preview=decode(item.preview,'image/webp',100000);
  if(await hash(guide)!==guideHash||await hash(preview)!==previewHash)throw Error('ไฟล์ทรงผม '+id+' ไม่ตรงกับต้นฉบับ');
  return {id,name,guide,preview};
 }));
}
function render(){
 for(const url of urls)URL.revokeObjectURL(url);urls=[];grid.replaceChildren();
 if(!items){status.textContent='นำเข้าไฟล์ female-trial-hair-100-103.json เพื่อแสดง 4 ทรง';return;}
 status.textContent='พร้อมทดลอง 4 ทรง · เลือกภาพตัวอย่างได้เลย';
 for(const item of items){const button=document.createElement('button');button.type='button';button.className='catalogue-item';button.dataset.trialHairId=item.id;const img=document.createElement('img');const url=URL.createObjectURL(item.preview);urls.push(url);img.src=url;img.alt=item.name;img.style.cssText='width:100%;aspect-ratio:1;object-fit:contain';const label=document.createElement('span');label.textContent=item.id+' · '+item.name;button.append(img,label);button.onclick=()=>{if(hair.disabled)return;const transfer=new DataTransfer();transfer.items.add(new File([item.guide],item.id+'.png',{type:'image/png'}));hair.files=transfer.files;hair.dataset.catalogueName=item.id+' · '+item.name;hair.dispatchEvent(new Event('change',{bubbles:true}));dialog.close();};grid.append(button);}
}
open.addEventListener('click',async event=>{event.preventDefault();if(open.disabled)return;dialog.showModal();if(items){render();return;}status.textContent='กำลังโหลดชุดภาพที่เคยนำเข้า';try{const pack=await stored();if(pack)items=await validate(pack);}catch{}if(dialog.open&&!loading)render();});
$('trial-hair-close').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{for(const url of urls)URL.revokeObjectURL(url);urls=[];grid.replaceChildren();});
upload.addEventListener('change',async()=>{const file=upload.files[0];if(!file||loading)return;loading=true;upload.disabled=true;status.textContent='กำลังตรวจสอบภาพตัวอย่างและ PNG ต้นฉบับ';try{if(file.size>3000000)throw Error('ขนาดไฟล์ชุดทรงผมไม่ถูกต้อง');const pack=JSON.parse(await file.text()),validated=await validate(pack);items=validated;let saved=true;try{await stored(pack);}catch{saved=false;}if(dialog.open){render();if(!saved)status.textContent+=' · เบราว์เซอร์บันทึกไม่สำเร็จ ต้องนำเข้าใหม่เมื่อรีเฟรช';}}catch(e){status.textContent=e.message||'นำเข้าชุดภาพไม่สำเร็จ';}finally{loading=false;upload.disabled=false;upload.value='';}});
