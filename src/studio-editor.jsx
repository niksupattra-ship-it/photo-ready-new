import {drawInsigniaWithContactLight} from './insignia-contact-light.js';
import {hasProtectedOutput,initializeProtectedEdits,beginProtectedJournal,resetProtectedWarp,restoreProtectedLayer,protectedMakeupEdit,resetProtectedMakeup} from './protected-output-edits.js';
import {refineLapelCollarFit} from './lapel-pin-clearance.js';
import {collarPinsForUniform,isKhakiUniform} from './khaki-insignia.js';
import {changePoliceChestPin,changePoliceCollar,isPoliceKhaki,POLICE_RANKS,POLICE_CHEST_PINS,POLICE_CHEST_SELECTIONS,POLICE_COLLAR_PAIRS,POLICE_KHAKI_ANCHORS,policeKhakiPhotoFit} from './police-insignia.js';
import {drawKhakiNameplate,findKhakiNameplate,measureKhakiNameplate,nameplateForLayer,nameplateTemplate,prepareKhakiNameplatePatch,supportsKhakiNameplate} from './khaki-nameplate.js';
import {refitGovernmentInsignia} from './refit-government-insignia.js';
import {currentGuideOutfit} from './portrait-guide-outfit.js';
import {isThaiOutfitPath} from '../thai-outfit-ai-policy.js';
import {studioStarterPlan} from './studio-starter.js';
import {FEMALE_LAB_PROCESS_VERSION,isFemaleCompositeProcessVersion} from '../female-portrait-prompt.js';
import {FEMALE_NANO_PROCESS_VERSION} from '../female-nano-portrait.js';
import {FEMALE_MUSE_FLASH_PROCESS_VERSION} from '../female-muse-flash-portrait.js';
import {FEMALE_SEEDREAM_FLASH_PROCESS_VERSION} from '../female-seedream-flash-portrait.js';
import {retainedGovernmentInsignia,isGovernmentAccessory,clearSwitchedOutfitInsignia,GOVERNMENT_ACCESSORY_KINDS} from './government-insignia-retention.js';
import {THAI_PORTRAIT_POLISH_VERSION} from '../thai-portrait-polish.js';
import {THAI_FEMALE_HEAD_SIZE_VERSION,THAI_FEMALE_HEAD_SCALE} from '../thai-female-head-size.js';
import {PreviewWatermark} from './preview-watermark.jsx';
import {planThaiBodyFrame,fitThaiBodyScene} from './thai-body-framing.js';
import {THAI_REAL_FACE_VERSION} from '../thai-real-face-policy.js';
import {KHAKI_SHOULDER_TEMPLATES,REAL_UNIFORM_DETAIL_TEMPLATES,realUniformDetailsVersionFor,hasAdjustedRealUniformDetails} from './real-uniform-details.js';
import {orderThaiFemaleSuits,isThaiPremiumJobSuit} from '../thai-female-suit-policy.js';
import {withoutObsoleteThaiNeckBridges} from './thai-collar-layers.js';
import {ENGLISH_TEMPLATE_BODY_FRAMING_VERSION,englishTemplateBodyFinishForGender} from '../english-template-body-policy.js';
import {AutoHairTile} from './auto-hair-tile.jsx';
import {ProcessingIndicator} from './processing-indicator.jsx';
import {describePortraitFailure} from './portrait-process-failure.js';
import {StudioImageProcessing} from './studio-image-processing.jsx';
import {EnglishDownload} from './english-download.jsx';
import {drawDownloadWatermark,rememberDownloadChoice,downloadChoiceForJobs} from './download-choice.js';
import {ENGLISH_BODY_PORTRAIT_VERSION} from '../male-portrait-prompt.js';
import {ENGLISH_HEAD_PORTRAIT_VERSION,ENGLISH_HEAD_FINISH_VERSION,ENGLISH_HEAD_PLACEMENT_VERSION} from '../english-head-portrait.js';
import {PROCESS_FAILURE_MESSAGE,PROCESS_FAILURE_HINT,PHOTO_EDITING_TITLE,PHOTO_EDITING_WAIT,photoEditingStage} from './processing-copy.js';
import {outfitChoicePreview,outfitPickerPreview,isJobOutfit} from './outfit-choice-preview.js';
import {hairPickerPreview} from './hair-picker-preview.js';
import {insigniaForLanguage,englishPreviewEnabled} from './english-preview.js';
import {EnglishPortraitFlow} from './english-portrait-flow.jsx';
import {EnglishPhotoActions} from './english-photo-actions.jsx';
import {isEnglishStudioFreeHair,isEnglishStudioDiamondHair} from './english-studio-hair-policy.js';
import {ENGLISH_AUTO_HAIR_VERSION} from '../english-auto-hair.js';
import {hasPairedPortraitFinish,pairedPortraitFinish} from './paired-portrait-finish.js';
import {ENGLISH_MANUAL_OUTFIT_VERSION} from './english-manual-outfit.js';
import {uniformMatchesSearch} from './uniform-search.js';
import {assertPortraitExportReady} from './portrait-export-guard.js';
import {preserveLocalSkinLook} from './preserve-local-skin-look.js';
import {PaidWorkWarning} from './paid-work-warning.jsx';
import {THAI_BASIC_AI_MESSAGE} from '../thai-basic-ai-policy.js';
import {hasPaidDownloadForJobs,attachPaidBeforeUnload} from './paid-work-guard.js';
import {EasyResultExitPrompt} from './easy-result-exit-prompt.jsx';
import {EasyMode,EasyAdjustmentTabs,EasyUIIcon} from './easy-mode.jsx';
import {replaceStudioSourceLayers} from './replace-studio-source.js';
import {ProcessResultNotice,processResultKind} from './process-result-notice.jsx';
import {StudioBackgroundColor} from './studio-background-color.jsx';
import {portraitFinishChoice} from './portrait-finish-choice.js';
import {NATURAL_STUDIO_SKIN_VERSION} from '../natural-studio-skin.js';
import {hasOriginalPortraitAiFinish} from '../original-portrait-ai.js';
import {portraitMakeupNeedsUpdate} from '../shared-portrait-policy.js';
import {canReuseStudioSkinBase,sharedStudioSkinSource} from './shared-studio-skin.js';
import {createPortal} from 'react-dom';
import {PHOTO_SIZES,photoSizesForLanguage,DEFAULT_PHOTO_CROP,PhotoSizeEditor,cropPhotoForDownload} from './photo-size.jsx';
import {outputAccessResult,unavailableOutputRights,mergeOutputRights} from './output-rights.js';
import {makeSavedProject} from './saved-project.js';
import {replaceHairstyleLayer} from './replace-hairstyle-layer.js';
import {HAIR_DESIGN_VERSION,maleHairPolicyVersion,THAI_FREE_FEMALE_HAIR_IDS,THAI_FREE_MALE_HAIR_IDS,firstGenerationHairFor} from '../hairstyle-catalog.js';
import {SOURCE_ORIGINAL_HAIR_ID,SOURCE_ORIGINAL_HAIR_LABEL} from '../source-original-hair.js';
import {FEMALE_SINGLE_FINISH_VERSION} from '../female-single-finish-policy.js';
import {splitNativeCollarParts} from './collar-native-parts.js';
import {StudioCollarControls} from './studio-collar-controls.jsx';
import {collarPinKeys,collarControlValues,collarControlPatch,collarNudgePatch,collarSpacingPatch,collarResetPatch,collarBaseBounds,collarPinBounds,collarPinCenter,unionPinBounds,composeCollarPins} from './collar-pin-controls.js';
import {isTrialHairAllowed} from '../hairstyle-catalog.js';
import {isFreeFemaleHair,FREE_FEMALE_HAIR_MESSAGE} from './free-female-hair.js';
import {stepHairRail,restoreHairRail,stopHairRail} from './studio-hair-rail.js';
import {analyticsSelection,analyticsProcessFailure} from './analytics.js';
import './studio-face-previews.css';
import {studioMakeupBase} from './studio-makeup-base.js';
import './studio-desktop-credits.css';
import {StudioMobileFileMenu} from './studio-mobile-file-menu.jsx';
import './studio-mobile-controls.css';
import {createHairStyleMemory} from './studio-hair-style-memory.js';
import {layerAxes,layerToScene,sceneToLayer,anchoredTransform,squeezeTransform,squeezePointer} from './studio-transform.js';
import {isSingleFemaleHair,isSingleLayerHair} from './short-female-hair.js';
import {headPose,syncHairAttachments,syncHairPairTransforms} from './hair-preview-fit.js';
import {StudioPhotoGuide} from './studio-photo-guide.jsx';
import {StudioFileActions} from './studio-file-actions.jsx';
import {ProcessingCloseButton} from './processing-close-button.jsx';
import {deliverImage,dismissFileSavePanel} from './image-download.js';
import {beginDownloadAudit} from './download-audit.js';
import {withDeadline} from './async-deadline.js';
import {createBrowserId,listenMediaQuery,observeElementResize,lastItem,isPrimaryEditingPointer,hasSecondaryPointerButton,preventEditorControlContextMenu} from './browser-compat.js';
import React,{useEffect,useRef,useState,useMemo,useLayoutEffect} from 'react';
import './studio-editor.css'
import './studio-redesign.css';
import {STUDIO_ACCESSORY_PLACEMENT} from './studio-accessory-placement.js';
import {isGovernmentUniform,detectWhiteGovernmentJacket,governmentInsigniaPreset,easyGovernmentInsigniaFit,easyGovernmentPhotoFallback,governmentPngTemplatePlacement,balanceEasyGovernmentBadgeSizes,governmentReferenceLandmarkFit,fitKhakiPhotoInsignia,easyGovernmentNativeReferenceFit} from './government-insignia-fit.js';
import {governmentResultInsigniaSignature,sameGovernmentResultInsigniaSignature} from './government-result-insignia-cache.js';
import {governmentResultManualInsigniaPlacement} from './government-result-insignia-placement.js';
import {GovernmentInsigniaChooser,KhakiNameplateForm} from './government-insignia-chooser.jsx';
import {TouchParts,TouchAdjust,partName} from './studio-touch.jsx';
import {StudioChoiceIcon,StudioToolIcon,StudioHistoryIcon} from './studio-icons.jsx';
import {TrialPhotoCards} from './trial-photo-cards.jsx';
import {liquifyCanvas} from './studio-liquify.js';
import {ensureWarpSpace} from './studio-warp-space.js';
import {pixelEraserStroke,preparePixelSurface,brushSceneRegion} from './studio-pixel-eraser.js';
import {warpStudioCollar,invalidateCollarSource} from './studio-collar.js';
import {nativeAsset as prepareNativeAsset,nativeSource,nativeAssetPreview as prepareNativeAssetPreview,warmAssetPreview} from './studio-source.js';
import {collarPinSizePreset} from './male-collar-pin-size.js';
import {femaleChestPinSizePreset} from './chest-pin-size.js';
import {createAssetDisplayPreview} from './studio-asset-preview.js';
import {suitPreviewSource,readSuitPreview,rememberSuitPreview,warmSuitPreview,createSuitDisplayPreview,createSuitPreviewRequest,readNativeSuitPreview,warmNativeSuitPreview,nativeSuitAspectFrame} from './studio-suit-preview.js';
import {fitStudioSuit,STUDIO_SUIT_FIT_VERSION} from './studio-suit-fit.js';
import {prepareSavedProject} from './saved-project.js';
import {preparePhotoInput} from './photo-input.js';
import {portraitCanvasSize} from './portrait-full-frame.js';
import {decodedStudioImage as image} from './studio-image-cache.js';
import thumbnailMap from './studio-thumbnail-map.json';
import {MakeupPanel} from './studio-makeup.jsx';
import {makeupLook} from '../makeup-presets.js';
import {createMakeupLookCache,mixMakeupLookSources} from './makeup-look-tools.js';
export function CatalogPreview({src,eager=false,maleHair=false,englishHair=false,suitTemplate=null,assetKind=null,assetOption=null}){
 src=outfitPickerPreview({template:suitTemplate},src);
 const hairSource=hairPickerPreview(src),smallHair=hairSource!==src;
 const element=useRef(null),[visibleSource,setVisibleSource]=useState(null);
 const visible=smallHair||eager||visibleSource===src;
 useEffect(()=>{
  // Only the selected hair tab is mounted. Its small images can start directly
  // without waiting for an observer or queueing visible tiles at low priority.
  if(smallHair)return;
  let active=true;
  const reveal=()=>{if(!active)return;setVisibleSource(src);if(assetKind&&assetOption)void warmAssetPreview(assetKind,assetOption).catch(()=>{})};
  if(eager||typeof IntersectionObserver!=='function'){reveal();return()=>{active=false}}
  const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){reveal();observer.disconnect()}},{rootMargin:'120px'});
  if(element.current)observer.observe(element.current);
  return()=>{active=false;observer.disconnect()};
 },[src,eager,suitTemplate,assetKind,assetOption,smallHair]);
 const sharedMalePreview=src.includes('/male-hairstyles/');
 const closeMalePreview=maleHair&&/\/seedream-hairstyles\/previews\/(?:36|37)\.webp(?:\?|$)/.test(src);
 return <img ref={element} src={visible?(smallHair?hairSource:thumbnailMap[src]||src):undefined} alt="" loading="eager" fetchPriority={eager?'high':smallHair?'auto':'low'} decoding="async" width="96" height="96" style={suitTemplate||sharedMalePreview?{objectFit:'contain',objectPosition:'center',transform:'none',transformOrigin:'center'}:maleHair&&englishHair?{objectFit:'cover',objectPosition:'50% 0%',transform:'scale(1.2)',transformOrigin:'50% 0%'}:maleHair?{objectFit:'cover',objectPosition:closeMalePreview?'50% 57.5%':'50% 12%',transform:closeMalePreview?'scale(1.01)':'scale(1.35)',transformOrigin:'50% 12%'}:(src.includes('/female-hair-catalog-v12/')||src.includes('/seedream-hairstyles/'))?{objectFit:'contain',objectPosition:'center',transform:'none',transformOrigin:'center'}:undefined} onLoad={e=>{if(suitTemplate)rememberSuitPreview(suitTemplate,e.currentTarget)}} onPointerDown={e=>{if(suitTemplate)rememberSuitPreview(suitTemplate,e.currentTarget)}} onError={e=>{if(e.currentTarget.dataset.fallback)return;e.currentTarget.dataset.fallback='1';e.currentTarget.src=src}}/>;
}
const STUDIO_DOWNLOAD_SIZES=photoSizesForLanguage(PHOTO_SIZES.filter(s=>['original','1-inch','1.5-inch','2-inch','2.5-inch'].includes(s.id)));
const W=900,H=1200;
const GOVERNMENT_RESULT_CANVAS_SIZE={width:720,height:960};
const FRAME_SOURCE_FIELDS=['realUniformOriginalSource','processedOriginalSource','hairOriginalSource','makeupBaseSource','makeupCleanBaseSource','makeupFullSource','studioSkinBaseSource','aiMakeupSource','englishNeckClipMask'];
const canvas=()=>Object.assign(document.createElement('canvas'),{width:W,height:H});
const defaultExportSize=()=>({width:englishPreviewEnabled()?2304:2256,height:3072});
const nativeCanvas=(size=defaultExportSize())=>Object.assign(document.createElement('canvas'),size);

function paintOriginal(ctx,im){ctx.setTransform(1,0,0,1,0,0);const w=ctx.canvas.width,h=ctx.canvas.height;ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';const scale=Math.min(w/im.width,h/im.height);ctx.drawImage(im,(w-im.width*scale)/2,(h-im.height*scale)/2,im.width*scale,im.height*scale)}
// History retains lossless native surfaces; PNG encoding is reserved for file saves.
const copySurface=src=>{if(!src)return null;const c=Object.assign(document.createElement('canvas'),{width:src.width,height:src.height});c.getContext('2d').drawImage(src,0,0);return c};
const surfaceURL=src=>src instanceof HTMLCanvasElement?src.toDataURL():src;
function identityStudioMask(mask){
 if(!mask)return true;
 const ctx=mask.getContext?.('2d',{willReadFrequently:true});if(!ctx)return false;
 for(let y=0;y<mask.height;y+=32){const pixels=ctx.getImageData(0,y,mask.width,Math.min(32,mask.height-y)).data;for(let i=3;i<pixels.length;i+=4)if(pixels[i]!==255)return false}
 return true;
}
function dirtyRegion(a,rect){a.dirty=true;if(!rect){a.dirtyRect=null;return}if(a.dirtyRect===null)return;const old=a.dirtyRect;if(!old)a.dirtyRect=rect;else{const x=Math.min(old.x,rect.x),y=Math.min(old.y,rect.y);a.dirtyRect={x,y,w:Math.max(old.x+old.w,rect.x+rect.w)-x,h:Math.max(old.y+old.h,rect.y+rect.h)-y}}}
// Keep slider drag updates inside this small control, not the whole editor.
function BrushSizeRange({value,min,max,onCommit,onPreview,ariaLabel}){
 const [size,setSize]=useState(value),latest=useRef(value);
 useEffect(()=>{latest.current=value;setSize(value)},[value]);
 const update=n=>{latest.current=n;setSize(n);onPreview(n)};
 const commit=()=>onCommit(latest.current);
 return <label className="studio-compact-range"><span>ขนาด</span><output>{size} px</output><button aria-label="ลดขนาด" onClick={()=>{update(Math.max(min,latest.current-1));commit()}}>−</button><input aria-label={ariaLabel} type="range" min={min} max={max} value={size} onChange={e=>update(+e.target.value)} onPointerUp={commit} onPointerCancel={commit} onKeyUp={commit} onBlur={commit}/><button aria-label="เพิ่มขนาด" onClick={()=>{update(Math.min(max,latest.current+1));commit()}}>+</button></label>
}
function desktopStepValue(value,min,max,step,direction){return Math.min(max,Math.max(min,Number((Number(value)+step*direction).toFixed(4))))}
function DesktopRange({label,value,min,max,step=1,display,onValue,onStart,children}){
 const latest=useRef(value),lastStep=useRef(-Infinity);latest.current=value;
 const adjust=direction=>{const next=desktopStepValue(latest.current,min,max,step,direction);if(next===latest.current)return;const now=performance.now();if(now-lastStep.current>300)onStart?.();lastStep.current=now;latest.current=next;onValue(next)};
 return <label className="studio-desktop-step-range"><span>{label}</span><output>{display}</output><button type="button" aria-label={'ลด'+label} disabled={value<=min} onClick={()=>adjust(-1)}>−</button>{children}<button type="button" aria-label={'เพิ่ม'+label} disabled={value>=max} onClick={()=>adjust(1)}>+</button></label>;
}
const uid=createBrowserId;
const ASSET_NAMES={suit:'ชุด',collar:'เข็มปกคอ',chest:'เข็มติดอก',ribbon:'แพรแถบ',rank:'ยศ',background:'พื้นหลัง'};
const layerKind=l=>l.kind||Object.keys(ASSET_NAMES).find(k=>ASSET_NAMES[k]===l.name);
const outfitCollarPins=(template,pins)=>isPoliceKhaki(template)?POLICE_COLLAR_PAIRS:collarPinsForUniform(template,pins);
function fresh(layer){return {id:uid(),name:layer.name,source:layer.source,mask:null,x:0,y:0,scale:1,rotation:0,visible:true,locked:false,opacity:1,...layer,kind:layerKind(layer),id:uid()}}
function freshLinkedLayers(input){
 const next=input.map(l=>fresh((layerKind(l)==='head'||l.name==='หัว · คอ · ผม')?{...l,processedOriginalSource:l.processedOriginalSource||l.makeupBaseSource||l.hairOriginalSource||l.source}:l)),ids=new Map(input.filter(l=>l.id).map(l=>[l.id,next[input.indexOf(l)].id]));
 return next.map(l=>l.hairHeadId?{...l,hairHeadId:ids.get(l.hairHeadId)||l.hairHeadId}:l);
}
function khakiNameplateGarment(layers){
 const garment=layers.find(l=>layerKind(l)==='suit'&&l.visible)
  ||layers.find(l=>layerKind(l)==='head'&&l.visible&&l.generatedOutfitTemplate);
 return supportsKhakiNameplate(nameplateTemplate(garment))?garment:null;
}
function khakiNameplateBox(layer,asset){
 if(!asset)return null;
 if(asset.nameplateBox===undefined)asset.nameplateBox=measureKhakiNameplate(asset.buffer,layerKind(layer)==='suit',nameplateTemplate(layer));
 return asset.nameplateBox;
}
function paintLayers(ctx,layers,assets,allLayers=layers,{restoreNameplate=true}={}){
 const nameplateGarment=khakiNameplateGarment(allLayers);
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.setTransform(ctx.canvas.width/W,0,0,ctx.canvas.height/H,0,0);
 for(const l of layers){if(!l.visible||(l.hairHeadId&&!allLayers.find(p=>p.id===l.hairHeadId)?.visible))continue;const a=assets.get(l.id);if(!a)continue;
  if(a.parts)composeCollarPins(a,l);
  if(l.kind==='suit'||l.name==='ชุด'){
   const src=a.warped||a.original,key=(l.neckWidth||0)+','+(l.neckHeight||0);
   if(a.collarKey!==key||a.collarSource!==src){
    const logical=l.collarFrame||{x:0,y:0,w:W,h:H},f=l.sourceFrame||{x:0,y:0,w:W,h:H},frame={x:(logical.x-f.x)*src.width/f.w,y:(logical.y-f.y)*src.height/f.h,w:logical.w*src.width/f.w,h:logical.h*src.height/f.h};
    a.collarRendered=warpStudioCollar(src,(l.neckWidth||0)/100,(l.neckHeight||0)/100,frame,{smoothTop:(l.templatePath||'').includes('/job-uniforms/')});a.collarKey=key;a.collarSource=src;a.dirty=true;a.dirtyRect=null;
   }
  }
  const patch=restoreNameplate&&l===nameplateGarment&&!a.warped?a.khakiNameplatePatch:null;
  if(a.khakiNameplatePatch&&a.paintedNameplatePatch!==patch){a.paintedNameplatePatch=patch;a.dirty=true;a.dirtyRect=null}
  if(a.dirty){a.nameplateBox=undefined;const src=a.collarRendered||a.warped||a.original,bw=src.width,bh=src.height;let region=a.dirtyRect;if(a.buffer.width!==bw||a.buffer.height!==bh){a.buffer.width=bw;a.buffer.height=bh;region=null}const cx=a.buffer.getContext('2d');cx.save();if(region){cx.beginPath();cx.rect(region.x,region.y,region.w,region.h);cx.clip()}cx.clearRect(0,0,bw,bh);cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';if(region&&a.directPixelsReady)cx.drawImage(src,region.x,region.y,region.w,region.h,region.x,region.y,region.w,region.h);else cx.drawImage(src,0,0);if(patch)cx.drawImage(patch.source,patch.x*bw,patch.y*bh,patch.w*bw,patch.h*bh);cx.globalCompositeOperation='destination-in';if(region&&a.directPixelsReady)cx.drawImage(a.mask,region.x*a.mask.width/bw,region.y*a.mask.height/bh,region.w*a.mask.width/bw,region.h*a.mask.height/bh,region.x,region.y,region.w,region.h);else cx.drawImage(a.mask,0,0,bw,bh);if(a.frameSources?.englishNeckClipMask){cx.globalCompositeOperation='destination-in';cx.drawImage(a.frameSources.englishNeckClipMask,0,0,bw,bh)}cx.restore();a.dirty=false;a.dirtyRect=undefined}
  ctx.save();ctx.translate(W/2+l.x,H/2+l.y);ctx.rotate(l.rotation*Math.PI/180);ctx.scale(layerAxes(l).x,layerAxes(l).y);ctx.globalAlpha=l.opacity;const frame=l.sourceFrame||{x:0,y:0,w:W,h:H};
  const pinBounds=a.parts&&!a.warped&&!a.directPixelsReady?a.pinPaintBounds:null;
  const visible=pinBounds?{x:(pinBounds.x-frame.x)/frame.w,y:(pinBounds.y-frame.y)/frame.h,w:pinBounds.w/frame.w,h:pinBounds.h/frame.h}:null;
  drawInsigniaWithContactLight(ctx,layerKind(l),a.buffer,frame.x-W/2,frame.y-H/2,frame.w,frame.h,visible);
  const nameplate=l===nameplateGarment&&nameplateForLayer(l);
  const plate=nameplate&&khakiNameplateBox(l,a);
  if(plate)drawKhakiNameplate(ctx,{x:frame.x-W/2+plate.x*frame.w,y:frame.y-H/2+plate.y*frame.h,w:plate.w*frame.w,h:plate.h*frame.h},nameplate);
  ctx.restore();
 }
}
const sceneCaches=new WeakMap();
export function paintScene(ctx,layers,assets,activeId=null,damage=null){
 // Rotated edges need the same full-scene sampling used by export.
 if(damage&&layers.some(l=>l.visible&&l.opacity>0&&l.rotation))damage=null;
 const index=layers.some(l=>l.hairHeadId===activeId)||layers.find(l=>l.id===activeId)?.hairHeadId?-1:layers.findIndex(l=>l.id===activeId);
 if(index<0){sceneCaches.delete(ctx.canvas);paintLayers(ctx,layers,assets);return}
 const staticLayers=layers.filter(l=>l.id!==activeId);let cache=sceneCaches.get(ctx.canvas);
 if(!cache||cache.assets!==assets||cache.activeId!==activeId||cache.width!==ctx.canvas.width||cache.height!==ctx.canvas.height||cache.layers.length!==staticLayers.length||staticLayers.some((l,i)=>cache.layers[i]!==l||assets.get(l.id)?.dirty)){
 const make=()=>Object.assign(document.createElement('canvas'),{width:ctx.canvas.width,height:ctx.canvas.height});cache={assets,activeId,width:ctx.canvas.width,height:ctx.canvas.height,layers:staticLayers,under:make(),over:make(),active:make()};paintLayers(cache.under.getContext('2d'),layers.slice(0,index),assets,layers);paintLayers(cache.over.getContext('2d'),layers.slice(index+1),assets,layers);sceneCaches.set(ctx.canvas,cache)}
 paintLayers(cache.active.getContext('2d'),[layers[index]],assets,layers);
 // Reuse the unchanged layers during a brush stroke, including rotated layers.
 // Keep full-scene sampling; clip only the final composite on unrotated scenes.
 ctx.save();ctx.setTransform(1,0,0,1,0,0);
 if(damage){ctx.beginPath();ctx.rect(damage.x,damage.y,damage.w,damage.h);ctx.clip()}
 ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);ctx.drawImage(cache.under,0,0);ctx.drawImage(cache.active,0,0);ctx.drawImage(cache.over,0,0);ctx.restore();
}
export function StudioEditor({purchaseSourcePickerRef,onLoadCleanOutput,onDownloadProblem,onRecoverPaidOutput,onDownloadSignIn,onCheckoutPreview,onReceiveImage,onPurchased,initialLayers,initialEasy=false,initialGender=null,accountScope='',downloadUnlockSignal=null,initialDownloadChoice=null,initialDownloadOpen=false,onSelectSuit,onMeasureSuitFace,onMeasurePortraitHead,onPrepareEnglishOutfitClip,onBalanceHead,onLogout,onNewSource,templates:catalogTemplates=[],collarPins:standardCollarPins=[],chestPins=[],ribbons=[],backgrounds=[],maleHair=[],femaleHair=[],paidHairAccess=false,premiumHairCreditAvailable=false,trialHairRemaining=0,onChangeHair,onLocalPortraitFinish,onRestorePortraitFinish,onHairAiAccess,onPrepareHairOverlay,canReuseHair=()=>false,onMakeup,placement,onProcessPhoto,onPrepareSourceDownload,onBeforeProcess,onReadProcessBalance,onCheckEnglishOutfitAi,onCheckThaiOutfitAi,processing=false,processProgress={},onCancelProcess,onFinishProcess,isProcessCancelled=()=>false,processRemaining=0,paidRemaining,trialRemaining,trialUnlocked=false,hasCredits=trialUnlocked,allOptionsAvailable=false,paidOutputIds=[],paidWarningOutputIds=[],editableOutputIds=[],fullCatalog=false,freeTemplatePaths=[],purchaseSnapshotRef,initialSourcePhoto=null,editingPurchasedImage=false,savedWorkUnlocked=false,onSaveWork,onPurchasedEdit,forceFullStudioRevision=0,openingPurchasedWork=false,onCaptureTrialPhoto,trialPhotoSwitchLocked=false,onModeChange,onPurchasedEditorReady,onPurchasedEditorError,memberMenu=null,accountSaveNotice,onOpenProject,onOpenSavedWorks,onVerifyOutput,onUseDownloadCredit,onOpenRights,onRequestUnlock,onThaiEditBalance,thaiAccountRemaining,onClose}){
 const englishFlow=englishPreviewEnabled();
 const templates=useMemo(()=>englishFlow?catalogTemplates:orderThaiFemaleSuits(catalogTemplates),[englishFlow,catalogTemplates]);
 const selectableTemplates=useMemo(()=>templates.filter(option=>!option.retired),[templates]);
 const [easyMode,setEasyMode]=useState(initialEasy&&!englishFlow);
 const [easyOutfitDraft,setEasyOutfitDraft]=useState('');
 useEffect(()=>{onModeChange?.({easy:easyMode})},[easyMode,onModeChange]);
 // Reopening a purchased photo must always select the full Studio even when
 // this existing editor instance was previously left in Easy Mode.
 const [englishStep,setEnglishStep]=useState(()=>!openingPurchasedWork&&englishFlow&&initialSourcePhoto&&!initialLayers.some(l=>layerKind(l)==='head')?'choose':null);
 const fullStudioRevisionRef=useRef(forceFullStudioRevision);
 useLayoutEffect(()=>{
  if(fullStudioRevisionRef.current===forceFullStudioRevision)return;
  fullStudioRevisionRef.current=forceFullStudioRevision;
  setEasyMode(false);setEnglishStep(null);setDownloadCrop(null);
 },[forceFullStudioRevision]);
 const [englishRoute,setEnglishRoute]=useState(()=>initialLayers.some(l=>layerKind(l)==='head')?'review':null);
 const [englishDraft,setEnglishDraft]=useState(null);
 const [englishHairFocus,setEnglishHairFocus]=useState(false);
 const [englishInlineAi,setEnglishInlineAi]=useState(null);
 const suitRequestRef=useRef(null),queuedAssetChoices=useRef(new Map()),[assetSelection,setAssetSelection]=useState(null);
 const [layers,setLayers]=useState(()=>freshLinkedLayers(initialLayers)),[selected,setSelected]=useState(null),[tool,setToolState]=useState('move'),[brush,setBrush]=useState(40),[soft,setSoft]=useState(30),[eraseOpacity,setEraseOpacity]=useState(100),[paintColor,setPaintColor]=useState('#e7b2a0'),[paintOpacity,setPaintOpacity]=useState(100),[view,setView]=useState({zoom:1,x:0,y:0}),[ready,setReady]=useState(false),[status,setStatus]=useState('กำลังเตรียมเลเยอร์…'),[revision,setRevision]=useState(0),[comparing,setComparing]=useState(false),[picker,setPicker]=useState(false),[warpMode,setWarpMode]=useState('push'),[warpSize,setWarpSize]=useState(120),[warpStrength,setWarpStrength]=useState(40),[cursor,setCursor]=useState(null),[blockingAssetBusy,setAssetBusy]=useState(false),[assetGroup,setAssetGroup]=useState('all'),[suitSearch,setSuitSearch]=useState(''),[sourcePhoto,setSourcePhoto]=useState(initialSourcePhoto),[sourcePreview,setSourcePreview]=useState(null),[processingPhoto,setProcessingPhoto]=useState(false),[hairGender,setHairGender]=useState(()=>initialLayers.find(l=>layerKind(l)==='head')?.portraitMode||initialSourcePhoto?.idpromPortraitMode||(englishFlow?initialGender:null)||'female'),[selectedHair,setSelectedHair]=useState(()=>initialLayers.find(l=>layerKind(l)==='head')?.hairId||initialLayers.find(l=>l.kind==='hair-preview')?.hairId||'');
 // Lock document writes while leaving the asset picker available.
 const assetBusy=blockingAssetBusy||Boolean(assetSelection);
 const nativeAsset=(kind,option,frame,preset)=>prepareNativeAsset(kind,option,frame,femaleChestPinSizePreset(kind,collarPinSizePreset(kind,preset,hairGender),hairGender));
 const nativeAssetPreview=(kind,option,frame,preset)=>prepareNativeAssetPreview(kind,option,frame,femaleChestPinSizePreset(kind,collarPinSizePreset(kind,preset,hairGender),hairGender));
 const [touch,setTouch]=useState(()=>matchMedia('(max-width:1100px), (pointer:coarse) and (max-width:1366px)').matches),[touchOpen,setTouchOpen]=useState(false),[touchTab,setTouchTab]=useState('position'),[touchSide,setTouchSide]=useState('both'),[collarSide,setCollarSide]=useState('auto'),[touchMore,setTouchMore]=useState(false),[touchMenu,setTouchMenu]=useState(false),[layerGuide,setLayerGuide]=useState(false),[toolRailOpen,setToolRailOpen]=useState(true),[exitPrompt,setExitPrompt]=useState(false),[hairConfirmed,setHairConfirmed]=useState(false),[outlineRatio,setOutlineRatio]=useState(1),[selectionBoxes,setSelectionBoxes]=useState([]),[touchThumbnails,setTouchThumbnails]=useState({});
 const desktopLibraryPicker=useRef('suit');
 const [suitCategoriesOpen,setSuitCategoriesOpen]=useState(false);
 const [inspectorSection,setInspectorSection]=useState('layers');
 const [leftPanelCollapsed,setLeftPanelCollapsed]=useState(false),[rightPanelCollapsed,setRightPanelCollapsed]=useState(false);
 const [touchLayersOpen,setTouchLayersOpen]=useState(false);
 const [touchToolsOpen,setTouchToolsOpen]=useState(false);
 const touchToolsButtonRef=useRef(null),touchToolsMenuRef=useRef(null);
 const paintLayerPendingRef=useRef(false);
 const brushSession=useRef(null),[brushLayerRequired,setBrushLayerRequired]=useState(false);
 const setTool=id=>{if(brushSession.current&&id!==brushSession.current.tool)return;setToolState(id);setStatus('')};
 const resetBrushSession=()=>{brushSession.current=null;setBrushLayerRequired(false);setCursor(null);setLayerGuide(false)};
 const [compareReady,setCompareReady]=useState(false);const compareSourceRef=useRef(null);
 useEffect(()=>{if(!touch||!touchLayersOpen)return;const outside=e=>{if(e.target.closest('.studio-touch-layer-picker,.studio-floating-layers'))return;setTouchLayersOpen(false)};document.addEventListener('pointerdown',outside,true);return()=>document.removeEventListener('pointerdown',outside,true)},[touch,touchLayersOpen]);
 const [hairNotice,setHairNotice]=useState(false),[processHairPending,setProcessHairPending]=useState(false);
 const processRequestRef=useRef(false);
 const retryProcessOptionsRef=useRef(null);
 const [hairPlacementProgress,setHairPlacementProgress]=useState(null);
 const [appearanceError,setAppearanceError]=useState(null);
 const appearanceFailure=(kind,message)=>{setAppearanceError({kind,message});setStatus(message)};
 const [hairAiRemaining,setHairAiRemaining]=useState(null);
 const [hairAiUnlimited,setHairAiUnlimited]=useState(false);
 const hairAccessRequest=useRef(0);
 const hairAccessJob=layers.find(l=>layerKind(l)==='head'||l.name==='หัว · คอ · ผม')?.jobId||'';
 const refreshHairAiAccess=async()=>{const request=++hairAccessRequest.current;const head=state.current.find(l=>layerKind(l)==='head'||l.name==='หัว · คอ · ผม');if(!head?.jobId||!onHairAiAccess){setHairAiRemaining(null);setHairAiUnlimited(false);return}try{const a=await onHairAiAccess(head.jobId);if(mounted.current&&request===hairAccessRequest.current){setHairAiUnlimited(a.unlimited===true);setHairAiRemaining(a.unlimited?null:a.remaining)}}catch{if(mounted.current&&request===hairAccessRequest.current){setHairAiRemaining(null);setHairAiUnlimited(false)}}};
 const hairRailPositions=useRef({female:0,male:0});
 const hairUiFrame=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 useEffect(()=>{if(picker!=='hair')return;const rail=catalogRailRef.current,frame=requestAnimationFrame(()=>restoreHairRail(rail,hairRailPositions.current[hairGender]));return()=>{cancelAnimationFrame(frame);stopHairRail(rail)}},[picker,hairGender,selectedHair]);
 const [portraitMode,setPortraitMode]=useState(()=>initialLayers.find(l=>layerKind(l)==='head')?.portraitMode||initialSourcePhoto?.idpromPortraitMode||(englishFlow?initialGender:null)||null),[portraitChoiceOpen,setPortraitChoiceOpen]=useState(false);
 const [femaleFinishChoiceOpen,setFemaleFinishChoiceOpen]=useState(false);
 const [pendingStudioSource,setPendingStudioSource]=useState(null);
 const [easyPhotoTypeSelected,setEasyPhotoTypeSelected]=useState(()=>Boolean(initialLayers.find(l=>layerKind(l)==='head')));
 const [easyFaceFinish,setEasyFaceFinish]=useState(()=>initialLayers.find(l=>layerKind(l)==='head')?.femaleEyeStyle||'makeup');
 const pendingHairProcessRef=useRef(null);
 const [thaiPendingHair,setThaiPendingHair]=useState(null);
 const [thaiOutfitAiDraft,setThaiOutfitAiDraft]=useState(null);
 const [thaiHairFinishChoice,setThaiHairFinishChoice]=useState(null);
 // Hair-first and Makeup-first require two explicit choices, no AI before Create.
 const [thaiChoiceFlow,setThaiChoiceFlow]=useState(null);
 const [portraitProcessError,setPortraitProcessError]=useState(null);
 const handledTrialLimitRef=useRef(null);
 const [backgroundColorOpen,setBackgroundColorOpen]=useState(false);
 const downloadCropRef=useRef(null);
 const [downloadCrop,setDownloadCrop]=useState(null),[downloadCropBusy,setDownloadCropBusy]=useState(false);
 downloadCropRef.current=downloadCrop;
 const pendingDownloadChoiceRef=useRef(initialDownloadChoice);
 const [processReceipt,setProcessReceipt]=useState(null);
 const receiptRequestRef=useRef(0),lastSaveErrorRef=useRef(null),lastSavedLayersRef=useRef(null);
 const hasUnsavedWork=()=>state.current.some(l=>layerKind(l)==='head'||l.name==='หัว · คอ · ผม')&&(lastSavedLayersRef.current!==state.current||pendingTransforms.current.size>0||['erase','restore','warp','paint'].includes(gesture.current?.kind));
 const [savePopup,setSavePopup]=useState(null);const savingRef=useRef(false),exportingRef=useRef(false),savingDoneRef=useRef(null),saveSequenceRef=useRef(0),downloadSaveQueueRef=useRef(Promise.resolve()),historyTruncatedRef=useRef(false),historyBoundaryNoticeRef=useRef(false);
 useEffect(()=>{if(accountSaveNotice){setSavePopup(accountSaveNotice);setStatus(accountSaveNotice.message)}},[accountSaveNotice]);

 const [historyNotice,setHistoryNotice]=useState(null);
 const [makeupStyles,setMakeupStyles]=useState({}),[makeupBusy,setMakeupBusy]=useState(false);const makeupRequestRef=useRef(false),makeupLookCacheRef=useRef(null);
 useEffect(()=>{if(picker==='hair')void refreshHairAiAccess()},[picker,hairAccessJob,assetBusy]);
 const [makeupIntensity,setMakeupIntensity]=useState(100);
 if(!makeupLookCacheRef.current)makeupLookCacheRef.current=createMakeupLookCache();
 const makeupHead=layers.find(l=>layerKind(l)==='head'||l.name==='หัว · คอ · ผม');
 useEffect(()=>{setMakeupStyles(makeupHead?.makeupStyles||{});setMakeupIntensity(makeupHead?.makeupIntensity??100)},[makeupHead?.id,makeupHead?.source,makeupHead?.makeupStyles,makeupHead?.makeupIntensity]);
 useEffect(()=>{if(hairConfirmed)setHairNotice(false)},[hairConfirmed]);
 const partRailRef=useRef(),desktopLayersRef=useRef(),brushPreviewActive=useRef(false),stageRef=useRef(),outlineRef=useRef(),penPointerRef=useRef(null);
 useEffect(()=>{const mq=matchMedia('(max-width:1100px), (pointer:coarse) and (max-width:1366px)'),update=()=>setTouch(mq.matches);return listenMediaQuery(mq,update)},[]);
 const reopenCurrentToolAdjust=()=>{
  if(!touch||hydratingRef.current||!ready||blockingAssetBusy||processActive||comparing)return;
  setTouchToolsOpen(false);setPicker(false);setTouchMenu(false);setCursor(null);
  const session=brushSession.current,target=state.current.find(l=>l.id===(session?.layerId||selectedRef.current));
  // Only an unfinished selection needs the layer picker again.
  if((session?.awaitingLayer||(!target&&tool!=='pan'))){
   setTouchLayersOpen(true);setLayerGuide(true);setTouchOpen(false);setTouchMore(false);setToolRailOpen(true);return;
  }
  setTouchLayersOpen(false);setLayerGuide(false);setToolRailOpen(true);
  const position=['move','transform'].includes(tool);
  setTouchOpen(position);setTouchMore(position?false:'tool');
 };
 const clearTouchSelection=()=>{setTool('pan');selectedRef.current=null;setTouchLayersOpen(false);setToolRailOpen(true);setSelected(null);setLayerGuide(false);setTouchOpen(false);setTouchMore(false);setTouchMenu(false);setPicker(false);setCursor(null);setStatus('')};
 const choosePart=id=>{
  const session=brushSession.current;
  if(session){
   if(id===null){session.awaitingLayer=true;setBrushLayerRequired(true);setTouchLayersOpen(touch);setLayerGuide(true);setStatus('');return}
   const target=state.current.find(l=>l.id===id);
   if(!target||target.locked||!target.visible){setStatus('เลือกเลเยอร์ที่แสดงอยู่และปลดล็อกก่อน');return}
   session.layerId=target.id;session.awaitingLayer=false;setBrushLayerRequired(false);setTool(session.tool);selectedRef.current=target.id;setSelected(target.id);setTouchLayersOpen(false);setLayerGuide(false);setToolRailOpen(true);setTouchOpen(false);setTouchMore(touch?'tool':false);setPicker(false);setCursor(null);setStatus('');return;
  }
  setTouchLayersOpen(false);if(id===null){clearTouchSelection();return}
  setTool('move');setToolRailOpen(false);setLayerGuide(false);setSelected(id);selectedRef.current=id;setTouchOpen(touch);setTouchMore(false);setTouchSide('both');setPicker(false);
 };
 const createPaintLayer=async()=>{
  if(paintLayerPendingRef.current||hydratingRef.current||!ready||assetBusy||processActive||comparing)return;
  if(state.current.length>=20){setStatus('เลเยอร์เต็ม 20 เลเยอร์แล้ว');return}
  paintLayerPendingRef.current=true;setAssetBusy(true);
  try{
   flushTransforms();const previous=historySnapshot(),layer=fresh({name:'บรัชระบายสี',kind:'paint',source:nativeCanvas(),sourceFrame:{x:0,y:0,w:W,h:H}});
   if(!await hydrate([...previous,layer],new Set(previous.map(l=>l.id))))return;
   undo.current.push(previous);if(undo.current.length>15){undo.current.shift();historyTruncatedRef.current=true;historyBoundaryNoticeRef.current=false}redo.current=[];
   brushSession.current={tool:'paint',layerId:layer.id,awaitingLayer:false};setBrushLayerRequired(false);setTool('paint');selectedRef.current=layer.id;setSelected(layer.id);setCursor(null);setLayerGuide(false);
   setTouchLayersOpen(false);setToolRailOpen(true);setPicker(false);setTouchMore(touch?'tool':false);setTouchOpen(false);setTouchMenu(false);
   if(!touch){setRightPanelCollapsed(false);setInspectorSection('properties')}
   setRevision(v=>v+1);setStatus('');
  }catch(error){setStatus(error.message||'เตรียมภาพไม่สำเร็จ กรุณาลองเลือกภาพใหม่')}
  finally{paintLayerPendingRef.current=false;setAssetBusy(false)}
 };
 const chooseCanvasTool=id=>{
  if(hydratingRef.current||!ready||blockingAssetBusy||processActive||comparing)return true;
  if(id==='paint'&&state.current.length<20){void createPaintLayer();return true}
  if(id==='erase'||id==='warp'||id==='paint'){
   brushSession.current={tool:id,layerId:null,awaitingLayer:true};setBrushLayerRequired(true);setTool(id);setCursor(null);setLayerGuide(true);setTouchLayersOpen(touch);setToolRailOpen(true);setPicker(false);setTouchMore(false);setTouchOpen(false);setTouchMenu(false);
   if(!touch)desktopLayersRef.current?.scrollIntoView({block:'nearest'});setStatus(id==='paint'?'เลเยอร์เต็ม 20 เลเยอร์แล้ว':'');return true;
  }
  const previousId=brushSession.current?.layerId||selectedRef.current;brushSession.current=null;setBrushLayerRequired(false);
  if(id==='move'){
   const l=state.current.find(l=>l.id===previousId);selectedRef.current=l?.id||null;setSelected(l?.id||null);setTool('move');setCursor(null);setLayerGuide(!l);setTouchLayersOpen(false);setToolRailOpen(true);setPicker(false);setTouchOpen(false);setTouchMore(false);setTouchMenu(false);setStatus('');return true;
  }
  return false;
 };
 const selectEditorTool=id=>{
  // Pixel-level erasing and warping need the native garment first. Position,
  // scale, rotation and neck controls remain usable on the 512px layer.
  if(['erase','warp','restore'].includes(id)&&state.current.some(l=>layerKind(l)==='suit'&&l.suitPreviewOnly)){
   setStatus('กำลังเตรียมชุดความละเอียดสูงสำหรับเครื่องมือแก้รายละเอียด…');
   void promotePreviewSuit().then(ok=>{if(ok)selectEditorTool(id);else setStatus('ยังเตรียมชุดสำหรับแก้รายละเอียดไม่สำเร็จ กรุณาลองใหม่')})
    .catch(error=>setStatus(error.message||'เตรียมชุดความละเอียดสูงไม่สำเร็จ กรุณาลองใหม่'));return;
  }
  if(touch){setTouchToolsOpen(false);if(hydratingRef.current||!ready||blockingAssetBusy||processActive||comparing)return}if(chooseCanvasTool(id)){if(touch&&id==='move'){const target=state.current.find(l=>l.id===selectedRef.current);setTouchLayersOpen(!target);setLayerGuide(!target);setTouchOpen(Boolean(target))}return;}setTool(id);setCursor(null);setLayerGuide(!current&&id!=='pan');if(id==='neck'&&!touch){const suit=neckSuit();setSelected(suit?.id||null);setLayerGuide(false);if(!suit)setStatus('เลือกชุดก่อนปรับคอเสื้อ')}if(!touch&&id!=='pan')desktopLayersRef.current?.scrollIntoView({block:'nearest'});if(touch){if(id==='neck'){const suit=neckSuit();setSelected(suit?.id||null);setLayerGuide(false);setTouchLayersOpen(false);setToolRailOpen(!suit);setPicker(false);setTouchOpen(false);setTouchMore(suit?'tool':false);setTouchMenu(false);if(!suit)setStatus('เลือกชุดก่อนปรับคอเสื้อ');return}const reopen=Boolean(current);setTouchLayersOpen(!reopen&&id!=='pan');setToolRailOpen(true);setPicker(false);setTouchMore(reopen&&!['move','transform'].includes(id)?'tool':false);setTouchOpen(reopen&&['move','transform'].includes(id));if(id==='transform')setTouchTab('scale');setTouchMenu(false)}};
 const pickerDrawerRef=useRef(null),pickerSwipeRef=useRef(null),pickerSuppressClickRef=useRef(0);
 useEffect(()=>{
  if(!picker)return;
  const outside=e=>{
   if(e.target.closest?.('.studio-picker-drawer,.studio-bottom-choices,.studio-processing-overlay,.english-flow-overlay,.english-photo-actions'))return;
   setPicker(false);
  };
  const escape=e=>{if(e.key==='Escape')setPicker(false)};
  document.addEventListener('pointerdown',outside,true);
  document.addEventListener('keydown',escape);
  return()=>{document.removeEventListener('pointerdown',outside,true);document.removeEventListener('keydown',escape)};
 },[picker]);
 const startPickerSwipe=e=>{
  if(e.pointerType!=='touch'||e.target.closest('input,select,textarea'))return;
  if(pickerSwipeRef.current){pickerSwipeRef.current=null;return}
  pickerSwipeRef.current={id:e.pointerId,x:e.clientX,y:e.clientY};
 };
 const movePickerSwipe=e=>{
  const start=pickerSwipeRef.current;if(!start||start.id!==e.pointerId)return;
  const dx=e.clientX-start.x,dy=e.clientY-start.y;
  if(Math.abs(dx)>24&&Math.abs(dx)>Math.abs(dy)){pickerSwipeRef.current=null;return}
  if(dy>55&&dy>Math.abs(dx)*1.5){
   e.preventDefault();pickerSuppressClickRef.current=Date.now()+500;
   pickerSwipeRef.current=null;setPicker(false);
  }
 };
 const endPickerSwipe=e=>{if(pickerSwipeRef.current?.id===e.pointerId)pickerSwipeRef.current=null};
 const canvasRef=useRef(),assets=useRef(new Map()),state=useRef(layers),selectedRef=useRef(selected),undo=useRef([]),redo=useRef([]),pointers=useRef(new Map()),gesture=useRef(null),fileRef=useRef(),mounted=useRef(true),photoInputRef=useRef(),sourceLayerRef=useRef(null),catalogRailRef=useRef(),before=useRef(),loading=useRef(0),viewRef=useRef(view),placementRef=useRef(placement);
 const suitRailPositions=useRef(Object.create(null));
 const rememberSuitRail=()=>{if(picker==='suit'&&catalogRailRef.current)suitRailPositions.current[assetGroup]=catalogRailRef.current.scrollLeft};
 const committedLayers=useRef(layers);if(committedLayers.current!==layers){committedLayers.current=layers;state.current=layers}selectedRef.current=selected;
 const makeupOperationRef=useRef(null);
 const [makeupProgress,setMakeupProgress]=useState(0);
 const makeupProgressTimer=useRef(null);
 const stopMakeupProgress=()=>{clearInterval(makeupProgressTimer.current);makeupProgressTimer.current=null};
 // Estimated waiting progress; only a committed, visible result can reach 100%.
 const startMakeupProgress=()=>{stopMakeupProgress();setMakeupProgress(1);makeupProgressTimer.current=setInterval(()=>setMakeupProgress(v=>v>=94?v:Math.min(94,v+Math.max(.15,(94-v)*.025))),700)};
 const finishMakeupProgress=async()=>{stopMakeupProgress();if(!mounted.current)return;setMakeupProgress(100);await new Promise(resolve=>setTimeout(resolve,350))};
 const [makeupCancelled,setMakeupCancelled]=useState(false);
 const closeProcessing=async()=>{
  if(makeupBusy){
   makeupOperationRef.current?.abort();stopMakeupProgress();setMakeupCancelled(true);
   setStatus('ยกเลิกการประมวลผลแล้ว · เก็บภาพเดิมไว้');
  }else{
   // Cancelling a just-uploaded AI job may require waiting for the server to
   // return its job ID. Release the blocking progress view immediately while
   // the parent safely cancels that late job and reconciles its credit.
   const pending=onCancelProcess?.();
   setProcessingPhoto(false);
   setStatus(englishFlow?'Cancellation requested. Previous photo kept.':'รับคำขอยกเลิกแล้ว รูปเดิมยังอยู่');
   if(pending&&typeof pending.catch==='function')void pending.catch(error=>setStatus(error?.message||'Cancellation could not be confirmed.'));
  }
 };
 useEffect(()=>()=>{makeupOperationRef.current?.abort();stopMakeupProgress()},[]);
 const processActive=processing||processingPhoto||makeupBusy||Boolean(processProgress.active);
 useEffect(()=>{
  if(!touch||touchLayersOpen||picker||touchOpen||touchMore||processActive||blockingAssetBusy)setTouchToolsOpen(false);
 },[touch,touchLayersOpen,picker,touchOpen,touchMore,processActive,blockingAssetBusy]);
 useEffect(()=>{
  if(!touch||!touchToolsOpen)return;
  const outside=e=>{
   if(e.target.closest?.('.studio-mobile-tool-menu,.studio-floating-tools'))return;
   setTouchToolsOpen(false);
   // A tap to dismiss the tool menu must not paint or move the photo.
   if(e.target.closest?.('.studio-stage')){e.preventDefault();e.stopPropagation()}
  };
  const escape=e=>{if(e.key==='Escape'){e.preventDefault();setTouchToolsOpen(false);touchToolsButtonRef.current?.focus()}};
  document.addEventListener('pointerdown',outside,true);document.addEventListener('keydown',escape);
  return()=>{document.removeEventListener('pointerdown',outside,true);document.removeEventListener('keydown',escape)};
 },[touch,touchToolsOpen]);
 const toggleTouchTools=e=>{
  const opening=!touchToolsOpen;setTouchToolsOpen(opening);setTouchLayersOpen(false);setTouchOpen(false);setTouchMore(false);setPicker(false);setTouchMenu(false);
  if(opening&&e.detail===0)requestAnimationFrame(()=>touchToolsMenuRef.current?.querySelector('button:not(:disabled)')?.focus());
 };
 const processLate=Number(processProgress.value)>=90;
 const displayProgress=makeupBusy?makeupProgress:(Number(processProgress.value)||1);
 useEffect(()=>{setLayers(ls=>{let changed=false;const next=ls.map(l=>{if(layerKind(l)!=='head'&&l.name!=='หัว · คอ · ผม')return l;const unlocked=trialUnlocked||paidOutputIds.includes(l.jobId),edit=editableOutputIds.includes(l.jobId);if((unlocked&&l.restrictedTrial)||(edit&&!l.fullEditUnlocked)){changed=true;return {...l,restrictedTrial:unlocked?false:l.restrictedTrial,outputUnlocked:unlocked||l.outputUnlocked,fullEditUnlocked:edit||l.fullEditUnlocked}}return l});return changed?next:ls})},[trialUnlocked,paidOutputIds,editableOutputIds]);
 // Cached preview rights and delayed checks belong to one account session.
 const [outputRights,setOutputRights]=useState(()=>({scope:accountScope,jobs:{}}));
 const sessionUnlockedJobs=useRef(new Set());
 const outputScopeRef=useRef(accountScope);
 if(outputScopeRef.current!==accountScope){outputScopeRef.current=accountScope;sessionUnlockedJobs.current.clear()}
 const verifiedJobs=outputRights.scope===accountScope?outputRights.jobs:{};
 const setVerifiedJobs=update=>setOutputRights(previous=>{
  if(outputScopeRef.current!==accountScope)return previous;
  return {scope:accountScope,jobs:update(previous.scope===accountScope?previous.jobs:{})};
 });
 const outputHeads=ls=>ls.filter(l=>layerKind(l)==='head'||l.name==='หัว · คอ · ผม'||l.kind==='source-photo');
 const nativeResultSize=items=>{
  const [head,...others]=outputHeads(items).filter(l=>l.visible!==false&&(l.opacity??1)>0);
  if(others.length||!['seedream-lab-native-frame-v1','seedream-lab-preframed-v1'].includes(head?.portraitFramingVersion))return null;
  const image=assets.current.get(head.id)?.original;
  const w=image?.naturalWidth||image?.width,h=image?.naturalHeight||image?.height;
  if(!w||!h)return null;
  return portraitCanvasSize(Math.min(3072,w),Math.min(4096,h));
 };
 const exportSize=()=>nativeResultSize(state.current)||defaultExportSize();
 const outputKey=outputHeads(layers).map(l=>l.jobId||(l.kind==='source-photo'?l.id:'missing')).join('|');
 const warningProofForJob=id=>JSON.stringify([paidWarningOutputIds.includes(id),downloadUnlockSignal?.jobId===id?downloadUnlockSignal.id:null]);
 const warningProofs=Object.fromEntries(outputHeads(layers).filter(l=>l.jobId).map(l=>[l.jobId,warningProofForJob(l.jobId)]));
 const warningProofKey=JSON.stringify(warningProofs),warningProofsRef=useRef(null);
 warningProofsRef.current={scope:accountScope,key:outputKey,revision:warningProofKey,proofs:warningProofs};
 const warningVerifiedJobs=Object.fromEntries(Object.entries(verifiedJobs).map(([id,right])=>[id,right?.paidWarningStamp===warningProofs[id]?right:unavailableOutputRights()]));

 useEffect(()=>{let cancelled=false;const heads=outputHeads(layers);
  Promise.all(heads.filter(l=>l.jobId).map(async l=>{const paidWarningStamp=warningProofForJob(l.jobId);let right;try{right=await onVerifyOutput?.(l.jobId)||unavailableOutputRights()}catch{right=unavailableOutputRights()}return [l.jobId,{...right,paidWarningStamp}]})).then(results=>{
   if(cancelled||outputScopeRef.current!==accountScope)return;
   for(const [id,right] of results)if(right?.unlocked===true)sessionUnlockedJobs.current.add(id);
   setVerifiedJobs(previous=>mergeOutputRights(previous,results));
  });return()=>{cancelled=true};
 },[accountScope,outputKey,paidOutputIds,onVerifyOutput,trialUnlocked,hasCredits,editingPurchasedImage,downloadUnlockSignal,warningProofKey]);
 const sessionAllowsOutput=heads=>trialUnlocked||hasCredits||editingPurchasedImage||savedWorkUnlocked||heads.every(l=>sessionUnlockedJobs.current.has(l.jobId));
 const restrictedTrial=outputHeads(layers).length?!outputHeads(layers).every(l=>verifiedJobs[l.jobId]?.unlocked):!hasCredits&&!trialUnlocked;
 const allowOutput=async({errorTitle,closeCropOnPurchase=false,downloadPreview,expectedOutputKey,expectedAccountScope=accountScope,consumeDownloadCredit=false,confirmedPayment=false,skipSuitCheck=false,onRetry,onAuditBlock}={})=>{
  const heads=outputHeads(state.current),key=heads.map(l=>l.jobId||(l.kind==='source-photo'?l.id:'missing')).join('|');
  const reportBlock=(event,details)=>{try{onAuditBlock?.(event,details)}catch{}};
  const current=()=>outputScopeRef.current===expectedAccountScope&&(expectedOutputKey===undefined||expectedOutputKey===key)&&key===outputHeads(state.current).map(l=>l.jobId||(l.kind==='source-photo'?l.id:'missing')).join('|');
  const changed=()=>{reportBlock('download_failed',{errorStage:'account',errorCode:outputScopeRef.current!==expectedAccountScope?'account_changed':'output_changed'});const message='บัญชีหรืองานเปลี่ยนแล้ว กรุณากดบันทึกหรือดาวน์โหลดอีกครั้ง';setStatus(message);if(errorTitle)setSavePopup({state:'error',title:errorTitle,message});return false};
  if(!current())return changed();
  if(state.current.some(l=>l.kind==='source-photo'&&!l.jobId)||!heads.length||heads.some(l=>!l.jobId)){
   reportBlock('download_failed',{errorStage:'source',errorCode:'source_unprocessed'});
   const message='กรุณาเพิ่มรูปก่อนดาวน์โหลด';
   setStatus(message);setSavePopup({state:'error',title:'ยังเตรียมรูปดาวน์โหลดไม่สำเร็จ',message});return false;
  }
  const warningStamps=Object.fromEntries(heads.map(l=>[l.jobId,warningProofForJob(l.jobId)]));
  const readRights=()=>Promise.all(heads.map(async l=>{try{return await onVerifyOutput?.(l.jobId,{prepareCheckout:!englishFlow&&Boolean(downloadPreview)&&!confirmedPayment})||unavailableOutputRights()}catch{return unavailableOutputRights()}}));
  let results=await readRights();
  if(!current())return changed();
  if(results.some(right=>right.photoAvailable===false&&!right.unlocked)){
   reportBlock('download_failed',{errorStage:'source',errorCode:'photo_expired'});
   const message=heads.every(l=>l.kind==='source-photo')?'กรุณาปิดหน้าดาวน์โหลดแล้วกดดาวน์โหลดอีกครั้งเพื่อเตรียมรูปเดิม':'รูปที่เลือกไม่พร้อมส่ง หากรูป AI หมดอายุ กรุณาสร้างรูปใหม่จากต้นฉบับก่อนชำระเงิน';
   setStatus(message);setSavePopup({state:'error',title:'ยังเตรียมรูปดาวน์โหลดไม่สำเร็จ',message});return false;
  }
  const accessOptions={purchaseAllowed:!confirmedPayment};
  let result=outputAccessResult(results,accessOptions);setVerifiedJobs(previous=>mergeOutputRights(previous,heads.map((l,i)=>[l.jobId,{...results[i],paidWarningStamp:warningStamps[l.jobId]}])));
  if(result.purchase&&consumeDownloadCredit&&typeof onUseDownloadCredit==='function'&&new Set(heads.map(l=>l.jobId)).size===1){
   const retry=message=>{reportBlock('download_failed',{errorStage:'rights',errorCode:'rights_unavailable'});message=message||'ยังยืนยันสิทธิ์ดาวน์โหลดไม่ได้ กรุณาลองใหม่ ไม่ต้องชำระเงินซ้ำ';setStatus(message);if(errorTitle)setSavePopup({state:'error',title:errorTitle,message});return false};
   let credit;
   try{credit=await onUseDownloadCredit(heads[0].jobId)}catch(error){if(!current())return changed();return retry(error.message)}
   if(!current())return changed();
   if(credit?.available!==false){
    if(credit?.available!==true||credit.unlocked!==true)return retry(credit?.message);
    // Redemption alone cannot authorize pixels. Recheck the same output after
    // the credit is committed, then retain the user's ordinary size picker.
    results=await readRights();if(!current())return changed();result=outputAccessResult(results);
    setVerifiedJobs(previous=>mergeOutputRights(previous,heads.map((l,i)=>[l.jobId,{...results[i],paidWarningStamp:warningStamps[l.jobId]}])));
    if(!result.allowed)return retry(result.purchase?undefined:result.message);
   }
  }
  if(!result.allowed){
   reportBlock(result.purchase?'rights_blocked':'download_failed',{errorStage:'rights',errorCode:result.purchase?'rights_required':result.code||'rights_unavailable'});setStatus(result.message);
   if(result.purchase){
    if(errorTitle)setSavePopup(null);
    if(closeCropOnPurchase)setDownloadCrop(null);
    const head=heads.length===1&&heads[0].kind!=='source-photo'&&heads[0];
    onRequestUnlock?.(!englishFlow&&downloadPreview&&head?{reason:'photo-download',jobId:head.jobId,preview:downloadPreview,latestPhoto:latestPhotoForCheckout(head.jobId)}:null);
   }
   else if(onRetry&&onDownloadProblem){if(closeCropOnPurchase&&['auth_required','output_not_found'].includes(result.code))setDownloadCrop(null);setSavePopup(null);onDownloadProblem(result,{retry:onRetry})}
   else if(errorTitle)setSavePopup({state:'error',title:errorTitle,message:result.message});
   return false
  }
  if(onSelectSuit&&!skipSuitCheck)try{const suit=state.current.find(l=>layerKind(l)==='suit'&&l.visible!==false)?.templatePath,policy=await onSelectSuit(heads[0].jobId,suit?[suit]:[],selectedOutfit());if(!current())return changed();setSuitPolicy(policy)}catch(e){reportBlock('download_failed',{errorStage:'suit',errorCode:'suit_unavailable'});setStatus(e.message);return false}
  if(heads.some(head=>head.protectedOutput?.version==='server-watermark-v1'))try{await ensureCleanOutputs();if(!current())return changed()}catch(error){reportBlock('download_failed',{errorStage:'rights',errorCode:'clean_output_unavailable'});setStatus(error.message);if(onRetry&&onDownloadProblem){if(closeCropOnPurchase&&['auth_required','output_not_found'].includes(error.code))setDownloadCrop(null);setSavePopup(null);onDownloadProblem(error,{retry:onRetry})}else if(errorTitle)setSavePopup({state:'error',title:errorTitle,message:error.message});return false}
  for(const head of heads)sessionUnlockedJobs.current.add(head.jobId);return true;
 };
 const [suitPolicy,setSuitPolicy]=useState({limited:false,choices:[]}),[suitPolicyError,setSuitPolicyError]=useState('');
 const showTrialWatermark=restrictedTrial&&!layers.some(l=>l.visible!==false&&hasProtectedOutput(l));
 const protectedOutputKey=layers.filter(hasProtectedOutput).map(l=>[l.id,l.protectedEdits?.revision||0].join(':')).join('|');
 const cleanOutputUpgradeRef=useRef(null);
 const ensureCleanOutputs=async()=>{
  if(cleanOutputUpgradeRef.current)return cleanOutputUpgradeRef.current;
  const pending=(async()=>{
   const scope=outputScopeRef.current,candidates=state.current.filter(hasProtectedOutput);
   if(!candidates.length)return;
   if(!onLoadCleanOutput)throw Error('กรุณารีเฟรชหน้าเว็บเพื่อรับภาพที่ปลดล็อก ไม่ต้องชำระเงินซ้ำ');
   const stamps=new Map(candidates.map(l=>[l.id,{source:l.source,edits:l.protectedEdits,count:l.protectedEdits?.ops.length,revision:l.protectedEdits?.revision||0,frame:JSON.stringify(l.sourceFrame)}]));
   const restored=new Map();for(const layer of candidates)restored.set(layer.id,await restoreProtectedLayer(layer,onLoadCleanOutput,{decode:image,renderMakeup:onMakeup,mixMakeup:mixMakeupLookSources}));
   if(scope!==outputScopeRef.current)throw Error('บัญชีเปลี่ยนแล้ว กรุณาเปิดงานเดิม');
   for(const [id,stamp]of stamps){const current=state.current.find(l=>l.id===id);if(!current||current.source!==stamp.source||current.protectedEdits!==stamp.edits||current.protectedEdits?.ops.length!==stamp.count||(current.protectedEdits?.revision||0)!==stamp.revision||JSON.stringify(current.sourceFrame)!==stamp.frame)throw Error('รูปเปลี่ยนระหว่างรับต้นฉบับ กรุณาดาวน์โหลดอีกครั้ง ไม่ต้องชำระซ้ำ')}
   const pixelKeys=['source','mask','warpSource','warpBaseMask','eraseRestoreSource','warpRestoreBase','processedOriginalSource','hairOriginalSource','realUniformOriginalSource','makeupBaseSource','makeupCleanBaseSource','makeupFullSource','studioSkinBaseSource','aiMakeupSource','protectedOutput','protectedEdits'];
   const next=state.current.map(l=>restored.has(l.id)?{...l,...Object.fromEntries(pixelKeys.filter(key=>key in restored.get(l.id)).map(key=>[key,restored.get(l.id)[key]]))}:l);
   if(!await hydrate(next,new Set(next.filter(l=>!restored.has(l.id)).map(l=>l.id)),()=>scope===outputScopeRef.current))throw lastHydrateErrorRef.current||Error('ยังแสดงภาพสะอาดไม่ได้ งานเดิมยังอยู่');
   setRevision(v=>v+1);drawNow();
  })();cleanOutputUpgradeRef.current=pending;
  try{return await pending}finally{if(cleanOutputUpgradeRef.current===pending)cleanOutputUpgradeRef.current=null}
 };
 useEffect(()=>{
  const heads=outputHeads(layers);
  if(ready&&!processActive&&!assetBusy&&heads.some(hasProtectedOutput)&&heads.every(l=>verifiedJobs[l.jobId]?.unlocked===true))void ensureCleanOutputs().catch(error=>setStatus(error.message));
 },[ready,processActive,assetBusy,outputKey,verifiedJobs,protectedOutputKey]);
 const [governmentPanelOpen,setGovernmentPanelOpen]=useState(false);
 const selectedOutfit=(items=state.current)=>items.find(l=>layerKind(l)==='suit'&&l.visible!==false)?.templatePath||outputHeads(items)[0]?.generatedOutfitTemplate||placementRef.current?.templatePath||'';
 const suitChoiceLimit=suitPolicy.limit===5?5:3;
 const currentSuit=layers.find(l=>layerKind(l)==='suit'&&l.visible!==false)?.templatePath||'';
 const governmentImageHead=outputHeads(layers).find(l=>l.kind==='head'&&l.kind!=='source-photo');
 const governmentTemplate=currentSuit||governmentImageHead?.generatedOutfitTemplate;
 const governmentTemplateInfo=templates.find(t=>t.template===governmentTemplate);
 const collarPins=outfitCollarPins(governmentTemplate,standardCollarPins);
 const policeUniform=isPoliceKhaki(governmentTemplate);
 const availableChestPins=policeUniform?POLICE_CHEST_PINS:chestPins;
 const governmentResult=!englishFlow&&Boolean(governmentImageHead)&&isGovernmentUniform(governmentTemplate,governmentTemplateInfo?.cat);
 // The result card is a display surface. Downloads still paint the native
 // layers into a separate canvas sized by exportSize().
 const easyProcessing=processActive||hairPlacementProgress!==null;
 const resultCanvasSize=easyMode&&governmentResult&&templates.length&&!easyProcessing?GOVERNMENT_RESULT_CANVAS_SIZE:null;
 const previewSize=nativeResultSize(layers);
 // Parent progress renders recreate the callback. Subscribe to actual output,
 // account, outfit and unlock changes, not the callback's object identity.
 const selectSuitPolicyRef=useRef(onSelectSuit);selectSuitPolicyRef.current=onSelectSuit;
 const hasSuitPolicyCallback=typeof onSelectSuit==='function';
 const suitPolicyUnlockId=downloadUnlockSignal?.id??null;
 useEffect(()=>{
  let cancelled=false;
  // AI guide preparation uses the separate AI entitlement, not a PNG slot.
  if(processActive||processRequestRef.current||thaiOutfitAiDraft||englishInlineAi)return;
  setSuitPolicy({limited:false,choices:[]});setSuitPolicyError('');
  const head=outputHeads(layers)[0];
  if(!head?.jobId||restrictedTrial||!hasSuitPolicyCallback)return;
  Promise.resolve().then(()=>selectSuitPolicyRef.current(head.jobId,currentSuit?[currentSuit]:[],selectedOutfit())).then(p=>{if(!cancelled&&outputScopeRef.current===accountScope)setSuitPolicy(p)}).catch(e=>{if(!cancelled&&outputScopeRef.current===accountScope)setSuitPolicyError(e.message)});
  return()=>{cancelled=true};
 },[accountScope,outputKey,currentSuit,restrictedTrial,hasSuitPolicyCallback,suitPolicyUnlockId,processActive,thaiOutfitAiDraft,englishInlineAi]);
 const canUseAllSuits=allOptionsAvailable||hasCredits||trialUnlocked||state.current.some(l=>(layerKind(l)==='head'||l.name==='หัว · คอ · ผม'||l.kind==='source-photo')&&(editableOutputIds.includes(l.jobId)||(verifiedJobs[l.jobId]?.checked!==false&&verifiedJobs[l.jobId]?.unlocked===true&&verifiedJobs[l.jobId]?.fullEdit===true)));
 const paidSessionOutput=outputHeads(layers).length>0&&sessionAllowsOutput(outputHeads(layers));
 const hasDownloadExitRight=hasPaidDownloadForJobs(outputHeads(layers).map(l=>l.jobId),warningVerifiedJobs,paidWarningOutputIds);
 const completedEasyTouchResult=touch&&easyMode&&!englishFlow&&outputHeads(layers).some(layer=>layer.kind!=='source-photo');
 const unloadCleanupRef=useRef(()=>{});
 useEffect(()=>{const cleanup=attachPaidBeforeUnload(hasDownloadExitRight||completedEasyTouchResult,window,completedEasyTouchResult?'รับรูปนี้ก่อนออกหรือไม่':undefined);unloadCleanupRef.current=cleanup;return cleanup},[hasDownloadExitRight,completedEasyTouchResult]);
 const visibleProcessRemaining=typeof processRemaining==='number'&&!hasCredits&&paidSessionOutput?0:processRemaining;
 const canChooseHair=state.current.some(l=>l.name==='หัว · คอ · ผม')||trialUnlocked||hasCredits||(allOptionsAvailable&&!paidSessionOutput);
 const hairOutfitReference=head=>{const right=verifiedJobs[head?.jobId];return right?.basicFreeHairOnly?(right.basicAiOutfitTemplates?.includes(head?.generatedOutfitTemplate)?head.generatedOutfitTemplate:right.basicAiOutfitTemplates?.[0]??head?.generatedOutfitTemplate??''):(head?.portraitMode==='male'||!englishFlow&&head?.portraitMode==='female'?currentGuideOutfit(state.current,placementRef.current,head):(state.current.find(l=>layerKind(l)==='suit')?.templatePath||placementRef.current?.templatePath||head?.generatedOutfitTemplate||''))};
 const canRestoreHair=(id,mode=hairGender,finish)=>{if(!englishFlow&&(mode==='female'||!basicFreeHairOnly))return false;const head=state.current.find(l=>layerKind(l)==='head'||l.name==='หัว · คอ · ผม');return !processHairPending&&!state.current.some(l=>l.id===sourceLayerRef.current)&&canReuseHair(id,mode,portraitFinishChoice(finish,head?.femaleEyeStyle,head?.initialFemaleEyeStyle,sourcePhoto?.idpromFemaleEyeStyle),hairOutfitReference(head))};
 const hasFreeHair=head=>Boolean(head&&(head.freeHairBaseOriginal===true||isFreeFemaleHair(head.hairId)||state.current.some(l=>l.kind==='hair-preview'&&l.hairHeadId===head.id&&isFreeFemaleHair(l.hairId))));
 const freeHairAllowed=head=>Boolean(head?.jobId&&(head.portraitMode||portraitMode)==='female'&&hairGender==='female'&&!processHairPending&&!state.current.some(l=>l.id===sourceLayerRef.current)&&(!head.hairId||head.hairId==='original'||(isFreeFemaleHair(head.hairId)&&head.freeHairBaseOriginal===true&&head.freeHairSourceJobId===head.jobId))&&!state.current.some(l=>l.kind==='hair-preview'&&l.hairHeadId===head.id&&!isFreeFemaleHair(l.hairId))&&(!head.freeHairBaseOriginal||(head.freeHairSourceJobId===head.jobId&&typeof head.hairOriginalSource==='string')));
 const showFreeHairNotice=()=>{setAppearanceError(null);setStatus(FREE_FEMALE_HAIR_MESSAGE);setSavePopup({state:'info',title:'ทรงผมปรับแต่งเอง',message:FREE_FEMALE_HAIR_MESSAGE})};
 const trackUniformSelection=(option,stage,mode)=>analyticsSelection({kind:'uniform',id:option?.id||option?.template?.split('/').pop()?.replace(/\.[^.]+$/,'')||'none',name:option?.title||option?.name||'ไม่เลือกชุด',gender:option?.gender||'unknown',category:option?.cat||'unknown',provider:'uniform',stage,mode,surface:'studio'});
 const trackHairSelection=(id,stage,mode)=>{
  const sourceOriginal=id===SOURCE_ORIGINAL_HAIR_ID;
  const option=femaleHair.find(h=>h.id===id)||maleHair.find(h=>h.id===id);
  if(id&&!option&&!sourceOriginal)return;
  const gender=sourceOriginal?hairGender:option?.gender||'unknown';
  analyticsSelection({kind:'hair',id:id||'original',name:option?.name||SOURCE_ORIGINAL_HAIR_LABEL,gender,category:'hair',provider:!id||sourceOriginal?'original':'seedream',stage,mode,surface:'studio'});
 };
 const trackPhotoType=(mode,stage)=>analyticsSelection({kind:'photo_type',id:mode,name:mode==='female'?'รูปผู้หญิง':'รูปผู้ชาย',gender:mode,category:'photo',provider:'user_choice',stage,mode:'new',surface:'studio'});
 // Available pro159 credits permit hairstyle generation without spending a download.
 // A redeemed work keeps its own premium right after the balance reaches zero.
 const basicFreeHairOnly=outputHeads(layers).some(l=>verifiedJobs[l.jobId]?.basicFreeHairOnly===true);
 const thaiTrialChoices=!basicFreeHairOnly&&(trialHairRemaining>0||trialUnlocked||allOptionsAvailable);
 const premiumHairAllowed=englishFlow?premiumHairCreditAvailable===true:(thaiTrialChoices||premiumHairCreditAvailable===true||outputHeads(layers).some(l=>verifiedJobs[l.jobId]?.premiumHair===true));
 const isPremiumHair=id=>englishFlow?isEnglishStudioDiamondHair(id,femaleHair.some(h=>h.id===id)?'female':'male'):(femaleHair.some(h=>h.id===id)&&!THAI_FREE_FEMALE_HAIR_IDS.includes(id))||(maleHair.some(h=>h.id===id)&&!THAI_FREE_MALE_HAIR_IDS.includes(id));
 // Diamond selections open the SAME package dialog as Download. Capture the
 // ACTUAL editor canvas at the moment of the click, not the uploaded original,
 // a previously generated image, or the hairstyle catalogue thumbnail.
 // No AI request or unlock is triggered while preparing this preview.
 const openDiamondHairOffer=(hairId,suit=null)=>{
  let preview=null;
  try{
   const current=canvasRef.current;
   if(current?.width&&current?.height){
    const thumb=document.createElement('canvas');
    thumb.width=360;
    thumb.height=Math.max(1,Math.round(thumb.width*current.height/current.width));
    const ctx=thumb.getContext('2d');
    if(ctx){
     ctx.drawImage(current,0,0,thumb.width,thumb.height);
     // Follow the existing download checkout's watermarked thumbnail style.
     ctx.save();
     ctx.translate(thumb.width/2,thumb.height/2);
     ctx.rotate(-.45);
     ctx.fillStyle='rgba(255,255,255,.55)';
     ctx.font='bold '+Math.round(thumb.width*.12)+'px sans-serif';
     ctx.textAlign='center';
     ctx.fillText('IDพร้อม',0,0);
     ctx.restore();
     preview=thumb.toDataURL('image/jpeg',.82);
    }
    thumb.width=1;thumb.height=1;
   }
  }catch{preview=paidWarningPreview()}
  const jobId=outputHeads(state.current).find(layer=>layer.kind!=='source-photo')?.jobId||'';
  onRequestUnlock?.({easyMode,reason:suit?'diamond-suit':'diamond-hair',hairId,template:suit?.template,preview,jobId,latestPhoto:latestPhotoForCheckout(jobId)});
 };
 const suitQuotaReached=option=>Boolean(option?.template&&suitPolicy.limited&&(suitPolicy.choices||[]).length>=suitChoiceLimit&&!(suitPolicy.choices||[]).includes(option.template));
 const suitNeedsPro=option=>!englishFlow&&isThaiPremiumJobSuit(option?.template)&&!premiumHairAllowed;
 const isCurrentMaleHair=id=>hairGender==='male'&&maleHair.some(h=>h.id===id&&h.sharedMale&&!h.hidden);
 const isSourceOrCurrentMaleHair=id=>id===SOURCE_ORIGINAL_HAIR_ID||isCurrentMaleHair(id);
 const chooseHair=id=>{
  // Legacy empty Thai female selections resolve to the visible first hairstyle.
  if(!id&&hairGender==='female'&&!englishFlow)id=firstGenerationHairFor('female');
  // The source upload uses assetBusy while its layers are being prepared.
  // Ignore taps in that short window instead of leaving a misleading error
  // after the new photo is ready.
  if(processRequestRef.current||processActive||assetBusy||!ready)return;
  if(englishFlow&&englishInlineAi){
   if(isPremiumHair(id)&&!premiumHairAllowed&&!canRestoreHair(id,englishInlineAi.gender,englishInlineAi.finish)){openDiamondHairOffer(id);return}
   if(!isFreeFemaleHair(id)){
    setEnglishInlineAi(d=>({...d,hair:id||'',finish:d.gender==='female'?'makeup':'natural',choiceStep:'ready',choiceOrigin:'hair'}));
    setEnglishDraft(d=>({...d,hair:id||''}));setSelectedHair(id||'');
   }
   return;
  }
  const pendingNewPhoto=processHairPending||state.current.some(l=>l.id===sourceLayerRef.current)||!state.current.some(l=>layerKind(l)==='head'||l.name==='หัว · คอ · ผม');
  if(!englishFlow&&basicFreeHairOnly&&!thaiOutfitAiDraft&&!pendingNewPhoto&&canRestoreHair(id,hairGender,easyFaceFinish)){
   setThaiPendingHair(null);setThaiChoiceFlow(null);setThaiHairFinishChoice(null);
   void applyHair(id,{restoreOnly:true});return;
  }
  // Basic keeps its existing same-outfit hair action. Other Studio hair choices
  // stay drafts until the outfit and final confirmation have been selected.
  if(!englishFlow&&(hairGender!=='female'||id===SOURCE_ORIGINAL_HAIR_ID)&&basicFreeHairOnly&&!thaiOutfitAiDraft&&!easyMode&&!pendingNewPhoto){
   if(isPremiumHair(id)&&!premiumHairAllowed&&!canRestoreHair(id,hairGender,easyFaceFinish)){openDiamondHairOffer(id);return}
   if(!isSourceOrCurrentMaleHair(id)&&!isFreeFemaleHair(id)&&!canRestoreHair(id,hairGender,easyFaceFinish)&&!paidHairAccess&&(trialHairRemaining<=0||!isTrialHairAllowed(id))){openDiamondHairOffer(id);return}
   setThaiPendingHair(null);setThaiChoiceFlow(null);setThaiHairFinishChoice(null);
   confirmThaiHair({hairId:id||'',portraitMode:hairGender,first:false});return;
  }
  // Hairstyle selection changes only the draft; the other choice opens next.
  if(!englishFlow){
   if(isPremiumHair(id)&&!premiumHairAllowed&&!canRestoreHair(id,hairGender,easyFaceFinish)){openDiamondHairOffer(id);return}
   if(!pendingNewPhoto&&!isSourceOrCurrentMaleHair(id)&&!isFreeFemaleHair(id)&&!canRestoreHair(id)&&!paidHairAccess&&(trialHairRemaining<=0||!isTrialHairAllowed(id))){openDiamondHairOffer(id);return}
   const chosen={hairId:id||'',portraitMode:hairGender,first:pendingNewPhoto};
   setSelectedHair(id||'');setAppearanceError(null);setPortraitProcessError(null);
   // Makeup is automatic; hairstyle choice stays a draft until Create.
   setThaiPendingHair(chosen);
   setThaiHairFinishChoice(null);
   setThaiChoiceFlow(hairGender==='female'||!easyMode?{origin:'hair',step:'ready'}:null);
   if(pendingNewPhoto)pendingHairProcessRef.current=chosen;
   setStatus('');return;
  }
  if(isFreeFemaleHair(id)&&!pendingNewPhoto){trackHairSelection(id,'select','free');void applyFreeHair(id);return}
  if(isPremiumHair(id)&&!premiumHairAllowed&&!canRestoreHair(id,hairGender,easyFaceFinish)){openDiamondHairOffer(id);return}
  const localHead=state.current.find(l=>layerKind(l)==='head'||l.name==='หัว · คอ · ผม');
  if(!id&&hairGender==='female'&&localHead?.freeHairBaseOriginal===true){trackHairSelection(id,'select','original');void applyFreeHair(id);return}
  if(englishFlow){const outfit=templates.find(t=>t.template===(currentSuit||(localHead&&hairOutfitReference(localHead))));if(outfit){void startOutfitAi(outfit,{hair:id||''})}else setStatus('Select an outfit before changing hairstyle.');return}
  if(!canRestoreHair(id)&&!paidHairAccess&&(trialHairRemaining<=0||!isTrialHairAllowed(id))){openDiamondHairOffer(id);appearanceFailure('hair','กรุณาตรวจสอบสิทธิ์ก่อนใช้ทรงผมนี้');return}
  const head=state.current.find(l=>layerKind(l)==='head'||l.name==='หัว · คอ · ผม');
  const newSourcePending=state.current.some(l=>l.id===sourceLayerRef.current);
  trackHairSelection(id,'select',id?'new':'original');
  if(processHairPending||newSourcePending||!head){
   if(!sourcePhoto){appearanceFailure('hair','กรุณาเพิ่มรูปต้นฉบับก่อน');return}
   if(!portraitMode){setPortraitChoiceOpen(true);return}
   pendingHairProcessRef.current={hairId:id||'',portraitMode:hairGender};
   void processPhoto({...pendingHairProcessRef.current,continueWithoutSave:true});return;
  }
  void applyHair(id);
 };

 // Select the finish for a new hairstyle and start ONE AI generation.
 // No stale React state is consulted after the user taps a choice.
 // A change is a DRAFT until the user has reviewed hairstyle, finish and
 // outfit and explicitly presses Create. Switching a tile cannot spend AI.
 const createThaiHairWithFinish=style=>{
  const choice=thaiHairFinishChoice;
  if(!choice||processRequestRef.current||processActive||assetBusy||!ready||!sourcePhoto)return;
  const finish=portraitFinishChoice(style);
  setEasyFaceFinish(finish);
  if(choice.first)sourcePhoto.idpromFemaleEyeStyle=finish;
  setThaiHairFinishChoice(null);setThaiPendingHair(choice);
  setThaiChoiceFlow({origin:'hair',step:'ready'});
  if(choice.first)pendingHairProcessRef.current=choice;
  setAppearanceError(null);setPortraitProcessError(null);setStatus('');
  setPicker('hair');setToolRailOpen(true);
 };
 const dismissThaiHairFinish=()=>{
  setThaiHairFinishChoice(null);setThaiPendingHair(null);setThaiChoiceFlow(null);
  const head=state.current.find(l=>layerKind(l)==='head'||l.name==='หัว · คอ · ผม');
  setSelectedHair(head?.hairId||'');
  if(head?.portraitMode==='female')setEasyFaceFinish(portraitFinishChoice(head.femaleEyeStyle,head.initialFemaleEyeStyle));
  setStatus('');
 };
 const paidReplacementOutfit=()=>{
  const path=sourcePhoto?.idpromPaidPhotoReplacement&&sourcePhoto.idpromReplacementOutfit;
  if(!isThaiOutfitPath(path))return '';
  const outfit=templates.find(option=>option.template===path);
  return !outfit?.gender||outfit.gender===hairGender||outfit.cat==='gown'?path:'';
 };
 const confirmThaiHair=(immediateChoice=null)=>{
  if(englishFlow||processRequestRef.current||suitRequestRef.current?.kind==='suit'||processActive||assetBusy||!ready||!sourcePhoto)return;
  const activeHead=state.current.find(l=>layerKind(l)==='head'||l.name==='หัว · คอ · ผม');
  const pendingOutfit=easyMode?easyOutfitDraft:'';
  const direct=typeof immediateChoice?.hairId==='string'?immediateChoice:null;
  const pending=direct||thaiPendingHair;
  if(!direct&&hairGender==='female'&&thaiChoiceFlow?.step!=='ready')return;
  if(!pendingOutfit&&!currentSuit&&!(activeHead&&hairOutfitReference(activeHead))&&!paidReplacementOutfit()){setStatus('กรุณาเลือกชุดก่อนสร้างภาพ');return;}
  const currentFinish=activeHead?portraitFinishChoice(activeHead.femaleEyeStyle,activeHead.initialFemaleEyeStyle):'natural';
  const chosenFinish=hairGender==='female'?'makeup':'natural';
  const finishChanged=Boolean(hairGender==='female'&&activeHead&&currentFinish!==chosenFinish);
  const sourceOriginal=pending?.hairId===SOURCE_ORIGINAL_HAIR_ID;
  if(!pending&&!finishChanged)return;
  if((sourceOriginal||basicFreeHairOnly&&hairGender!=='female')&&!pendingOutfit&&activeHead&&!finishChanged&&(pending?.hairId??activeHead.hairId??'')===(activeHead.hairId||'')&&hairOutfitReference(activeHead)===activeHead.generatedOutfitTemplate){
   // Exactly the already visible combination: no request, no credit, no delay.
   setThaiPendingHair(null);setThaiChoiceFlow(null);setStatus('');return;
  }
  const selection=pending||{hairId:activeHead?.hairId||'',portraitMode:hairGender,first:!activeHead};
  if(pendingOutfit){processEasyPhoto(selection.hairId);return}
  // Both Thai female surfaces submit the same complete original-upload request.
  // No old head, hairstyle overlay, saved portrait or Studio-only outfit override.
  if(selection.portraitMode==='female'&&!(sourceOriginal&&basicFreeHairOnly&&activeHead)){
   const hairId=selection.hairId||firstGenerationHairFor('female');
   sourcePhoto.idpromFemaleEyeStyle=chosenFinish;
   pendingHairProcessRef.current={hairId,portraitMode:'female'};
   void processPhoto({hairId,portraitMode:'female',continueWithoutSave:true,confirmLockedLayer:true});
   return;
  }
  if(selection.first||!activeHead||state.current.some(l=>l.id===sourceLayerRef.current)){
   sourcePhoto.idpromFemaleEyeStyle=chosenFinish;
   pendingHairProcessRef.current={hairId:selection.hairId,portraitMode:selection.portraitMode};
   void processPhoto({hairId:selection.hairId,portraitMode:selection.portraitMode,continueWithoutSave:true,confirmLockedLayer:true});
  }else void applyHair(selection.hairId,{femaleEyeStyle:chosenFinish,portraitMode:selection.portraitMode,confirmLockedLayer:true,appearanceKind:finishChanged&&(selection.hairId||'')===(activeHead.hairId||'')?'makeup':'hair'});
 };
 const cancelThaiHair=()=>{
  if(englishFlow||processRequestRef.current||processActive||assetBusy)return;
  pendingHairProcessRef.current=null;
  setThaiPendingHair(null);
  setThaiHairFinishChoice(null);
  setThaiChoiceFlow(null);
  const activeHead=state.current.find(l=>layerKind(l)==='head'||l.name==='หัว · คอ · ผม');
  setSelectedHair(activeHead?.hairId||'');
  if(activeHead?.portraitMode==='female')setEasyFaceFinish(portraitFinishChoice(activeHead.femaleEyeStyle,activeHead.initialFemaleEyeStyle));
  setStatus('');
 };
 useEffect(()=>{if(processRequestRef.current)return;const head=layers.find(l=>l.name==='หัว · คอ · ผม');if(head?.jobId)window.dispatchEvent(new CustomEvent('idprom-output-job',{detail:{jobId:head.jobId,isTrial:Boolean(head.restrictedTrial&&!paidOutputIds.includes(head.jobId))}}))},[layers,paidOutputIds]);
 const watermarkRef=useRef(null);
 const [watermarkRect,setWatermarkRect]=useState(null);
 useEffect(()=>{if(!restrictedTrial){setWatermarkRect(null);return}const c=canvasRef.current,stage=stageRef.current;if(!c||!stage)return;const update=()=>{const r=c.getBoundingClientRect(),p=stage.getBoundingClientRect();setWatermarkRect({left:r.left-p.left-stage.clientLeft,top:r.top-p.top-stage.clientTop,width:900,height:1200,transformOrigin:'0 0',transform:`scale(${r.width/900},${r.height/1200})`,gridTemplateColumns:'repeat(3,minmax(0,1fr))',gridTemplateRows:'repeat(9,minmax(0,1fr))',gridAutoRows:'auto'})};update();const stopObserving=observeElementResize(update,c,stage);window.addEventListener('resize',update);return()=>{stopObserving();window.removeEventListener('resize',update)}},[restrictedTrial,ready,view,touch,touchOpen,touchMore,picker]);
 const viewFrame=useRef(null),viewTimer=useRef(null);
 const applyView=()=>{viewFrame.current=null;const v=viewRef.current,c=canvasRef.current,o=outlineRef.current;if(!c)return;c.style.transform=`translate(${v.x}px,${v.y}px) scale(${v.zoom})`;if(watermarkRef.current){const r=c.getBoundingClientRect(),p=stageRef.current.getBoundingClientRect();Object.assign(watermarkRef.current.style,{left:(r.left-p.left-stageRef.current.clientLeft)+'px',top:(r.top-p.top-stageRef.current.clientTop)+'px',transform:`scale(${r.width/900},${r.height/1200})`})}if(o){const r=c.getBoundingClientRect(),p=stageRef.current.getBoundingClientRect();Object.assign(o.style,{left:(r.left-p.left)+'px',top:(r.top-p.top)+'px',width:r.width+'px',height:r.height+'px'})}};
 const commitView=()=>{if(viewFrame.current!==null){cancelAnimationFrame(viewFrame.current);applyView()}clearTimeout(viewTimer.current);setView({...viewRef.current})};
 const queueView=next=>{viewRef.current=typeof next==='function'?next(viewRef.current):next;if(viewFrame.current===null)viewFrame.current=requestAnimationFrame(applyView);clearTimeout(viewTimer.current);viewTimer.current=setTimeout(commitView,120)};
 useEffect(()=>{viewRef.current=view;if(viewFrame.current===null)applyView()},[view]);
 useEffect(()=>()=>{if(viewFrame.current!==null)cancelAnimationFrame(viewFrame.current);clearTimeout(viewTimer.current)},[]);
 const current=layers.find(l=>l.id===selected);
 const desktopCollar=!touch&&(layerKind(current||{})==='collar'||Boolean(current?.collarParts));
 const independentCollar=Boolean(current&&assets.current.get(current.id)?.parts&&!assets.current.get(current.id)?.warped);
 const singleCollarSide=desktopCollar&&independentCollar&&['left','right'].includes(collarSide)?collarSide:null;
 useEffect(()=>{if(desktopCollar)setInspectorSection('properties')},[selected,desktopCollar]);
 const exitRequestRef=useRef();
 const paidWarningPreview=()=>{try{return canvasRef.current?.toDataURL('image/jpeg',.8)||null}catch{return null}};
 const warningScope=()=>({scope:accountScope,key:outputHeads(state.current).map(l=>l.jobId||(l.kind==='source-photo'?l.id:'missing')).join('|')});
 const warningIsCurrent=warning=>Boolean(warning&&warning.scope===outputScopeRef.current&&warning.key===warningScope().key);
 const initialSaveMarkedRef=useRef(false);
 useEffect(()=>{if(!ready||initialSaveMarkedRef.current)return;initialSaveMarkedRef.current=true;if(savedWorkUnlocked)lastSavedLayersRef.current=state.current},[ready,savedWorkUnlocked]);
 const requestExit=(action='home')=>{if(dismissFileSavePanel())return;if(processActive||assetBusy||!ready||savingRef.current||exportingRef.current||accountSaveNotice?.state==='saving')return;if(completedEasyTouchResult&&action!=='logout'){setExitPrompt({...warningScope(),easyResult:true,reload:action==='reload'});return}if(!warningRightsKnown()){setStatus('กำลังตรวจสอบสิทธิ์รูป กรุณาลองอีกครั้ง');void retryWarningRights();return}if(!hasDownloadExitRight){if(action==='logout')onLogout?.();else onClose(snapshot());return}setExitPrompt({...warningScope(),logout:action==='logout',preview:paidWarningPreview()})};
 const requestLogout=()=>requestExit('logout');
 const finishWarningExit=warning=>{if(!warningIsCurrent(warning))return;if(warning.reload){unloadCleanupRef.current();window.location.reload();return}if(warning.logout)onLogout?.({confirmed:true});else onClose(snapshot())};
 exitRequestRef.current=requestExit;
 useEffect(()=>{if(!completedEasyTouchResult)return;const refresh=event=>{if(event.key==='F5'||((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='r')){event.preventDefault();exitRequestRef.current('reload')}};window.addEventListener('keydown',refresh);return()=>window.removeEventListener('keydown',refresh)},[completedEasyTouchResult]);
 useEffect(()=>{if(!touch)return;const token=uid(),prior=window.history.state,guard={...prior,idpromStudioExit:token};let active=true;window.history.pushState(guard,'');const back=event=>{if(!active||window.idpromResultPanelBackPending||event.idpromResultPanelHandled||document.querySelector('.thai-mobile-result-tool-panel'))return;window.history.pushState(guard,'');exitRequestRef.current()};window.addEventListener('popstate',back);return()=>{active=false;window.removeEventListener('popstate',back);if(window.history.state?.idpromStudioExit===token)window.history.back()}},[touch]);


 const snapshot=()=>{
  // Reuse PNG strings only during this synchronous snapshot; edited canvases
  // must be encoded again by the next save, even when their identity is unchanged.
  const encoded=new WeakMap();
  const encodeCanvas=surface=>{if(!encoded.has(surface))encoded.set(surface,surface.toDataURL());return encoded.get(surface)};
  const encode=source=>source instanceof HTMLCanvasElement?encodeCanvas(source):source;
  return state.current.map(l=>{
   const a=assets.current.get(l.id);
   return {...l,source:encode(l.source),studioSkinBaseSource:encode(l.studioSkinBaseSource),aiMakeupSource:encode(l.aiMakeupSource),processedOriginalSource:encode(l.processedOriginalSource),realUniformOriginalSource:encode(l.realUniformOriginalSource),collarParts:l.collarParts?{left:encode(l.collarParts.left),right:encode(l.collarParts.right)}:l.collarParts,makeupBaseSource:encode(l.makeupBaseSource),makeupFullSource:encode(l.makeupFullSource),mask:a==null?l.mask:encodeCanvas(a.mask)||l.mask,warpSource:a?.warped==null?null:encodeCanvas(a.warped)||null,warpBaseMask:encode(a?.warpBaseMask)||null,eraseRestoreSource:encode(a?.eraseRestoreSource)||null,warpRestoreBase:encode(a?.warpRestoreBase)||null};
  });
 };
 if(purchaseSnapshotRef)purchaseSnapshotRef.current=()=>{flushTransforms();return {layers:snapshot(),placement:placementRef.current,sourcePhoto,originalPreview:compareSourceRef.current,downloadChoice:pendingDownloadChoiceRef.current}};
 // After the user edits a purchased photo, update that SAME purchased-photo
 // row automatically. Never require a separate saved-work slot or Save button.
 const purchasedChangeObservedRef=useRef(false),purchasedEditCallbackRef=useRef(onPurchasedEdit);
 purchasedEditCallbackRef.current=onPurchasedEdit;
 useEffect(()=>{
  if(!ready||!sourcePhoto||processActive||blockingAssetBusy||restrictedTrial)return;
  if(!purchasedChangeObservedRef.current){purchasedChangeObservedRef.current=true;return}
  const expectedKey=outputKey,expectedScope=accountScope;
  const timer=setTimeout(async()=>{
   if(!mounted.current||!purchasedEditCallbackRef.current||processRequestRef.current||hydratingRef.current||outputScopeRef.current!==expectedScope||outputHeads(state.current).map(l=>l.jobId||(l.kind==='source-photo'?l.id:'missing')).join('|')!==expectedKey)return;
   try{
    flushTransforms();
    await purchasedEditCallbackRef.current({layers:snapshot(),placement:placementRef.current,sourcePhoto,originalPreview:compareSourceRef.current});
   }catch(error){if(mounted.current&&outputScopeRef.current===expectedScope)setStatus('บันทึกการแก้ไขในรูปที่ซื้อแล้วไม่สำเร็จ: '+(error.message||'กรุณาลองอีกครั้ง'))}
  },2400);
  return()=>clearTimeout(timer);
 },[layers,revision,ready,processActive,blockingAssetBusy,restrictedTrial,accountScope,outputKey]);

 const historyAssets=useRef(new WeakMap());
 const sourcePhotoRef=useRef(sourcePhoto);sourcePhotoRef.current=sourcePhoto;
 const hairStyleMemory=useRef(createHairStyleMemory());
 // Thai PNG re-placement must reuse its exact previous geometric frame and
 // transform. Never recompute it from a full-body AI portrait's placement.
 const removedThaiSuitRef=useRef(null);
 const saveRemovedThaiSuit=layer=>{
  if(englishFlow||layerKind(layer)!=='suit'||!layer.templatePath)return;
  const frame=layer.sourceFrame||layer.collarFrame;
  if(!frame||![frame.x,frame.y,frame.w,frame.h].every(Number.isFinite)||frame.w<=0||frame.h<=0)return;
  removedThaiSuitRef.current={templatePath:layer.templatePath,sourceFrame:{...frame},collarFrame:{...(layer.collarFrame||frame)},
   x:layer.x??0,y:layer.y??0,scale:layer.scale??1,rotation:layer.rotation??0,
   squeezeX:layer.squeezeX??1,squeezeY:layer.squeezeY??1,opacity:layer.opacity??1};
 };
 useEffect(()=>{removedThaiSuitRef.current=null},[sourcePhoto]);
 const youcamHairMemory=useRef(new Map());
 const historySnapshot=()=>{const map=new Map(),next=state.current.map(l=>{
  const a=assets.current.get(l.id);if(!a)return {...l};
  if(!a.historyPixels)a.historyPixels={source:a.directPixelsReady?copySurface(a.original):l.source,mask:copySurface(a.mask),warpSource:copySurface(a.warped),warpBaseMask:a.warpBaseMask,eraseRestoreSource:copySurface(a.eraseRestoreSource),warpRestoreBase:a.warpRestoreBase};
  map.set(l.id,{pixels:a.historyPixels,original:a.directPixelsReady?a.historyPixels.source:a.original,parts:a.parts,thumbnail:a.thumbnail,frameSources:a.frameSources});
  return {...l,...a.historyPixels};
 });historyAssets.current.set(next,map);return next};
 const restoreHistory=next=>{const cached=historyAssets.current.get(next);if(!cached)return false;
  const map=new Map();for(const l of next){const saved=cached.get(l.id);if(!saved)return false;const old=assets.current.get(l.id);
   if(old?.historyPixels===saved.pixels){map.set(l.id,old);continue}
   const p=saved.pixels;map.set(l.id,{original:saved.original,sourceFrame:l.sourceFrame,parts:saved.parts,thumbnail:saved.thumbnail,frameSources:saved.frameSources,mask:copySurface(p.mask),warped:copySurface(p.warpSource),warpBaseMask:p.warpBaseMask,eraseRestoreSource:copySurface(p.eraseRestoreSource),warpRestoreBase:p.warpRestoreBase,directPixelsReady:Boolean(p.eraseRestoreSource),pixelSurfaceOwned:false,buffer:canvas(),dirty:true,bounds:null,historyPixels:p});
  }
  assets.current=map;state.current=syncHairAttachments(next.map(l=>({...l})));
  const id=state.current.find(l=>l.id===selectedRef.current)?.id||null;selectedRef.current=id;setSelected(id);setLayers(state.current);setSelectedHair(state.current.find(l=>l.kind==='hair-preview'&&l.hairRole!=='back')?.hairId||state.current.find(l=>layerKind(l)==='head')?.hairId||'');drawNow();return true;
 };
 const [trialCards,setTrialCards]=useState([]);
 const trialCardsRef=useRef([]);
 // A replacement upload clears its gallery, but the quota dialog can still
 // recover the last completed photo for this account in the current editor.
 const latestTrialCardRef=useRef(null);
 useEffect(()=>{trialCardsRef.current=[];setTrialCards([])},[accountScope,sourcePhoto]);
 useEffect(()=>{latestTrialCardRef.current=null},[accountScope]);
 const captureTrialCard=()=>{
  if(englishFlow||!onCaptureTrialPhoto)return;
  const heads=outputHeads(state.current);
  const head=heads[0];
  if(heads.length!==1||!head?.jobId||head.kind==='source-photo'||head.workEditPurchaseOnly)return;
  const output=onCaptureTrialPhoto(head.jobId,head.hairId);
  if(!output||trialCardsRef.current.some(card=>card.jobId===head.jobId))return;
  flushTransforms();
  const scene=historySnapshot();
  const surface=Object.assign(document.createElement('canvas'),{width:120,height:160});
  let thumbnail;
  try{
   const ctx=surface.getContext('2d');
   paintEditorScene(ctx,state.current);
   ctx.setTransform(1,0,0,1,0,0);
   if(!state.current.some(hasProtectedOutput)&&!verifiedJobs[head.jobId]?.unlocked&&!head.outputUnlocked)drawDownloadWatermark(ctx,{width:surface.width,height:surface.height});
   thumbnail=surface.toDataURL('image/jpeg',.82);
  }catch(error){console.warn('Trial thumbnail unavailable',error?.name);return}
  finally{surface.width=surface.height=1}
  const number=(trialCardsRef.current.at(-1)?.number||0)+1;
  const card={jobId:head.jobId,thumbnail,scene,assets:historyAssets.current.get(scene),output,placement:placementRef.current,number,sourcePhoto,accountScope,compareSource:compareSourceRef.current,originalImage:before.current};
  latestTrialCardRef.current=card;
  trialCardsRef.current=[...trialCardsRef.current,card].slice(-15);
  setTrialCards(trialCardsRef.current);
 };
 const galleryJobId=outputHeads(layers)[0]?.jobId;
 useEffect(()=>{
  if(ready&&!assetBusy&&!processActive&&!hydratingRef.current&&!processRequestRef.current&&!trialCardsRef.current.length)captureTrialCard();
 },[ready,assetBusy,processActive,galleryJobId,accountScope,sourcePhoto]);
 const trialCardCanRestore=(card,allowSourceChange=false)=>Boolean(
  card?.assets&&card.accountScope===outputScopeRef.current&&
  (allowSourceChange||card.sourcePhoto===sourcePhoto&&!state.current.some(l=>l.id===sourceLayerRef.current))&&
  card.output.canRestore({allowSourceChange})
 );
 const restoreTrialCard=(card,{allowSourceChange=false,fromCheckout=false}={})=>{
  if(!ready||assetBusy||processActive||processRequestRef.current||hydratingRef.current||(!fromCheckout&&trialPhotoSwitchLocked)||downloadCropRef.current||!trialCardCanRestore(card,allowSourceChange))return false;
  flushTransforms();
  historyAssets.current.set(card.scene,card.assets);
  if(!restoreHistory(card.scene))return false;
  placementRef.current=card.placement;
  if(card.sourcePhoto!==sourcePhoto){
   sourcePhotoRef.current=card.sourcePhoto;setSourcePhoto(card.sourcePhoto);
   compareSourceRef.current=card.compareSource;before.current=card.originalImage;setCompareReady(Boolean(before.current));
   sourceLayerRef.current=null;setEasyPhotoTypeSelected(true);
  }
  card.output.restore({allowSourceChange});
  resetPhotoHistory();resetBrushSession();setTool('move');setComparing(false);setView({zoom:1,x:0,y:0});
  const head=outputHeads(state.current)[0];
  setSelected(head.id);setSelectedHair(head.hairId||'');setHairGender(head.portraitMode||'female');setPortraitMode(head.portraitMode||'female');
  setEasyFaceFinish(portraitFinishChoice(head.femaleEyeStyle,head.initialFemaleEyeStyle));
  setThaiPendingHair(null);setThaiHairFinishChoice(null);setThaiChoiceFlow(null);setThaiOutfitAiDraft(null);
  pendingHairProcessRef.current=null;retryProcessOptionsRef.current=null;setPortraitProcessError(null);setAppearanceError(null);setProcessHairPending(false);setHairConfirmed(true);
  setRevision(v=>v+1);setStatus('แสดงรูปที่เลือกแล้ว');
  return true;
 };
 const openTrialCard=card=>{
  if(!outputHeads(state.current).some(l=>l.jobId===card.jobId))restoreTrialCard(card);
 };
 const latestPhotoForCheckout=jobId=>{
  const card=latestTrialCardRef.current;
  if(englishFlow||!jobId||card?.jobId===jobId||!trialCardCanRestore(card))return;
  return {jobId:card.jobId,preview:card.thumbnail,open:()=>{
   const pending=pendingDownloadChoiceRef.current;
   const choice=pending?.requested&&downloadChoiceForJobs(pending,[jobId]);
   if(!restoreTrialCard(card,{fromCheckout:true}))return false;
   if(choice){
    const {sizeId,format,copies}=choice;
    pendingDownloadChoiceRef.current=rememberDownloadChoice({...DEFAULT_PHOTO_CROP,sizeId,format,copies},[card.jobId],{requested:true});
   }
   return true;
  }};
 };
 const resetPhotoHistory=()=>{undo.current=[];redo.current=[];historyAssets.current=new WeakMap();historyTruncatedRef.current=false;historyBoundaryNoticeRef.current=false;setHistoryNotice(null)};
 // AI results are valid Undo/Redo history steps just like manual edits.
 // Do not clear snapshots after switching hairstyle or Makeup within the same
 // uploaded photo. Keep up to the existing 15 prior states and branch on Edit.
 const rememberProcessedHistory=previous=>{
  undo.current.push(previous);
  if(undo.current.length>15){undo.current.shift();historyTruncatedRef.current=true;historyBoundaryNoticeRef.current=false}
  redo.current=[];
  setHistoryNotice(null);
 };
 const remember=e=>{if(assetBusy)return;if(e?.type==='pointerdown'&&!isPrimaryEditingPointer(e))return;flushTransforms();undo.current.push(historySnapshot());if(undo.current.length>15){undo.current.shift();historyTruncatedRef.current=true;historyBoundaryNoticeRef.current=false;}redo.current=[];setRevision(v=>v+1)};
 const deleteLayer=id=>{if(!ready||assetBusy||processActive||comparing||!state.current.some(l=>l.id===id))return;remember();const removed=state.current.find(l=>l.id===id);if(removed)saveRemovedThaiSuit(removed);const next=state.current.filter(l=>l.id!==id&&l.hairHeadId!==id);state.current=next;setLayers(next);if(selectedRef.current===id){setSelected(null);setCursor(null);setLayerGuide(false)}setStatus('ลบเลเยอร์แล้ว · กดย้อนกลับเพื่อคืน')};
 const hydratingRef=useRef(false);
 const lastHydrateErrorRef=useRef(null);
 async function hydrate(next,unchangedIds=null,canCommit=()=>true,{preservePortraitFrame=false}={}){lastHydrateErrorRef.current=null;flushTransforms();next=syncHairAttachments(next);if(!englishFlow)next=withoutObsoleteThaiNeckBridges(next);if(trialUnlocked)next=next.map(l=>({...l,restrictedTrial:false,outputUnlocked:true}));const token=++loading.current;hydratingRef.current=true;if(!assets.current.size)setReady(false);const map=new Map();try{
  // Decoding every source sequentially makes reopening a purchased image wait
  // for each layer one by one. Decode up to three independent layers at once
  // while preserving the atomic commit after ALL layers have loaded.
  const layerQueue=[...next],hydrateLayer=async l=>{if((layerKind(l)==='head'||l.name==='หัว · คอ · ผม')&&!l.processedOriginalSource)l.processedOriginalSource=l.hairOriginalSource||l.source;if(unchangedIds?.has(l.id)&&assets.current.has(l.id)){map.set(l.id,assets.current.get(l.id));return}if(!(l.source instanceof HTMLCanvasElement)&&!/^data:image\/(png|jpeg|webp);base64,/.test(l.source))throw Error('โปรเจกต์ต้องใช้ภาพ PNG ในไฟล์');if(layerKind(l)==='suit'&&!l.collarFrame){const p=placementRef.current;l.collarFrame=p?{x:p.uX/p.W*W,y:p.uY/p.H*H,w:p.uW/p.W*W,h:p.uH/p.H*H}:{x:0,y:0,w:W,h:H}}if(l.sourceFrame&&(![l.sourceFrame.x,l.sourceFrame.y,l.sourceFrame.w,l.sourceFrame.h].every(Number.isFinite)||l.sourceFrame.w<=0||l.sourceFrame.h<=0))throw Error('ตำแหน่งภาพต้นทางไม่ถูกต้อง');let original=await image(l.source);if(original.width<1||original.height<1)throw Error('ขนาดภาพเลเยอร์ไม่ถูกต้อง');let parts=null;if(l.collarParts||layerKind(l)==='collar'){if(!l.collarParts){const split=splitNativeCollarParts(original,(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}));l.collarParts={left:split.left.toDataURL(),right:split.right.toDataURL()}}parts={};for(const side of ['left','right']){const src=l.collarParts[side];if(!(src instanceof HTMLCanvasElement)&&!/^data:image\/(png|jpeg|webp);base64,/.test(src))throw Error('ภาพเข็มปกคอไม่ถูกต้อง');const im=await image(src);if(im.width!==(l.sourceFrame?original.width:W)||im.height!==(l.sourceFrame?original.height:H))throw Error('ขนาดเข็มปกคอไม่ถูกต้อง');parts[side]=im}}if(parts&&!l.warpSource){const f=l.sourceFrame||{x:0,y:0,w:W,h:H};if(f.x>-128||f.y>-128||f.x+f.w<W+128||f.y+f.h<H+128){const nf={x:Math.min(-128,f.x),y:Math.min(-128,f.y),w:0,h:0};nf.w=Math.max(W+128,f.x+f.w)-nf.x;nf.h=Math.max(H+128,f.y+f.h)-nf.y;const density=Math.min(2,original.width/f.w),bw=Math.ceil(nf.w*density),bh=Math.ceil(nf.h*density);const expand=im=>{const c=Object.assign(document.createElement('canvas'),{width:bw,height:bh});c.getContext('2d').drawImage(im,(f.x-nf.x)*bw/nf.w,(f.y-nf.y)*bh/nf.h,f.w*bw/nf.w,f.h*bh/nf.h);return c};original=expand(original);for(const side of ['left','right'])parts[side]=expand(parts[side]);if(l.mask)l.mask=expand(await image(l.mask));l.source=original;l.sourceFrame=nf;l.collarParts={left:parts.left,right:parts.right};for(const key of ['eraseRestoreSource','warpRestoreBase'])if(l[key])l[key]=expand(await image(l[key]));}}const mask=l.sourceFrame?Object.assign(document.createElement('canvas'),{width:original.width,height:original.height}):canvas(),m=mask.getContext('2d');if(l.mask){if(!(l.mask instanceof HTMLCanvasElement)&&!/^data:image\/(png|jpeg|webp);base64,/.test(l.mask))throw Error('Mask ไม่ถูกต้อง');m.drawImage(l.mask instanceof HTMLCanvasElement?l.mask:await image(l.mask),0,0,mask.width,mask.height)}else{m.fillStyle='#fff';m.fillRect(0,0,mask.width,mask.height)}let warped=null;if(l.warpSource){if(!(l.warpSource instanceof HTMLCanvasElement)&&!/^data:image\/(png|jpeg|webp);base64,/.test(l.warpSource))throw Error('ภาพบิดไม่ถูกต้อง');const im=l.warpSource instanceof HTMLCanvasElement?l.warpSource:await image(l.warpSource);if(im.width<1||im.height<1||im.width>(l.collarParts?16384:8192)||im.height>8192)throw Error('ขนาดภาพบิดไม่ถูกต้อง');warped=Object.assign(document.createElement('canvas'),{width:im.width,height:im.height});warped.getContext('2d').drawImage(im,0,0)}if(l.warpBaseMask&&!(l.warpBaseMask instanceof HTMLCanvasElement)&&!/^data:image\/(png|jpeg|webp);base64,/.test(l.warpBaseMask))throw Error('Mask ต้นฉบับไม่ถูกต้อง');let eraseRestoreSource=null,warpRestoreBase=null;for(const key of ['eraseRestoreSource','warpRestoreBase'])if(l[key]){if(!(l[key] instanceof HTMLCanvasElement)&&!/^data:image\/(png|jpeg|webp);base64,/.test(l[key]))throw Error('ภาพอ้างอิงคืนขอบไม่ถูกต้อง');const im=l[key] instanceof HTMLCanvasElement?l[key]:await image(l[key]);if(im.width!==original.width||im.height!==original.height)throw Error('ขนาดภาพอ้างอิงคืนขอบไม่ตรงกับเลเยอร์');const c=copySurface(im);if(key==='eraseRestoreSource')eraseRestoreSource=c;else warpRestoreBase=c}const frameSources={};for(const key of FRAME_SOURCE_FIELDS)if(l[key])frameSources[key]=l[key]===l.source?original:await image(l[key]);const warpBaseMask=l.warpBaseMask?copySurface(l.warpBaseMask instanceof HTMLCanvasElement?l.warpBaseMask:await image(l.warpBaseMask)):null;const loaded={original,sourceFrame:l.sourceFrame,parts,mask,warped,warpBaseMask,eraseRestoreSource,warpRestoreBase,frameSources,directPixelsReady:Boolean(eraseRestoreSource),buffer:canvas(),dirty:true,bounds:null};initializeProtectedEdits(l,loaded);
   if(!englishFlow&&l.kind==='head'&&supportsKhakiNameplate(l.generatedOutfitTemplate)){
    loaded.khakiNameplatePatch=await prepareKhakiNameplatePatch(l,original).catch(()=>null);
   }
   map.set(l.id,loaded);
  };
  let firstFailure=null;
  await Promise.all(Array.from({length:Math.min(3,layerQueue.length)},async()=>{
   while(layerQueue.length&&!firstFailure&&token===loading.current){
    const l=layerQueue.shift();
    try{await hydrateLayer(l)}catch(error){firstFailure=error;throw error}
   }
  }));
  if(!mounted.current||token!==loading.current||!canCommit())return false;
  if(!englishFlow&&!preservePortraitFrame){
   const heads=next.filter(l=>l.kind==='head'&&l.portraitComposition===ENGLISH_BODY_PORTRAIT_VERSION);
   const head=heads.length===1?heads[0]:null,asset=head&&map.get(head.id);
   const rearHairFrame=head?.hairReferenceContractVersion==='thai-female-exact-three-ref-pro-v12-age-face-lock';
   if(head?.portraitFramingVersion!=='seedream-lab-preframed-v1'&&!isFemaleCompositeProcessVersion(head?.hairReferenceContractVersion)&&(rearHairFrame||head?.thaiRealFaceVersion===THAI_REAL_FACE_VERSION&&head.portraitFramingVersion!=='seedream-lab-native-frame-v1' )&&asset?.original&&!asset.warped){
    const im=asset.original,c=Object.assign(document.createElement('canvas'),{width:im.width,height:im.height});
    try{
     const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);
     let bounds=null;try{bounds=await onMeasurePortraitHead?.(head.realUniformOriginalSource||head.source)}catch{}
     const opaqueMaskIds=new Set();
     for(const layer of next)if(layer.mask){const mask=map.get(layer.id)?.mask;if(mask){const data=mask.getContext('2d').getImageData(0,0,mask.width,mask.height).data;let opaque=true;for(let i=3;i<data.length;i+=4)if(data[i]!==255){opaque=false;break}if(opaque)opaqueMaskIds.add(layer.id)}}
     const plan=planThaiBodyFrame(ctx.getImageData(0,0,c.width,c.height).data,c.width,c.height,{head:bounds,headScale:(head.thaiFemaleHeadSizeVersion===THAI_FEMALE_HEAD_SIZE_VERSION||head.thaiFemaleHeadSizeVersion==='thai-pr143-female-head-90-v1'||head.thaiFemaleHeadSizeVersion==='thai-pr143-female-head-90-full-body-v2'||head.thaiFemaleHeadSizeVersion==='thai-english-makeup-head-v3'||head.thaiFemaleHeadSizeVersion==='thai-english-makeup-new-neck-v4'||head.thaiFemaleHeadSizeVersion==='thai-english-makeup-garment-neck-v5'||head.thaiFemaleHeadSizeVersion==='thai-frontal-head-neck-v6')?THAI_FEMALE_HEAD_SCALE:1,crownFromAlpha:rearHairFrame,fullBodyFrame:rearHairFrame||head.thaiPortraitPolishVersion===THAI_PORTRAIT_POLISH_VERSION||head.thaiFemaleHeadSizeVersion===THAI_FEMALE_HEAD_SIZE_VERSION||head.thaiFemaleHeadSizeVersion==='thai-pr143-female-head-90-full-body-v2'||head.thaiFemaleHeadSizeVersion==='thai-english-makeup-head-v3'||head.thaiFemaleHeadSizeVersion==='thai-english-makeup-new-neck-v4'||head.thaiFemaleHeadSizeVersion==='thai-english-makeup-garment-neck-v5'||head.thaiFemaleHeadSizeVersion==='thai-frontal-head-neck-v6'}),fitted=fitThaiBodyScene(next,head,plan,c.width,c.height,{opaqueMaskIds});
     if(fitted!==next){next=fitted;for(const l of next){const a=map.get(l.id);if(a&&a.sourceFrame!==l.sourceFrame)map.set(l.id,{...a,sourceFrame:l.sourceFrame,bounds:null,thumbnail:null,dirty:true})}}
    }finally{c.width=c.height=1}
   }
  }
  if(!mounted.current||token!==loading.current||!canCommit())return false;assets.current=map;state.current=next;setLayers(next);setSelected(next.find(l=>l.id===selectedRef.current)?.id||(touch?null:lastItem(next)?.id)||null);setReady(true);setStatus('');return true;
 }catch(e){if(mounted.current&&token===loading.current&&canCommit()){lastHydrateErrorRef.current=e;setReady(assets.current.size>0);setStatus(e.message)}return false}finally{if(token===loading.current)hydratingRef.current=false}}
 useEffect(()=>{
  mounted.current=true;
  void hydrate(state.current).then(loaded=>{
   if(!loaded&&mounted.current&&lastHydrateErrorRef.current)onPurchasedEditorError?.(lastHydrateErrorRef.current);
  });
  return()=>{mounted.current=false;++loading.current};
 },[]);
 const paintEditorScene=(ctx,scene=state.current,activeId=null,damage=null)=>{
  const preview=suitRequestRef.current?.preview;
  if(!preview){paintScene(ctx,scene,assets.current,activeId,damage);return}
  const map=new Map(assets.current);map.set(preview.layer.id,preview.asset);
  const present=scene.some(layer=>layer.id===preview.layer.id),next=present?scene.map(layer=>layer.id===preview.layer.id?preview.layer:layer):[...scene,preview.layer];
  // Only the garment uses preview pixels. Resampling the whole photograph here
  // makes the face soften and sharpen again whenever the full PNG arrives.
  paintScene(ctx,next,map);
 };
 useEffect(()=>{
  if(!ready)return;
  try{
   const ctx=canvasRef.current.getContext('2d');
   if(comparing&&before.current)paintOriginal(ctx,before.current);else paintEditorScene(ctx,layers);
   // Keep the purchased preview until the hydrated layers have been painted.
   onPurchasedEditorReady?.();
  }catch(error){if(onPurchasedEditorError)onPurchasedEditorError(error);else throw error}
 },[layers,ready,revision,comparing,compareReady,resultCanvasSize,previewSize?.width,previewSize?.height,onPurchasedEditorReady,onPurchasedEditorError]);
 const getBounds=(a,src)=>{if(!a)return null;const sideImage=a.parts&&(src===a.parts.left||src===a.parts.right);
  if(sideImage)return collarBaseBounds(a,a.sourceFrame)[src===a.parts.left?'left':'right'];
  if(a.parts&&(src||a.original)===a.original&&!a.warped){const base=collarBaseBounds(a,a.sourceFrame);return unionPinBounds(['left','right'].map(side=>collarPinBounds(base[side],a.pinLayer||{},side)))}
  if(a.bounds&&a.boundsSource===(src||a.original))return a.bounds;const probe=canvas(),ctx=probe.getContext('2d',{willReadFrequently:true});const frame=a.sourceFrame||{x:0,y:0,w:W,h:H};ctx.drawImage(src||a.original,frame.x,frame.y,frame.w,frame.h);const d=ctx.getImageData(0,0,W,H).data;let x=W,y=H,r=-1,b=-1;for(let py=0;py<H;py++)for(let px=0;px<W;px++)if(d[(py*W+px)*4+3]>16){x=Math.min(x,px);y=Math.min(y,py);r=Math.max(r,px);b=Math.max(b,py)}const box=r<0?null:{x,y,w:r-x+1,h:b-y+1};a.bounds=box;a.boundsSource=src||a.original;return box};
 useEffect(()=>{if(!ready||!touch)return;const next={};for(const l of state.current){const a=assets.current.get(l.id);if(!a)continue;if(!a.thumbnail){const b=getBounds(a,a.original);if(b){const c=document.createElement('canvas');c.width=96;c.height=96;const scale=88/Math.max(b.w,b.h),w=b.w*scale,h=b.h*scale;c.getContext('2d').drawImage(a.original,(b.x-(a.sourceFrame?.x||0))*a.original.width/(a.sourceFrame?.w||W),(b.y-(a.sourceFrame?.y||0))*a.original.height/(a.sourceFrame?.h||H),b.w*a.original.width/(a.sourceFrame?.w||W),b.h*a.original.height/(a.sourceFrame?.h||H),(96-w)/2,(96-h)/2,w,h);a.thumbnail=c.toDataURL()}}next[l.id]=a.thumbnail||l.source}setTouchThumbnails(next)},[touch,ready,revision]);
 const pinBoxes=(layer,asset)=>{const base=collarBaseBounds(asset,layer.sourceFrame);return ['left','right'].map(side=>({side,box:collarPinBounds(base[side],layer,side)})).filter(pin=>pin.box)};
 useEffect(()=>{if(!ready||!desktopCollar)return;if(!independentCollar&&collarSide!=='both')setCollarSide('both');else if(independentCollar&&collarSide==='auto')setCollarSide('left')},[ready,desktopCollar,independentCollar,current?.id,collarSide]);
 useEffect(()=>{if((!touch&&!['move','transform'].includes(tool))||!ready||!current||comparing||!current.visible){setSelectionBoxes([]);return}
  const a=assets.current.get(current.id);
  const boxes=a?.parts&&!a.warped?pinBoxes(current,a).filter(pin=>collarSide==='both'||collarSide==='auto'||collarSide===pin.side).map(pin=>pin.box):[getBounds(a,a?.warped||a?.original)];
  setSelectionBoxes(a?.parts?[unionPinBounds(boxes)].filter(Boolean):boxes.filter(Boolean));
 },[touch,tool,ready,current,collarSide,revision,comparing]);

 useEffect(()=>{if((!touch&&!['move','transform'].includes(tool))||!ready)return;const stage=stageRef.current,c=canvasRef.current,outline=outlineRef.current;if(!stage||!c||!outline)return;const update=()=>{const r=c.getBoundingClientRect(),p=stage.getBoundingClientRect();setOutlineRatio(r.width/W);Object.assign(outline.style,{left:(r.left-p.left)+'px',top:(r.top-p.top)+'px',width:r.width+'px',height:r.height+'px'})};update();return observeElementResize(update,stage,c)},[touch,tool,ready,view,touchOpen,touchMore,picker]);
 const layerContainsPoint=(l,p,minAlpha=24)=>{
  if(!l||!l.visible||l.opacity<=0||(l.hairHeadId&&!state.current.find(head=>head.id===l.hairHeadId)?.visible))return false;
  const a=assets.current.get(l.id);if(!a)return false;if(a.dirty)drawNow();
  const q=sceneToLayer(l,p),f=l.sourceFrame||{x:0,y:0,w:W,h:H},x=Math.floor((q.x-f.x)*a.buffer.width/f.w),y=Math.floor((q.y-f.y)*a.buffer.height/f.h);
  return x>=0&&x<a.buffer.width&&y>=0&&y<a.buffer.height&&a.buffer.getContext('2d').getImageData(x,y,1,1).data[3]>minAlpha;
 };
 const hitPart=p=>[...state.current].reverse().find(l=>layerKind(l)!=='background'&&layerContainsPoint(l,p))||null;
 const selectCanvasPart=l=>{selectedRef.current=l?.id||null;setSelected(l?.id||null);setTool(l?'move':'pan');setCursor(null);setLayerGuide(false);setTouchLayersOpen(false);setPicker(false);setTouchOpen(false);setTouchMore(false);setTouchMenu(false);setToolRailOpen(true);setStatus('')};
 const scaleAroundCenter=(l,scale)=>{const a=assets.current.get(l.id),b=getBounds(a,a?.warped||a?.original);return b?anchoredTransform(l,{scale},{x:b.x+b.w/2,y:b.y+b.h/2}):{scale}};
 const layerCenter=l=>{const a=assets.current.get(l.id),b=getBounds(a,a?.warped||a?.original);return layerToScene(l,b?{x:b.x+b.w/2,y:b.y+b.h/2}:{x:W/2,y:H/2})};
 const transformFrame=useRef(null),pendingTransforms=useRef(new Map());
 const transformDirty=useRef(false);
 const flushTransforms=(commit=true)=>{if(transformFrame.current!==null)cancelAnimationFrame(transformFrame.current);transformFrame.current=null;if(pendingTransforms.current.size){const pending=new Map(pendingTransforms.current);pendingTransforms.current.clear();state.current=syncHairAttachments(syncHairPairTransforms(state.current,pending));transformDirty.current=true}if(commit){if(transformDirty.current){transformDirty.current=false;setLayers(state.current)}}else{drawNow();const l=state.current.find(l=>l.id===selectedRef.current),g=outlineRef.current?.firstElementChild;const a=l&&assets.current.get(l.id);if(a?.parts&&!a.warped){const boxes=pinBoxes(l,a).filter(pin=>collarSide==='both'||collarSide==='auto'||collarSide===pin.side).map(pin=>pin.box);setSelectionBoxes([unionPinBounds(boxes)].filter(Boolean))}if(l&&g)g.setAttribute('transform',`translate(${450+l.x} ${600+l.y}) rotate(${l.rotation}) scale(${layerAxes(l).x} ${layerAxes(l).y}) translate(-450 -600)`)}};
 const queueTransform=(id,patch)=>{pendingTransforms.current.set(id,{...pendingTransforms.current.get(id),...patch});if(transformFrame.current===null)transformFrame.current=requestAnimationFrame(()=>flushTransforms(!gesture.current))};
 useEffect(()=>()=>{if(transformFrame.current!==null)cancelAnimationFrame(transformFrame.current);pendingTransforms.current.clear()},[]);
 const change=(patch,record=true)=>{
  if(assetBusy)return;
  if(!state.current.find(l=>l.id===selectedRef.current&&!l.locked))return;
  if(record){flushTransforms();remember()}
  const base=state.current.find(l=>l.id===selectedRef.current);if(!base||base.locked)return;
  // A native Thai garment is never stretched independently on x/y.
  if(!englishFlow&&layerKind(base)==='suit'&&('squeezeX' in patch||'squeezeY' in patch))return;
  const latest={...base,...pendingTransforms.current.get(base.id)},asset=assets.current.get(base.id),box=getBounds(asset,asset?.warped||asset?.original);let anchored={};
  if(patch.scale!==undefined)anchored=scaleAroundCenter(latest,patch.scale);
  if(box)for(const [key,axis] of [['squeezeX','x'],['squeezeY','y']])if(patch[key]!==undefined)anchored={...anchored,...squeezeTransform({...latest,...anchored},box,axis,patch[key])};
  queueTransform(base.id,{...anchored,...patch});
 };
 const editCollar=patchFor=>{if(!ready||assetBusy||processActive||comparing)return;flushTransforms();const l=state.current.find(l=>l.id===selectedRef.current);if(!l||l.locked||!l.visible)return;const patch=patchFor(l);if(Object.entries(patch).some(([key,value])=>(l[key]??(['scale','squeezeX','squeezeY','collarLeftScale','collarRightScale'].includes(key)?1:0))!==value))change(patch)};
 const history=async back=>{if(hydratingRef.current||!ready||assetBusy||processActive)return;const from=back?undo.current:redo.current,to=back?redo.current:undo.current;
  if(!from.length){setStatus(back?'ถึงต้นประวัติที่ย้อนกลับได้แล้ว':'ไม่มีขั้นตอนให้ทำซ้ำแล้ว');return}
  let next=lastItem(from);
  if(next.some(hasProtectedOutput)&&outputHeads(next).every(l=>verifiedJobs[l.jobId]?.unlocked===true)){try{next=await Promise.all(next.map(l=>hasProtectedOutput(l)?restoreProtectedLayer(l,onLoadCleanOutput,{decode:image,renderMakeup:onMakeup,mixMakeup:mixMakeupLookSources}):l))}catch(error){setStatus(error.message);return}}
  // Warn once, before the final retained step, only when older history was lost.
  if(back&&from.length===1&&historyTruncatedRef.current&& !historyBoundaryNoticeRef.current){historyBoundaryNoticeRef.current=true;setHistoryNotice({kind:'boundary',pendingBack:true,message:'กรุณาบันทึกงาน หากกดย้อนกลับต่อ จะไม่สามารถเรียกคืนประวัติเก่าได้'});return}
  flushTransforms();const saved=historySnapshot();if(restoreHistory(next)||await hydrate(next)){
   const restored=state.current.find(l=>layerKind(l)==='head');
   // Sync the parent output job, its cached master, and the selected finish.
   // Undo/Redo only restores pixels and metadata; NEVER triggers the provider.
   if(outputScopeRef.current===accountScope&&restored){
    onRestorePortraitFinish?.({...restored,source:surfaceURL(restored.source),hairOriginalSource:surfaceURL(restored.hairOriginalSource)});
    if(sourcePhoto)sourcePhoto.idpromFemaleEyeStyle=portraitFinishChoice(restored.femaleEyeStyle,restored.initialFemaleEyeStyle);
    setEasyFaceFinish(portraitFinishChoice(restored.femaleEyeStyle,restored.initialFemaleEyeStyle));
    setHairGender(restored.portraitMode||'female');
   }
   setThaiPendingHair(null);setThaiHairFinishChoice(null);setThaiChoiceFlow(null);
   from.pop();to.push(saved);setRevision(v=>v+1);setStatus(back?'ย้อนกลับแล้ว':'ทำซ้ำแล้ว');
  }
 };
 const point=e=>{const r=canvasRef.current.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}};
 const outsideImage=e=>{const r=canvasRef.current.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom};
 const local=p=>sceneToLayer(state.current.find(l=>l.id===selectedRef.current),p);
 const paintFrame=useRef(null),pendingBrushRegion=useRef(null);
 const drawNow=()=>{if(paintFrame.current!==null)cancelAnimationFrame(paintFrame.current);paintFrame.current=null;if(canvasRef.current){const ctx=canvasRef.current.getContext('2d'),damage=pendingBrushRegion.current;pendingBrushRegion.current=null;paintEditorScene(ctx,state.current,gesture.current?.layer?.id,damage);canvasRef.current.dispatchEvent(new Event('studio-paint'))}};
 const schedulePaint=()=>{if(paintFrame.current===null)paintFrame.current=requestAnimationFrame(drawNow)};
 useEffect(()=>()=>{if(paintFrame.current!==null)cancelAnimationFrame(paintFrame.current)},[]);
 const flushPixelStroke=()=>{const g=gesture.current;if(!g?.pixelStroke)return;const region=g.pixelStroke.flush();if(!region)return;const a=assets.current.get(g.layer.id),l=state.current.find(l=>l.id===g.layer.id);a.historyPixels=null;a.bounds=null;if(l.neckWidth||l.neckHeight)a.collarSource=null;let nativeRegion=region;if(g.legacyMaskStroke){const src=a.collarRendered||a.warped||a.original,x=Math.max(0,Math.floor(region.x*src.width/g.pixelSurface.width)-2),y=Math.max(0,Math.floor(region.y*src.height/g.pixelSurface.height)-2);nativeRegion={x,y,w:Math.min(src.width,Math.ceil((region.x+region.w)*src.width/g.pixelSurface.width)+2)-x,h:Math.min(src.height,Math.ceil((region.y+region.h)*src.height/g.pixelSurface.height)+2)-y}}dirtyRegion(a,nativeRegion);const damage=brushSceneRegion(region,l,g.pixelSurface,canvasRef.current);if(!pendingBrushRegion.current)pendingBrushRegion.current=damage;else{const r=pendingBrushRegion.current,x=Math.min(r.x,damage.x),y=Math.min(r.y,damage.y);pendingBrushRegion.current={x,y,w:Math.max(r.x+r.w,damage.x+damage.w)-x,h:Math.max(r.y+r.h,damage.y+damage.h)-y}}schedulePaint()};
 const stamp=p=>{const g=gesture.current,l=state.current.find(l=>l.id===selectedRef.current);if(!g||!l||l.locked)return;const a=assets.current.get(l.id);
  if(!g.pixelStroke){beginProtectedJournal(l,a,g);g.pixelLayerSourceBackup=lastItem(undo.current)?.find(v=>v.id===l.id)?.source||l.source;g.pixelOriginalBackup=a.directPixelsReady?(lastItem(undo.current)?.find(v=>v.id===l.id)?.source||a.original):a.original;g.pixelRestoreBackup=copySurface(a.eraseRestoreSource);g.pixelReadyBackup=a.directPixelsReady;g.warpBackup=lastItem(undo.current)?.find(v=>v.id===l.id)?.warpSource||null;
   // YouCam keeps editable masks; other ordinary layers retain direct pixel erasing.
   // Suit/collar offsets keep their existing mask coordinates.
   let prepared;if(g.kind==='paint'){if(a.parts&&!a.warped){a.warped=copySurface(a.original);a.warpBaseMask=copySurface(a.mask);a.warpRestoreBase=copySurface(a.eraseRestoreSource)}prepared=preparePixelSurface(a,l,copySurface);}else if(l.youcamHairMask||l.youcamNativeHead){if(!a.eraseRestoreSource){if(l.youcamHairMask)throw Error('ไม่พบขอบเขตคืนผม · เก็บภาพเดิมไว้');a.eraseRestoreSource=copySurface(a.warped||a.original);l.eraseRestoreSource=a.eraseRestoreSource}g.legacyMaskStroke=true;prepared={surface:a.mask,reference:a.eraseRestoreSource}}else if(a.parts||layerKind(l)==='suit'){g.legacyMaskStroke=true;const reference=copySurface(a.mask),m=reference.getContext('2d');m.clearRect(0,0,reference.width,reference.height);m.fillStyle='#fff';m.fillRect(0,0,reference.width,reference.height);prepared={surface:a.mask,reference}}else prepared=preparePixelSurface(a,l,copySurface);const radius=brush/2/layerAxes(l).x*(l.sourceFrame?Math.max(prepared.surface.width/l.sourceFrame.w,prepared.surface.height/l.sourceFrame.h):prepared.surface.width/W);g.pixelSurface=prepared.surface;const options={radius,radiusY:radius*layerAxes(l).x/layerAxes(l).y,softness:soft,opacity:g.kind==='paint'?paintOpacity/100:g.kind==='erase'?eraseOpacity/100:1,color:g.kind==='paint'?[1,3,5].map(i=>parseInt(paintColor.slice(i,i+2),16)):null,restore:g.kind==='restore',stabilize:.15};g.pixelStroke=pixelEraserStroke(prepared.surface,prepared.reference,options);if(g.protectedJournal){g.protectedStroke={type:'stroke',maskOnly:Boolean(g.legacyMaskStroke),options,points:[]};g.protectedJournal.ops.push(g.protectedStroke)}
  }
  const q=local(p),f=l.sourceFrame||{x:0,y:0,w:W,h:H};const pixelPoint={x:(q.x-f.x)*g.pixelSurface.width/f.w,y:(q.y-f.y)*g.pixelSurface.height/f.h};g.pixelStroke.add(pixelPoint);if(g.protectedStroke){g.protectedStroke.points.push(pixelPoint);g.protectedJournal.revision=(g.protectedJournal.revision||0)+1;}
 };
 const warp=(p,last)=>{
  let l=state.current.find(l=>l.id===selectedRef.current);if(!l||l.locked||!l.visible)return;
  // Warp only the selected layer, without switching its hair partner.
  if(gesture.current?.layer?.id&&gesture.current.layer.id!==l.id)return;
  let a=assets.current.get(l.id);if(!a)return;
  const end=local(p),start=last?local(last):end,radius=warpSize/2/l.scale,dist=Math.hypot(end.x-start.x,end.y-start.y);
  if(warpStrength<=0||(warpMode==='push'&&!dist))return;
  const journal=beginProtectedJournal(l,a,gesture.current||{});
  const space=ensureWarpSpace(a,l,{start,end,radius});
  if(space.limited){setStatus(space.error.message);return}
  if(space.expanded){
   if(journal){journal.revision=(journal.revision||0)+1;journal.ops.push({type:'expand',width:space.width,height:space.height,left:space.padding.left,top:space.padding.top,oldWidth:space.oldWidth,oldHeight:space.oldHeight});}
   // The original pixels and every frame-bound reference move by the same
   // integer offset. Free-hair recovery retains its existing PNG contract.
   try{if(space.layer.hairOriginalSource instanceof HTMLCanvasElement){const png=space.layer.hairOriginalSource.toDataURL('image/png');if(!png.startsWith('data:image/png;base64,'))throw Error('PNG');space.layer.hairOriginalSource=png}}
   catch{setStatus('ยังขยายพื้นที่บิดรูปไม่สำเร็จ งานเดิมยังอยู่ กรุณาลองอีกครั้ง');return}
   a=space.asset;l=space.layer;assets.current.set(l.id,a);state.current=state.current.map(row=>row.id===l.id?l:row);
   if(gesture.current)gesture.current.warpSpaceChanged=true;
  }
  if(!a.warped){if(journal)journal.warpStart=journal.ops.length;a.warped=copySurface(a.original);a.warpBaseMask=copySurface(a.mask);a.warpRestoreBase=copySurface(a.eraseRestoreSource)}
  const steps=Math.min(32,Math.max(1,Math.ceil(dist/Math.max(2,radius*.2))));
  for(let i=1;i<=steps;i++){if(journal){journal.revision=(journal.revision||0)+1;journal.ops.push({type:'warp',center:{x:start.x+(end.x-start.x)*i/steps,y:start.y+(end.y-start.y)*i/steps},radius,delta:{x:(end.x-start.x)/steps,y:(end.y-start.y)/steps},mode:warpMode,strength:warpStrength/100,frame:l.sourceFrame?{...l.sourceFrame}:null});}const region=liquifyCanvas(a.warped,a.mask,{x:start.x+(end.x-start.x)*i/steps,y:start.y+(end.y-start.y)*i/steps},radius,{x:(end.x-start.x)/steps,y:(end.y-start.y)/steps},warpMode,warpStrength/100,l.sourceFrame,true);if(region)dirtyRegion(a,region);if(a.eraseRestoreSource)liquifyCanvas(a.eraseRestoreSource,null,{x:start.x+(end.x-start.x)*i/steps,y:start.y+(end.y-start.y)*i/steps},radius,{x:(end.x-start.x)/steps,y:(end.y-start.y)/steps},warpMode,warpStrength/100,l.sourceFrame,true)}
  invalidateCollarSource(a.warped);a.historyPixels=null;a.bounds=null;if(l.neckWidth||l.neckHeight)a.collarSource=null;schedulePaint();
 };
 const resetWarp=async()=>{if(!current||current.locked||!ready||assetBusy)return;const previous=historySnapshot(),next=previous.map(l=>l.id===selected?{...l,...resetProtectedWarp(l),warpSource:null,mask:l.warpBaseMask||l.mask,warpBaseMask:null,eraseRestoreSource:l.warpRestoreBase||null,warpRestoreBase:null}:l);if(await hydrate(next)){undo.current.push(previous);redo.current=[];setRevision(v=>v+1);setStatus('คืนรูปก่อนบิดแล้ว')}};
 const brushTool=['warp','erase','restore','paint'].includes(tool),brushDiameter=tool==='warp'?warpSize:brush;
 const cursorRef=useRef(null);
 const updateCursor=e=>{if(!brushTool||comparing||processActive||assetBusy||brushSession.current?.awaitingLayer||['pan','pinch','pinch-tail'].includes(gesture.current?.kind)||pointers.current.size>1){setCursor(null);return}const stage=e.currentTarget.getBoundingClientRect(),r=canvasRef.current.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){setCursor(null);return}brushPreviewActive.current=true;const next={x:e.clientX-stage.left,y:e.clientY-stage.top,size:brushDiameter*r.width/W};if(cursorRef.current)Object.assign(cursorRef.current.style,{left:next.x+'px',top:next.y+'px',width:next.size+'px',height:next.size+'px'});else setCursor(next)};
 useEffect(()=>{if(!ready||!brushTool||comparing||processActive||assetBusy){setCursor(null);return}const stage=stageRef.current,c=canvasRef.current;if(!stage||!c)return;brushPreviewActive.current=true;const preview=()=>{if(!brushPreviewActive.current)return;const r=c.getBoundingClientRect(),p=stage.getBoundingClientRect();setCursor({x:r.left-p.left+r.width/2,y:r.top-p.top+r.height/2,size:brushDiameter*r.width/W})};preview();return observeElementResize(preview,stage,c)},[ready,tool,brushDiameter,view,touchOpen,touchMore,picker,comparing,processActive,assetBusy]);

 useEffect(()=>{if(!brushTool)return;const outside=e=>{const r=canvasRef.current?.getBoundingClientRect();if(!r||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){brushPreviewActive.current=false;setCursor(null)}};document.addEventListener('pointermove',outside);return()=>document.removeEventListener('pointermove',outside)},[brushTool]);

 const warpFrame=useRef(null),pendingWarp=useRef(null);
 const cancelWarpFrame=()=>{if(warpFrame.current!==null)cancelAnimationFrame(warpFrame.current);warpFrame.current=null;pendingWarp.current=null};
 const flushWarpFrame=()=>{if(warpFrame.current!==null)cancelAnimationFrame(warpFrame.current);warpFrame.current=null;const pending=pendingWarp.current;pendingWarp.current=null;if(pending&&gesture.current===pending.g&&pointers.current.size===1){if(pending.g.kind==='warp'){warp(pending.p,pending.g.last);pending.g.last=pending.p}else{for(const p of pending.points){stamp(p);pending.g.last=p}flushPixelStroke()}drawNow()}};
 const queueWarp=p=>{const g=gesture.current;if(g?.kind==='warp')pendingWarp.current={p,g};else if(pendingWarp.current?.g===g){const last=lastItem(pendingWarp.current.points);if(last.x!==p.x||last.y!==p.y)pendingWarp.current.points.push(p)}else pendingWarp.current={g,points:[p]};if(warpFrame.current===null)warpFrame.current=requestAnimationFrame(flushWarpFrame)};
 useEffect(()=>()=>cancelWarpFrame(),[]);
 const down=e=>{if(!isPrimaryEditingPointer(e))return;if(hydratingRef.current||assetBusy||processActive||(e.pointerType==='touch'&&penPointerRef.current!==null))return;if(touch&&touchLayersOpen){setTouchLayersOpen(false)}if(picker){setPicker(false)}if(touch&&(touchOpen||touchMore)){e.preventDefault();setTouchOpen(false);setTouchMore(false);setTouchMenu(false);setToolRailOpen(true);setCursor(null);}if(!ready||comparing)return;if(e.pointerType==='pen')penPointerRef.current=e.pointerId;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.current.size===2){flushTransforms();cancelWarpFrame();const old=gesture.current;if(old?.kind==='warp'&&old.warpSpaceChanged){const previous=lastItem(undo.current);if(previous&&restoreHistory(previous)){undo.current.pop();setRevision(v=>v+1)}}else if(old?.layer){if(old.backup){const a=assets.current.get(old.layer.id);a.mask.getContext('2d').clearRect(0,0,a.mask.width,a.mask.height);a.mask.getContext('2d').drawImage(old.backup,0,0);if(old.kind==='warp'){a.warped=old.warpBackup;a.warpBaseMask=old.warpBaseMask}if(old.pixelStroke){a.original=old.pixelOriginalBackup;a.pixelSurfaceOwned=false;old.layer.source=old.pixelLayerSourceBackup;old.layer.eraseRestoreSource=old.pixelRestoreBackup||null;a.eraseRestoreSource=old.pixelRestoreBackup;a.directPixelsReady=old.pixelReadyBackup;a.warped=copySurface(old.warpBackup);pendingBrushRegion.current=null}else if(old.kind==='warp'){a.eraseRestoreSource=copySurface(lastItem(undo.current)?.find(l=>l.id===old.layer.id)?.eraseRestoreSource)}a.dirty=true;a.dirtyRect=null;a.historyPixels=null;a.collarSource=null;a.bounds=null}state.current=state.current.map(l=>l.id===old.layer.id?old.layer:l);setLayers(ls=>ls.map(l=>l.id===old.layer.id?old.layer:l));if(!['touch-select','tool-press'].includes(old.kind)&&old.historyRecorded!==false)undo.current.pop();setRevision(v=>v+1)}const [a,b]=[...pointers.current.values()];gesture.current={kind:'pinch',distance:Math.hypot(a.x-b.x,a.y-b.y),cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,view:{...viewRef.current}};return}if(pointers.current.size>2)return;const p=point(e);
  if(outsideImage(e)){if(!brushSession.current)selectCanvasPart(null);gesture.current={kind:'pan',x:e.clientX,y:e.clientY,view:{...viewRef.current}};return}
  if(brushSession.current){
   const session=brushSession.current,l=state.current.find(l=>l.id===session.layerId);
   if(session.awaitingLayer||!l){session.awaitingLayer=true;setBrushLayerRequired(true);setLayerGuide(true);setTouchLayersOpen(touch);setStatus('');return}
   selectedRef.current=l.id;setSelected(l.id);setTool(session.tool);gesture.current={kind:'tool-press',brushKind:session.tool,start:p,last:p,clientX:e.clientX,clientY:e.clientY,layer:{...l}};beginToolStroke(gesture.current);return;
  }
  if(['move','transform','pan','neck'].includes(tool)||!current){const hit=hitPart(p);selectCanvasPart(hit);let pinSide=null;const pinAsset=hit&&assets.current.get(hit.id);if(pinAsset?.parts&&!pinAsset.warped){const q=sceneToLayer(hit,p);pinSide=pinBoxes(hit,pinAsset).find(({box:b})=>q.x>=b.x&&q.x<=b.x+b.w&&q.y>=b.y&&q.y<=b.y+b.h)?.side||null;if(collarSide==='both')pinSide=null;else if(pinSide)setCollarSide(pinSide)}gesture.current=hit?{kind:'touch-select',pinSide,start:p,clientX:e.clientX,clientY:e.clientY,pointerType:e.pointerType,layer:{...hit}}:{kind:'pan',x:e.clientX,y:e.clientY,view:{...viewRef.current}};return}
  // A tap selects. A drag keeps the explicitly chosen brush and its layer.
  gesture.current={kind:'tool-press',brushKind:tool,start:p,last:p,clientX:e.clientX,clientY:e.clientY,layer:{...current}};
 };
 const beginToolStroke=g=>{if(!g.layer||g.layer.locked||!g.layer.visible||(g.brushKind==='erase'&&eraseOpacity===0)||(g.brushKind==='paint'&&paintOpacity===0))return false;
  remember();g.kind=g.brushKind;const saved=lastItem(undo.current)?.find(l=>l.id===g.layer.id);g.backup=saved?.mask;
  if(g.kind==='warp'){const a=assets.current.get(g.layer.id);g.warpBaseMask=a.warpBaseMask;g.warpBackup=saved?.warpSource||null;warp(g.start)}else{stamp(g.start);flushPixelStroke()}return true;
 };

 const move=e=>{if(hasSecondaryPointerButton(e))return;if(e.pointerType==='touch'&&penPointerRef.current!==null)return;updateCursor(e);if(!pointers.current.has(e.pointerId))return;pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});const g=gesture.current;if(!g||g.kind==='pinch-tail')return;if(g.kind==='pinch'&&pointers.current.size>=2){const[a,b]=[...pointers.current.values()];queueView({zoom:Math.max(.3,Math.min(5,g.view.zoom*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,g.distance))),x:g.view.x+(a.x+b.x)/2-g.cx,y:g.view.y+(a.y+b.y)/2-g.cy});return}if(g.kind==='pan'){queueView({...g.view,x:g.view.x+e.clientX-g.x,y:g.view.y+e.clientY-g.y});return}const p=point(e);if(g.kind==='tool-press'){if(Math.hypot(e.clientX-g.clientX,e.clientY-g.clientY)<3)return;if(!beginToolStroke(g))return}if(g.kind==='touch-dismiss'||g.kind==='touch-panel-dismiss')return;if(g.kind==='touch-select'){if(Math.hypot(e.clientX-g.clientX,e.clientY-g.clientY)<(g.pointerType==='pen'?1:8))return;g.tapMoved=true;if(!g.layer||g.layer.locked||!g.layer.visible)return;remember();g.kind='move'}if(touch&&g.kind.startsWith('shape-')&&!g.tapMoved){if(Math.hypot(e.clientX-g.clientX,e.clientY-g.clientY)<(g.pointerType==='pen'?1:8))return;remember();g.tapMoved=true;g.historyRecorded=true}if(g.kind==='shape-squeeze-x'||g.kind==='shape-squeeze-y'){queueTransform(g.layer.id,squeezePointer(g.layer,g.box,g.kind==='shape-squeeze-x'?'x':'y',g.side,g.start,p))}else if((g.kind==='shape-scale'||g.kind==='shape-rotate')&&g.pinSide){const pLocal=sceneToLayer(g.layer,p),keys=collarPinKeys(g.pinSide),dx=pLocal.x-g.pinCenter.x,dy=pLocal.y-g.pinCenter.y;const patch=g.kind==='shape-scale'?{[keys.scale]:Math.max(.1,Math.min(3,(g.layer[keys.scale]??1)*Math.hypot(dx,dy)/g.distance))}:{[keys.rotation]:Math.max(-180,Math.min(180,(g.layer[keys.rotation]||0)+(Math.atan2(dy,dx)-g.angle)*180/Math.PI))};queueTransform(g.layer.id,patch)}else if(g.kind==='shape-scale'||g.kind==='shape-rotate'){const center=g.kind==='shape-scale'?g.center:{x:W/2+g.layer.x,y:H/2+g.layer.y};const value=g.kind==='shape-scale'?scaleAroundCenter(g.layer,Math.max(.1,Math.min(3,g.layer.scale*Math.hypot(p.x-center.x,p.y-center.y)/g.distance))):{rotation:Math.max(-180,Math.min(180,g.layer.rotation+(Math.atan2(p.y-center.y,p.x-center.x)-g.angle)*180/Math.PI))};queueTransform(g.layer.id,value)}else if(g.kind==='move'){if(g.pinSide){const a=sceneToLayer(g.layer,g.start),b=sceneToLayer(g.layer,p),x=g.pinSide==='left'?'collarLeftX':'collarRightX',y=g.pinSide==='left'?'collarLeftY':'collarRightY';queueTransform(g.layer.id,{[x]:(g.layer[x]||0)+b.x-a.x,[y]:(g.layer[y]||0)+b.y-a.y})}else queueTransform(g.layer.id,{x:g.layer.x+p.x-g.start.x,y:g.layer.y+p.y-g.start.y})}else if(g.kind==='erase'||g.kind==='restore'||g.kind==='paint'){const samples=e.nativeEvent?.getCoalescedEvents?.()||[];for(const sample of samples)queueWarp(point(sample));queueWarp(p)}else if(g.kind==='warp'){queueWarp(p)}};
 const startShape=(e,kind,box=null,side='center')=>{if(!isPrimaryEditingPointer(e))return;e.stopPropagation();e.preventDefault();if(hydratingRef.current||!ready||assetBusy||processActive||comparing||!current||current.locked||!current.visible)return;if(e.pointerType==='touch'&&penPointerRef.current!==null)return;if(e.pointerType==='pen')penPointerRef.current=e.pointerId;if(pointers.current.size){down(e);return}stageRef.current.setPointerCapture(e.pointerId);pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=point(e),pinSide=singleCollarSide&&['shape-scale','shape-rotate'].includes(kind)?singleCollarSide:null;
  const base=pinSide?collarBaseBounds(assets.current.get(current.id),current.sourceFrame)[pinSide]:null;
  const pinCenter=base?collarPinCenter(base,current,pinSide):null,localPoint=pinCenter?sceneToLayer(current,p):p;
  const center=pinCenter||(kind==='shape-scale'?layerCenter(current):{x:W/2+current.x,y:H/2+current.y}),dx=localPoint.x-center.x,dy=localPoint.y-center.y;
  if(!touch)remember();gesture.current={kind,box,side,pinSide,pinCenter,start:p,last:p,clientX:e.clientX,clientY:e.clientY,pointerType:e.pointerType,historyRecorded:!touch,tapMoved:false,layer:{...current},center,distance:Math.max(1,Math.hypot(dx,dy)),angle:Math.atan2(dy,dx)}};
 const end=e=>{
  if(!pointers.current.has(e.pointerId))return;
  // Lost capture can interrupt a pen without pointerup; release its touch guard too.
  const cancelled=e.type==='pointercancel'||e.type==='lostpointercapture'||hasSecondaryPointerButton(e);
  commitView();flushTransforms();
  if(['warp','erase','restore','paint'].includes(gesture.current?.kind)){if(cancelled)cancelWarpFrame();else{flushWarpFrame();const g=gesture.current;if(g?.pixelStroke){stamp(point(e));g.pixelStroke.finish();flushPixelStroke()}}}
  if(penPointerRef.current===e.pointerId)penPointerRef.current=null;
  if(gesture.current?.kind==='tool-press'&&!brushSession.current&&!cancelled)selectCanvasPart(hitPart(point(e)));
  const tap=gesture.current;
  if(touch&&tap&&(tap.kind==='touch-select'||tap.kind.startsWith('shape-'))&&!tap.tapMoved&&!cancelled&&Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)<(tap.pointerType==='pen'?1:8)){
   setTouchOpen(true);setTouchMore(false);setTouchSide('both');setToolRailOpen(false);
  }
  if(touch&&gesture.current?.kind==='touch-panel-dismiss'&&!cancelled){setTouchOpen(false);setTouchMore(false);setTouchMenu(false);setToolRailOpen(true);setCursor(null)}
  if(touch&&gesture.current?.kind==='touch-dismiss'&&!cancelled)clearTouchSelection();
  drawNow();pointers.current.delete(e.pointerId);
  if(gesture.current?.kind==='pinch'&&pointers.current.size){gesture.current={kind:'pinch-tail'};return}
  gesture.current=null;setLayers([...state.current]);setRevision(v=>v+1)
 };
 const download=(blob,name,options)=>deliverImage(blob,name,options);
 const save=async(options={})=>{
  if(suitRequestRef.current){setStatus('กำลังเตรียมภาพความละเอียดเต็ม กรุณารอสักครู่');return false}
  if(!onSaveWork){setStatus('บัญชีใหม่ไม่รองรับบันทึกงาน กรุณาดาวน์โหลดรูปก่อนออก');return false}
  if(!options.background&&!options.exitAfter&&savingRef.current){setStatus('กำลังบันทึกงาน กรุณารอสักครู่');return false}
  const saveSequence=options.saveSequence??++saveSequenceRef.current;
  // A delayed image encoder must not overwrite a newer save or export.
  const staleBackground=()=>options.background&&saveSequence!==saveSequenceRef.current;
  if(staleBackground())return false;
  if((options.background||options.exitAfter)&&savingRef.current)await savingDoneRef.current;
  if(staleBackground())return false;
  if(savingRef.current){setStatus('กำลังบันทึกงาน กรุณารอสักครู่');return false}
  lastSaveErrorRef.current=null;let savedLayers=state.current;
  let finishSaving;const showPopup=options.showPopup!==false;savingRef.current=true;savingDoneRef.current=new Promise(resolve=>{finishSaving=resolve});
  if(showPopup)setSavePopup({state:'saving',title:'บันทึกงานไว้แก้ไขต่อ',message:'กำลังบันทึกในบัญชีของคุณ กรุณารอผลยืนยันก่อนออกจากเว็บ · บันทึกได้สูงสุด 3 งาน'});
  try{
   if(!options.outputVerified&&!(await allowOutput({errorTitle:showPopup?'บันทึกงานไม่สำเร็จ':null}))){setHistoryNotice(null);return false}
   flushTransforms();savedLayers=options.project?options.project.layers:state.current;const project=await makeSavedProject(options.project?{...options.project,layers:options.project.layers.map(l=>({...l,source:surfaceURL(l.source),studioSkinBaseSource:surfaceURL(l.studioSkinBaseSource),aiMakeupSource:surfaceURL(l.aiMakeupSource),processedOriginalSource:surfaceURL(l.processedOriginalSource),realUniformOriginalSource:surfaceURL(l.realUniformOriginalSource),collarParts:l.collarParts?{left:surfaceURL(l.collarParts.left),right:surfaceURL(l.collarParts.right)}:l.collarParts,makeupBaseSource:surfaceURL(l.makeupBaseSource),makeupFullSource:surfaceURL(l.makeupFullSource),mask:surfaceURL(l.mask),warpSource:surfaceURL(l.warpSource),warpBaseMask:surfaceURL(l.warpBaseMask),eraseRestoreSource:surfaceURL(l.eraseRestoreSource),warpRestoreBase:surfaceURL(l.warpRestoreBase)}))}:{placement:placementRef.current,compareSource:compareSourceRef.current,sourcePhoto,layers:snapshot()});
   if(outputScopeRef.current!==accountScope)throw Error('บัญชีเปลี่ยนแล้ว กรุณาบันทึกงานอีกครั้ง');
   if(staleBackground())return false;
   let message;if(onSaveWork&&!trialUnlocked){setStatus('กำลังบันทึกงานไว้ในบัญชี…');await onSaveWork(project,{auto:options.auto===true,workScope:options.workScope,createCopy:options.createCopy===true,...(options.workId!==undefined?{workId:options.workId}:{})});if(state.current===savedLayers)lastSavedLayersRef.current=savedLayers;message=''}else{const delivery=download(new Blob([JSON.stringify(project)],{type:'application/json'}),'IDPROM-Studio.idstudio');message=delivery==='panel'?'ไฟล์โปรเจกต์พร้อมแล้ว · เลือกบันทึกหรือแชร์ไฟล์':'ส่งคำขอดาวน์โหลดไฟล์โปรเจกต์แล้ว'}
   setStatus(message);if(showPopup)setSavePopup({state:'success',message,exitAfter:options.exitAfter===true});return true;
  }catch(e){lastSaveErrorRef.current=e;const message=options.auto?'สร้างรูปสำเร็จแล้ว แต่ยังบันทึกงานไม่ได้: '+(e.message||'กรุณาลองใหม่')+' กรุณาดาวน์โหลดเก็บไว้ก่อนออกจากเว็บ':options.background?'ดาวน์โหลดรูปแล้ว แต่บันทึกงานไม่สำเร็จ กรุณากดบันทึกอีกครั้ง':e.message||'บันทึกงานไม่สำเร็จ กรุณาลองใหม่';setStatus(message);if(showPopup)setSavePopup({state:'error',message});return false}
  finally{savingRef.current=false;finishSaving?.()}
 };
 const renderAutomaticResult=async()=>{
  flushTransforms();
  if(!await promotePreviewSuit({visibleOnly:true}))throw Error('ยังเตรียมชุดความละเอียดสูงไม่ได้');
  assertPortraitExportReady(state.current,assets.current,paintLayers);
  const canvas=nativeCanvas(exportSize());
  try{
   paintScene(canvas.getContext('2d'),state.current,assets.current);
   return await withDeadline(()=>new Promise((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(Error('เตรียมภาพไม่สำเร็จ')),'image/png')),{timeoutMs:30000});
  }finally{canvas.width=1;canvas.height=1}
 };
 const reportProcessedResult=layer=>{setStatus(layer?.qualityReviewNeeded?'สร้างรูปสำเร็จแล้ว · ตรวจรายละเอียดรูปก่อนดาวน์โหลด':'สร้างรูปสำเร็จแล้ว')};
 const retryReceiptSave=async()=>{
  if(!processReceipt?.canSave||savingRef.current)return;
  const request=processReceipt.request;setProcessReceipt(current=>({...current,saveState:'saving'}));
  const ok=await save({auto:true,showPopup:false,background:true});
  const error=lastSaveErrorRef.current;
  if(mounted.current)setProcessReceipt(current=>current?.request===request?{...current,saveState:ok?'saved':'error',limitReached:error?.code==='saved_work_limit',message:error?.message||'ยังบันทึกงานไม่สำเร็จ กรุณาดาวน์โหลดเก็บไว้ก่อนออกจากเว็บ'}:current);
 };
 const load=async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;try{if(file.size>80*1024*1024)throw Error('ไฟล์ใหญ่เกิน 80 MB');const data=JSON.parse(await file.text());if(onOpenProject){await onOpenProject(data);return}await prepareSavedProject(data,{decode:image});if(data.format!=='idprom-studio'||data.version!==1||data.width!==W||data.height!==H||!Array.isArray(data.layers)||!data.layers.length||data.layers.length>20)throw Error('รูปแบบโปรเจกต์ไม่ถูกต้อง');const next=data.layers.map(l=>{if(typeof l.name!=='string'||typeof l.source!=='string'||![l.x,l.y,l.scale,l.rotation,l.opacity].every(Number.isFinite)||l.scale<.1||l.scale>5||l.opacity<0||l.opacity>1||['squeezeX','squeezeY'].some(k=>l[k]!==undefined&&(!Number.isFinite(l[k])||l[k]<.1||l[k]>3)))throw Error('ข้อมูลเลเยอร์ไม่ถูกต้อง');return {...l,visible:!!l.visible,locked:!!l.locked}});const remapped=freshLinkedLayers(next);next.splice(0,next.length,...remapped);let original=null;if(data.compareSource){if(!/^data:image\/(png|jpeg|webp);base64,/.test(data.compareSource))throw Error('รูปต้นฉบับไม่ถูกต้อง');original=await image(data.compareSource);if(original.width<1||original.height<1)throw Error('รูปต้นฉบับไม่ถูกต้อง')}const previous=historySnapshot();if(await hydrate(next)){compareSourceRef.current=data.compareSource||null;before.current=original;setCompareReady(Boolean(original));setComparing(false);if(data.placement&&['W','H','uX','uY','uW','uH'].every(k=>Number.isFinite(data.placement[k]))&&data.placement.W>0&&data.placement.H>0)placementRef.current=data.placement;undo.current.push(previous);redo.current=[];setRevision(v=>v+1)}}catch(err){setStatus(err.message)}};
 const prepareSourceDownload=async()=>{
  const sources=outputHeads(state.current).filter(l=>l.kind==='source-photo');
  for(const source of sources){
   const scope=outputScopeRef.current;
   const isCurrent=()=>outputScopeRef.current===scope&&state.current.some(l=>l.id===source.id&&l.source===source.source&&l.jobId===source.jobId);
   if(source.jobId){
    const right=await onVerifyOutput?.(source.jobId,{prepareCheckout:true});
    if(!isCurrent())throw Error('บัญชีหรือรูปเปลี่ยนแล้ว กรุณาดาวน์โหลดรูปปัจจุบันอีกครั้ง');
    if(right?.photoAvailable!==false||right.unlocked)continue;
   }
   if(typeof onPrepareSourceDownload!=='function')throw Error('ยังเตรียมรูปดาวน์โหลดไม่ได้ กรุณาลองใหม่');
   const file=(source.id===sourceLayerRef.current?sourcePhotoRef.current:null)||new File([await(await fetch(source.source)).blob()],'portrait.png',{type:'image/png'});
   if(!isCurrent())throw Error('บัญชีหรือรูปเปลี่ยนแล้ว กรุณาดาวน์โหลดรูปปัจจุบันอีกครั้ง');
   const result=await onPrepareSourceDownload(file,{isCurrent});
   if(!isCurrent())throw Error('บัญชีหรือรูปเปลี่ยนแล้ว กรุณาดาวน์โหลดรูปปัจจุบันอีกครั้ง');
   if(!result?.jobId)throw Error('ยังเตรียมรูปดาวน์โหลดไม่ได้ กรุณาลองใหม่');
   const next=state.current.map(l=>l.id===source.id?{...l,jobId:result.jobId,downloadOnly:true}:l);
   state.current=next;setLayers(next);
  }
 };
 const exportImage=async ({automatic=false}={})=>{
  if(!ready||processActive||assetBusy||hydratingRef.current){setStatus('กำลังเตรียมภาพให้ครบ กรุณารอสักครู่ก่อนดาวน์โหลด');return}
  if(suitRequestRef.current){setStatus('กำลังเตรียมภาพความละเอียดเต็ม กรุณารอสักครู่');return}
  if(exportingRef.current){setStatus('กำลังเตรียมไฟล์ภาพ กรุณารอสักครู่');return}
  exportingRef.current=true;
  const saveSequence=++saveSequenceRef.current;
  let c,audit,stage='rights';
  const observe=(event,details)=>{try{audit?.emit(event,details)}catch{}};

  setSavePopup({state:'saving',title:'กำลังเตรียมดาวน์โหลด',message:'กำลังเตรียมไฟล์ภาพ กรุณารอสักครู่'});
  try{
   // The editor deliberately uses a lightweight 512px suit while moving and
   // resizing. Never export those preview pixels: wait for the exact native
   // garment here and preserve the customer's current transform/mask.
   if(state.current.some(l=>layerKind(l)==='suit'&&l.suitPreviewOnly)){
    setSavePopup({state:'saving',title:'กำลังเตรียมดาวน์โหลด',message:'กำลังเตรียมชุดต้นฉบับความละเอียดสูง…'});
    const full=await promotePreviewSuit();
    if(!full)throw Error('ยังเตรียมชุดความละเอียดสูงไม่ได้ กรุณาลองดาวน์โหลดอีกครั้ง');
   }
   if(!automatic)await prepareSourceDownload();
   try{const heads=outputHeads(state.current);if(heads.length&&heads.every(l=>l.jobId))audit=beginDownloadAudit({jobIds:heads.map(l=>l.jobId),mode:easyMode?'easy':'studio',initiator:automatic?'automatic_after_unlock':'user'});if(!automatic)observe('download_clicked')}catch{}
   stage='render';flushTransforms();assertPortraitExportReady(state.current,assets.current,paintLayers);stage='rights';
   if(onCheckoutPreview){
    flushTransforms();const frame=placementRef.current||{W:1128,H:1536},thumb=Object.assign(document.createElement('canvas'),{width:400,height:Math.round(400*frame.H/frame.W)}),ctx=thumb.getContext('2d');
    try{paintScene(ctx,state.current,assets.current);ctx.setTransform(1,0,0,1,0,0);ctx.save();ctx.translate(thumb.width/2,thumb.height/2);ctx.rotate(-.45);ctx.fillStyle='rgba(255,255,255,.55)';ctx.font='bold '+Math.round(thumb.width*.12)+'px sans-serif';ctx.textAlign='center';ctx.fillText('IDพร้อม',0,0);ctx.restore();onCheckoutPreview({jobId:outputHeads(state.current)[0]?.jobId,preview:thumb.toDataURL('image/jpeg',.84)})}finally{thumb.width=1;thumb.height=1}
   }
   if(automatic&&!(await allowOutput({errorTitle:'ดาวน์โหลดไม่สำเร็จ',confirmedPayment:true,onRetry:()=>exportImage({automatic:true}),onAuditBlock:observe}))){
    if(await onRecoverPaidOutput?.(downloadUnlockSignal))setSavePopup(null);
    return;
   }
   stage='render';flushTransforms();assertPortraitExportReady(state.current,assets.current,paintLayers);const renderedOutputKey=outputHeads(state.current).map(l=>l.jobId||(l.kind==='source-photo'?l.id:'missing')).join('|');
   const nativeSize=exportSize();
   c=nativeCanvas(nativeSize);
   paintScene(c.getContext('2d'),state.current,assets.current);
   const workId=onSaveWork?.currentWorkId?.(),workScope=onSaveWork?.currentScope?.();let project=null,backupError=null;
   // Capture the original file with these pixels: its work ID carries the
   // existing paid unlock across saved-work reopen and hairstyle changes.
   // An optional account backup must not prevent delivery of the painted image.
   if(onSaveWork&&!trialUnlocked)try{project={format:'idprom-studio',version:1,width:W,height:H,placement:{...placementRef.current},compareSource:compareSourceRef.current,sourcePhoto:sourcePhotoRef.current,layers:historySnapshot()}}catch(error){backupError=error}
   const blob=await withDeadline(()=>new Promise((resolve,reject)=>c.toBlob(blob=>blob?resolve(blob):reject(Error('ดาวน์โหลดไม่สำเร็จ กรุณาลองใหม่')),'image/png')),{timeoutMs:30000,message:'เตรียมไฟล์ภาพใช้เวลานาน กรุณาลองอีกครั้ง',code:'STUDIO_EXPORT_TIMEOUT'});
   const ensureCurrent=()=>{stage='account';if(outputScopeRef.current!==accountScope||renderedOutputKey!==outputHeads(state.current).map(l=>l.jobId||(l.kind==='source-photo'?l.id:'missing')).join('|'))throw Object.assign(Error('บัญชีหรืองานเปลี่ยนแล้ว กรุณาดาวน์โหลดอีกครั้ง'),{auditCode:outputScopeRef.current!==accountScope?'account_changed':'output_changed'});};
   ensureCurrent();
   const jobIds=outputHeads(state.current).map(l=>l.jobId),choice=downloadChoiceForJobs(pendingDownloadChoiceRef.current,jobIds);
   if(!automatic||choice&&pendingDownloadChoiceRef.current?.requested){setSavePopup(null);setDownloadCrop({blob,nativeSize,project,workId,workScope,saveSequence,backupError,renderedOutputKey,accountScope,audit,choice:choice||{...DEFAULT_PHOTO_CROP},automaticId:automatic?downloadUnlockSignal?.id:null});return}
   stage='crop';
   const photo=await withDeadline(()=>cropPhotoForDownload(blob,DEFAULT_PHOTO_CROP,{type:'image/jpeg'}),{timeoutMs:30000});
   ensureCurrent();
   if(onReceiveImage){
    setSavePopup(null);observe('file_prepared',{sizeId:'original',fileType:photo.type,byteSize:photo.size});
    await onReceiveImage(photo,{name:'IDPROM-Studio-original.jpg',sourceBlob:blob,jobIds:outputHeads(state.current).map(l=>l.jobId),automatic,audit,sizes:STUDIO_DOWNLOAD_SIZES,pixelScale:2});
    if(project&&saveSequence===saveSequenceRef.current)setTimeout(()=>{downloadSaveQueueRef.current=downloadSaveQueueRef.current.then(()=>save({showPopup:false,outputVerified:true,background:true,project,workId,workScope,saveSequence})).catch(()=>setStatus('รูปพร้อมรับแล้ว แต่ยังสำรองงานแก้ไขไม่ได้'))},0);
    return;
   }
   setSavePopup(null);if(automatic){observe('file_prepared',{sizeId:'original',fileType:photo.type,byteSize:photo.size});stage='delivery';download(photo,'IDPROM-Studio-original.jpg',{onEvent:audit?.delivery});setStatus('ปลดล็อกแล้ว · ส่งคำขอดาวน์โหลดขนาดเดิม หากยังไม่ได้ไฟล์ให้กดดาวน์โหลดอีกครั้ง');return}setDownloadCrop({blob,type,nativeSize,project,workId,workScope,saveSequence,backupError,renderedOutputKey,accountScope,audit});
  }catch(e){observe('download_failed',{errorStage:stage,errorCode:e?.auditCode||(/TIMEOUT/.test(e?.code||'')?'timeout':stage==='rights'?'rights_unavailable':stage==='delivery'?'delivery_failed':'render_failed')});const message=e.message||'ดาวน์โหลดไม่สำเร็จ กรุณาลองใหม่';setStatus('');if(automatic&&onDownloadProblem&&!['account_changed','output_changed'].includes(e?.auditCode)){setSavePopup(null);if(await onRecoverPaidOutput?.(downloadUnlockSignal))return;onDownloadProblem({code:'paid_export_failed',message:'ยังเตรียมรูปจาก Studio ไม่สำเร็จ เปิดรูปที่ซื้อแล้วเพื่อรับไฟล์เดิมได้โดยไม่ต้องชำระซ้ำ'})}else setSavePopup(e?.code==='PORTRAIT_EXPORT_INCOMPLETE'?{state:'error',title:message}:{state:'error',title:'ดาวน์โหลดไม่สำเร็จ',message})}
  finally{exportingRef.current=false;if(c){c.width=1;c.height=1}}
 };
 const prepareAuthorizedDownloadSource=async()=>{
  if(state.current.some(hasProtectedOutput))throw Error('ยังรับภาพสะอาดไม่ครบ กรุณาลองอีกครั้ง ไม่ต้องชำระซ้ำ');
  const prior=downloadCropRef.current;if(!prior)throw Error('ไม่พบหน้าดาวน์โหลด');
  const scope=outputScopeRef.current,key=outputHeads(state.current).map(l=>l.jobId).join('|');
  if(scope!==prior.accountScope||key!==prior.renderedOutputKey)throw Error('บัญชีหรืองานเปลี่ยนแล้ว กรุณาเปิดงานเดิม');
  flushTransforms();const nativeSize=exportSize(),c=nativeCanvas(nativeSize);
  try{
   paintScene(c.getContext('2d'),state.current,assets.current);
   const blob=await withDeadline(()=>new Promise((resolve,reject)=>c.toBlob(value=>value?resolve(value):reject(Error('เตรียมภาพไม่สำเร็จ')),'image/png')),{timeoutMs:30000});
   if(scope!==outputScopeRef.current||key!==outputHeads(state.current).map(l=>l.jobId).join('|'))throw Error('บัญชีหรืองานเปลี่ยนแล้ว กรุณาลองใหม่');
   const project=prior.project?{...prior.project,layers:historySnapshot()}:prior.project;
   const fresh={...prior,blob,nativeSize,project};downloadCropRef.current=fresh;setDownloadCrop(fresh);return blob;
  }finally{c.width=1;c.height=1}
 };
 const authorizeDownloadCrop=async(crop,{preview,retry}={})=>{
  if(!downloadCrop)return false;
  const jobIds=outputHeads(state.current).map(l=>l.jobId);
  if(outputScopeRef.current!==downloadCrop.accountScope||jobIds.join('|')!==downloadCrop.renderedOutputKey)return false;
  pendingDownloadChoiceRef.current=rememberDownloadChoice(crop,jobIds,{requested:true});
  if(preview&&onCheckoutPreview)onCheckoutPreview({jobId:jobIds[0],preview});
  return allowOutput({closeCropOnPurchase:true,downloadPreview:preview,expectedOutputKey:downloadCrop.renderedOutputKey,expectedAccountScope:downloadCrop.accountScope,confirmedPayment:Boolean(downloadCrop.automaticId||downloadUnlockSignal?.jobId&&jobIds.every(id=>id===downloadUnlockSignal.jobId)),consumeDownloadCredit:!downloadCrop.automaticId,onRetry:retry,onAuditBlock:downloadCrop.audit?.emit});
 };
 const initialDownloadOpened=useRef(false);
 useEffect(()=>{if(!initialDownloadOpen||initialDownloadOpened.current||!ready||assetBusy||processActive||hydratingRef.current||suitRequestRef.current)return;initialDownloadOpened.current=true;void exportImage()},[initialDownloadOpen,ready,assetBusy,processActive]);
 const autoDownloadAttempted=useRef(new Set());
 useEffect(()=>{
  const signal=downloadUnlockSignal;if(!signal||autoDownloadAttempted.current.has(signal.id)||!ready||assetBusy||processActive||hydratingRef.current||suitRequestRef.current)return;
  if(!outputHeads(state.current).some(l=>l.jobId===signal.jobId))return;
  autoDownloadAttempted.current.add(signal.id);
  if(signal.workEditCount>0&&outputHeads(state.current).every(l=>l.kind==='source-photo'&&l.workEditPurchaseOnly)){
   setPortraitProcessError(null);setStatus('ได้รับสิทธิ์ตัดต่ออัตโนมัติแล้ว เลือกทรงผมและกดสร้างรูปได้เลย');
   setSavePopup({state:'success',title:'ได้สิทธิ์ตัดต่ออัตโนมัติ '+signal.workEditCount+' ครั้ง',message:'สำหรับรูปต้นฉบับนี้ภายใน 7 วัน เลือกชุดและทรงผม แล้วกดสร้างรูปได้เลย'});
   return;
  }
  void exportImage({automatic:true});
 },[downloadUnlockSignal,ready,outputKey,assetBusy,processActive]);
 const finishDownloadCrop=async(crop,preparedOutput=null)=>{
  if(exportingRef.current||!downloadCropRef.current)return;
  exportingRef.current=true;setDownloadCropBusy(true);
  const {blob,nativeSize,project,workId,workScope,saveSequence,backupError,renderedOutputKey,accountScope:renderedAccountScope,audit}=downloadCropRef.current;
  let stage='rights';const observe=(event,details)=>{try{audit?.emit(event,details)}catch{}};
  try{
   if(!(await allowOutput({errorTitle:'ดาวน์โหลดไม่สำเร็จ',closeCropOnPurchase:true,expectedOutputKey:renderedOutputKey,expectedAccountScope:renderedAccountScope,confirmedPayment:Boolean(downloadCropRef.current?.automaticId),skipSuitCheck:true,onRetry:()=>exportImage(),onAuditBlock:observe})))return;stage='crop';
   const output=preparedOutput||await withDeadline(()=>cropPhotoForDownload(blob,crop,{pixelScale:2,type:'image/jpeg'}),{timeoutMs:30000,message:'เตรียมไฟล์ภาพใช้เวลานาน กรุณาลองอีกครั้ง',code:'STUDIO_CROP_TIMEOUT'});
   stage='account';if(outputScopeRef.current!==renderedAccountScope||renderedOutputKey!==outputHeads(state.current).map(l=>l.jobId||(l.kind==='source-photo'?l.id:'missing')).join('|'))throw Object.assign(Error('บัญชีหรืองานเปลี่ยนแล้ว กรุณาดาวน์โหลดอีกครั้ง'),{auditCode:outputScopeRef.current!==renderedAccountScope?'account_changed':'output_changed'});
   const size=STUDIO_DOWNLOAD_SIZES.find(s=>s.id===crop.sizeId);
   const {width,height}=size?.width?{width:Math.round(size.width/25.4*300)*2,height:Math.round(size.height/25.4*300)*2}:nativeSize;
   observe('file_prepared',{sizeId:crop.sizeId,fileType:output.type,byteSize:output.size});stage='delivery';
   const filename='IDPROM-Studio'+(size?.width?'-'+size.id:'')+(output.type==='application/pdf'?(englishFlow?'-Letter.pdf':'-A4.pdf'):'.jpg');
   const delivery=onReceiveImage?(await onReceiveImage(output,{name:filename,jobIds:outputHeads(state.current).map(l=>l.jobId),audit,sourceBlob:blob,crop,pixelScale:2,preparedDownload:true,automatic:Boolean(downloadCrop.automaticId)}))?.delivery:download(output,filename,{onEvent:audit?.delivery});
   pendingDownloadChoiceRef.current=null;setDownloadCrop(null);setStatus(delivery==='panel'?'รูปพร้อมแล้ว · เลือกบันทึกหรือแชร์รูป':`ส่งคำขอดาวน์โหลดภาพ ${width} × ${height} แล้ว`);
   if(backupError)setSavePopup({state:'error',title:'รูปพร้อมแล้ว แต่ยังสำรองงานไม่สำเร็จ',message:'บันทึกรูปได้ตามปกติ แต่งานยังไม่ถูกสำรองเข้าบัญชี กรุณากดบันทึกงานอีกครั้ง รูปและเลเยอร์เดิมยังอยู่'});
   if(project&&saveSequence===saveSequenceRef.current)setTimeout(()=>{downloadSaveQueueRef.current=downloadSaveQueueRef.current.then(()=>save({showPopup:false,outputVerified:true,background:true,project,workId,workScope,saveSequence})).catch(()=>setStatus('ดาวน์โหลดรูปแล้ว แต่บันทึกงานไม่สำเร็จ กรุณากดบันทึกอีกครั้ง'))},0);
  }catch(e){observe('download_failed',{sizeId:crop.sizeId,errorStage:stage,errorCode:e?.auditCode||(/TIMEOUT/.test(e?.code||'')?'timeout':stage==='rights'?'rights_unavailable':stage==='delivery'?'delivery_failed':'crop_failed')});setStatus('');if(downloadCrop?.automaticId&&!e?.auditCode&&await onRecoverPaidOutput?.(downloadUnlockSignal)){pendingDownloadChoiceRef.current=null;setDownloadCrop(null);setSavePopup(null);return}setSavePopup({state:'error',title:'ดาวน์โหลดไม่สำเร็จ',message:e.message})}
  finally{exportingRef.current=false;setDownloadCropBusy(false)}
 };
 const duplicate=async()=>{if(assetBusy||!current||layers.length>=20)return;if(current.kind==='source-photo'){setStatus('กรุณาประมวลผลรูปก่อนคัดลอกเลเยอร์');return}const all=historySnapshot();remember();const suitCopy=layerKind(current)==='suit',headCopy=layerKind(current)==='head'||current.name==='หัว · คอ · ผม',copy={...all.find(l=>l.id===selected),id:uid(),name:current.name+' สำเนา',kind:suitCopy?'suit':headCopy?'head':null,locked:false};if(await hydrate([...all,copy])&&suitCopy)setSelected(copy.id)};
 const neckSuit=()=>state.current.find(l=>l.id===selectedRef.current&&layerKind(l)==='suit')||[...state.current].reverse().find(l=>layerKind(l)==='suit');
 const reorder=dir=>{if(assetBusy)return;const i=layers.findIndex(l=>l.id===selected),j=i+dir;if(j<0||j>=layers.length)return;remember();const next=[...layers];[next[i],next[j]]=[next[j],next[i]];setLayers(next)};
 const refitActiveSuit=async next=>{
  const suit=next.find(l=>layerKind(l)==='suit'),head=outputHeads(next).find(l=>l.jobId&&l.kind!=='source-photo');
  if(!suit?.autoSuitFitVersion||!suit.templatePath||!head||typeof onMeasureSuitFace!=='function'||suit.warpSource||(suit.neckWidth||0)!==(Number.isFinite(suit.autoCollarFitWidth)?suit.autoCollarFitWidth:0)||suit.neckHeight||assets.current.get(suit.id)?.directPixelsReady)return next;
  const native=await nativeAsset('suit',{template:suit.templatePath},suit.sourceFrame||suit.collarFrame,null);
  const unbaked={...suit,source:native.source};
  return fitStudioSuit({layers:next,previousSuit:suit,nextSuit:unbaked,headSource:head.warpSource||sharedStudioSkinSource(head)||head.source,headMask:head.mask,measureFace:onMeasureSuitFace,preservePlacement:true});
 };
 const cancelAssetSelection=request=>{
  if(!request)return;
  request.cancel();
  if(hydratingRef.current&&request.hydrationToken===loading.current){
   ++loading.current;
   hydratingRef.current=false;
  }
 };
 const endAssetSelection=(request,paint=true)=>{
  if(!request||suitRequestRef.current!==request)return;
  cancelAssetSelection(request);suitRequestRef.current=null;request.preview?.release();setAssetSelection(null);
  if(paint)drawNow();
 };
 const beginAssetSelection=(kind,option)=>{
  const previous=suitRequestRef.current;
  const preview=option&&previous?.kind===kind?previous.preview:null;
  cancelAssetSelection(previous);
  if(previous&&!preview)previous.preview?.release();
  const request=Object.assign(createSuitPreviewRequest(),{kind,preview});
  suitRequestRef.current=request;
  setAssetSelection({kind,id:option?.id||option?.template||null});
  return request;
 };
 const beginSuitPreview=(option,target,restoredSuit=null,placement=placementRef.current)=>{
  const request=beginAssetSelection('suit',option);
  const show=image=>{
   if(!image||!mounted.current||suitRequestRef.current!==request)return;
   const previous=request.preview,preview=createSuitDisplayPreview(target||restoredSuit,option,image,placement);
   if(!englishFlow){
    const frame=nativeSuitAspectFrame(preview.layer.sourceFrame,image);
    Object.assign(preview.layer,{sourceFrame:frame,collarFrame:{...frame},squeezeX:1,squeezeY:1});
   }
   request.preview=preview;drawNow();previous?.release();
  };
  const image=readSuitPreview(option.template);
  if(image){try{show(image)}catch{}}else void warmSuitPreview(option.template).then(show).catch(()=>{});
  // Give a decoded thumbnail a chance to paint without waiting on its request.
  request.firstPaint=new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  return request;
 };
 const beginInsigniaPreview=(request,kind,option,target,suit,frame,preset,preserveResultPlacement)=>{
  return nativeAssetPreview(kind,option,frame,preset).then(native=>{
   if(!native)return;
   const preview=createAssetDisplayPreview(kind,target,option,native,suit,{preserveResultPlacement});
   if(!mounted.current||suitRequestRef.current!==request){preview.release();return}
   const previous=request.preview;
   request.preview=preview;drawNow();previous?.release();
  }).catch(()=>{});
 };
 useEffect(()=>()=>{const request=suitRequestRef.current;request?.cancel();request?.preview?.release();suitRequestRef.current=null;queuedAssetChoices.current.clear()},[]);
 // A small garment preview is an editable layer, not a waiting overlay.
 // Refine it to the native PNG once placement is idle; export/pixel tools
 // also require the native source. Both modes keep the same frame/transform.
 const nativeSuitUpgradeRef=useRef(null),suitAutoFitPendingRef=useRef(null);
 const promotePreviewSuit=async({visibleOnly=false}={})=>{
  flushTransforms();
  const pending=state.current.find(l=>layerKind(l)==='suit'&&l.suitPreviewOnly&&l.templatePath&&(!visibleOnly||l.visible!==false));
  if(!pending)return true;
  const key=pending.id+'|'+pending.templatePath;
  if(nativeSuitUpgradeRef.current?.key===key)return nativeSuitUpgradeRef.current.promise;
  const promise=(async()=>{
   const high=await nativeAsset('suit',{template:pending.templatePath},pending.sourceFrame||{x:0,y:0,w:W,h:H},null);
   flushTransforms();
   const currentSuit=state.current.find(l=>l.id===pending.id);
   if(suitRequestRef.current||!currentSuit||currentSuit.source!==pending.source||currentSuit.templatePath!==pending.templatePath)return false;
   const before=state.current,snapshot=historySnapshot();
   const next=snapshot.map(l=>{
    if(l.id!==pending.id)return l;
    if(englishFlow)return {...l,source:high.source,suitPreviewOnly:false};
    const frame=nativeSuitAspectFrame(l.sourceFrame,high.source);
    return {...l,source:high.source,sourceFrame:frame,collarFrame:{...frame},squeezeX:1,squeezeY:1,suitPreviewOnly:false};
   });
   const unchanged=new Set(next.filter(l=>l.id!==pending.id).map(l=>l.id));
   const safe=()=>mounted.current&&!suitRequestRef.current&&state.current===before&&!pendingTransforms.current.size&&!gesture.current;
   const promoted=await hydrate(next,unchanged,safe);
   if(promoted){setRevision(v=>v+1);setStatus('ชุดความละเอียดสูงพร้อมแล้ว')}
   return promoted;
  })();
  nativeSuitUpgradeRef.current={key,promise};
  try{return await promise}finally{if(nativeSuitUpgradeRef.current?.promise===promise)nativeSuitUpgradeRef.current=null}
 };
 // Keep selection instant, then replace only the thumbnail pixels. Wait for
 // drag/fit to finish so a late decode never moves the customer's work.
 useEffect(()=>{
  if(!ready||processActive||blockingAssetBusy||assetSelection||!layers.some(l=>layerKind(l)==='suit'&&l.suitPreviewOnly&&l.templatePath))return;
  let cancelled=false,timer,retries=0;
  const refine=async()=>{
   if(cancelled||!mounted.current||suitRequestRef.current)return;
   if(gesture.current||pendingTransforms.current.size||suitAutoFitPendingRef.current){timer=setTimeout(refine,180);return}
   try{
    const ok=await promotePreviewSuit();
    if(!ok&&retries++<1&&!cancelled&&mounted.current&&state.current.some(l=>layerKind(l)==='suit'&&l.suitPreviewOnly))timer=setTimeout(refine,180);
   }catch(error){console.warn('Native suit refinement deferred; preview remains editable',error?.message)}
  };
  timer=setTimeout(refine,180);
  return()=>{cancelled=true;clearTimeout(timer)};
 },[ready,processActive,blockingAssetBusy,Boolean(assetSelection),currentSuit,revision,accountScope,layers]);
 const quickSuitSelection=async({option,target,fitHead,manualSuit,restoredSuit=null})=>{
  const thumbnail=suitPreviewSource(option.template);
  if(!thumbnail)return false;
  const request=beginSuitPreview(option,target,restoredSuit);
  try{
   await request.wait(request.firstPaint);
   const placement=placementRef.current;
   const frame=target?.sourceFrame||target?.collarFrame||restoredSuit?.sourceFrame||restoredSuit?.collarFrame||(placement?{x:placement.uX/placement.W*W,y:placement.uY/placement.H*H,w:placement.uW/placement.W*W,h:placement.uH/placement.H*H}:{x:0,y:0,w:W,h:H});
   const quick=await request.wait(nativeAsset('suit',{template:thumbnail},frame,null));
   if(suitRequestRef.current!==request)return true;
   const nativeFrame=!englishFlow?nativeSuitAspectFrame(frame,quick.source):frame;
   flushTransforms();
   const previous=historySnapshot();
   const base=target||fresh({name:'ชุด',kind:'suit',source:quick.source});
   const created={...base,...(restoredSuit||{}),kind:'suit',name:'ชุด',source:quick.source.toDataURL('image/png'),
    sourceFrame:!englishFlow?nativeFrame:(target?.sourceFrame||restoredSuit?.sourceFrame||frame),
    collarFrame:!englishFlow?{...nativeFrame}:(target?.collarFrame||restoredSuit?.collarFrame||frame),
    ...(!englishFlow?{squeezeX:1,squeezeY:1}:{}),
    neckWidth:0,neckHeight:0,mask:null,warpSource:null,warpBaseMask:null,
    eraseRestoreSource:null,warpRestoreBase:null,collarParts:null,
    visible:true,assetId:option.id,templatePath:option.template,suitPreviewOnly:true,
    autoSuitFitVersion:null};
   if(manualSuit)created.manualOutfitFitVersion=ENGLISH_MANUAL_OUTFIT_VERSION;
   const next=clearSwitchedOutfitInsignia(target?previous.map(l=>l.id===target.id?created:l):[...previous,created],selectedOutfit(previous),option.template);
   const canCommit=()=>suitRequestRef.current===request;
   const unchanged=new Set(previous.filter(l=>l.id!==target?.id).map(l=>l.id));
   const preparing=hydrate(next,unchanged,canCommit);
   request.hydrationToken=loading.current;
   const committed=await request.wait(preparing);
   if(!committed)return suitRequestRef.current!==request;
   undo.current.push(previous);
   if(undo.current.length>15){undo.current.shift();historyTruncatedRef.current=true;historyBoundaryNoticeRef.current=false}
   redo.current=[];selectedRef.current=created.id;setSelected(created.id);setTool('move');setRevision(v=>v+1);setStatus('เลือกชุดแล้ว · ปรับตำแหน่งและขนาดได้ทันที');
   trackUniformSelection(option,'apply','new');
   endAssetSelection(request);
   // Re-check the server policy without holding the entire editor hostage.
   if(onSelectSuit){
    const head=outputHeads(previous).find(l=>l.jobId);
    if(head)void onSelectSuit(head.jobId,[target?.visible!==false?target?.templatePath:'',option.template].filter(Boolean),selectedOutfit(previous))
     .then(policy=>{if(state.current.some(l=>l.id===created.id&&l.templatePath===option.template))setSuitPolicy(policy)})
     .catch(error=>setStatus(error.message||'ยังตรวจสิทธิ์ของชุดนี้ไม่ได้ กรุณาตรวจสอบก่อนดาวน์โหลด'));
   }
   // Preserve old head-to-collar auto-fitting for an untouched selection.
   // If the customer has already moved a layer, never jump their work later.
   if(fitHead&&!guideRequest&&typeof onMeasureSuitFace==='function'){
    const stable=state.current,headAsset=assets.current.get(fitHead.id);
    const fitToken={id:created.id,template:option.template};
    if(headAsset){suitAutoFitPendingRef.current=fitToken;void fitStudioSuit({
     layers:stable,previousSuit:target,nextSuit:created,
     headSource:headAsset.warped||sharedStudioSkinSource(fitHead)||headAsset.original,
     headMask:headAsset.mask,measureFace:onMeasureSuitFace
    }).then(async fitted=>{
     if(suitRequestRef.current||hydratingRef.current||state.current!==stable||pendingTransforms.current.size||gesture.current)return;
     const safe=()=>!suitRequestRef.current&&state.current===stable&&!pendingTransforms.current.size&&!gesture.current;
     const changedIds=new Set(fitted.filter(l=>{
      const prior=stable.find(p=>p.id===l.id);
      return prior&&['source','mask','warpSource','warpBaseMask','eraseRestoreSource','warpRestoreBase','collarParts'].every(key=>l[key]===prior[key]);
     }).map(l=>l.id));
     if(await hydrate(fitted,changedIds,safe)){setRevision(v=>v+1)}
    }).catch(error=>console.warn('Optional suit fit skipped',error?.message)).finally(()=>{if(suitAutoFitPendingRef.current===fitToken)suitAutoFitPendingRef.current=null});}

   }
   return true;
  }catch(error){
   if(error?.code==='SUIT_SELECTION_REPLACED')return true;
   // If a preview is missing, damaged, or fails to decode, retry the
   // established native selection path instead of disabling this outfit.
   console.warn('Quick outfit preview unavailable; falling back to native source',error?.message);
   return false;
  }finally{if(suitRequestRef.current===request)endAssetSelection(request)}
 };
 // Measure the *finished* uniform instead of reusing fixed male/female
 // template coordinates. The photo is read locally; no AI or network call.
 const measureGovernmentInsigniaFrame=()=>{
  const current=state.current;
  const finished=current.find(l=>l.kind==='head'&&l.portraitComposition===ENGLISH_BODY_PORTRAIT_VERSION&&l.visible)
   ||current.find(l=>layerKind(l)==='suit'&&l.visible);
  if(!finished||!assets.current.get(finished.id))return null;
  const sampled=canvas();
  try{
   paintLayers(sampled.getContext('2d'),[finished],assets.current,[finished],{restoreNameplate:false});
   return detectWhiteGovernmentJacket(sampled.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H))?.frame||null;
  }catch{return null}finally{sampled.width=sampled.height=1}
 };
 const realDetailMemory=useRef(new Map()),realDetailSkip=useRef(new Set()),realDetailBusy=useRef(false),realDetailScope=useRef(accountScope),realDetailSeen=useRef(null);
 const realDetailInitialJobs=useRef(new Set((initialLayers||[]).filter(l=>l.kind==='head'&&l.jobId).map(l=>l.jobId)));
 const realDetailShouldersOnly=KHAKI_SHOULDER_TEMPLATES.has(governmentTemplate);
 const realDetailEligible=governmentResult&&(realDetailShouldersOnly||REAL_UNIFORM_DETAIL_TEMPLATES.has(governmentTemplate))&&governmentImageHead?.portraitComposition===ENGLISH_BODY_PORTRAIT_VERSION&&!layers.some(l=>layerKind(l)==='suit'&&l.visible);
 const applyRealUniformDetails=async({automatic=false}={})=>{
  const head=state.current.find(l=>l.id===governmentImageHead?.id);
  if(!head||!realDetailEligible||!ready||processActive||assetBusy||realDetailBusy.current)return;
  if(automatic&&isFemaleCompositeProcessVersion(head.hairReferenceContractVersion)&&!realDetailShouldersOnly)return;
  if(head.locked||head.visible===false){if(!automatic)setStatus('ปลดล็อกและแสดงเลเยอร์ภาพก่อนวางรายละเอียดชุดจริง');return}
  if(automatic&&(head.mask||head.eraseRestoreSource))return;
  if(automatic&&head.realUniformDetailsVersion&&hasAdjustedRealUniformDetails(state.current,head))return;
  const template=head.generatedOutfitTemplate||governmentTemplate,key=JSON.stringify([accountScope,head.jobId,template]);
  if(automatic&&(editingPurchasedImage||savedWorkUnlocked)&&realDetailInitialJobs.current.has(head.jobId)&&!realDetailMemory.current.has(key))return;
  const detailVersion=realUniformDetailsVersionFor(template);
  if(automatic&&(head.realUniformDetailsVersion===detailVersion||realDetailSkip.current.has(key)))return;
  if(assets.current.get(head.id)?.warped||head.warpSource){if(!automatic)setStatus('ย้อนการบิดภาพก่อนวางรายละเอียดชุดจริง');return}
  const scope=outputScopeRef.current,previous=historySnapshot(),source=head.realUniformOriginalSource||head.source;
  const current=()=>mounted.current&&outputScopeRef.current===scope&&state.current.some(l=>l===head);
  const detailOperation={scope};realDetailBusy.current=detailOperation;realDetailSkip.current.add(key);setAssetBusy(true);
  try{
   let next;
   if(head.realUniformDetailsVersion&&!automatic){
    const cached=realDetailMemory.current.get(key);
    const restored=cached?.result.cleanedSource===head.source?source:await withDeadline(async()=>{const {restoreRealUniformDetails}=await import('./real-uniform-details-browser.js');return restoreRealUniformDetails({currentSource:head.source,originalSource:source,regions:head.realUniformDetailRegions})},{timeoutMs:12000});
    next=previous.filter(l=>!l.realUniformDetail||l.hairHeadId!==head.id).map(l=>l.id===head.id?{...l,source:restored,realUniformDetailsVersion:null,realUniformOriginalSource:null,realUniformDetailRegions:null}:l);
   }else{
    setStatus(realDetailShouldersOnly?'กำลังวางเครื่องหมายบ่าจากชุดจริง…':'กำลังวางกระดุมและอินทรธนูจากชุดจริง…');
    const cached=realDetailMemory.current.get(key);
    const result=cached?.original===source?cached.result:await withDeadline(async()=>{
     const {prepareRealUniformDetails}=await import('./real-uniform-details-browser.js');
     return prepareRealUniformDetails({originalSource:source,templatePath:template});
    },{timeoutMs:12000,message:'ตรวจรายละเอียดชุดยังไม่สำเร็จ · เก็บภาพเดิมไว้'});
    if(!current())return;
    if(!result){setStatus('ยังตรวจตำแหน่งบ่าจากภาพนี้ได้ไม่ชัด · เก็บภาพเดิมไว้');return}
    const kept=previous.filter(l=>!l.realUniformDetail||l.hairHeadId!==head.id);
    if(kept.length+result.parts.length>20){setStatus('พื้นที่เลเยอร์เต็ม · เก็บภาพเดิมไว้');return}
    const f=head.sourceFrame||{x:0,y:0,w:W,h:H},pose=headPose(head);
    const details=result.parts.map(part=>fresh({name:part.name+' · ชุดจริง',kind:'uniform-detail',realUniformDetail:true,hairHeadId:head.id,hairHeadPose:pose,...pose,source:part.source,sourceFrame:{x:f.x+part.frame.x*f.w/result.width,y:f.y+part.frame.y*f.h/result.height,w:part.frame.w*f.w/result.width,h:part.frame.h*f.h/result.height}}));
    next=kept.map(l=>l.id===head.id?{...l,source:result.cleanedSource,realUniformOriginalSource:surfaceURL(source),realUniformDetailsVersion:detailVersion,realUniformDetailRegions:result.regions}:l);
    next.splice(next.findIndex(l=>l.id===head.id)+1,0,...details);
    realDetailMemory.current.set(key,{original:source,result});while(realDetailMemory.current.size>4)realDetailMemory.current.delete(realDetailMemory.current.keys().next().value);
   }
   if(!current())return;
   if(!await hydrate(next,new Set(previous.filter(l=>next.includes(l)).map(l=>l.id)),current))throw Error('แสดงรายละเอียดชุดไม่สำเร็จ');
   undo.current.push(previous);if(undo.current.length>15)undo.current.shift();redo.current=[];
   if(next.some(l=>l.id===head.id&&l.realUniformDetailsVersion))realDetailSkip.current.delete(key);
   const active=next.some(l=>l.realUniformDetail&&l.hairHeadId===head.id);
   setRevision(v=>v+1);setSelected(head.id);setStatus(active?(realDetailShouldersOnly?'วางเครื่องหมายบ่าจากชุดจริงแล้ว · ลากปรับบนรูปได้':'วางกระดุมและอินทรธนูจากชุดจริงแล้ว · ลากปรับบนรูปได้'):'กลับไปใช้รายละเอียดภาพ AI เดิมแล้ว');
  }catch(error){console.warn('Native uniform detail placement unavailable',error?.message);if(current())setStatus(/[ก-๙]/.test(error?.message||'')?error.message:'วางรายละเอียดชุดยังไม่สำเร็จ · ภาพเดิมยังอยู่')}
  finally{if(realDetailBusy.current===detailOperation){realDetailBusy.current=false;if(mounted.current&&outputScopeRef.current===scope)setAssetBusy(false)}}
 };
 useEffect(()=>{
  if(realDetailScope.current!==accountScope){realDetailMemory.current.clear();realDetailSkip.current.clear();realDetailScope.current=accountScope;realDetailSeen.current=null;if(realDetailBusy.current){realDetailBusy.current=false;setAssetBusy(false)}}
  if(!realDetailEligible)realDetailSeen.current=null;
  if(realDetailEligible&&ready&&!assetBusy&&!processActive){
   const key=JSON.stringify([accountScope,governmentImageHead?.jobId,governmentTemplate,governmentImageHead?.hairId,governmentImageHead?.hairPolicyVersion]);
   if(realDetailSeen.current!==key){realDetailSeen.current=key;if(governmentImageHead?.realUniformDetailsVersion!==realUniformDetailsVersionFor(governmentTemplate))void applyRealUniformDetails({automatic:true})}
  }
 },[ready,assetBusy,processActive,realDetailEligible,governmentImageHead?.jobId,governmentImageHead?.source,governmentImageHead?.realUniformDetailsVersion,governmentTemplate,accountScope]);
 const easyGovernmentInsigniaFitRef=useRef(null);
 const [easyInsigniaNeedsReview,setEasyInsigniaNeedsReview]=useState(false);
 const measureEasyGovernmentInsigniaFit=(resultHead=null)=>{
  // The result is tied to this exact generated photo and outfit. Switching
  // insignia must not re-measure a scene that already has badges drawn on it.
  const head=resultHead||governmentImageHead;
  if(!head)return null;
  const suit=state.current.find(l=>layerKind(l)==='suit'&&l.visible);
  const gender=head.portraitMode||hairGender;
  const selectedTemplate=suit?.templatePath||head.generatedOutfitTemplate||governmentTemplate||'';
  const garment=suit?.visible&&assets.current.get(suit.id)?suit:head;
  const garmentAsset=assets.current.get(garment.id);
  const details=gender==='male'&&garment===head?state.current.filter(l=>l.realUniformDetail&&l.hairHeadId===head.id&&l.visible!==false).map(layer=>({layer,asset:assets.current.get(layer.id)})):[];
  const signature=governmentResultInsigniaSignature({head,suit,garment,gender,template:selectedTemplate,asset:garmentAsset,details});
  if(sameGovernmentResultInsigniaSignature(easyGovernmentInsigniaFitRef.current?.signature,signature))return easyGovernmentInsigniaFitRef.current.fit;
  const sampled=canvas();
  let fit=null,khakiPixels=null;
  const khaki=isKhakiUniform(selectedTemplate);
  const police=isPoliceKhaki(selectedTemplate);
  // Always measure the finished photo first. The sample includes the garment
  // pixels, but never already-added badges, so changing badge selections
  // cannot change the garment landmarks.
  try{
   const ctx=sampled.getContext('2d',{willReadFrequently:true});
   if(!garmentAsset)throw Error('government_garment_unavailable');
   paintLayers(ctx,[garment,...details.map(d=>d.layer)],assets.current,state.current,{restoreNameplate:false});
   const pixels=ctx.getImageData(0,0,W,H);
   fit=easyGovernmentNativeReferenceFit(suit,gender,W,H);
   if(!fit){
    fit=police?policeKhakiPhotoFit(W,H,findKhakiNameplate(pixels,false,selectedTemplate)):governmentReferenceLandmarkFit(pixels,gender,selectedTemplate);
    if(khaki)khakiPixels=pixels;
   }
   if(!police)fit=refineLapelCollarFit(pixels,fit,{inwardShift:gender==='female'?.18:0});
  }catch(error){console.warn('Government shoulder geometry unavailable',error?.message)}
  finally{sampled.width=sampled.height=1}
  // Retain an editable native-template fallback when image segmentation
  // cannot reliably detect the shoulder geometry (e.g. white backgrounds).
  if(!fit)fit=governmentPngTemplatePlacement(suit,gender);
  // Safe editable fallback: explicitly mark a position as needing review,
  // rather than claiming that a fixed coordinate is detected from the image.
  if(!fit)fit=police?policeKhakiPhotoFit(W,H,null):easyGovernmentPhotoFallback(W,H,gender,selectedTemplate);
  if(fit?.referenceGeometryVersion!=='reference-shoulder-v1')fit=balanceEasyGovernmentBadgeSizes(fit);
  if(khaki&&!fit.calibratedTemplate)fit=fitKhakiPhotoInsignia(khakiPixels,fit,W);
  easyGovernmentInsigniaFitRef.current={signature,fit};
  return fit;
 };
 const refitSelectedInsigniaAfterResult=async(previousHead,nextHead)=>{
  if(!retainedGovernmentInsignia(state.current,previousHead,nextHead,{englishFlow}).length)return;
  const fit=measureEasyGovernmentInsigniaFit(nextHead);
  const police=isPoliceKhaki(nextHead.generatedOutfitTemplate);
  const options={collar:outfitCollarPins(nextHead.generatedOutfitTemplate,standardCollarPins),chest:police?POLICE_CHEST_SELECTIONS:chestPins,ribbon:ribbons,rank:police?POLICE_RANKS:[]};
  const current=state.current,next=await refitGovernmentInsignia(current,previousHead,nextHead,{englishFlow,fit,options,nativeAsset});
  if(next!==current){
   if(!await hydrate(next,new Set(current.filter(layer=>next.includes(layer)).map(layer=>layer.id))))throw Error('จัดเครื่องหมายบนภาพใหม่ไม่สำเร็จ');
   setEasyInsigniaNeedsReview(Boolean(fit?.needsReview));
  }
 };
 const selectAsset=async(kind,option,settings={})=>{
  const {aiSetup=false,manualOverride=false,governmentAutoPlace=false}=settings;
  let {resultInsigniaDirect=false}=settings;
  const insignia=GOVERNMENT_ACCESSORY_KINDS.includes(kind);
  const pickerSelection=!aiSetup&&(kind==='suit'||insignia);
  const active=suitRequestRef.current;
  if(!ready||blockingAssetBusy||processActive||processRequestRef.current||comparing)return;
  if(active){
   if(!pickerSelection)return;
   if(active.kind!==kind){
    // Apply other categories in order against the committed garment.
    queuedAssetChoices.current.set(kind,{option,settings,scope:outputScopeRef.current,photo:sourcePhotoRef.current});
    return;
   }
  }else if(hydratingRef.current)return;
  const outfit=selectedOutfit(),police=isPoliceKhaki(outfit);
  if(kind==='collar'&&option&&!outfitCollarPins(outfit,standardCollarPins).some(pin=>pin.id===option.id))return;
  if(kind==='rank'&&option&&(!police||!POLICE_RANKS.includes(option)))return;
  if(kind==='chest'&&option&&police!==POLICE_CHEST_SELECTIONS.some(pin=>pin.id===option.id))return;
  if(kind==='suit'&&!aiSetup&&suitQuotaReached(option)){setStatus(`เลือกชุดครบ ${suitChoiceLimit} ชุดแล้ว สามารถเลือกชุดเดิมที่เคยเลือกไว้ได้`);return}
  // Both editors place government insignia using the finished-photo reference fit.
  // Keep the same native dimensions, shoulder landmarks and manual corrections.
  if(governmentResult&&insignia)resultInsigniaDirect=true;
  if(easyMode&&kind==='suit'&&option&&suitNeedsPro(option)){
   setStatus('ชุดนี้ต้องมีสิทธิ์โปร 159 จึงจะเลือกได้');return;
  }
  const manualSuit=englishFlow&&kind==='suit'&&!aiSetup||(!englishFlow&&kind==='suit'&&!aiSetup&&manualOverride);
  // Clicking an outfit thumbnail places its native PNG. AI is separately explicit.
  if(manualSuit)setEnglishInlineAi(null);
  if(manualSuit&&!englishFlow&&thaiOutfitAiDraft){
   setThaiOutfitAiDraft(null);setThaiPendingHair(null);setThaiChoiceFlow(null);
  }
  if(kind==='suit')trackUniformSelection(option,'select',option?'new':'remove');
  const target=state.current.find(l=>layerKind(l)===kind);
  const restoredSuit=kind==='suit'&&manualSuit&&!target&&!englishFlow&&option?.template===removedThaiSuitRef.current?.templatePath?removedThaiSuitRef.current:null;
  if(target?.locked){setStatus('ปลดล็อกเลเยอร์ '+ASSET_NAMES[kind]+' ก่อนเปลี่ยน');return}
  const bodyHead=outputHeads(state.current).find(l=>l.portraitComposition===ENGLISH_BODY_PORTRAIT_VERSION);
  if(kind==='suit'&&option&&bodyHead?.realUniformDetailsVersion&&bodyHead.locked){setStatus('ปลดล็อกเลเยอร์ภาพก่อนเปลี่ยนชุด');return}
  const repairSuitFit=Boolean(manualSuit&&target?.manualOutfitFitVersion!==ENGLISH_MANUAL_OUTFIT_VERSION)||Boolean(!manualSuit&&bodyHead&&option&&bodyHead.generatedOutfitTemplate!==option.template)||Boolean(target?.autoSuitFitVersion&&target.autoSuitFitVersion!==STUDIO_SUIT_FIT_VERSION)||state.current.some(l=>l.kind==='neck-fit');
  if(kind==='suit'&&option&&target?.templatePath===option.template&&!repairSuitFit&&!(manualSuit&&target.visible===false)&&!(manualSuit&&!englishFlow)){endAssetSelection(suitRequestRef.current);setSelected(target.id);return}
  const combinedBody=Boolean(bodyHead);
  const fitHead=!manualSuit&&!combinedBody&&kind==='suit'&&option&&typeof onMeasureSuitFace==='function'?outputHeads(state.current).find(l=>l.jobId&&l.kind!=='source-photo'):null;
  if(fitHead&&(fitHead.locked||state.current.some(l=>l.hairHeadId===fitHead.id&&l.kind!=='neck-fit'&&l.locked))){setStatus('ปลดล็อกเลเยอร์หัวและทรงผมก่อนจัดให้พอดีกับชุดใหม่');return}
  if(!target&&option&&state.current.length>=20){setStatus('เลเยอร์เต็ม 20 เลเยอร์แล้ว');return}
  if(pickerSelection&&!option&&!target){endAssetSelection(suitRequestRef.current);return}
  // Only the simple transparent-overlay path uses immediate editable pixels.
  // Complex body-generated outfits and legacy repair paths retain the proven
  // full-resolution selection pipeline without changing their behavior.
  if(kind==='suit'&&option&&!aiSetup&&!combinedBody&&!repairSuitFit&&suitPreviewSource(option.template)){
   if(await quickSuitSelection({option,target,fitHead,manualSuit,restoredSuit}))return;
  }
  const manualPlacement=manualSuit&&combinedBody&&option&&!target&&!restoredSuit?studioStarterPlan(option.template,{src:'/assets/background.jpg'})?.placement:null;
  const request=kind==='suit'&&option&&(!combinedBody||manualSuit)?beginSuitPreview(option,target,restoredSuit,manualPlacement||placementRef.current)
   :pickerSelection?beginAssetSelection(kind,option):null;
  const blockingSelection=!request;
  const quickInsignia=Boolean(resultCanvasSize&&insignia);
  let previewTimer,committed=false;
  if(blockingSelection)setAssetBusy(true);
  try{
   if(request?.firstPaint)await request.wait(request.firstPaint);
   flushTransforms();const previous=historySnapshot();let next,fitWarning='';
   if(!option){if(target)saveRemovedThaiSuit(target);next=previous.filter(l=>l.id!==target?.id);if(manualSuit)next=next.map(l=>l.portraitComposition===ENGLISH_BODY_PORTRAIT_VERSION?{...l,englishNeckClipMask:null}:l);}
   else{
    const suit=previous.find(l=>layerKind(l)==='suit');
    const p=manualPlacement||placementRef.current;let collarParts=null;
    const defaultFrame=p?{x:p.uX/p.W*W,y:p.uY/p.H*H,w:p.uW/p.W*W,h:p.uH/p.H*H}:{x:0,y:0,w:W,h:H};
    const autoInsignia=(governmentAutoPlace||resultInsigniaDirect)&&governmentResult&&insignia;
    const easyFit=autoInsignia&&resultInsigniaDirect?measureEasyGovernmentInsigniaFit():null;
    const nativeFit=!easyFit&&insignia&&(isKhakiUniform(suit?.templatePath)||police)
     ?easyGovernmentNativeReferenceFit(suit,hairGender,W,H)||(police?governmentPngTemplatePlacement(suit,hairGender):null):null;
    if(autoInsignia&&resultInsigniaDirect)setEasyInsigniaNeedsReview(Boolean(easyFit?.needsReview));
    const measuredFrame=(easyFit||nativeFit)?.frame||(autoInsignia&&!resultInsigniaDirect?measureGovernmentInsigniaFrame():null);
    if(autoInsignia&&!measuredFrame&&!resultInsigniaDirect){setStatus('ยังตรวจตำแหน่งเครื่องหมายจากชุดในรูปนี้ได้ไม่มั่นใจ กรุณาปรับตำแหน่งใน Studio');return}
    const frame=measuredFrame||(kind==='suit'?(suit?.sourceFrame||suit?.collarFrame||restoredSuit?.sourceFrame||restoredSuit?.collarFrame||defaultFrame):(suit?.collarFrame||suit?.sourceFrame||defaultFrame));
    const path=suit?.templatePath||p?.templatePath||'';
    const female=/female-/.test(path),base=STUDIO_ACCESSORY_PLACEMENT[female?'female':'male'];
    const preset=(easyFit||nativeFit)?.preset||(police?POLICE_KHAKI_ANCHORS:measuredFrame?governmentInsigniaPreset(measuredFrame,governmentImageHead?.portraitMode||hairGender):{...base,collar:{...base.collar,width:base.collar.width*(female?.9*.85*1.08*1.09:1)*.8,y:base.collar.y-4/frame.h,left:base.collar.left+(female?.025-2/frame.w:14/frame.w),right:base.collar.right-(female?.025-2/frame.w:14/frame.w)},chest:{...base.chest,width:base.chest.width*(female?1:.85),x:base.chest.x+(female?.035:49/frame.w),y:base.chest.y-(female?0:.02)},ribbon:{...base.ribbon,x:base.ribbon.x-(female?.055:3/frame.w),width:base.ribbon.width*(female?.95:1),top:base.ribbon.top-(female?0:.02)}});
    const khakiRibbon=kind==='ribbon'&&isKhakiUniform(currentSuit||governmentImageHead?.generatedOutfitTemplate||path);
    const preserveResultPlacement=resultInsigniaDirect&&!khakiRibbon&&!(police&&kind==='chest');
    if(insignia){
     const preview=()=>void beginInsigniaPreview(request,kind,option,target,measuredFrame?null:suit,frame,preset,preserveResultPlacement);
     // A cached original usually commits before a separate preview is useful.
     if(quickInsignia)previewTimer=setTimeout(preview,160);else preview();
    }
    const loading=nativeAsset(kind,option,frame,preset),native=request?await request.wait(loading):await loading;collarParts=native.collarParts;
    clearTimeout(previewTimer);
    const nativeSuitFrame=kind==='suit'&&!englishFlow?nativeSuitAspectFrame(suit?.sourceFrame||restoredSuit?.sourceFrame||native.sourceFrame,native.source):null;
    const created={...(target||fresh({name:ASSET_NAMES[kind],source:native.source})),...(kind==='suit'&&restoredSuit?restoredSuit:{}),kind,source:native.source,sourceFrame:kind==='suit'?(nativeSuitFrame||target?.sourceFrame||restoredSuit?.sourceFrame||native.sourceFrame):native.sourceFrame,
    collarFrame:kind==='suit'?(nativeSuitFrame?{...nativeSuitFrame}:(target?.collarFrame||restoredSuit?.collarFrame||frame)):target?.collarFrame,
    ...(!englishFlow&&kind==='suit'?{squeezeX:1,squeezeY:1}:{}),neckWidth:kind==='suit'?0:target?.neckWidth,neckHeight:kind==='suit'?0:target?.neckHeight,collarParts,collarLeftX:target?.collarLeftX||0,collarRightX:target?.collarRightX||0,mask:null,warpSource:null,warpBaseMask:null,eraseRestoreSource:null,warpRestoreBase:null,visible:true,assetId:option.id,templatePath:kind==='suit'?option.template:target?.templatePath};
    if(manualSuit){
     // English manual PNG overlay now follows the exact native Thai placement:
     // sourceFrame/collarFrame and x/y/scale from the existing suit or shared
     // studio default. Never fit, enlarge or move the garment based on a face.
     // Keep existing user transform values unchanged when swapping PNG suits.
     created.autoSuitFitVersion=null;
     created.manualOutfitFitVersion=ENGLISH_MANUAL_OUTFIT_VERSION;
    }
    if(kind==='background')Object.assign(created,{x:0,y:0,scale:1,squeezeX:1,squeezeY:1,rotation:0,opacity:1});
    if(insignia)Object.assign(created,{x:suit?.x||0,y:suit?.y||0,scale:suit?.scale||1,rotation:suit?.rotation||0,opacity:1,collarLeftX:0,collarRightX:0,collarLeftY:0,collarRightY:0});
    if(kind==='collar')Object.assign(created,{collarLeftScale:1,collarRightScale:1,collarLeftRotation:0,collarRightRotation:0});
    if(measuredFrame){
     // Preserve a correction the user actually dragged in Easy Mode if they
     // swap one rank/insignia for another of the same category.
     const manuallyAdjusted=Boolean(preserveResultPlacement&&target?.easyInsigniaManualPlacement);
     Object.assign(created,manuallyAdjusted?governmentResultManualInsigniaPlacement(target):{x:0,y:0,scale:1,rotation:0,squeezeX:1,squeezeY:1,
      collarLeftX:0,collarLeftY:0,collarRightX:0,collarRightY:0,
      collarLeftScale:1,collarRightScale:1,easyInsigniaManualPlacement:false});
    }
    next=target?previous.map(l=>l.id===target.id?created:l):kind==='background'?[created,...previous]:[...previous,created];
    // English PNG-overlay mode is NON-DESTRUCTIVE. Keep the complete original
    // AI photograph, including the clothes it already contains. Never clip it.
    // Clear any legacy English overlay mask saved by an older editor version.
    if(manualSuit&&combinedBody)next=next.map(l=>l.portraitComposition===ENGLISH_BODY_PORTRAIT_VERSION?{...l,englishNeckClipMask:null}:l);
    if(fitHead){try{const asset=assets.current.get(fitHead.id);if(!asset)throw Error('ยังเตรียมภาพหัวไม่สำเร็จ');setStatus('กำลังจัดหัวและคอให้พอดีกับชุด…');const fitting=fitStudioSuit({layers:next,previousSuit:target,nextSuit:created,headSource:asset.warped||sharedStudioSkinSource(fitHead)||asset.original,headMask:asset.mask,measureFace:onMeasureSuitFace});next=request?await request.wait(fitting):await fitting;fitWarning=next.find(l=>l.id===created.id)?.autoSuitFitWarning||''}catch(error){if(error.code==='SUIT_SELECTION_REPLACED')throw error;fitWarning='ยังจัดหัวอัตโนมัติไม่สำเร็จ สามารถปรับหัวและคอเสื้อเพิ่มเติมได้';next=next.map(l=>l.id===created.id?{...l,autoSuitFitVersion:null,autoCollarFitApplied:false,autoSuitFitWarning:fitWarning}:l)}}
   }
   if(kind==='suit'&&option&&combinedBody&&next.some(l=>l.realUniformDetailsVersion)){
    next=next.filter(l=>!l.realUniformDetail);
    const {restoreRealUniformDetails}=await import('./real-uniform-details-browser.js');
    next=await Promise.all(next.map(async l=>{
     if(!l.realUniformDetailsVersion||!l.realUniformOriginalSource)return l;
     const restoring=withDeadline(()=>restoreRealUniformDetails({currentSource:surfaceURL(l.source),originalSource:surfaceURL(l.realUniformOriginalSource),regions:l.realUniformDetailRegions}),{timeoutMs:12000});
     const original=request?await request.wait(restoring):await restoring;
     return {...l,source:original,realUniformDetailsVersion:null,realUniformOriginalSource:null,realUniformDetailRegions:null};
    }));
   }
   if(kind==='suit')next=clearSwitchedOutfitInsignia(next,selectedOutfit(previous),option?.template);
   if(request&&suitRequestRef.current!==request)return;
   // Keep the provisional choice interactive until both its original PNG and
   // rights are ready. Commit once; a late response must never replace a newer
   // choice or briefly reveal an unapproved/previous garment.
   if(kind==='suit'&&option&&onSelectSuit&&!aiSetup){const head=outputHeads(previous).find(l=>l.jobId);if(head)try{const checking=onSelectSuit(head.jobId,[target?.visible!==false?target?.templatePath:'',option.template].filter(Boolean),selectedOutfit(previous));const policy=request?await request.wait(checking):await checking;setSuitPolicy(policy)}catch(e){if(e.code==='SUIT_SELECTION_REPLACED')throw e;setStatus(e.message);return}}
   const canCommit=()=>!request||suitRequestRef.current===request;
   const preparing=hydrate(next,new Set(previous.filter(l=>{const n=next.find(n=>n.id===l.id);return l.id!==target?.id&&n&&['sourceFrame','source','mask','englishNeckClipMask','warpSource','warpBaseMask','eraseRestoreSource','warpRestoreBase'].every(key=>n[key]===l[key])}).map(l=>l.id)),canCommit,{preservePortraitFrame:insignia});
   if(request)request.hydrationToken=loading.current;
   committed=request?await request.wait(preparing):await preparing;
   if(committed){undo.current.push(previous);if(undo.current.length>15){undo.current.shift();historyTruncatedRef.current=true;historyBoundaryNoticeRef.current=false;}redo.current=[];const chosen=next.find(l=>layerKind(l)===kind);if(chosen){if(touch&&['collar','chest','ribbon'].includes(kind)){resetBrushSession();choosePart(chosen.id);setTouchTab('position')}else setSelected(chosen.id)}setRevision(v=>v+1);setStatus(option?'เลือก '+(option.name||option.title||ASSET_NAMES[kind])+' แล้ว'+(fitWarning?' · '+fitWarning:''):'นำ '+ASSET_NAMES[kind]+' ออกแล้ว');if(kind==='suit'&&(option?!target||!((option.id&&target.assetId===option.id)||(option.template&&target.templatePath===option.template)):Boolean(target)))trackUniformSelection(option,'apply',option?'new':'remove');if(kind==='suit'&&option&&combinedBody&&englishFlow){setEnglishDraft(d=>({...d,outfitPath:option.template,gender:option.gender||portraitMode||'female'}));if(manualSuit)setEnglishRoute('manual')}
   }else if(canCommit())setStatus('ยังแสดง '+ASSET_NAMES[kind]+' ไม่สำเร็จ งานเดิมยังอยู่ กรุณาลองเลือกอีกครั้ง');
  }catch(e){if(e.code!=='SUIT_SELECTION_REPLACED')setStatus(typeof e.code==='string'&&e.code.startsWith('SUIT_FIT_')?e.message:'เลือก '+ASSET_NAMES[kind]+' ไม่สำเร็จ กรุณาลองใหม่')}
  finally{
   clearTimeout(previewTimer);
   if(!request||suitRequestRef.current===request){
    endAssetSelection(request,!quickInsignia||!committed);
    if(blockingSelection)setAssetBusy(false);
   }
  }
 };
 useEffect(()=>{
  if(assetSelection||suitRequestRef.current||blockingAssetBusy||!ready||processActive||comparing)return;
  for(const [kind,choice] of queuedAssetChoices.current){
   queuedAssetChoices.current.delete(kind);
   if(choice.scope===outputScopeRef.current&&choice.photo===sourcePhotoRef.current){
    void selectAsset(kind,choice.option,choice.settings);
    if(suitRequestRef.current)break;
   }
  }
 },[assetSelection,blockingAssetBusy,ready,processActive,comparing,accountScope,sourcePhoto]);
 const openBackgroundColor=()=>{
  if(!ready||assetBusy||processActive||comparing)return;
  const target=state.current.find(l=>layerKind(l)==='background');
  if(target?.locked){setStatus('ปลดล็อกเลเยอร์พื้นหลังก่อนเปลี่ยนสี');return}
  if(!target&&state.current.length>=20){setStatus('เลเยอร์เต็ม 20 เลเยอร์แล้ว');return}
  flushTransforms();setBackgroundColorOpen(true);
 };
 const previewBackgroundColor=color=>{
  if(!canvasRef.current)return;
  const surface=canvas();surface.getContext('2d').fillStyle=color;surface.getContext('2d').fillRect(0,0,W,H);
  const id='studio-background-color-preview',layer={id,name:'พื้นหลัง',kind:'background',source:surface,x:0,y:0,scale:1,rotation:0,opacity:1,visible:true,sourceFrame:{x:0,y:0,w:W,h:H}};
  const map=new Map(assets.current);map.set(id,{original:surface,buffer:surface,dirty:false});
  paintScene(canvasRef.current.getContext('2d'),[layer,...state.current.filter(l=>layerKind(l)!=='background')],map);
 };
 const cancelBackgroundColor=()=>{setBackgroundColorOpen(false);drawNow()};
 const applyBackgroundColor=async color=>{
  cancelBackgroundColor();const surface=canvas(),ctx=surface.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,W,H);
  await selectAsset('background',{id:'custom-color-'+color.slice(1),name:'สี '+color,src:surface.toDataURL('image/png')});
 };
 const [sourceWarning,setSourceWarning]=useState(null),sourceInputConsent=useRef(null);
 useEffect(()=>{sourceInputConsent.current=null;setSourceWarning(null);setExitPrompt(false)},[accountScope,outputKey]);
 const activeEditJob=outputHeads(layers)[0]?.jobId||(!englishFlow?sourcePhoto?.idpromReplacementAnchor:null);
 const [workEditBalance,setWorkEditBalance]=useState(null);
 const replacementBalance=workEditBalance?.replaceSource===true&&workEditBalance.accountScope===accountScope&&workEditBalance.jobId===activeEditJob&&workEditBalance.remaining>0?workEditBalance:null;
 const accountReplacementCredits=Number(thaiAccountRemaining)>0||replacementBalance?.key==='account';
 const canReplaceWithCredits=!englishFlow&&(accountReplacementCredits||Boolean(replacementBalance));
 useEffect(()=>{if(canReplaceWithCredits)setSourceWarning(null)},[canReplaceWithCredits]);
 const currentWorkIsPaid=()=>hasPaidDownloadForJobs(outputHeads(state.current).map(l=>l.jobId),warningVerifiedJobs,paidWarningOutputIds);
 const warningRightsKnown=()=>outputHeads(state.current).every(l=>!l.jobId||paidWarningOutputIds.includes(l.jobId)||warningVerifiedJobs[l.jobId]?.code==='output_not_found'||(warningVerifiedJobs[l.jobId]?.checked===true&&(typeof warningVerifiedJobs[l.jobId]?.paidDownload==='boolean'||warningVerifiedJobs[l.jobId]?.unlocked===false)));
 const paidWarningContextRef=useRef(null),warningRightsRetryRef=useRef(null);
 paidWarningContextRef.current={...warningScope(),paid:currentWorkIsPaid(),known:warningRightsKnown(),canReplaceWithCredits};
 const retryWarningRights=()=>{
  const scope=warningScope(),proof=warningProofsRef.current,prior=warningRightsRetryRef.current;
  if(prior?.scope===scope.scope&&prior.key===scope.key&&prior.revision===proof.revision)return prior.promise;
  const request={...scope,revision:proof.revision};warningRightsRetryRef.current=request;
  request.promise=Promise.all(outputHeads(state.current).filter(l=>l.jobId).map(async l=>{let right;try{right=await onVerifyOutput?.(l.jobId)||unavailableOutputRights()}catch{right=unavailableOutputRights()}return [l.jobId,{...right,paidWarningStamp:proof.proofs[l.jobId]}]})).then(results=>{
   if(!warningIsCurrent(scope)||warningRightsRetryRef.current!==request||warningProofsRef.current?.revision!==request.revision)return;
   setVerifiedJobs(previous=>mergeOutputRights(previous,results));
   setStatus(results.every(([,right])=>right.checked===true||right.code==='output_not_found')?'ตรวจสอบสิทธิ์แล้ว กรุณากดอีกครั้ง':'ตรวจสอบสิทธิ์ไม่ได้ กรุณาตรวจอินเทอร์เน็ตแล้วลองอีกครั้ง');
  }).finally(()=>{if(warningRightsRetryRef.current===request)warningRightsRetryRef.current=null});
  return request.promise;
 };
 const showSourceWarning=file=>setSourceWarning({...warningScope(),file,preview:paidWarningPreview()});
 const requestPhotoUpload=()=>{
  if(!ready||assetBusy||processActive||savingRef.current||exportingRef.current)return;
  sourceInputConsent.current=null;
  if(!canReplaceWithCredits&&!warningRightsKnown()){setStatus('กำลังตรวจสอบสิทธิ์รูป กรุณาลองอีกครั้ง');void retryWarningRights();return}
  if(currentWorkIsPaid()&&!canReplaceWithCredits){showSourceWarning(null);return}
  photoInputRef.current?.click();
 };
 if(purchaseSourcePickerRef)purchaseSourcePickerRef.current=archivedJob=>{
  if(outputHeads(state.current).some(layer=>layer.jobId===archivedJob)){
   sourceInputConsent.current=warningScope();
   photoInputRef.current?.click();
  }else requestPhotoUpload();
 };
 const confirmSourceReplacement=()=>{
  const warning=sourceWarning;setSourceWarning(null);
  if(!warningIsCurrent(warning))return;
  if(warning.file){void addSourcePhoto(warning.file,{confirmed:true});return}
  sourceInputConsent.current=warningScope();photoInputRef.current?.click();
 };
 const addSourcePhoto=async (file,{confirmed=false,chooseWorkflow=true,selectedMode=null}={})=>{
  const consent=sourceInputConsent.current;sourceInputConsent.current=null;
  if(!file||!ready||assetBusy||processActive)return;
  if(!canReplaceWithCredits&&!warningRightsKnown()){setStatus('ยังตรวจสอบสิทธิ์รูปไม่ได้ กรุณาลองอีกครั้ง');void retryWarningRights();return}
  if(!confirmed&&!warningIsCurrent(consent)&&currentWorkIsPaid()&&!canReplaceWithCredits){showSourceWarning(file);return}
  if(!easyMode&&chooseWorkflow&&!['female','male'].includes(selectedMode)){setPendingStudioSource({file,confirmed:confirmed||warningIsCurrent(consent),scope:warningScope()});return}
  const replacementScope=warningScope(),approved=confirmed||warningIsCurrent(consent);
  const paidAnchor=!englishFlow&&(currentWorkIsPaid()||(replacementBalance&&replacementBalance.key!=='account'))?outputHeads(state.current)[0]?.jobId:null;
  const previousAnchor=!englishFlow?sourcePhoto?.idpromReplacementAnchor:null;
  const canCommitReplacement=()=>{
   if(!warningIsCurrent(replacementScope))return false;
   const context=paidWarningContextRef.current;
   if(context?.scope!==replacementScope.scope||context.key!==replacementScope.key)return false;
   if(context.canReplaceWithCredits)return true;
   if(!context.known){setStatus('ยังตรวจสอบสิทธิ์รูปไม่ได้ กรุณาลองอีกครั้ง');void retryWarningRights();return false}
   if(context.paid&&!approved){showSourceWarning(file);return false}
   return true;
  };
  const accountCredits=!englishFlow&&accountReplacementCredits;
  setAssetBusy(true);let url;
  try{
   file=await preparePhotoInput(file);
   if(!canCommitReplacement())return;
   const anchor=paidAnchor||previousAnchor,access=anchor?await onCheckThaiOutfitAi?.(anchor):null;
   if(!canCommitReplacement())return;
   if(!approved&&replacementBalance&&!accountCredits&&(!access?.replaceSource||!access.allowed||access.remaining<=0)){
    setWorkEditBalance(null);showSourceWarning(file);return;
   }
   const replacementAnchor=accountCredits&&access?.remaining===0?null:access?.replaceSource?anchor:previousAnchor;
   url=URL.createObjectURL(file);
   const im=await image(url),ratio=Math.min(W/im.width,H/im.height),w=im.width*ratio,h=im.height*ratio,source=nativeSource(im);
   flushTransforms();
   const previous=state.current,photo=fresh({name:'รูปที่เพิ่ม',kind:'source-photo',source,sourceFrame:{x:(W-w)/2,y:(H-h)/2,w,h}});
   const next=replaceStudioSourceLayers(previous,photo);
   if(next.length>20){setStatus('เลเยอร์เต็ม 20 เลเยอร์แล้ว');return}
   const unchanged=new Set(next.filter(layer=>layer!==photo).map(layer=>layer.id));
   const canApplySource=()=>canCommitReplacement()&&state.current===previous;
   if(!canApplySource()||!await hydrate(next,unchanged,canApplySource))return;
   compareSourceRef.current=source;before.current=im;setCompareReady(true);setComparing(false);
   sourceLayerRef.current=photo.id;resetBrushSession();setSelected(photo.id);setTool('move');setProcessReceipt(null);receiptRequestRef.current++;
   file.idpromFemaleEyeStyle=selectedMode==='male'?'natural':selectedMode==='female'?'makeup':null;
   file.idpromPortraitMode=selectedMode;
   if(replacementAnchor)file.idpromReplacementAnchor=replacementAnchor;
   file.idpromPaidPhotoReplacement=Boolean(replacementAnchor||accountCredits||access?.accountCredits&&access.remaining>0);
   if(file.idpromPaidPhotoReplacement)file.idpromReplacementOutfit=selectedOutfit(previous);
   file.idpromStudioSourceReplacement=previous.some(l=>layerKind(l)==='head'||l.name==='หัว · คอ · ผม')||sourcePhoto?.idpromStudioSourceReplacement===true;
   sourcePhotoRef.current=file;setSourcePhoto(file);onNewSource?.();
   hairStyleMemory.current.clear();youcamHairMemory.current.clear();pendingHairProcessRef.current=null;retryProcessOptionsRef.current=null;
   setThaiPendingHair(null);setThaiHairFinishChoice(null);setThaiChoiceFlow(null);
   setSelectedHair('');setAppearanceError(null);setPortraitProcessError(null);
   setPortraitMode(selectedMode);if(selectedMode)setHairGender(selectedMode);
   setFemaleFinishChoiceOpen(false);setPortraitChoiceOpen(false);
   if(englishFlow){setEnglishInlineAi(null);setEnglishDraft(null);setEnglishRoute(null);setEnglishStep(null)}
   setEasyPhotoTypeSelected(Boolean(selectedMode));setEasyFaceFinish(selectedMode==='male'?'natural':'makeup');
   setHairConfirmed(false);setProcessHairPending(false);resetPhotoHistory();setView({zoom:1,x:0,y:0});setRevision(v=>v+1);
   if(touch){setTouchMore(false);setTouchOpen(false);setTouchMenu(false);setTouchLayersOpen(false)}
   if(!englishFlow&&!easyMode){setPicker('hair');setToolRailOpen(true);setProcessHairPending(true);setStatus('เพิ่มรูปใหม่แล้ว · กรุณาเลือกทรงผมก่อนประมวลผล')}
   else if(englishFlow){setPicker(false);setPortraitChoiceOpen(!selectedMode);setStatus('')}
   else{if(touch)setPicker(false);setStatus('เพิ่มรูปแล้ว · เลือกชนิดรูปเพื่อเริ่มประมวลผล')}
  }catch(error){setStatus(error.message||'เพิ่มรูปไม่สำเร็จ กรุณาเลือกไฟล์ภาพที่เปิดได้')}finally{if(url)URL.revokeObjectURL(url);setAssetBusy(false)}
 };
 useEffect(()=>{if(!initialSourcePhoto)return;let cancelled=false,url;const sourceLayer=sourceLayerRef.current;(async()=>{const file=await preparePhotoInput(initialSourcePhoto);if(cancelled)return;url=URL.createObjectURL(file);const im=await image(url);if(cancelled||sourceLayerRef.current!==sourceLayer)return;const c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);compareSourceRef.current=c.toDataURL('image/png');before.current=im;setSourcePhoto(previous=>previous===initialSourcePhoto?file:previous);setCompareReady(true)})().catch(()=>{});return()=>{cancelled=true;if(url)URL.revokeObjectURL(url)}},[initialSourcePhoto]);
 const [checkingCredits,setCheckingCredits]=useState(false);
 const checkProcessCredits=async()=>{
  setCheckingCredits(true);setAssetBusy(true);setStatus('กำลังเตรียมประมวลผล…');
  try{return !onBeforeProcess||await onBeforeProcess()}
  finally{setCheckingCredits(false);setAssetBusy(false)}
 };
 const lastAutomaticBalance=useRef(null);
 const outfitAccessRef=useRef(onCheckThaiOutfitAi);
 outfitAccessRef.current=onCheckThaiOutfitAi;
 useEffect(()=>{
  if(englishFlow||processActive||assetBusy||!activeEditJob||!outfitAccessRef.current)return;
  let current=true;
  outfitAccessRef.current(activeEditJob).then(access=>{
   if(!current)return;
   const workCredits=access.paid&&access.automaticEdits>0;
   const accountCredits=access.accountCredits===true;
   const balance=workCredits||accountCredits?{
    accountScope,jobId:activeEditJob,remaining:access.remaining,replaceSource:access.allowed===true&&(access.replaceSource===true||accountCredits),
    key:workCredits?access.workId:'account',
    error:workCredits?'thai_work_ai_exhausted':'thai_account_ai_exhausted'
   }:null;
   const previous=lastAutomaticBalance.current;
   if(balance?.remaining===0&&balance.key&&previous?.key===balance.key&&previous.accountScope===accountScope&&previous.remaining>0){
    setPortraitProcessError(describePortraitFailure({code:balance.error}));
   }
   lastAutomaticBalance.current=balance;
   setWorkEditBalance(balance);
   onThaiEditBalance?.(balance);
  }).catch(()=>{if(current){setWorkEditBalance(null);onThaiEditBalance?.(null)}});
  return()=>{current=false};
 },[englishFlow,processActive,assetBusy,activeEditJob,accountScope,downloadUnlockSignal?.id,onThaiEditBalance,thaiAccountRemaining,trialUnlocked]);
 const workEditExhausted=!englishFlow&&workEditBalance?.accountScope===accountScope&&workEditBalance.jobId===activeEditJob&&workEditBalance.remaining===0;
 const showWorkEditLimit=()=>setPortraitProcessError(describePortraitFailure({code:workEditBalance.error},englishFlow));
 const processPhoto=async(options={})=>{
  if(basicFreeHairOnly){setStatus(THAI_BASIC_AI_MESSAGE);return}
  if(englishFlow&&!options.explicitCreate){setEnglishStep('setup');return}
  if(processRequestRef.current||suitRequestRef.current?.kind==='suit'||!sourcePhoto||processActive||assetBusy||!ready||!onProcessPhoto)return;
  const oldHead=state.current.find(l=>l.name==='หัว · คอ · ผม');
  const newSourcePending=state.current.some(l=>l.id===sourceLayerRef.current);
  const chosenPortraitMode=sourcePhoto.idpromPortraitMode||portraitMode||(!newSourcePending?oldHead?.portraitMode:null);
  const firstGeneration=!oldHead||newSourcePending;
  const requested=Object.prototype.hasOwnProperty.call(options,'hairId')?options:(pendingHairProcessRef.current||(firstGeneration&&['female','male'].includes(chosenPortraitMode)?{hairId:firstGenerationHairFor(chosenPortraitMode,!englishFlow),portraitMode:chosenPortraitMode}:null));
  const chosenHair=requested?.hairId||'';
  if((englishFlow||chosenPortraitMode!=='female')&&isFreeFemaleHair(chosenHair)&&!firstGeneration&&!options.outfitAiCreate){showFreeHairNotice();return}
  if(!['female','male'].includes(chosenPortraitMode)){setPortraitChoiceOpen(true);return}
  // New female generations are Makeup only; legacy job recovery stays unchanged.
  if(!options.recoverExistingJob){sourcePhoto.idpromFemaleEyeStyle=chosenPortraitMode==='female'?'makeup':'natural';setEasyFaceFinish(sourcePhoto.idpromFemaleEyeStyle)}
  if(!requested){setHairGender(chosenPortraitMode);setProcessHairPending(true);setPicker('hair');setTouchLayersOpen(false);setTouchMore(false);setTouchMenu(false);setToolRailOpen(true);return}
  if(!oldHead&&!state.current.some(l=>l.id===sourceLayerRef.current)&&state.current.length>=20){setStatus('เลเยอร์เต็ม 20 เลเยอร์แล้ว');return}if(oldHead?.locked&&!newSourcePending&&!options.confirmLockedLayer){setStatus('ปลดล็อกเลเยอร์หัวก่อนประมวลผล');return}
  const autoTemplate=options.outfitAiCreate?options.outfitTemplate:'';
  const savedPlacement=firstGeneration&&sourcePhoto.idpromPaidPhotoReplacement?{templatePath:paidReplacementOutfit()}:placementRef.current;
  const guideTemplate=autoTemplate||currentGuideOutfit(state.current,savedPlacement,oldHead,options.outfitTemplate);
  if(!options.outfitAiCreate&&options.outfitTemplate&&guideTemplate!==options.outfitTemplate){setStatus('ชุดที่เลือกเปลี่ยนแล้ว กรุณาเลือกสร้างจากชุดปัจจุบัน');return}
  if(!englishFlow&&!guideTemplate){setStatus('กรุณาเลือกชุดก่อนสร้างภาพ');return}
  if(!englishFlow&&supportsKhakiNameplate(guideTemplate))void image(guideTemplate).catch(()=>{});
  if(oldHead&&!options.continueWithoutSave&&(hasCredits||trialUnlocked)){setHistoryNotice({kind:'reprocess',processOptions:!englishFlow&&chosenPortraitMode==='female'?{...options,hairId:chosenHair,portraitMode:chosenPortraitMode}:undefined});return}
  // A result already generated for this photo can be restored without a new reservation.
  const cachedSelectedResult=englishFlow&&!firstGeneration&&!newSourcePending&&Boolean(canReuseHair?.(
   chosenHair,chosenPortraitMode,sourcePhoto.idpromFemaleEyeStyle,
   guideTemplate
  ));
  // The job submission checks and reserves the current allowance atomically.
  // The separate Thai access read is only for displaying the package balance.
  retryProcessOptionsRef.current=options;
  setPortraitProcessError(null);processRequestRef.current=true;
  // A recoverable, server-completed image has already reserved its original
  // credit. Checking NEW generation credits here would incorrectly block
  // restoring that existing result when the wallet balance is now zero.
  if(!options.recoverExistingJob&&!cachedSelectedResult)try{if(!await checkProcessCredits()){processRequestRef.current=false;return}}catch(e){processRequestRef.current=false;const details=describePortraitFailure(e,englishFlow);setStatus(details.message);setPortraitProcessError(details);return}
  if(!mounted.current){processRequestRef.current=false;return}
  setProcessHairPending(false);setPicker(false);setHairNotice(false);
  const previous=historySnapshot(),suit=previous.find(l=>layerKind(l)==='suit');if(touch){setPicker(false);setTouchMore(false);setTouchMenu(false);setTouchOpen(false)}setHairConfirmed(false);setProcessingPhoto(true);setStatus(PHOTO_EDITING_TITLE);
  let stagedResult,appliedResult=false;
  const canApplyResult=()=>mounted.current&&sourcePhotoRef.current===sourcePhoto&&outputScopeRef.current===accountScope;
  const generationOptions={...options.generationOptions,...(options.recoverExistingJob?{recoverExistingJob:true}:{})};
  if(!englishFlow){delete generationOptions.keepCurrentHair;delete generationOptions.preserveHairJobId;delete generationOptions.freeOppositeFinish;delete generationOptions.bodyReferenceBlob;delete generationOptions.thaiBodyReference;}
  if(!firstGeneration&&oldHead?.jobId){
   generationOptions.sourceJobId=oldHead.jobId;
   if(oldHead.portraitMode===chosenPortraitMode&&!generationOptions.keepCurrentHair&&((oldHead.hairId||'')!==chosenHair||cachedSelectedResult||!englishFlow&&(chosenPortraitMode==='female'||!options.outfitAiCreate)))generationOptions.creditKind='hairstyle';
  }else{delete generationOptions.sourceJobId;delete generationOptions.creditKind;}
  try{const result=stagedResult=await onProcessPhoto(sourcePhoto,guideTemplate,chosenHair,chosenPortraitMode,undefined,generationOptions);if(isProcessCancelled())throw Error('ยกเลิกการประมวลผลแล้ว');const head={...fresh(result.layer),...(oldHead&&(englishFlow||chosenPortraitMode!=='female')?{id:oldHead.id}:{}),kind:'head',hairId:chosenHair,portraitMode:chosenPortraitMode,femaleEyeStyle:portraitFinishChoice(sourcePhoto.idpromFemaleEyeStyle,result.layer.femaleEyeStyle),initialFemaleEyeStyle:portraitFinishChoice(sourcePhoto.idpromFemaleEyeStyle,result.layer.initialFemaleEyeStyle,result.layer.femaleEyeStyle),processedOriginalSource:result.layer.source,locked:oldHead?.locked??result.layer.locked??false};
   if(englishFlow&&head.portraitComposition===ENGLISH_BODY_PORTRAIT_VERSION&&chosenPortraitMode==='female'&&!chosenHair&&!options.generationOptions?.keepCurrentHair)head.englishAutoHairVersion=ENGLISH_AUTO_HAIR_VERSION;const anchor=oldHead||suit;if(anchor&&head.portraitComposition!==ENGLISH_BODY_PORTRAIT_VERSION)Object.assign(head,{x:anchor.x,y:anchor.y,scale:anchor.scale,rotation:anchor.rotation,opacity:oldHead?.opacity??1});head.squeezeX=1;head.squeezeY=1;
   let next=previous.filter(l=>l.id!==oldHead?.id&&l.id!==sourceLayerRef.current&&(!oldHead||l.hairHeadId!==oldHead.id)&&!(!englishFlow&&chosenPortraitMode==='female'&&(layerKind(l)==='head'||l.kind==='hair-preview'||l.hairHeadId)));
   if((chosenPortraitMode==='male'&&['seedream-lab-native-frame-v1','seedream-lab-preframed-v1'].includes(head.portraitFramingVersion)||!englishFlow&&chosenPortraitMode==='female')&&head.portraitComposition===ENGLISH_BODY_PORTRAIT_VERSION){Object.assign(head,{mask:null,warpSource:null,warpBaseMask:null,eraseRestoreSource:null,warpRestoreBase:null,x:0,y:0,scale:1,rotation:0,opacity:1,visible:true});}
   const previousOutfit=selectedOutfit(previous);
   const previousNameplate=nameplateForLayer(khakiNameplateGarment(previous));
   if(!newSourcePending&&previousNameplate?.template===nameplateTemplate(head))head.khakiNameplate=previousNameplate;
   const previousInsigniaHead=isKhakiUniform(previousOutfit)||isKhakiUniform(head.generatedOutfitTemplate)
    ?{...oldHead,generatedOutfitTemplate:previousOutfit}:oldHead;
   next=clearSwitchedOutfitInsignia(next,previousOutfit,head.generatedOutfitTemplate||guideTemplate);
   if(head.portraitComposition===ENGLISH_BODY_PORTRAIT_VERSION){
    const retained=retainedGovernmentInsignia(previous,previousInsigniaHead||{generatedOutfitTemplate:suit?.templatePath},head,{englishFlow});
    next=next.filter(l=>layerKind(l)!=='suit'&&!isGovernmentAccessory(l)).concat(retained);
   }
   if(head.portraitComposition===ENGLISH_HEAD_PORTRAIT_VERSION){const p=result.placement,frame={x:p.uX,y:p.uY,w:p.uW,h:p.uH};next=next.filter(l=>!['collar','chest','ribbon'].includes(layerKind(l))).map(l=>layerKind(l)==='suit'?{...l,sourceFrame:frame,collarFrame:{...frame},x:0,y:0,scale:1,squeezeX:1,squeezeY:1,rotation:0,visible:true}:l);}
   const i=next.findIndex(l=>layerKind(l)==='suit'||isGovernmentAccessory(l));next.splice(i<0?next.length:i,0,head);
   if(head.portraitComposition!==ENGLISH_BODY_PORTRAIT_VERSION&&next.some(l=>layerKind(l)==='suit'&&l.autoSuitFitVersion))next=await refitActiveSuit(next);
   const unchanged=new Set(next.filter(l=>previous.includes(l)).map(l=>l.id));
   const canHydrate=()=>canApplyResult()&&!isProcessCancelled();
   let hydrated=await hydrate(next,unchanged,canHydrate);
   if(!hydrated&&canHydrate()){
    // Native image decoding/canvas allocation may fail transiently while
    // another large image is being released. Retry ONLY local hydration; the
    // AI-generated image and its credit are reused, not resubmitted.
    console.warn('Retrying Studio layer hydration without another AI request',lastHydrateErrorRef.current?.code||'decode');
    await new Promise(resolve=>setTimeout(resolve,180));
    hydrated=await hydrate(next,unchanged,canHydrate);
   }
   appliedResult=hydrated;
   if(hydrated){await refitSelectedInsigniaAfterResult(previousInsigniaHead,head);if(!canHydrate())throw Object.assign(Error('ยกเลิกการประมวลผลแล้ว'),{code:'USER_CANCELLED'});await onFinishProcess?.(true,renderAutomaticResult);result.commit?.();if(result.layer.outputUnlocked===true&&result.layer.jobId)sessionUnlockedJobs.current.add(result.layer.jobId);hairStyleMemory.current.clear();youcamHairMemory.current.clear();placementRef.current=result.placement;
    if(suit&&head.portraitComposition===ENGLISH_BODY_PORTRAIT_VERSION)saveRemovedThaiSuit(suit);
    setEasyOutfitDraft('');
    captureTrialCard();
    if(!englishFlow&&chosenPortraitMode==='female')resetPhotoHistory();
    else if(oldHead&&!newSourcePending)rememberProcessedHistory(previous);
    else resetPhotoHistory();
    resetBrushSession();setTool('move');setSelected(head.id);setRevision(v=>v+1);if(touch){setTouchMore(false);setTouchOpen(false)}sourceLayerRef.current=null;setProcessHairPending(false);setHairConfirmed(true);setSelectedHair(chosenHair);pendingHairProcessRef.current=null;setThaiPendingHair(null);setThaiChoiceFlow(null);setThaiHairFinishChoice(null);if(englishFlow){setEnglishStep(null);setEnglishRoute('review')}else if(easyMode){setPicker(false)}setStatus('ประมวลผลแล้ว · เลือกทรงใหม่เพื่อประมวลผลจากรูปต้นฉบับ');trackPhotoType(chosenPortraitMode,'apply');retryProcessOptionsRef.current=null;reportProcessedResult(result.layer,{reused:result.reused===true})}else {const hydrateError=lastHydrateErrorRef.current||Error('แสดงภาพไม่สำเร็จ');hydrateError.idpromProcessStage='studio_hydrate';throw hydrateError;}
  }catch(e){
   const cancelled=!canApplyResult()||isProcessCancelled()||e.code==='USER_CANCELLED';
   // Errors after a successful AI response are Studio-local: report them
   // separately, so completed generations are not miscounted as AI failures.
   if(!cancelled&&stagedResult)analyticsProcessFailure(e,e.idpromProcessStage||'studio_result',{usage_mode:'studio'});
   // Before the result hydration begins, the previous photo is already
   // untouched. Never repaint an old snapshot after the user dismissed
   // cancellation and continued editing that photo.
   if(appliedResult&&canApplyResult())try{if(!restoreHistory(previous))await hydrate(previous,null,canApplyResult)}catch(restoreError){console.error('Studio recovery could not rehydrate old layers',restoreError?.code||restoreError?.name)}
   stagedResult?.rollback?.();
   await onFinishProcess?.(false).catch(()=>{});
   setProcessHairPending(true);
   if(cancelled)setStatus(englishFlow?'AI job cancelled. Previous photo kept.':'ยกเลิกงาน AI แล้ว รูปเดิมยังอยู่');
   else{
    // A finished server job is still recoverable if applying its head layer
    // to the Studio failed after the AI request succeeded.
    if(stagedResult&&!e.idpromRecoverableJob)e.idpromRecoverableJob=true;
    const details=describePortraitFailure(e,englishFlow);
    console.error('Studio processing error',{stage:details.stage||'unknown',kind:details.code,httpStatus:details.status||0,code:e.code||e.name});
    setStatus(details.message);setPortraitProcessError(details);
   }
  }finally{processRequestRef.current=false;setProcessingPhoto(false)}
 };
 const openEnglishManual=async(choice,{placeSelectedOutfit=true}={})=>{
  if(processActive||assetBusy||!ready)return;
  if(placeSelectedOutfit&&!choice?.outfit&&englishDraft?.outfitPath){const outfit=templates.find(t=>t.template===englishDraft.outfitPath);if(outfit)choice={...englishDraft,outfit};}
  if(choice?.outfit){
   setEnglishDraft({outfitPath:choice.outfit.template,hair:choice.hair,finish:choice.finish,gender:choice.gender});
   if(!state.current.some(l=>layerKind(l)==='suit'&&l.templatePath===choice.outfit.template&&l.visible!==false)){
    await selectAsset('suit',choice.outfit,{manualOverride:true});
    if(!state.current.some(l=>layerKind(l)==='suit'&&l.templatePath===choice.outfit.template&&l.visible!==false))return;
   }
  }
  if(!state.current.some(l=>layerKind(l)==='head'||l.kind==='source-photo')&&sourcePhoto){
   await addSourcePhoto(sourcePhoto,{chooseWorkflow:false});
   if(!state.current.some(l=>l.kind==='source-photo'))return;
  }
  setEnglishStep(null);setEnglishRoute('manual');setEasyMode(false);setProcessReceipt(null);
  setPortraitChoiceOpen(false);setFemaleFinishChoiceOpen(false);setPicker('suit');setToolRailOpen(true);
  const source=state.current.find(l=>l.kind==='source-photo');if(source)setSelected(source.id);
  setStatus('Place an outfit and adjust the fit in Studio.');
 };
 const dismissEnglishSetup=()=>{
  if(processActive||assetBusy)return;
  if(!state.current.some(l=>layerKind(l)==='head'||l.kind==='source-photo')){void openEnglishManual(null,{placeSelectedOutfit:false});return;}
  setEnglishStep(null);setPortraitChoiceOpen(false);setFemaleFinishChoiceOpen(false);
 };
 const englishOutfitAiAllowed=async()=>{
  if(!englishFlow||!onCheckEnglishOutfitAi)return true;
  try{
   const access=await onCheckEnglishOutfitAi();
   if(access?.allowed===true)return true;
   if(access?.allowed===false)onRequestUnlock?.();
  }catch{/* A failed check does not authorize AI; PNG continues normally. */}
  return false;
 };
 const startOutfitAi=async (option,choice=null)=>{
  if(processActive||assetBusy||!ready)return;
  if(!await englishOutfitAiAllowed()||!mounted.current||processActive)return;
  const head=outputHeads(state.current).find(l=>l.kind==='head');
  const gender=option.gender||head?.portraitMode||portraitMode||'female',pending=englishInlineAi||englishDraft,hair=choice?choice.hair:pending?.gender===gender?(pending.hair??''):head?.portraitMode===gender?(head.hairId||''):'';
  setEnglishInlineAi({outfit:option,hair,gender,finish:gender==='female'?'makeup':'natural',preserveHairJobId:head?.jobId||'',choiceStep:choice?'ready':gender==='female'?'hair':'ready',choiceOrigin:choice?'hair':null});
  setEnglishDraft({outfitPath:option.template,hair,gender,finish:gender==='female'?'makeup':'natural'});setSelectedHair(hair);
  setEnglishStep(null);setHairGender(option.gender||head?.portraitMode||portraitMode||'female');setPicker('hair');setToolRailOpen(true);setTouchMore(false);setTouchMenu(false);setPortraitChoiceOpen(false);setFemaleFinishChoiceOpen(false);
 };
 const createEnglishPortrait=async({outfit,hair,finish,gender,keepCurrentHair=false,preserveHairJobId=''})=>{
  if(processActive||assetBusy||!ready||processRequestRef.current)return;
  finish=gender==='female'?'makeup':'natural';
  const existing=outputHeads(state.current).find(l=>l.kind==='head'&&l.portraitComposition===ENGLISH_BODY_PORTRAIT_VERSION);
  // Only the cosmetic choice changed: route through the SAME original job.
  // The server checks the frozen outfit/hair/source, so no premium credit is
  // reserved and the previously generated finish remains downloadable.
  if(existing&&gender==='female'&&existing.femaleFinishSingleVersion===FEMALE_SINGLE_FINISH_VERSION&&existing.portraitFramingVersion===ENGLISH_TEMPLATE_BODY_FRAMING_VERSION&&existing.englishStudioFinishVersion===englishTemplateBodyFinishForGender(gender)&&existing.generatedOutfitTemplate===outfit.template&&!state.current.some(l=>l.id===sourceLayerRef.current)&&(existing.hairId||'')===(hair||'')&&existing.portraitMode===gender&&portraitFinishChoice(existing.femaleEyeStyle,existing.initialFemaleEyeStyle)!==finish){
   setEnglishStep(null);setEnglishInlineAi(null);
   await applyHair(hair,{femaleEyeStyle:finish,portraitMode:gender,appearanceKind:'makeup'});
   setEnglishRoute('review');
   return;
  }
  if(existing&&(gender!=='female'||hair||keepCurrentHair||existing.englishAutoHairVersion===ENGLISH_AUTO_HAIR_VERSION)&&existing.portraitFramingVersion===ENGLISH_TEMPLATE_BODY_FRAMING_VERSION&&existing.englishStudioFinishVersion===englishTemplateBodyFinishForGender(gender)&&existing.generatedOutfitTemplate===outfit.template&&!state.current.some(l=>l.id===sourceLayerRef.current)&&(keepCurrentHair||(existing.hairId||'')===hair)&&existing.portraitMode===gender&&(portraitFinishChoice(existing.femaleEyeStyle,existing.initialFemaleEyeStyle)===finish||hasPairedPortraitFinish(existing))){
   const fitted=state.current.find(l=>l.id===existing.id);
   if(portraitFinishChoice(fitted.femaleEyeStyle,fitted.initialFemaleEyeStyle)!==finish)await switchPairedPortraitFinish(fitted,finish);
   const current=state.current;
   const next=current.filter(l=>layerKind(l)!=='suit').map(l=>l.portraitComposition===ENGLISH_BODY_PORTRAIT_VERSION&&l.englishNeckClipMask?{...l,englishNeckClipMask:null}:l);
   if(!await hydrate(next,new Set(next.filter(l=>current.includes(l)).map(l=>l.id))))throw Error('Could not show your portrait.');
   setEnglishStep(null);setEnglishRoute('review');setEnglishInlineAi(null);setStatus('Showing your existing portrait.');return;
  }
  if(!sourcePhoto)throw Error('Upload a photo first.');
  if(hair&&isPremiumHair(hair)&&!premiumHairAllowed&&!canRestoreHair(hair,gender,finish)){openDiamondHairOffer(hair);return}
  // Already completed output reuse above never consumes an AI slot.
  if(!await englishOutfitAiAllowed())return;
  sourcePhoto.idpromFemaleEyeStyle=finish;setEasyFaceFinish(finish);setPortraitMode(gender);setHairGender(gender);setSelectedHair(hair);
  setEnglishStep(null);setEnglishRoute('ai');setPortraitChoiceOpen(false);setFemaleFinishChoiceOpen(false);
  setEnglishInlineAi(null);
  await processPhoto({hairId:hair,portraitMode:gender,outfitTemplate:outfit.template,outfitAiCreate:true,continueWithoutSave:true,explicitCreate:true,generationOptions:{keepCurrentHair,preserveHairJobId:keepCurrentHair?preserveHairJobId:''}});
 };
 // Thai-only outfit actions reuse the existing PNG layer and AI job paths.
 // A PNG click cannot start an AI job; an explicit AI click makes one request.
 // Same editing sequence as English: clicking the magic wand opens
 // hairstyle selection, then an explicit Create. No AI is run on selection.
 const createThaiOutfitAi=option=>{
  if(basicFreeHairOnly){setStatus(THAI_BASIC_AI_MESSAGE);return}
  if(workEditExhausted){showWorkEditLimit();return}
  if(suitNeedsPro(option)){openDiamondHairOffer(null,option);return}
  if(englishFlow||!option||!sourcePhoto||!onProcessPhoto||processRequestRef.current||processActive||assetBusy||!ready){
   if(!sourcePhoto)setStatus('กรุณาเพิ่มรูปต้นฉบับก่อนสร้างด้วย AI');
   return;
  }
  const head=outputHeads(state.current).find(l=>l.kind==='head');
  const mode=sourcePhoto?.idpromPortraitMode||portraitMode||head?.portraitMode;
  if(!['female','male'].includes(mode)){setPortraitChoiceOpen(true);return;}
  const pendingHair=!easyMode&&thaiChoiceFlow?.origin==='hair'&&thaiPendingHair?.portraitMode===mode?thaiPendingHair:null;
  setThaiOutfitAiDraft({outfit:option,portraitMode:mode,hair:pendingHair?.hairId||''});
  setHairGender(mode);setSelectedHair(pendingHair?.hairId||'');setThaiPendingHair(pendingHair);
  setThaiChoiceFlow({origin:'hair',step:pendingHair?'ready':'hair'});
  setPicker('hair');setToolRailOpen(true);setTouchMenu(false);setTouchMore(false);
  setStatus(pendingHair?'':'กรุณาเลือกทรงผม');
 };
 // Acknowledging a hair-first Studio choice opens outfits without generating.
 const thaiHairNeedsOutfit=!englishFlow&&!easyMode&&!basicFreeHairOnly&&Boolean(thaiPendingHair)&&!thaiOutfitAiDraft&&!paidReplacementOutfit();
 const acknowledgeThaiHairFirst=()=>{
  if(!thaiHairNeedsOutfit||!ready||assetBusy||processActive||processRequestRef.current)return;
  setThaiChoiceFlow({origin:'hair',step:'outfit'});
  setPicker('suit');setToolRailOpen(true);setLeftPanelCollapsed(false);setSuitCategoriesOpen(true);
  setTouchMenu(false);setTouchMore(false);
  setStatus('กรุณาเลือกชุด แล้วเลือกใส่ชุดอัตโนมัติ');
 };
 const confirmThaiOutfitAi=async()=>{
  if(basicFreeHairOnly){setStatus(THAI_BASIC_AI_MESSAGE);return}
  const draft=thaiOutfitAiDraft;
  if(!draft||englishFlow||!sourcePhoto||!ready||assetBusy||processActive||processRequestRef.current||suitRequestRef.current?.kind==='suit')return;
  if(!thaiPendingHair||draft.portraitMode==='female'&&thaiChoiceFlow?.step!=='ready')return;
  const outfit=draft.outfit;
  const hair=thaiPendingHair?.hairId??draft.hair??'';
  setThaiOutfitAiDraft(null);setThaiPendingHair(null);setThaiChoiceFlow(null);
  await processPhoto({hairId:hair||firstGenerationHairFor(draft.portraitMode,!englishFlow),portraitMode:draft.portraitMode,outfitTemplate:outfit.template,continueWithoutSave:true,explicitCreate:true,outfitAiCreate:true,confirmLockedLayer:true});
 };

 useEffect(()=>{if(!sourcePhoto){setSourcePreview(null);return}const url=URL.createObjectURL(sourcePhoto);setSourcePreview(url);return()=>URL.revokeObjectURL(url)},[sourcePhoto]);
 const applyFreeHair=async id=>{
  if(processRequestRef.current||processActive||assetBusy||!ready)return;
  if(id&&!isFreeFemaleHair(id))return;
  flushTransforms();
  const head=state.current.find(l=>layerKind(l)==='head'||l.name==='หัว · คอ · ผม');
  if(!freeHairAllowed(head)){showFreeHairNotice();return}
  if(head.locked){appearanceFailure('hair','ปลดล็อกเลเยอร์หัวก่อนเปลี่ยนทรงผม');return}
  if(id&&!onPrepareHairOverlay){appearanceFailure('hair','ระบบวางทรงผมยังไม่พร้อม กรุณารีเฟรชหน้าแล้วลองใหม่');return}
  const attached=state.current.filter(l=>l.kind==='hair-preview'&&l.hairHeadId===head.id);
  const existing=attached.find(l=>l.hairRole==='front')||attached[0];
  const version='free-female-png-v2-ear-interior';
  if(id&&existing?.hairId===id&&existing.hairPreviewVersion===version){setSelected(existing.id);setSelectedHair(id);setThaiPendingHair(null);setTool('move');setStatus('เลือกทรงผมพร้อมการปรับแต่งเดิมแล้ว · ไม่ใช้เครดิต');return}
  const previous=historySnapshot(),previousPixels=historyAssets.current.get(previous),placedHead=previous.find(l=>l.id===head.id)||head;
  const current=()=>mounted.current&&state.current.some(l=>l.id===head.id&&l.jobId===head.jobId)&&!state.current.some(l=>l.id===sourceLayerRef.current);
  let placementLoading=false;
  setAppearanceError(null);processRequestRef.current=true;
  try{
   const asset=assets.current.get(head.id);if(!asset)throw Error('ไม่พบภาพหัวสำหรับวางทรงผม');
   // Scope reuse to the actual original pixels, not the temporary cleaned head.
   const baseSource=head.freeHairBaseOriginal?head.hairOriginalSource:surfaceURL(copySurface(asset.warped||asset.original));
   if(typeof baseSource!=='string'||!/^data:image\/(png|jpeg|webp);base64,/.test(baseSource))throw Error('ไม่พบภาพตั้งต้นของทรงผม กรุณาเลือกไม่เลือกผมและประมวลผลก่อน');
   hairStyleMemory.current.useBase(head.id,head.jobId,baseSource);
   hairStyleMemory.current.remember(previous,previousPixels,head.id,existing?.hairId||(isFreeFemaleHair(head.hairId)?head.hairId:''),existing?(existing.hairPreviewVersion||'free-female-png-v1'):0);
   const remembered=hairStyleMemory.current.restore(previous,previousPixels,head.id,id||'',id?version:0);
   if(remembered){
    // Keep the current pose and access flags when restoring native hair pixels.
    remembered.layers=remembered.layers.map(l=>l.id===head.id?{...l,...headPose(placedHead),visible:placedHead.visible,locked:placedHead.locked,opacity:placedHead.opacity,jobId:placedHead.jobId,restrictedTrial:placedHead.restrictedTrial,outputUnlocked:placedHead.outputUnlocked,processedOriginalSource:placedHead.processedOriginalSource}:l);
    historyAssets.current.set(remembered.layers,remembered.pixels);
    if(!restoreHistory(remembered.layers))throw Error('คืนทรงผมเดิมไม่สำเร็จ · เก็บงานเดิมไว้');
    undo.current.push(previous);if(undo.current.length>15){undo.current.shift();historyTruncatedRef.current=true;historyBoundaryNoticeRef.current=false}redo.current=[];
    resetBrushSession();setSelected(remembered.selectedId);setSelectedHair(id||'');setThaiPendingHair(null);setHairConfirmed(true);setHairNotice(false);setRevision(v=>v+1);setTool('move');setComparing(false);
    if(touch){setPicker(false);setTouchMore(false);setTouchOpen(false);setToolRailOpen(true)}
    setStatus(id?'แสดงทรงผมพร้อมการปรับแต่งเดิมแล้ว · ไม่ใช้เครดิต':'กลับเป็นไม่เลือกผมแล้ว · ไม่ใช้เครดิต');trackHairSelection(id,'apply',id?'free_reuse':'original');return;
   }
   placementLoading=true;setAssetBusy(true);setHairPlacementProgress(1);setStatus(id?'กำลังวางทรงผมและเก็บขอบ…':'กำลังกลับเป็นไม่เลือกผม…');
   // Freeze the accepted original-hair portrait once. Later free styles never use
   // a previously cleaned head or another free hairstyle as their fitting input.
   let next=previous.filter(l=>!(l.kind==='hair-preview'&&l.hairHeadId===head.id)),selectedId=head.id;
   if(id){
    const fitted=await onPrepareHairOverlay(baseSource,id,{sourceJobId:head.jobId,onProgress:value=>{if(current())setHairPlacementProgress(Math.min(85,Math.max(1,value)))}});
    if(!current())return;
    if(!fitted?.cleanedHeadSource||!fitted.source||fitted.aiComposed)throw Error('ข้อมูลทรงผมไม่ครบ · เก็บภาพเดิมไว้');
    if(next.length+(fitted.backSource?2:1)>20)throw Error('พื้นที่เลเยอร์เต็ม · ลบเลเยอร์ที่ไม่ใช้ก่อน');
    next=next.map(l=>l.id===head.id?{...l,source:fitted.cleanedHeadSource,hairOriginalSource:baseSource,freeHairBaseOriginal:true,freeHairSourceJobId:head.jobId,hairId:'',warpSource:null,warpBaseMask:null,eraseRestoreSource:null,warpRestoreBase:null,hairBaseMask:null,hairOuterEraser:null}:l);
    const common={kind:'hair-preview',hairLinked:Boolean(fitted.backSource),hairId:id,hairPreviewVersion:version,freeHair:true,mask:null,sourceFrame:head.sourceFrame?{...head.sourceFrame}:undefined,...headPose(placedHead),hairHeadId:head.id,hairHeadPose:headPose(placedHead)};
    const front=existing?.hairId===id&&existing.hairRole!=='back'?{...existing,hairPreviewVersion:version}:fresh({...common,name:'ทรงผม '+id.slice(5),hairRole:'front',source:fitted.source}),index=next.findIndex(l=>l.id===head.id);
    if(fitted.backSource){const back=fresh({...common,name:'ทรงผมด้านหลัง',hairRole:'back',source:fitted.backSource});next.splice(index,0,back);next.splice(index+2,0,front)}else next.splice(index+1,0,front);
    selectedId=front.id;
   }else{
    next=next.map(l=>l.id===head.id?{...l,source:baseSource,hairOriginalSource:null,freeHairBaseOriginal:false,freeHairSourceJobId:null,hairId:'',warpSource:null,warpBaseMask:null,eraseRestoreSource:null,warpRestoreBase:null,hairBaseMask:null,hairOuterEraser:null}:l);
   }
   if(!current())return;
   setHairPlacementProgress(90);await hairUiFrame();if(!current())return;
   if(!await hydrate(next,new Set(previous.filter(l=>l.kind!=='hair-preview'&&l.id!==head.id).map(l=>l.id))))throw Error('วางทรงผมไม่สำเร็จ · เก็บภาพเดิมไว้');
   undo.current.push(previous);if(undo.current.length>15){undo.current.shift();historyTruncatedRef.current=true;historyBoundaryNoticeRef.current=false}redo.current=[];
   resetBrushSession();setSelected(selectedId);setSelectedHair(id||'');setThaiPendingHair(null);setHairConfirmed(true);setHairNotice(false);setRevision(v=>v+1);setTool('move');setComparing(false);
   if(touch){setPicker(false);setTouchMore(false);setTouchOpen(false);setToolRailOpen(true)}
   setStatus(id?'วางทรงผมและเก็บขอบแล้ว · ไม่ใช้เครดิต':'กลับเป็นไม่เลือกผมแล้ว · ไม่ใช้เครดิต');trackHairSelection(id,'apply',id?'free':'original');
   setHairPlacementProgress(100);await hairUiFrame();
  }catch(e){if(current()){await hydrate(previous).catch(()=>{});appearanceFailure('hair',e.message||'วางทรงผมไม่สำเร็จ · เก็บภาพเดิมไว้')}}finally{processRequestRef.current=false;if(mounted.current&&placementLoading){setHairPlacementProgress(null);setAssetBusy(false)}}
 };
 const applyHair=async (id,{femaleEyeStyle,portraitMode:requestedMode,appearanceKind='hair',restoreOnly=false,confirmLockedLayer=false}={})=>{
  if(processRequestRef.current||suitRequestRef.current?.kind==='suit'||processActive||assetBusy||!ready)return;
  if(basicFreeHairOnly&&isPremiumHair(id)&&!restoreOnly){setStatus(THAI_BASIC_AI_MESSAGE);return}
  const head=state.current.find(l=>layerKind(l)==='head'||l.name==='หัว · คอ · ผม');
  if(!head||!onChangeHair){appearanceFailure(appearanceKind,'เพิ่มรูปและประมวลผลก่อนเลือกเมคอัพหรือทรงผม');return}
  if(head.locked&&!confirmLockedLayer){appearanceFailure(appearanceKind,'ปลดล็อกเลเยอร์หัวก่อนเปลี่ยนเมคอัพหรือทรงผม');return}
  const mode=head.portraitMode||sourcePhoto?.idpromPortraitMode||portraitMode||requestedMode||hairGender;
  if(!englishFlow&&mode==='female'&&appearanceKind==='hair'&&!(id===SOURCE_ORIGINAL_HAIR_ID&&basicFreeHairOnly)){
   await processPhoto({hairId:id||firstGenerationHairFor('female'),portraitMode:'female',continueWithoutSave:true,confirmLockedLayer});return;
  }
  const currentFinish=portraitFinishChoice(head.femaleEyeStyle,head.initialFemaleEyeStyle,sourcePhoto?.idpromFemaleEyeStyle);
  const finish=mode==='female'?'makeup':'natural';
  const guideTemplate=hairOutfitReference(head);
  const freeHair=appearanceKind==='makeup'?state.current.find(l=>l.kind==='hair-preview'&&l.hairHeadId===head.id&&isFreeFemaleHair(l.hairId)&&l.hairRole!=='back'):null;
  const keepVisibleResult=englishFlow||(restoreOnly||appearanceKind==='makeup')&&guideTemplate===head.generatedOutfitTemplate;
  if(keepVisibleResult&&(englishFlow||mode!=='female'||head.portraitComposition!==ENGLISH_BODY_PORTRAIT_VERSION||[FEMALE_LAB_PROCESS_VERSION,FEMALE_NANO_PROCESS_VERSION,FEMALE_MUSE_FLASH_PROCESS_VERSION,FEMALE_SEEDREAM_FLASH_PROCESS_VERSION].includes(head.hairReferenceContractVersion))&&head.hairPolicyVersion===(mode==='female'?HAIR_DESIGN_VERSION+'-female-reference-v1':maleHairPolicyVersion(id))&&(head.hairId||'')===(id||'')&&(head.portraitMode||portraitMode)===mode&&currentFinish===finish&&(mode!=='female'||finish!=='natural'||head.naturalStudioSkinVersion===NATURAL_STUDIO_SKIN_VERSION)&&(mode!=='female'||hasOriginalPortraitAiFinish(head,finish))&&!(appearanceKind==='makeup'&&portraitMakeupNeedsUpdate(head))){setSelected(head.id);setSelectedHair(freeHair?.hairId||id||'');setThaiPendingHair(null);setTool('move');return}
  flushTransforms();const previous=historySnapshot();
  const placedHead=previous.find(l=>l.id===head.id)||head;
  const placedFreeHair=freeHair?(previous.find(l=>l.id===freeHair.id)||freeHair):null;
  const asset=assets.current.get(head.id),cleanHead={...head,mask:null};
  const localFinish=head.femaleFinishSingleVersion!==FEMALE_SINGLE_FINISH_VERSION&&appearanceKind==='makeup'&&finish!=='makeup'&&typeof onLocalPortraitFinish==='function'&&canReuseStudioSkinBase(cleanHead)&&!asset?.warped&&!asset?.eraseRestoreSource&&identityStudioMask(asset?.mask);
  const requestSource=sourcePhoto,requestScope=accountScope,requestBase=head.studioSkinBaseSource;
  const sourceCurrent=()=>mounted.current&&sourcePhotoRef.current===requestSource&&outputScopeRef.current===requestScope;
  const localCurrent=()=>sourceCurrent()&&state.current.some(l=>l.id===head.id&&l.jobId===head.jobId&&l.studioSkinBaseSource===requestBase);
  const canApplyAppearance=()=>localFinish?localCurrent():sourceCurrent()&&!isProcessCancelled();
  const assertAppearanceCurrent=()=>{if(!canApplyAppearance())throw Error('รูปหรือบัญชีเปลี่ยนแล้ว หรือยกเลิกการประมวลผลแล้ว')};
  let reused=localFinish||(restoreOnly||englishFlow)&&canRestoreHair(id,mode,finish),stagedResult=null;
  setAppearanceError(null);processRequestRef.current=true;
  // Cached styles do not start a generation or consume a daily trial.
  const freeFinishChange=appearanceKind==='makeup'&&mode==='female'&&head.femaleFinishSingleVersion===FEMALE_SINGLE_FINISH_VERSION&&(head.hairId||'')===(id||'')&&currentFinish!==finish;
  if(!reused&&!freeFinishChange&&typeof onBeforeProcess==='function'){
   try{if(!await checkProcessCredits()){processRequestRef.current=false;return}}
   catch(e){processRequestRef.current=false;if(['daily_trial_limit','english_ai_daily_limit','thai_work_ai_exhausted','thai_work_ai_expired','thai_account_ai_exhausted'].includes(e.code)){const details=describePortraitFailure(e,englishFlow);setStatus(details.message);setPortraitProcessError(details)}else appearanceFailure(appearanceKind,e.message||'ตรวจสอบเครดิตไม่สำเร็จ กรุณาลองใหม่');return}
   if(!sourceCurrent()){processRequestRef.current=false;return}
  }
  setAssetBusy(true);setStatus(reused?'กำลังแสดงภาพที่เคยสร้างไว้…':appearanceKind==='makeup'?'กำลังสร้างภาพ'+(finish!=='natural'?'แต่งหน้า':'ไม่แต่งหน้า')+'…':'กำลังเปลี่ยนทรงผม ปรับผิว และเก็บขอบ…');
  try{
   const result=stagedResult=localFinish?await onLocalPortraitFinish(cleanHead,finish,{isCurrent:localCurrent}):await onChangeHair(id,mode,finish,guideTemplate,{restoreOnly});
   reused=result?.reused===true;
   assertAppearanceCurrent();
   if(!result?.layer?.source)throw Error('ไม่ได้รับภาพทรงผม');
   if((result.layer.hairId||'')!==(id||'')||portraitFinishChoice(result.layer.femaleEyeStyle,result.layer.initialFemaleEyeStyle)!==finish)throw Error('ผลลัพธ์ไม่ตรงกับเมคอัพหรือทรงผมที่เลือก');
   const freshGuidedPortrait=!englishFlow&&!localFinish&&!reused&&result.layer.portraitComposition===ENGLISH_BODY_PORTRAIT_VERSION;
   if(freshGuidedPortrait&&result.layer.generatedOutfitTemplate!==guideTemplate)throw Error('ผลลัพธ์ไม่ตรงกับชุดที่เลือก กรุณาตรวจสอบชุดแล้วลองใหม่');
   const replacement={...result.layer,...((['seedream-lab-native-frame-v1','seedream-lab-preframed-v1'].includes(result.layer.portraitFramingVersion)||!englishFlow&&mode==='female'&&result.layer.portraitComposition===ENGLISH_BODY_PORTRAIT_VERSION)?{x:0,y:0,scale:1,rotation:0}:headPose(placedHead)),...(!localFinish?{squeezeX:1,squeezeY:1}:{}),id:head.id,name:placedHead.name||result.layer.name,kind:'head',hairId:id||'',visible:placedHead.visible!==false,locked:placedHead.locked??false,opacity:placedHead.opacity??1,sourceFrame:result.layer.sourceFrame?{...result.layer.sourceFrame}:null,hairPolicyVersion:localFinish?head.hairPolicyVersion:mode==='female'?HAIR_DESIGN_VERSION+'-female-reference-v1':maleHairPolicyVersion(id),processedOriginalSource:result.layer.source};
   const previousNameplate=nameplateForLayer(head);
   if(previousNameplate?.template===nameplateTemplate(replacement))replacement.khakiNameplate=previousNameplate;
   const finishedReplacement=(mode==='male'&&['seedream-lab-native-frame-v1','seedream-lab-preframed-v1'].includes(replacement.portraitFramingVersion)||!localFinish&&replacement.portraitFramingVersion==='seedream-lab-preframed-v1')?{...replacement,mask:null,warpSource:null,warpBaseMask:null,eraseRestoreSource:null,warpRestoreBase:null}:await preserveLocalSkinLook(head,replacement,{render:onMakeup,mix:mixMakeupLookSources,toSource:surfaceURL});
   assertAppearanceCurrent();
   let next=replaceHairstyleLayer(previous,head.id,finishedReplacement);
   const previousOutfit=selectedOutfit(previous);
   const previousInsigniaHead=freshGuidedPortrait?{...head,generatedOutfitTemplate:previousOutfit}:head;
   if(freshGuidedPortrait){
    const retained=retainedGovernmentInsignia(previous,previousInsigniaHead,finishedReplacement,{englishFlow});
    next=clearSwitchedOutfitInsignia(next,previousOutfit,guideTemplate).filter(l=>layerKind(l)!=='suit'&&!isGovernmentAccessory(l)).concat(retained);
   }
   if(finishedReplacement.makeupStyles?.look)next=next.map(l=>l.id===head.id?{...l,processedOriginalSource:result.layer.source}:l);
   // Free hairstyles remain local PNG overlays when the underlying finish changes.
   // Fit them to the new native head before committing either set of pixels.
   if(freeHair){
    if(!onPrepareHairOverlay)throw Error('ระบบวางทรงผมยังไม่พร้อม · เก็บภาพเดิมไว้');
    const baseSource=surfaceURL(result.layer.source);
    const fitted=await onPrepareHairOverlay(baseSource,freeHair.hairId,{sourceJobId:result.layer.jobId});
    assertAppearanceCurrent();
    if(!fitted?.cleanedHeadSource||!fitted.source||fitted.aiComposed)throw Error('ข้อมูลทรงผมไม่ครบ · เก็บภาพเดิมไว้');
    if(next.length+(fitted.backSource?2:1)>20)throw Error('พื้นที่เลเยอร์เต็ม · ลบเลเยอร์ที่ไม่ใช้ก่อน');
    next=next.map(l=>l.id===head.id?{...l,source:fitted.cleanedHeadSource,hairOriginalSource:baseSource,freeHairBaseOriginal:true,freeHairSourceJobId:result.layer.jobId,hairId:''}:l);
    const common={kind:'hair-preview',hairLinked:Boolean(fitted.backSource),hairId:freeHair.hairId,hairPreviewVersion:'free-female-png-v2-ear-interior',freeHair:true,mask:null,sourceFrame:replacement.sourceFrame?{...replacement.sourceFrame}:undefined,...headPose(replacement),hairHeadId:head.id,hairHeadPose:headPose(replacement)};
    const keepPose=layer=>layer?{...headPose(layer),visible:layer.visible!==false,locked:layer.locked??false,opacity:layer.opacity??1}:{};
    const front=fresh({...common,...keepPose(placedFreeHair),name:freeHair.name||'ทรงผม '+freeHair.hairId.slice(5),hairRole:'front',source:fitted.source}),index=next.findIndex(l=>l.id===head.id);
    if(fitted.backSource){const oldBack=previous.find(l=>l.kind==='hair-preview'&&l.hairHeadId===head.id&&l.hairId===freeHair.hairId&&l.hairRole==='back');const back=fresh({...common,...keepPose(oldBack),name:'ทรงผมด้านหลัง',hairRole:'back',source:fitted.backSource});next.splice(index,0,back);next.splice(index+2,0,front)}else next.splice(index+1,0,front);
   }
   if(!localFinish&&replacement.portraitComposition!==ENGLISH_BODY_PORTRAIT_VERSION&&next.some(l=>layerKind(l)==='suit'&&l.autoSuitFitVersion))next=await refitActiveSuit(next);
   assertAppearanceCurrent();
   if(!await hydrate(next,new Set(previous.filter(l=>next.includes(l)).map(l=>l.id)),canApplyAppearance))throw Error('แสดงภาพไม่สำเร็จ');
   if(!localFinish)await refitSelectedInsigniaAfterResult(previousInsigniaHead,finishedReplacement);
   assertAppearanceCurrent();
   if(!reused)await onFinishProcess?.(true,renderAutomaticResult);
   result.commit?.();
   if(!localFinish)captureTrialCard();
   if(sourcePhoto)sourcePhoto.idpromFemaleEyeStyle=finish;
   if(mode==='female')setEasyFaceFinish(finish);
   setThaiChoiceFlow(null);setThaiHairFinishChoice(null);
   rememberProcessedHistory(previous);resetBrushSession();setSelected(head.id);setSelectedHair(freeHair?.hairId||id||'');setThaiPendingHair(null);setHairConfirmed(true);setHairNotice(false);setRevision(v=>v+1);setTool('move');setComparing(false);
   if(touch){setPicker(false);setTouchMore(false);setTouchOpen(false);setToolRailOpen(true)}
   if(appearanceKind==='hair'){trackHairSelection(id,'apply',reused?'reuse':id?'new':'original');reportProcessedResult(result.layer,{reused})}else setStatus(reused?'แสดงภาพ'+(finish!=='natural'?'แต่งหน้า':'ไม่แต่งหน้า')+'ที่เคยสร้างไว้แล้ว':'เปลี่ยนเป็น'+(finish!=='natural'?'แต่งหน้า':'ไม่แต่งหน้า')+'แล้ว');
  }catch(e){
   stagedResult?.rollback?.();
   if(localFinish?localCurrent():sourceCurrent())await hydrate(previous).catch(()=>{});
   if(!reused)await onFinishProcess?.(false).catch(()=>{});
   if(!englishFlow&&['daily_trial_limit','thai_work_ai_exhausted','thai_work_ai_expired','thai_account_ai_exhausted'].includes(e.code)){
    const details=describePortraitFailure(e);
    setStatus(details.message);setPortraitProcessError(details);
   }else if(!englishFlow&&e.code==='trial_unavailable'){
    appearanceFailure(appearanceKind,'ตรวจสอบสิทธิ์ทดลองใช้ฟรีไม่สำเร็จ · รูปเดิมยังอยู่ กรุณากดสร้างรูปอีกครั้ง');
   }else{
    appearanceFailure(appearanceKind,appearanceKind==='hair'&&!isProcessCancelled()&&isPremiumHair(id)&&premiumHairAllowed?'เปลี่ยนทรงผมไม่สำเร็จ กรุณากดเลือกทรงผมใหม่อีกครั้ง':e.message||'เปลี่ยนเมคอัพหรือทรงผมไม่สำเร็จ · เก็บภาพเดิมไว้');
   }
  }finally{processRequestRef.current=false;if(mounted.current)setAssetBusy(false)}
 };
 const balanceHeadSize=async()=>{
  const head=state.current.find(l=>layerKind(l)==='head'&&l.portraitComposition===ENGLISH_BODY_PORTRAIT_VERSION);
  if(!englishFlow||!onBalanceHead||!head||head.locked||!ready||assetBusy||processActive||processRequestRef.current)return;
  if(head.warpSource||head.makeupStyles?.look||!identityStudioMask(assets.current.get(head.id)?.mask)){setStatus('Undo pixel edits before balancing head size.');return}
  const previous=historySnapshot(),scope=outputScopeRef.current,source=head.source;
  const current=()=>mounted.current&&scope===outputScopeRef.current&&state.current.some(l=>l.id===head.id&&l.jobId===head.jobId&&l.source===source);
  const assertCurrent=()=>{if(!current())throw Error('The photo or account changed. Please try again.')};
  processRequestRef.current=true;setAssetBusy(true);setStatus('Balancing head size…');
  try{
   const result=await onBalanceHead(previous.find(l=>l.id===head.id),{assertCurrent});assertCurrent();
   if(!result?.applied){setStatus(result?.reason==='balanced'?'Head size is already balanced.':'Could not measure head and shoulders. Your photo is kept.');return}
   const nextHead={...previous.find(l=>l.id===head.id),...result.patch},next=previous.map(l=>l.id===head.id?nextHead:l);
   if(!await hydrate(next,new Set(previous.filter(l=>l.id!==head.id).map(l=>l.id)),current))throw Error('Could not display the adjusted portrait.');
   undo.current.push(previous);if(undo.current.length>15)undo.current.shift();redo.current=[];setRevision(v=>v+1);onRestorePortraitFinish?.(nextHead);setStatus('Head size balanced. Outfit size kept.');
  }catch(error){if(mounted.current&&scope===outputScopeRef.current)setStatus(error.message||'Could not balance head size. Your photo is kept.')}
  finally{processRequestRef.current=false;if(mounted.current)setAssetBusy(false)}
 };
 const switchPairedPortraitFinish=async(head,style)=>{
  if(processRequestRef.current||processActive||assetBusy||!ready||head.locked)return;
  const previous=historySnapshot(),scope=outputScopeRef.current;
  const current=()=>mounted.current&&outputScopeRef.current===scope&&state.current.some(l=>l.id===head.id&&l.jobId===head.jobId);
  processRequestRef.current=true;setAssetBusy(true);setAppearanceError(null);
  try{
   const nextHead=pairedPortraitFinish(previous.find(l=>l.id===head.id)||head,style);
   const next=previous.map(l=>l.id===head.id?nextHead:l);
   if(!await hydrate(next,new Set(previous.filter(l=>l.id!==head.id).map(l=>l.id)),current))throw Error('แสดงภาพไม่สำเร็จ');
   if(!current())return;
   onRestorePortraitFinish?.(nextHead);
   undo.current.push(previous);if(undo.current.length>15){undo.current.shift();historyTruncatedRef.current=true;historyBoundaryNoticeRef.current=false}redo.current=[];setRevision(v=>v+1);setMakeupStyles({});
   if(sourcePhoto)sourcePhoto.idpromFemaleEyeStyle=nextHead.femaleEyeStyle;
   setStatus(nextHead.femaleEyeStyle==='natural'?'ไม่แต่งหน้า':'แต่งหน้า');
  }catch(error){if(current()){await hydrate(previous);appearanceFailure('makeup',error.message)}}
  finally{processRequestRef.current=false;if(mounted.current)setAssetBusy(false)}
 };
 const selectPortraitFinish=style=>{
  const head=state.current.find(l=>layerKind(l)==='head'||l.name==='หัว · คอ · ผม');
  if(!['makeup','natural','korean-rosy-v1','soft-rosy-v1'].includes(style)||!head?.jobId||(head.portraitMode||portraitMode)!=='female'||!sourcePhoto||processHairPending||state.current.some(l=>l.id===sourceLayerRef.current))return;
  const finish=portraitFinishChoice(style);
  if(englishFlow){
   const outfit=templates.find(t=>t.template===currentSuit);
   if(!outfit)return;
   setEnglishDraft({outfitPath:outfit.template,hair:head.hairId||'',gender:'female',finish});
   setEnglishInlineAi({outfit,hair:head.hairId||'',gender:'female',finish,preserveHairJobId:head.jobId||'',choiceStep:'hair',choiceOrigin:'finish'});
   setEnglishStep(null);setSelectedHair(head.hairId||'');setPicker('hair');setToolRailOpen(true);setStatus('');return;
  }
  // Makeup-first means Hairstyle must be explicitly selected next.
  setEasyFaceFinish(finish);
  setThaiHairFinishChoice(null);setThaiPendingHair(null);
  setThaiChoiceFlow({origin:'finish',step:'hair'});
  setSelectedHair(head.freeHairBaseOriginal?'':head.hairId||'');
  setPicker('hair');setToolRailOpen(true);
  setAppearanceError(null);setPortraitProcessError(null);setStatus('');
 };
 const commitMakeupSource=async(head,previous,source,base,full,look,intensity,signal)=>{
  const next=previous.map(l=>l.id===head.id?{...l,...protectedMakeupEdit(l,look,intensity,base===head.makeupBaseSource&&look===head.makeupStyles?.look),source,mask:null,warpSource:null,warpBaseMask:null,eraseRestoreSource:null,warpRestoreBase:null,makeupBaseSource:base,makeupCleanBaseSource:base,makeupFullSource:intensity===100?null:full,makeupStyles:{look},makeupIntensity:intensity,makeupRenderVersion:'skin-current-layer-v2'}:l);
  if(signal?.aborted)throw Object.assign(Error('ยกเลิกการประมวลผลแล้ว'),{name:'AbortError'});
  if(!mounted.current)return false;
  if(!await hydrate(next,new Set(previous.filter(l=>l.id!==head.id).map(l=>l.id))))throw Error('แสดงผลผิวไม่สำเร็จ');
  if(signal?.aborted){await hydrate(previous);throw Object.assign(Error('ยกเลิกการประมวลผลแล้ว'),{name:'AbortError'})}
  undo.current.push(previous);if(undo.current.length>15){undo.current.shift();historyTruncatedRef.current=true;historyBoundaryNoticeRef.current=false}redo.current=[];setSelected(head.id);setRevision(v=>v+1);return true;
 };
 const applyMakeup=async lookId=>{
  if(makeupRequestRef.current||processActive||assetBusy){appearanceFailure('makeup','กรุณารอการทำงานก่อนหน้าให้เสร็จก่อน');return}
  if(!ready){appearanceFailure('makeup','รูปยังไม่พร้อม กรุณารอสักครู่หรือเปิดรูปอีกครั้ง');return}
  if(!onMakeup||!makeupLook(lookId)){appearanceFailure('makeup','ระบบผิวยังไม่พร้อม กรุณารีเฟรชหน้าแล้วลองใหม่');return}
  const head=state.current.find(l=>layerKind(l)==='head'||l.name==='หัว · คอ · ผม');if(!head){appearanceFailure('makeup','เพิ่มรูปและประมวลผลก่อนใช้ผิว');return}if(head.locked){appearanceFailure('makeup','ปลดล็อกเลเยอร์หัวก่อนปรับผิว');return}
  if(head.makeupRenderVersion==='skin-current-layer-v2'&&head.makeupStyles?.look===lookId&&(head.makeupIntensity??100)===100&&(!head.mask||head.youcamNativeHead)&&!head.warpSource)return;
  let base,cachedFull;
  try{
   const asset=assets.current.get(head.id);if(!asset?.buffer)throw Error('ภาพยังไม่พร้อมสำหรับผิว กรุณาเปิดรูปอีกครั้ง');
   // Capture current layer pixels in native coordinates, including edits/mask.
   // Placement stays in the layer metadata and is never baked into the image.
   flushTransforms();
   const currentPixels=asset.warped||asset.original;
   const currentSurface=Object.assign(document.createElement('canvas'),{width:currentPixels.width,height:currentPixels.height});
   const skinCtx=currentSurface.getContext('2d');skinCtx.drawImage(currentPixels,0,0);
   if(asset.mask){skinCtx.globalCompositeOperation='destination-in';skinCtx.drawImage(asset.mask,0,0,currentSurface.width,currentSurface.height);skinCtx.globalCompositeOperation='source-over'}
   base=surfaceURL(studioMakeupBase(head,currentSurface));
   cachedFull=makeupLookCacheRef.current.peek(head.id,base,lookId)||(head.makeupRenderVersion==='skin-current-layer-v2'&&head.makeupStyles?.look===lookId&&head.makeupBaseSource===base?head.makeupFullSource:null);
  }catch(e){appearanceFailure('makeup',e.message||'เตรียมภาพผิวไม่สำเร็จ กรุณาเปิดรูปอีกครั้ง');return}
  const reused=Boolean(cachedFull);
  const operation=new AbortController();makeupOperationRef.current=operation;setMakeupCancelled(false);
  setAppearanceError(null);makeupRequestRef.current=true;if(reused)setAssetBusy(true);else{startMakeupProgress();setMakeupBusy(true)}setStatus(reused?'กำลังเปลี่ยนผิวเดิม…':'กำลังปรับโทน'+makeupLook(lookId).name+'…');
  try{
   flushTransforms();paintScene(canvasRef.current.getContext('2d'),state.current,assets.current);
   const previous=historySnapshot();
   const full=cachedFull||await makeupLookCacheRef.current.get(head.id,base,lookId,()=>head.makeupRenderVersion==='skin-current-layer-v2'&&head.makeupStyles?.look===lookId&&head.makeupBaseSource===base&&head.makeupFullSource?head.makeupFullSource:onMakeup(base,{look:lookId},{signal:operation.signal,onProgress:value=>{if(mounted.current&&!operation.signal.aborted)setMakeupProgress(v=>Math.max(v,Math.min(98,value)))}}));
   if(!reused)setMakeupProgress(v=>Math.max(v,95));
   const source=await mixMakeupLookSources(base,full,100);
   if(!reused)setMakeupProgress(v=>Math.max(v,98));
   if(await commitMakeupSource(head,previous,source,base,full,lookId,100,operation.signal)){if(!reused)await finishMakeupProgress();setStatus('ปรับโทน'+makeupLook(lookId).name+'แล้ว'+(reused?' · ใช้ผลเดิม':''))}
  }catch(e){if(mounted.current)appearanceFailure('makeup',operation.signal.aborted?'ยกเลิกการประมวลผลแล้ว · เก็บภาพเดิมไว้':e.message||'ผิวไม่สำเร็จ · เก็บภาพเดิมไว้')}finally{stopMakeupProgress();if(makeupOperationRef.current===operation)makeupOperationRef.current=null;makeupRequestRef.current=false;if(mounted.current){if(reused)setAssetBusy(false);else setMakeupBusy(false)}}
 };
 // Preview never changes the saved source or creates an undo step.
 const makeupPreview=useRef({frame:null,token:0,surface:null});
 const cancelMakeupPreview=()=>{const p=makeupPreview.current;++p.token;if(p.frame!==null)cancelAnimationFrame(p.frame);p.frame=null};
 useEffect(()=>()=>cancelMakeupPreview(),[]);
 const previewMakeupIntensity=value=>{
  setMakeupIntensity(value);const p=makeupPreview.current;const token=++p.token;
  if(p.frame!==null)cancelAnimationFrame(p.frame);
  p.frame=requestAnimationFrame(async()=>{p.frame=null;
   const head=state.current.find(l=>layerKind(l)==='head'||l.name==='หัว · คอ · ผม'),asset=assets.current.get(head?.id);
   if(!asset||!head?.makeupBaseSource||head.locked||(head.mask&&!head.youcamNativeHead)||head.warpSource||makeupRequestRef.current)return;
   const full=head.makeupFullSource||((head.makeupIntensity??100)===100?head.source:null);if(!full)return;
   try{const source=await mixMakeupLookSources(head.makeupBaseSource,full,value,p.surface||(p.surface=document.createElement('canvas')));const original=await image(source);
    if(!mounted.current||token!==p.token||state.current.find(l=>l.id===head.id)!==head)return;
    asset.original=original;asset.dirty=true;asset.dirtyRect=null;drawNow();
   }catch{/* The committed portrait remains intact if a preview fails. */}
  });
 };
 const applyMakeupIntensity=async value=>{
  const intensity=Math.max(0,Math.min(100,Number(value)));
  if(!Number.isFinite(intensity)||makeupRequestRef.current||processActive||assetBusy||!ready)return;
  const head=state.current.find(l=>layerKind(l)==='head'||l.name==='หัว · คอ · ผม');
  if(!head?.makeupBaseSource||!head.makeupStyles?.look||head.locked||(head.mask&&!head.youcamNativeHead)||head.warpSource||(head.makeupIntensity??100)===intensity)return;
  const full=head.makeupFullSource||((head.makeupIntensity??100)===100?head.source:null);
  if(!full)return;
  cancelMakeupPreview();const operation=new AbortController();makeupOperationRef.current=operation;setMakeupCancelled(false);startMakeupProgress();setMakeupBusy(true);makeupRequestRef.current=true;
  try{
   flushTransforms();const previous=historySnapshot();
   const source=await mixMakeupLookSources(head.makeupBaseSource,full,intensity);
   if(await commitMakeupSource(head,previous,source,head.makeupBaseSource,full,head.makeupStyles.look,intensity,operation.signal)){await finishMakeupProgress();setStatus('ปรับความเข้มผิวแล้ว')}
  }catch(e){const asset=assets.current.get(head.id);if(asset){asset.original=await image(head.source);asset.dirty=true;asset.dirtyRect=null;drawNow()}setMakeupIntensity(head.makeupIntensity??100);setStatus(e.message||'ปรับความเข้มไม่สำเร็จ · เก็บภาพเดิมไว้')}finally{stopMakeupProgress();if(makeupOperationRef.current===operation)makeupOperationRef.current=null;makeupRequestRef.current=false;if(mounted.current)setMakeupBusy(false)}
 };
 const restoreMakeup=async()=>{
  if(processActive||assetBusy||!ready)return;const head=state.current.find(l=>layerKind(l)==='head'||l.name==='หัว · คอ · ผม');if(!head?.makeupBaseSource||head.locked)return;
  setAssetBusy(true);try{const previous=historySnapshot(),next=previous.map(l=>l.id===head.id?{...l,...resetProtectedMakeup(l),source:l.makeupBaseSource,mask:null,warpSource:null,warpBaseMask:null,eraseRestoreSource:null,warpRestoreBase:null,makeupStyles:{},makeupBaseSource:null,makeupFullSource:null,makeupIntensity:100}:l);if(await hydrate(next,new Set(previous.filter(l=>l.id!==head.id).map(l=>l.id)))){undo.current.push(previous);redo.current=[];setRevision(v=>v+1);if(undo.current.length>15){undo.current.shift();historyTruncatedRef.current=true;historyBoundaryNoticeRef.current=false}setStatus('คืนภาพก่อนปรับผิวแล้ว · ไม่ใช้เครดิต')}}finally{setAssetBusy(false)}
 };
 const scrollCatalog=direction=>{
  const rail=catalogRailRef.current;if(!rail)return;
  if(picker==='hair'){stepHairRail(rail,direction);return;}
  rail.scrollBy({left:direction*Math.max(160,rail.clientWidth*.8),behavior:'smooth'});
 };
 useEffect(()=>{if(!picker)return;if(picker!=='hair'&&picker!=='suit')catalogRailRef.current?.scrollTo({left:0});const close=e=>{if(e.key==='Escape'&&!processActive&&!assetBusy)setPicker(false)};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)},[picker,processActive,assetBusy]);
 useEffect(()=>{if(picker!=='suit')return;const rail=catalogRailRef.current;if(!rail)return;const frame=requestAnimationFrame(()=>{if(catalogRailRef.current===rail)rail.scrollLeft=suitRailPositions.current[assetGroup]||0});return()=>cancelAnimationFrame(frame)},[picker,assetGroup]);
 const visiblePicker=touch||easyMode?picker:(picker||desktopLibraryPicker.current);
 if(!touch&&!easyMode&&picker)desktopLibraryPicker.current=picker;
 // Recommended order applies only to the combined suit tab; category order stays intact.
 const popularSuitIds=['female-job-navy-notch-white-shirt','male-job-blue-navy-tie','female-operational','interior-01','female-white-shirt','male-white-shirt-v132','female-job-taupe-cream-blouse','male-job-charcoal-burgundy-tie','female-academic','interior-02','kmitl-female','kmitl-male'];
 const popularSuits=visiblePicker==='suit'&&assetGroup==='all'?[...selectableTemplates].sort((a,b)=>{const ai=popularSuitIds.indexOf(a.id),bi=popularSuitIds.indexOf(b.id);return (ai<0?popularSuitIds.length:ai)-(bi<0?popularSuitIds.length:bi)}):selectableTemplates;
 const catalogOptions=visiblePicker==='suit'?(englishFlow?popularSuits:orderThaiFemaleSuits(popularSuits)):visiblePicker==='collar'?collarPins:visiblePicker==='chest'?availableChestPins:visiblePicker==='ribbon'?ribbons:visiblePicker==='background'?backgrounds:[];
 const groups=[...new Set(selectableTemplates.map(t=>t.group).filter(Boolean))];
 const suitCategoryTabs=groups.length>0?<div className={'studio-uniform-group-tabs'+(!touch?' studio-suit-category-box':'')} role="tablist" aria-label="หมวดชุด Studio" aria-orientation={touch?'horizontal':'vertical'}>{['all',...groups].map((g,i)=><button key={g} id={'studio-suit-tab-'+i} role="tab" aria-selected={assetGroup===g} aria-controls="studio-suit-choices" tabIndex={assetGroup===g?0:-1} className={assetGroup===g?'active':''} disabled={blockingAssetBusy||!ready} onClick={()=>{rememberSuitRail();setAssetGroup(g)}} onKeyDown={e=>{const keys={ArrowRight:1,ArrowLeft:-1,...(!touch?{ArrowDown:1,ArrowUp:-1}:{})};if(!(e.key in keys)&&e.key!=='Home'&&e.key!=='End')return;e.preventDefault();const choices=['all',...groups],next=e.key==='Home'?0:e.key==='End'?choices.length-1:(i+keys[e.key]+choices.length)%choices.length;rememberSuitRail();setAssetGroup(choices[next]);e.currentTarget.parentElement.querySelectorAll('[role=tab]')[next]?.focus()}}>{!touch&&<svg className="studio-suit-category-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={g==='all'?'m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3':g.includes('สมัคร')?'M8 7V4h8v3M3 7h18v13H3zM3 12h18M10 11v3h4v-3':g.includes('ราชการ')?'m3 8 9-5 9 5H3m2 2v8m5-8v8m4-8v8m5-8v8M3 21h18M3 18h18':g.includes('ครุย')?'m2 9 10-5 10 5-10 5L2 9m4 2v6c4 3 8 3 12 0v-6M22 9v8':'M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1v15'}/></svg>}{touch?(g==='all'?'ยอดนิยม':g):<span>{g==='all'?'ยอดนิยม':g}</span>}</button>)}</div>:null;
 useEffect(()=>{
  if(!picker||['hair','makeup'].includes(picker))return;
  const choices=catalogOptions.filter(o=>picker!=='suit'||assetGroup==='all'||o.group===assetGroup).slice(0,4);
  if(picker==='suit'){for(const option of choices.slice(0,2))void warmSuitPreview(option.template).catch(()=>{});return}
  const paths=choices.flatMap(o=>picker==='collar'?[o.left,o.right]:[o.src]).filter(Boolean);
  let cancelled=false,index=0,timer=null;
  const run=()=>{if(cancelled||index>=paths.length)return;image(paths[index++]).catch(()=>{}).finally(()=>{if(!cancelled)timer=setTimeout(run,0)})};
  timer=setTimeout(run,120);return()=>{cancelled=true;clearTimeout(timer)};
 },[picker,assetGroup]);

 const warmCatalogChoice=(kind,option)=>{
  if(kind==='suit'){void warmSuitPreview(option.template).catch(()=>{});return}
  const sources=kind==='collar'?[option.left,option.right]:GOVERNMENT_ACCESSORY_KINDS.includes(kind)?[option.src]:[];
  for(const source of sources)if(source)void image(source).catch(()=>{});
 };
 const layerThumbnail=layer=>{
  if(touchThumbnails[layer.id])return touchThumbnails[layer.id];
  const kind=layerKind(layer);
  const options=kind==='collar'?collarPins:kind==='chest'?availableChestPins:kind==='ribbon'?ribbons:kind==='rank'?POLICE_RANKS:[];
  const option=options.find(option=>option.id===layer.assetId);
  const badge=option?.left||option?.right||option?.src;
  const suit=kind==='suit'&&outfitChoicePreview({template:layer.templatePath},templates.find(t=>t.template===layer.templatePath)?.preview);
  if(badge||suit)return thumbnailMap[badge]||badge||suit;
  if(!(layer.source instanceof HTMLCanvasElement))return layer.source;
  const asset=assets.current.get(layer.id);
  if(!asset)return undefined;
  if(!asset.thumbnail){
   const preview=document.createElement('canvas'),scale=96/Math.max(layer.source.width,layer.source.height);
   preview.width=Math.max(1,Math.round(layer.source.width*scale));
   preview.height=Math.max(1,Math.round(layer.source.height*scale));
   preview.getContext('2d').drawImage(layer.source,0,0,preview.width,preview.height);
   asset.thumbnail=preview.toDataURL();
  }
  return asset.thumbnail;
 };
 const layerControls=<>{brushLayerRequired&&<p className="studio-brush-layer-required" role="status">{tool==='paint'?'เลือกเลเยอร์ก่อนใช้แปรงระบายสี':tool==='erase'?'เลือกเลเยอร์ก่อนใช้ยางลบ':'เลือกเลเยอร์ก่อนใช้เครื่องมือบิดรูป'}</p>}<h2>เลเยอร์ <small>{layers.length}</small></h2><p className="studio-layer-help">จัดลำดับและแสดงหรือซ่อนส่วนของภาพ</p><div ref={desktopLayersRef} className={'studio-layers'+(!touch&&layerGuide?' studio-desktop-layer-attention':'')}>{[...layers].reverse().map(l=><div key={l.id} className={selected===l.id?'selected':''}><button className="studio-layer-name" disabled={!ready||blockingAssetBusy||processActive} onClick={()=>choosePart(l.id)}>{<img className="studio-layer-thumbnail" src={layerThumbnail(l)} alt=""/>}<span>{l.name}</span></button><button disabled={!ready||blockingAssetBusy} aria-label={'แสดงหรือซ่อน '+l.name} onClick={()=>{if(assetBusy)return;remember();setLayers(ls=>ls.map(a=>a.id===l.id?{...a,visible:!a.visible}:a))}}>{l.visible?'◉':'○'}</button><button disabled={!ready||blockingAssetBusy} aria-label={'ล็อก '+l.name} onClick={()=>{if(assetBusy)return;remember();setLayers(ls=>ls.map(a=>a.id===l.id?{...a,locked:!a.locked}:a))}}>{l.locked?'🔒':'🔓'}</button>{<button className="studio-delete-layer" title="ลบเลเยอร์" aria-label={'ลบเลเยอร์ '+l.name} disabled={!ready||blockingAssetBusy||processActive||comparing} onClick={()=>deleteLayer(l.id)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/></svg></button>}</div>)}</div></>;
 const previewBrushSize=size=>{const c=canvasRef.current,ring=cursorRef.current;if(!c||!ring)return;const diameter=size*c.getBoundingClientRect().width/W;ring.style.width=diameter+'px';ring.style.height=diameter+'px'};
 const touchRange=(label,value,min,max,setValue)=> <label className="studio-compact-range"><span>{label}</span><output>{value}{label==='ขนาด'?' px':'%'}</output><button aria-label={'ลด'+label} onClick={()=>setValue(Math.max(min,value-1))}>−</button><input aria-label={['ขอบฟุ้ง','ความโปร่งใส'].includes(label)?label:label==='แรงบิด'?'แรงบิดรูป':tool==='warp'?'ขนาดบิดรูป':label==='ขนาด'?'ขนาดแปรง':'ความนุ่มแปรง'} type="range" min={min} max={max} value={value} onChange={e=>setValue(+e.target.value)}/><button aria-label={'เพิ่ม'+label} onClick={()=>setValue(Math.min(max,value+1))}>+</button></label>;
 const warpControls=<>{tool==='warp' &&<fieldset className="studio-warp-panel" disabled={brushLayerRequired||!current||current.locked||!ready||blockingAssetBusy||comparing}><legend>บิดรูป</legend><div className="studio-warp-modes liquify-image-buttons">{['push','shrink','expand','clockwise','counterclockwise'].map(id=><button type="button" key={id} aria-label={englishFlow?({push:'Push',shrink:'Shrink',expand:'Expand',clockwise:'Twirl Right',counterclockwise:'Twirl Left'}[id]):({push:'ดัน',shrink:'หด',expand:'ขยาย',clockwise:'หมุนขวา',counterclockwise:'หมุนซ้าย'}[id])} aria-pressed={warpMode===id} className={warpMode===id?'active':''} onClick={()=>setWarpMode(id)}><img src={'/assets/liquify-buttons/'+(englishFlow?'en':'th')+'-'+id+'.svg?v=1'} alt="" aria-hidden="true" draggable="false"/></button>)}</div>{touch?<>{<BrushSizeRange value={warpSize} min={20} max={400} onCommit={setWarpSize} onPreview={previewBrushSize} ariaLabel="ขนาดบิดรูป"/>}{touchRange('แรงบิด',warpStrength,1,100,setWarpStrength)}</>:<><DesktopRange label="ขนาดบิดรูป" value={warpSize} min={20} max={400} display={warpSize+' px'} onValue={setWarpSize}><input aria-label="ขนาดบิดรูป" type="range" min="20" max="400" value={warpSize} onChange={e=>setWarpSize(+e.target.value)}/></DesktopRange><DesktopRange label="แรงบิด" value={warpStrength} min={1} max={100} display={warpStrength+'%'} onValue={setWarpStrength}><input aria-label="แรงบิดรูป" type="range" min="1" max="100" value={warpStrength} onChange={e=>setWarpStrength(+e.target.value)}/></DesktopRange></>}<button onClick={resetWarp}>คืนรูปก่อนบิด</button></fieldset>}</>;
 const neckControls=tool==='neck'&&<fieldset className="studio-neck-panel" disabled={!current||layerKind(current)!=='suit'||current.locked||!ready||blockingAssetBusy||comparing}><div className="studio-neck-ranges">{[['neckWidth','หุบ–ขยายคอเสื้อ'],['neckHeight','ความสูงคอเสื้อ']].map(([key,label])=><label className="studio-compact-range" key={key}><span>{label}</span><output>{(current?.[key]??(['squeezeX','squeezeY'].includes(key)?1:0))>0?'+':''}{current?.[key]??(['squeezeX','squeezeY'].includes(key)?1:0)}%</output><button aria-label={'ลด'+label} onClick={()=>change({[key]:Math.max(-200,(current?.[key]??(['squeezeX','squeezeY'].includes(key)?1:0))-1)})}>−</button><input aria-label={label} type="range" min="-200" max="200" step="1" value={current?.[key]??(['squeezeX','squeezeY'].includes(key)?1:0)} onPointerDown={remember} onKeyDown={e=>{if(e.key.startsWith('Arrow')||e.key==='Home'||e.key==='End')remember()}} onChange={e=>change({[key]:+e.target.value},false)}/><button aria-label={'เพิ่ม'+label} onClick={()=>change({[key]:Math.min(200,(current?.[key]??(['squeezeX','squeezeY'].includes(key)?1:0))+1)})}>+</button></label>)}</div><button onClick={()=>change({neckWidth:0,neckHeight:0})}>รีเซ็ตคอเสื้อ</button></fieldset>;
 const layerActions=<div className="studio-layer-actions"><button disabled={!current||!ready||blockingAssetBusy} onClick={()=>reorder(1)} aria-label="ขึ้น" title="ขึ้น"><StudioToolIcon kind="layer-up"/></button><button disabled={!current||!ready||blockingAssetBusy} onClick={()=>reorder(-1)} aria-label="ลง" title="ลง"><StudioToolIcon kind="layer-down"/></button><button disabled={!current||!ready||layers.length>=20} onClick={duplicate} aria-label="คัดลอก" title="คัดลอก"><StudioToolIcon kind="layer-copy"/></button></div>;
 const desktopLayerControls=<section className="studio-desktop-parts" aria-label="เลเยอร์">{layerControls}{layerActions}</section>;
 const paintControls=tool==='paint'&&<fieldset className="studio-brush-panel" disabled={brushLayerRequired||!current||current.locked||!ready||blockingAssetBusy||comparing}><legend>บรัชระบายสี</legend><label style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12}}>สีแปรง <input type="color" aria-label="สีแปรง" value={paintColor} onChange={e=>setPaintColor(e.target.value)} style={{width:52,height:32,padding:2,flex:'0 0 52px'}}/></label>{touch?<><BrushSizeRange value={brush} min={4} max={200} onCommit={setBrush} onPreview={previewBrushSize} ariaLabel="ขนาดแปรงระบายสี"/>{touchRange('ขอบฟุ้ง',soft,0,100,setSoft)}{touchRange('ความโปร่งใส',100-paintOpacity,0,100,v=>setPaintOpacity(100-v))}</>:<><DesktopRange label="ขนาดแปรง" value={brush} min={4} max={200} display={brush+' px'} onValue={setBrush}><input aria-label="ขนาดแปรงระบายสี" type="range" min="4" max="200" value={brush} onChange={e=>setBrush(+e.target.value)}/></DesktopRange><DesktopRange label="ขอบฟุ้ง" value={soft} min={0} max={100} display={soft+'%'} onValue={setSoft}><input aria-label="ขอบฟุ้ง" type="range" min="0" max="100" value={soft} onChange={e=>setSoft(+e.target.value)}/></DesktopRange><DesktopRange label="ความโปร่งใส" value={100-paintOpacity} min={0} max={100} display={(100-paintOpacity)+'%'} onValue={v=>setPaintOpacity(100-v)}><input aria-label="ความโปร่งใส" type="range" min="0" max="100" value={100-paintOpacity} onChange={e=>setPaintOpacity(100-Number(e.target.value))}/></DesktopRange></>}</fieldset>;
 const headBalanceControl=englishFlow&&onBalanceHead&&current?.portraitComposition===ENGLISH_BODY_PORTRAIT_VERSION&&<button type="button" className="english-head-balance" disabled={!ready||blockingAssetBusy||processActive||current.locked||Boolean(current.warpSource||current.makeupStyles?.look)} onClick={balanceHeadSize}>Balance head size</button>;
 const adjustmentControls=<>{paintControls}{neckControls}{headBalanceControl}{tool!=='neck'&&<>{touch?<>{warpControls}{!['erase','warp','restore','paint'].includes(tool)&&layerControls}</>:warpControls}{desktopCollar&&['move','transform'].includes(tool)&&<StudioCollarControls layer={current} side={collarSide} onSide={setCollarSide} disabled={!ready||current.locked||!current.visible||blockingAssetBusy||processActive||comparing} independent={independentCollar} sceneCanvas={canvasRef.current} getLiveLayer={()=>state.current.find(l=>l.id===selectedRef.current)} onAdjust={(side,field,value)=>editCollar(l=>collarControlPatch(l,side,field,value))} onNudge={(side,x,y)=>editCollar(l=>collarNudgePatch(l,side,x,y))} onSpacing={value=>editCollar(l=>collarSpacingPatch(l,value))} onReset={side=>editCollar(()=>collarResetPatch(side))} onCenter={side=>editCollar(l=>{const v=collarControlValues(l,side);return collarNudgePatch(l,side,-v.x,-v.y)})}/>}{touch&&(['move','transform'].includes(tool))&&(layerKind(current||{})==='collar'||current?.collarParts)&&<fieldset className="studio-collar-sides" disabled={current.locked||!ready||blockingAssetBusy||comparing||Boolean(assets.current.get(current.id)?.warped)}><legend>เลือกเข็มปกคอ</legend><div>{[["auto","แตะเลือก"],["both","ทั้งคู่"],["left","ซ้าย"],["right","ขวา"]].map(([side,label])=><button key={side} aria-pressed={collarSide===side} onClick={()=>setCollarSide(side)}>{label}</button>)}</div><p>ปรับตำแหน่งเข็มแยกข้างหรือพร้อมกัน</p>{[['collarLeftX','เข็มด้านซ้าย'],['collarRightX','เข็มด้านขวา']].map(([key,label])=>(touch?<label key={key}>{label}<output>{current[key]||0} px</output><input aria-label={'เลื่อน'+label+'ซ้าย–ขวา'} type="range" min="-900" max="900" step="1" value={current[key]||0} onPointerDown={remember} onKeyDown={e=>{if(e.key.startsWith('Arrow')||e.key==='Home'||e.key==='End')remember()}} onChange={e=>change({[key]:Number(e.target.value)},false)}/></label>:<DesktopRange key={key} label={label} value={current[key]||0} min={-900} max={900} display={(current[key]||0)+' px'} onStart={remember} onValue={value=>change({[key]:value},false)}><input aria-label={'เลื่อน'+label+'ซ้าย–ขวา'} type="range" min="-900" max="900" step="1" value={current[key]||0} onPointerDown={remember} onKeyDown={e=>{if(e.key.startsWith('Arrow')||e.key==='Home'||e.key==='End')remember()}} onChange={e=>change({[key]:Number(e.target.value)},false)}/></DesktopRange>))}<button onClick={()=>change({collarLeftX:0,collarRightX:0,collarLeftY:0,collarRightY:0})}>รีเซ็ตเข็มแยกด้าน</button>{assets.current.get(current.id)?.warped&&<p>กดคืนรูปก่อนบิด เพื่อปรับเข็มแยกด้าน</p>}<p>ซ้าย/ขวาตามภาพ · เครื่องมือด้านล่างปรับเข็มทั้งคู่</p></fieldset>}{touch&&tool!=='erase'&&layerActions}{(['move','transform'].includes(tool))&&!desktopCollar&&<fieldset disabled={!current||current.locked||!ready||blockingAssetBusy||comparing}><legend>{current?.name||'เลือกเลเยอร์'}</legend>{[['x','ซ้าย–ขวา',-900,900,1],['y','ขึ้น–ลง',-1200,1200,1],['scale','ขนาด',.1,3,.01],['squeezeX','บีบด้านข้าง',.1,3,.01],['squeezeY','บีบด้านบน',.1,3,.01],['rotation','หมุน',-180,180,1],['opacity','ความทึบ',0,1,.01]].filter(([key])=>englishFlow||layerKind(current||{})!=='suit'||!['squeezeX','squeezeY'].includes(key)).map(([key,label,min,max,step])=>(touch?<label key={key}>{label}<output>{['scale','opacity','squeezeX','squeezeY'].includes(key)?Math.round((current?.[key]??(['squeezeX','squeezeY'].includes(key)?1:0))*100)+'%':Math.round(current?.[key]??(['squeezeX','squeezeY'].includes(key)?1:0))+(key==='rotation'?'°':' px')}</output><input aria-label={label} type="range" min={min} max={max} step={step} value={current?.[key]??(['squeezeX','squeezeY'].includes(key)?1:min)} onPointerDown={remember} onKeyDown={e=>{if(e.key.startsWith('Arrow'))remember()}} onChange={e=>change({[key]:Number(e.target.value)},false)}/></label>:<DesktopRange key={key} label={label} value={current?.[key]??(['squeezeX','squeezeY'].includes(key)?1:min)} min={min} max={max} step={step} display={['scale','opacity','squeezeX','squeezeY'].includes(key)?Math.round((current?.[key]??(['squeezeX','squeezeY'].includes(key)?1:0))*100)+'%':Math.round(current?.[key]??(['squeezeX','squeezeY'].includes(key)?1:0))+(key==='rotation'?'°':' px')} onStart={remember} onValue={value=>change({[key]:value},false)}><input aria-label={label} type="range" min={min} max={max} step={step} value={current?.[key]??(['squeezeX','squeezeY'].includes(key)?1:min)} onPointerDown={remember} onKeyDown={e=>{if(e.key.startsWith('Arrow'))remember()}} onChange={e=>change({[key]:Number(e.target.value)},false)}/></DesktopRange>))}<button onClick={()=>change({x:0,y:0,scale:1,squeezeX:1,squeezeY:1,rotation:0,opacity:1})}>รีเซ็ตตำแหน่ง</button>{current?.name.startsWith('ชุด')&&<button onClick={()=>{setPicker('suit')}}>เปลี่ยนชุด…</button>}</fieldset>}{(tool==='erase'||tool==='restore')&&<fieldset className="studio-brush-panel" disabled={brushLayerRequired||!current||current.locked||!ready||blockingAssetBusy||comparing}><legend>{tool==='erase'?'ยางลบ':'คืนขอบ'}</legend>{touch?<>{<BrushSizeRange value={brush} min={4} max={200} onCommit={setBrush} onPreview={previewBrushSize} ariaLabel="ขนาดแปรง"/>}{touchRange(tool==='erase'?'ขอบฟุ้ง':'ความนุ่ม',soft,0,tool==='erase'?100:95,setSoft)}{tool==='erase'&&touchRange('ความโปร่งใส',eraseOpacity,0,100,setEraseOpacity)}</>:<><DesktopRange label="ขนาดแปรง" value={brush} min={4} max={200} display={brush+' px'} onValue={setBrush}><input aria-label="ขนาดแปรง" type="range" min="4" max="200" value={brush} onChange={e=>setBrush(+e.target.value)}/></DesktopRange><DesktopRange label={tool==='erase'?'ขอบฟุ้ง':'ความนุ่ม'} value={soft} min={0} max={tool==='erase'?100:95} display={soft+'%'} onValue={setSoft}><input aria-label={tool==='erase'?'ขอบฟุ้ง':'ความนุ่มแปรง'} type="range" min="0" max={tool==='erase'?100:95} value={soft} onChange={e=>setSoft(+e.target.value)}/></DesktopRange>{tool==='erase'&&<DesktopRange label="ความโปร่งใส" value={eraseOpacity} min={0} max={100} display={eraseOpacity+'%'} onValue={setEraseOpacity}><input aria-label="ความโปร่งใส" type="range" min="0" max="100" value={eraseOpacity} onChange={e=>setEraseOpacity(+e.target.value)}/></DesktopRange>}</>}</fieldset>}{tool==='pan'&&<fieldset className="studio-pan-panel"><legend>เลื่อนภาพ</legend><label>ซูมมุมมอง <output>{Math.round(view.zoom*100)}%</output><input aria-label="ซูมมุมมอง" type="range" min="30" max="500" value={Math.round(view.zoom*100)} onChange={e=>setView(v=>({...v,zoom:+e.target.value/100}))}/></label><button onClick={()=>queueView({zoom:1,x:0,y:0})}>รีเซ็ตมุมมอง</button></fieldset>}</>}</>;
 const photoControls=<>{onProcessPhoto&&<section className="studio-photo-panel">{englishFlow&&<h2>สร้างรูปใน Studio</h2>}{sourcePreview&&<img className="studio-source-preview" src={sourcePreview} alt="รูปต้นฉบับ"/>}<div><button className="studio-upload-action" disabled={processActive||blockingAssetBusy||!ready} onClick={requestPhotoUpload}>{!touch&&<StudioToolIcon kind="upload"/>}{sourcePhoto?'เปลี่ยนรูปต้นฉบับ':'เพิ่มรูปต้นฉบับ'}</button><StudioPhotoGuide/></div>{englishFlow&&sourcePhoto&&!outputHeads(layers).some(l=>l.kind==='head')&&!processActive&&<div className="english-unprocessed-hint" role="status"><strong>Photo not processed yet</strong><p>Choose an outfit below, then click <b>Edit with AI</b> to generate your ID photo. Selecting or moving a suit alone will not process the photo.</p><span>You can also continue editing manually.</span></div>}{!englishFlow&&!touch&&sourcePhoto&&layers.some(l=>l.kind==='source-photo')&&!processActive&&<div className="studio-hair-next-step" role="status"><span aria-hidden="true">2</span><p>กรุณาเลือกทรงผมเพื่อปรับภาพหน้าตรงอัตโนมัติ</p></div>}</section>}</>;
 const [easyCollarSide,setEasyCollarSide]=useState('left');
 const easyControl=(layer,key,label,min,max,step=1)=>{const value=layer?.[key]??(key==='scale'?1:0);return <label key={key} className="easy-adjust-control"><span className="easy-adjust-label"><span className="easy-adjust-control-icon"><EasyUIIcon kind={key==='scale'?'scale':key==='rotation'?'rotation':key==='y'||key==='neckHeight'||key.endsWith('Y')?'vertical':'horizontal'} size={19}/></span><span>{label}</span></span><span className="easy-adjust-inline"><input type="range" aria-label={`${layer.name} ${label}`} min={min} max={max} step={step} value={value} disabled={layer.locked||!ready||blockingAssetBusy||processActive} onPointerDown={()=>{flushTransforms();remember()}} onKeyDown={e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)&&!e.repeat){flushTransforms();remember()}}} onChange={e=>{selectedRef.current=layer.id;setSelected(layer.id);change({[key]:Number(e.target.value)},false);flushTransforms();setRevision(v=>v+1)}}/><output>{Math.round(value*(key==='scale'?100:1))}{key==='scale'||key.startsWith('neck')?'%':key==='rotation'?'°':' px'}</output><span className="easy-adjust-stepper"><button type="button" aria-label={`ลด ${label}`} disabled={layer.locked||!ready||blockingAssetBusy||processActive||value<=min} onClick={()=>{flushTransforms();remember();selectedRef.current=layer.id;setSelected(layer.id);change({[key]:Math.max(min,Number((value-(key==='scale'?.01:1)).toFixed(3)))},false);flushTransforms();setRevision(v=>v+1)}}>−</button><button type="button" aria-label={`เพิ่ม ${label}`} disabled={layer.locked||!ready||blockingAssetBusy||processActive||value>=max} onClick={()=>{flushTransforms();remember();selectedRef.current=layer.id;setSelected(layer.id);change({[key]:Math.min(max,Number((value+(key==='scale'?.01:1)).toFixed(3)))},false);flushTransforms();setRevision(v=>v+1)}}>+</button></span></span></label>};
 const resetEasyAdjustment=id=>{const layer=state.current.find(l=>l.id===id);if(!layer||layer.locked||!ready||assetBusy||processActive)return;flushTransforms();remember();selectedRef.current=id;setSelected(id);change(layerKind(layer)==='suit'?{neckWidth:0,neckHeight:0}:{scale:1,x:0,y:0,rotation:0,...(layerKind(layer)==='collar'?{collarLeftX:0,collarLeftY:0,collarRightX:0,collarRightY:0}:{})},false);flushTransforms();setRevision(v=>v+1)};
 const easyAdjustmentKinds=['head','suit',...GOVERNMENT_ACCESSORY_KINDS];
 const easyAdjust=<EasyAdjustmentTabs onReset={resetEasyAdjustment}><h2>ปรับรูป</h2>{layers.filter(l=>easyAdjustmentKinds.includes(layerKind(l))).sort((a,b)=>easyAdjustmentKinds.indexOf(layerKind(a))-easyAdjustmentKinds.indexOf(layerKind(b))).map(layer=><section inert={Boolean(assetSelection)} className="easy-adjust-group" key={layer.id} data-layer-id={layer.id} data-reset-disabled={layer.locked||!ready||blockingAssetBusy||processActive} data-label={layerKind(layer)==='head'?'หัวและใบหน้า':layerKind(layer)==='suit'?'คอเสื้อ':layer.name}><h3>{layerKind(layer)==='head'?'หัวและใบหน้า':layer.name}</h3>{layerKind(layer)==='suit'?<>{easyControl(layer,'neckWidth','บีบ–ขยายคอเสื้อ',-200,200)}{easyControl(layer,'neckHeight','ความสูงคอเสื้อ',-200,200)}</>:<>{easyControl(layer,'scale',layerKind(layer)==='head'?'ขนาดหัว':layerKind(layer)==='collar'?'ขนาดทั้งคู่':'ขนาด',.1,3,.01)}{easyControl(layer,'x','ซ้าย–ขวา',-900,900)}{easyControl(layer,'y','ขึ้น–ลง',-1200,1200)}{layerKind(layer)!=='head'&&easyControl(layer,'rotation',layerKind(layer)==='collar'?'หมุนทั้งคู่':'หมุน',-180,180)}{layerKind(layer)==='collar'&&<><div className="easy-collar-side-tabs" role="group" aria-label="เลือกข้างเข็มปกคอ">{[['left','เข็มปกคอซ้าย'],['right','เข็มปกคอขวา']].map(([side,label])=><button type="button" key={side} aria-pressed={easyCollarSide===side} onClick={()=>setEasyCollarSide(side)}>{label}</button>)}</div>{easyCollarSide==='left'?<>{easyControl(layer,'collarLeftX','ซ้าย–ขวา',-900,900)}{easyControl(layer,'collarLeftY','ขึ้น–ลง',-1200,1200)}</>:<>{easyControl(layer,'collarRightX','ซ้าย–ขวา',-900,900)}{easyControl(layer,'collarRightY','ขึ้น–ลง',-1200,1200)}</>}</>}</>}</section>)}</EasyAdjustmentTabs>;
 const nameplateGarment=englishFlow?null:khakiNameplateGarment(layers);
 const applyNameplate=value=>{
  if(!ready||assetBusy||processActive||comparing||hydratingRef.current)return 'รูปยังไม่พร้อม กรุณาลองอีกครั้ง';
  flushTransforms();
  const garment=khakiNameplateGarment(state.current);
  if(!garment||garment.id!==nameplateGarment?.id)return 'ชุดเปลี่ยนแล้ว กรุณาเปิดป้ายชื่ออีกครั้ง';
  if(value){
   drawNow();
   if(!khakiNameplateBox(garment,assets.current.get(garment.id)))return 'หาป้ายชื่อบนรูปนี้ไม่พบ';
  }
  const previous=nameplateForLayer(garment);
  if(previous?.name===value?.name&&previous?.position===value?.position)return;
  remember();
  const khakiNameplate=value?{...value,template:nameplateTemplate(garment)}:null;
  const next=state.current.map(layer=>layer===garment?{...layer,khakiNameplate}:layer);
  state.current=next;setLayers(next);drawNow();
 };
 const nameplateControls=nameplateGarment?{id:nameplateGarment.id,value:nameplateForLayer(nameplateGarment),onApply:applyNameplate}:null;
 const studioNameplateForm=!easyMode&&!policeUniform&&visiblePicker==='collar'&&nameplateControls&&<KhakiNameplateForm key={nameplateControls.id} {...nameplateControls} busy={!ready||assetBusy||processActive||comparing}/>;
 const policeStudioInsignia=policeUniform&&!easyMode&&['collar','chest','ribbon'].includes(visiblePicker);
 const selectedBadges=Object.fromEntries(GOVERNMENT_ACCESSORY_KINDS.map(kind=>[kind,layers.find(l=>layerKind(l)===kind)?.assetId||null]));
 const selectedPoliceCollar=policeUniform?collarPins.find(pin=>pin.id===selectedBadges.collar):null;
 const chooseInsignia=(kind,option,settings)=>{
  if(policeUniform&&kind==='chest'){
   if(suitRequestRef.current?.kind==='chest')return;
   const layer=state.current.find(l=>layerKind(l)==='chest');
   return selectAsset(kind,changePoliceChestPin(layer?.assetId,option),settings);
  }
  if(kind==='policeRight'||kind==='policeLeft'){
   if(suitRequestRef.current?.kind==='collar')return;
   const layer=state.current.find(l=>layerKind(l)==='collar');
   const pair=collarPins.find(pin=>pin.id===layer?.assetId);
   return selectAsset('collar',changePoliceCollar(pair,kind,option),settings);
  }
  return selectAsset(kind,option,settings);
 };
 const governmentBadgeProps={police:policeUniform,nameplate:nameplateControls,collarPins,chestPins:availableChestPins,ribbons,
  onRealDetails:realDetailEligible?()=>void applyRealUniformDetails():null,realDetailShouldersOnly,
  realDetailsActive:Boolean(governmentImageHead?.realUniformDetailsVersion),
  selected:{...selectedBadges,policeRight:selectedPoliceCollar?.wearerRight,policeLeft:selectedPoliceCollar?.wearerLeft},
  busy:!ready||blockingAssetBusy||processActive||Boolean(policeUniform&&assetSelection)};
 const governmentInsigniaUi=<GovernmentInsigniaChooser {...governmentBadgeProps}
  key={policeStudioInsignia?visiblePicker:governmentTemplate}
  compactStudio={policeStudioInsignia}
  initialTab={policeStudioInsignia?(visiblePicker==='collar'?'policeRight':visiblePicker):null}
  onChoose={(kind,option)=>void chooseInsignia(kind,option,{governmentAutoPlace:true})}
  onClose={policeStudioInsignia?null:()=>setGovernmentPanelOpen(false)}/>;
 // The finished-photo controls edit the EXACT Studio asset layer, so undo,
 // saved work and purchased JPG/PDF receive the same placement.
 const resultInsigniaUi=governmentResult&&insigniaForLanguage()
  ?<GovernmentInsigniaChooser {...governmentBadgeProps} key={governmentTemplate} quickResult placementReview={easyInsigniaNeedsReview} pendingSelection={assetSelection}
   onChoose={(kind,option)=>void chooseInsignia(kind,option,{resultInsigniaDirect:true})}/>
  :null;
 const resultInsigniaHandles=governmentResult&&easyMode?layers.filter(l=>(GOVERNMENT_ACCESSORY_KINDS.includes(layerKind(l))||layerKind(l)==='uniform-detail')&&l.visible&&!l.locked).flatMap(l=>{
  const asset=assets.current.get(l.id);
  if(!asset)return [];
  // Collar pins are individually editable, matching Studio's left/right
  // native parts. The pair is never silently fused into one draggable block.
  const boxes=asset.parts&&!asset.warped?pinBoxes(l,asset).map(entry=>({id:'collar-'+entry.side,bounds:entry.box}))
   :[{id:l.realUniformDetail?l.id:layerKind(l),bounds:getBounds(asset,asset.warped||asset.original)}];
  return boxes.flatMap(({id,bounds})=>{
   if(!bounds)return [];
   const corners=[{x:bounds.x,y:bounds.y},{x:bounds.x+bounds.w,y:bounds.y},{x:bounds.x,y:bounds.y+bounds.h},{x:bounds.x+bounds.w,y:bounds.y+bounds.h}].map(p=>layerToScene(l,p));
   const minX=Math.max(0,Math.min(...corners.map(p=>p.x))),maxX=Math.min(W,Math.max(...corners.map(p=>p.x)));
   const minY=Math.max(0,Math.min(...corners.map(p=>p.y))),maxY=Math.min(H,Math.max(...corners.map(p=>p.y)));
   if(maxX<=minX||maxY<=minY)return [];
   return [{id,kind:layerKind(l),selected:selected===l.id,assetId:l.assetId,box:{x:minX,y:minY,w:maxX-minX,h:maxY-minY}}];
  });
 }):[];
 const resultInsigniaKind=id=>id==='collar-left'||id==='collar-right'?'collar':id;
 const resultInsigniaStart=id=>{
  if(!ready||blockingAssetBusy||processActive||!easyMode)return;
  const layer=state.current.find(l=>(l.id===id||layerKind(l)===resultInsigniaKind(id))&&l.visible&&!l.locked);
  if(!layer)return;
  flushTransforms();remember();
  selectedRef.current=layer.id;setSelected(layer.id);
 };
 const resultInsigniaTransform=(id,{dx=0,dy=0,scaleRatio=1}={})=>{
  if(!ready||blockingAssetBusy||processActive||!easyMode)return;
  const layer=state.current.find(l=>(l.id===id||layerKind(l)===resultInsigniaKind(id))&&l.visible&&!l.locked);
  if(!layer||![dx,dy,scaleRatio].every(Number.isFinite))return;
  const ratio=Math.max(.7,Math.min(1.3,scaleRatio));
  let updated;
  if(id==='collar-left'||id==='collar-right'){
   // Convert scene displacement to local collar offsets exactly as Studio does.
   const side=id==='collar-left'?'Left':'Right';
   const origin=sceneToLayer(layer,{x:450,y:600});
   const shifted=sceneToLayer(layer,{x:450+dx,y:600+dy});
   const x='collar'+side+'X',y='collar'+side+'Y',size='collar'+side+'Scale';
   updated={...layer,easyInsigniaManualPlacement:true,[x]:Math.max(-900,Math.min(900,(layer[x]||0)+shifted.x-origin.x)),
    [y]:Math.max(-1200,Math.min(1200,(layer[y]||0)+shifted.y-origin.y)),
    [size]:Math.max(.2,Math.min(3.5,(layer[size]??1)*ratio))};
  }else{
   const nextScale=Math.max(.2,Math.min(3.5,(layer.scale||1)*ratio));
   const rescaled=Math.abs(nextScale-(layer.scale||1))>.0001?scaleAroundCenter(layer,nextScale):{x:layer.x||0,y:layer.y||0};
   updated={...layer,easyInsigniaManualPlacement:true,scale:nextScale,
    x:Math.max(-W,Math.min(W,(rescaled.x??layer.x??0)+dx)),
    y:Math.max(-H,Math.min(H,(rescaled.y??layer.y??0)+dy))};
  }
  const next=state.current.map(l=>l.id===layer.id?updated:l);
  state.current=next;setLayers(next);setRevision(v=>v+1);
  drawNow();
 };
 const resultInsigniaEnd=()=>{flushTransforms();setRevision(v=>v+1)};
 const easyInsignia=insigniaForLanguage()&&((governmentResult||policeUniform)?governmentInsigniaUi:<section>{[['collar','เข็มปกคอ',collarPins],['chest','เข็มติดอก',chestPins],['ribbon','แพรแถบ',ribbons]].map(([kind,label,options])=><div key={kind}><h3>{label}</h3><div className="easy-rail"><button disabled={blockingAssetBusy||processActive} onClick={()=>selectAsset(kind,null)}>ไม่ติด</button>{options.map(o=><button key={o.id} disabled={blockingAssetBusy||processActive} onClick={()=>selectAsset(kind,o)}><CatalogPreview src={o.previewLeft||o.left||o.src||o.preview} assetKind={kind} assetOption={o}/><small>{o.name}</small></button>)}</div></div>)}</section>);
 const easyHasResult=outputHeads(layers).some(l=>l.kind!=='source-photo');
 const selectEasyPhotoType=mode=>{if(!sourcePhoto||easyHasResult||assetBusy||processActive||!['female','male'].includes(mode))return;trackPhotoType(mode,'select');sourcePhoto.idpromPortraitMode=mode;setPortraitMode(mode);setHairGender(mode);setEasyPhotoTypeSelected(true);setEasyOutfitDraft('');setEasyFaceFinish(mode==='female'?'makeup':'natural');setThaiChoiceFlow(null);setThaiPendingHair(null);setThaiHairFinishChoice(null);sourcePhoto.idpromFemaleEyeStyle=mode==='female'?'makeup':'natural';setPortraitChoiceOpen(false);setFemaleFinishChoiceOpen(false);setProcessHairPending(true);pendingHairProcessRef.current=null;setSelectedHair(firstGenerationHairFor(mode,!englishFlow));setPicker(false);setStatus('เลือกชนิดรูปแล้ว · เลือกชุดและพื้นหลังได้เลย ระบบใช้ทรงผมเริ่มต้นอัตโนมัติ')};
 const selectEasyFaceFinish=style=>{if(!sourcePhoto||hairGender!=='female'||!['natural','makeup','korean-rosy-v1','soft-rosy-v1'].includes(style))return;const selected=style==='natural'?'natural':'makeup';setEasyFaceFinish(selected);if(!easyHasResult)sourcePhoto.idpromFemaleEyeStyle=selected;setThaiPendingHair(null);setThaiHairFinishChoice(null);if(!englishFlow){setThaiChoiceFlow({origin:'finish',step:'hair'});setPicker('hair')}else{setThaiChoiceFlow(null)}setAppearanceError(null);setPortraitProcessError(null);setStatus('');setFemaleFinishChoiceOpen(false)};
 const easyOutfitTemplate=easyOutfitDraft||selectedOutfit(layers);
 const chooseEasyOutfit=option=>{
  if(!ready||assetBusy||processActive||!option?.template||suitQuotaReached(option))return;
  if(suitNeedsPro(option)){setStatus('ชุดนี้ต้องมีสิทธิ์โปร 159 จึงจะเลือกได้');return}
  trackUniformSelection(option,'select','new');
  setEasyOutfitDraft(option.template);
 };
 const processEasyPhoto=(selectedHairId='')=>{
  if(!englishFlow&&hairGender==='female'&&thaiChoiceFlow?.step!=='ready')return;
  const hairId=selectedHairId||firstGenerationHairFor(hairGender,!englishFlow);
  if(hairId&&isPremiumHair(hairId)&&!premiumHairAllowed&&!canRestoreHair(hairId,hairGender,easyFaceFinish)){openDiamondHairOffer(hairId);return}
  if(!sourcePhoto||!easyPhotoTypeSelected){setStatus('กรุณาเลือกชนิดรูปก่อนประมวลผล');return}
  const suit=templates.find(t=>t.template===easyOutfitTemplate);
  if(!suit){setStatus('กรุณาเลือกชุดก่อนสร้างภาพ');return}
  if(suit.cat!=='gown'&&suit.gender&&suit.gender!==hairGender){setStatus('กรุณาเลือกชุด'+(hairGender==='male'?'ผู้ชาย':'ผู้หญิง')+'ให้ตรงกับชนิดรูปก่อนประมวลผล');return}
  void processPhoto({hairId:hairId||'',portraitMode:hairGender,outfitTemplate:suit.template,outfitAiCreate:true,continueWithoutSave:true});
 };
 const easyFinishPending=false;

 const thaiTrialLimitOpen=!englishFlow&&portraitProcessError?.code==='daily_trial_limit';
 const thaiAccountCreditLimitOpen=!englishFlow&&portraitProcessError?.code==='thai_account_ai_exhausted';
 const latestTrialCard=thaiTrialLimitOpen&&latestTrialCardRef.current?.accountScope===accountScope?latestTrialCardRef.current:null;
 const completedTrialPhoto=items=>{
  const [head,...otherHeads]=outputHeads(items);
  return Boolean(!otherHeads.length&&head?.jobId&&head.kind!=='source-photo'&&head.visible!==false&&(head.opacity??1)>0&&(!latestTrialCard||head.jobId===latestTrialCard.jobId));
 };
 const canReceiveTrialPhoto=thaiTrialLimitOpen&&(completedTrialPhoto(layers)||trialCardCanRestore(latestTrialCard,true));
 const openLatestTrialPhoto=()=>{
  if(!ready||processActive||blockingAssetBusy||processRequestRef.current||exportingRef.current)return false;
  flushTransforms();
  let currentPhotoReady=completedTrialPhoto(state.current);
  if(currentPhotoReady&&latestTrialCard)try{assertPortraitExportReady(state.current,assets.current,paintLayers)}
  catch{currentPhotoReady=false}
  return currentPhotoReady||Boolean(latestTrialCard&&restoreTrialCard(latestTrialCard,{allowSourceChange:true}));
 };
 const showTrialLimitOffer=(thaiTrialLimitOpen||thaiAccountCreditLimitOpen)&&Boolean(onRequestUnlock);
 useEffect(()=>{
  if(!showTrialLimitOffer||!ready||assetBusy||processActive||processRequestRef.current||
   hydratingRef.current||exportingRef.current||handledTrialLimitRef.current===portraitProcessError)return;
  handledTrialLimitRef.current=portraitProcessError;
  let photo;
  if(canReceiveTrialPhoto&&openLatestTrialPhoto()){
   try{
    assertPortraitExportReady(state.current,assets.current,paintLayers);
    drawNow();
    const preview=paidWarningPreview();
    if(preview)photo={jobId:outputHeads(state.current)[0].jobId,preview,receive:()=>void exportImage()};
   }catch{}
  }
  setPortraitProcessError(null);
  onRequestUnlock(thaiAccountCreditLimitOpen?{reason:'account-credit-limit'}:{reason:'trial-limit',...photo});
 });

 // The approved Thai journey goes from the finished photo straight to the
 // existing real checkout when payment is needed, not through a premature
 // JPG/PDF size picker. Paid output still uses the existing protected export.
 const receiveSimplePhotoBusy=useRef(false);
 const receiveSimplePhoto=async()=>{
  if(receiveSimplePhotoBusy.current||!ready||processActive||assetBusy||hydratingRef.current)return;
  receiveSimplePhotoBusy.current=true;
  try{
   const heads=outputHeads(state.current);
   if(!heads.length||heads.some(h=>!h.jobId)){setStatus('กรุณาสร้างรูปให้เสร็จก่อนรับรูป');return}
   if(onCheckoutPreview){
    const frame=placementRef.current||{W:1128,H:1536};
    const thumb=Object.assign(document.createElement('canvas'),{width:400,height:Math.round(400*frame.H/frame.W)});
    try{
     paintScene(thumb.getContext('2d'),state.current,assets.current);
     const context=thumb.getContext('2d');
     context.save();context.translate(thumb.width/2,thumb.height/2);context.rotate(-.45);
     context.fillStyle='rgba(255,255,255,.5)';context.textAlign='center';
     context.font='bold '+Math.round(thumb.width*.12)+'px sans-serif';
     context.fillText('IDพร้อม',0,0);context.restore();
     onCheckoutPreview({jobId:heads[0].jobId,preview:thumb.toDataURL('image/jpeg',.84)});
    }finally{thumb.width=1;thumb.height=1}
   }
   // Open the existing JPG/PDF preparation first; its confirm action checks rights.
   await exportImage();
  }catch(error){setStatus(error?.message||'ยังเปิดหน้าเตรียมรูปไม่ได้ กรุณาลองใหม่')}
  finally{receiveSimplePhotoBusy.current=false}
 };
 const visibleCards=trialCards.filter(card=>card.sourcePhoto===sourcePhoto&&card.accountScope===accountScope);
 const trialCardStrip=!englishFlow&&easyHasResult&&!layers.some(l=>l.id===sourceLayerRef.current)
  ?<TrialPhotoCards cards={visibleCards} activeJobId={galleryJobId} disabled={!ready||processActive||assetBusy||trialPhotoSwitchLocked||Boolean(downloadCrop)} onSelect={openTrialCard}/>:null;
 const catalogueHair=hairGender==='male'?maleHair:femaleHair;
 const visibleHairOptions=englishFlow?catalogueHair:[{id:SOURCE_ORIGINAL_HAIR_ID,name:SOURCE_ORIGINAL_HAIR_LABEL,sourceOriginal:true,src:sourcePreview||''},...catalogueHair];
 const easyUi=<>{easyMode?<EasyMode trialCardStrip={trialCardStrip} adjustments={easyAdjust} insignia={easyInsignia} resultInsignia={resultInsigniaUi}
  insigniaHandles={resultInsigniaHandles} onInsigniaStart={resultInsigniaStart} onInsigniaTransform={resultInsigniaTransform} onInsigniaEnd={resultInsigniaEnd}
  governmentResult={governmentResult} renderVersion={revision} canvasRef={canvasRef} resultCanvasSize={resultCanvasSize} sourcePreview={sourcePreview} hasResult={easyHasResult} watermarked={showTrialWatermark} ready={ready} busy={processActive||blockingAssetBusy} processing={easyProcessing} progress={hairPlacementProgress??displayProgress} onCancelProcess={closeProcessing} status={status} gender={hairGender} photoTypeSelected={easyPhotoTypeSelected||easyHasResult} faceFinish={easyFaceFinish} onSelectPhotoType={selectEasyPhotoType} memberMenu={memberMenu} hairs={visibleHairOptions.map(h=>({...h,cached:canRestoreHair(h.id,hairGender,easyFaceFinish),locked:isPremiumHair(h.id)&&!premiumHairAllowed,disabled:!isSourceOrCurrentMaleHair(h.id)&&!isFreeFemaleHair(h.id)&&!canRestoreHair(h.id)&&!paidHairAccess&&(trialHairRemaining<=0||!isTrialHairAllowed(h.id))}))} selectedHair={selectedHair} templates={selectableTemplates.map(t=>({...t,locked:suitNeedsPro(t)}))} backgrounds={backgrounds} currentSuit={easyOutfitTemplate} pendingSuit={suitRequestRef.current?.kind==='suit'?suitRequestRef.current.template:''} suitLoading={suitRequestRef.current?.kind==='suit'&&suitRequestRef.current.phase==='loading'&&!processActive} suitPolicy={suitPolicy} suitChoiceLimit={suitChoiceLimit} currentBackground={layers.find(l=>layerKind(l)==='background')?.assetId} onUpload={requestPhotoUpload} onSourceFile={file=>{void addSourcePhoto(file)}} onHair={englishFlow?(easyHasResult?chooseHair:processEasyPhoto):chooseHair} onGenerateHair={processEasyPhoto} onConfirmHair={confirmThaiHair} choicesReady={hairGender!=='female'||thaiChoiceFlow?.step==='ready'} hairSelectionPending={Boolean(thaiPendingHair&&(!thaiChoiceFlow||thaiChoiceFlow.step==='ready'))} thaiHairConfirmation={!englishFlow} finishChangePending={easyFinishPending} onSuit={chooseEasyOutfit} onBackground={option=>selectAsset('background',option)} onDownload={receiveSimplePhoto} onStudio={()=>{setEasyMode(false);setPicker(false)}} onHome={requestExit}/>:null}</>;
 return <main onPointerDownCapture={e=>{if(!isPrimaryEditingPointer(e)&&!e.target.closest?.('.thai-result-insignia-interaction')){e.preventDefault();e.stopPropagation()}}} onContextMenuCapture={preventEditorControlContextMenu} className={'idstudio'+(!easyMode?' studio-redesign':'')+(touch?' studio-touch':'')} data-suit-pending={Boolean(assetSelection)} data-more={touchMore} data-tools-open={!touch||toolRailOpen} data-left-collapsed={!touch&&leftPanelCollapsed} data-right-collapsed={!touch&&rightPanelCollapsed}>{downloadCrop&&createPortal(<EnglishDownload blob={downloadCrop.blob} value={downloadCrop.choice} pixelScale={2} watermarked={showTrialWatermark} autoSubmitKey={downloadCrop.automaticId} onAutomaticFailure={async()=>{if(await onRecoverPaidOutput?.(downloadUnlockSignal)){pendingDownloadChoiceRef.current=null;setDownloadCrop(null);setSavePopup(null)}}} onAuthorize={authorizeDownloadCrop} onPrepareSource={prepareAuthorizedDownloadSource} onChange={choice=>{pendingDownloadChoiceRef.current=rememberDownloadChoice(choice,outputHeads(state.current).map(l=>l.jobId))}} onClose={()=>setDownloadCrop(null)} onDownload={(file,choice)=>finishDownloadCrop(choice,file)}/>,document.body)}{englishFlow&&englishStep&&sourcePhoto&&createPortal(<EnglishPortraitFlow key={englishStep+':'+selectedHair} step={englishStep} photo={sourcePreview} templates={selectableTemplates} currentSuit={currentSuit} initialHair={selectedHair} initialFinish={easyFaceFinish} draft={englishDraft} onDraftChange={setEnglishDraft} hairs={{female:femaleHair.map(h=>({...h,disabled:isFreeFemaleHair(h.id)||(!paidHairAccess&&(trialHairRemaining<=0||!isTrialHairAllowed(h.id)))})),male:maleHair}} busy={processActive||blockingAssetBusy||!ready} allowHairChoice={false} initialGender={englishFlow?(sourcePhoto?.idpromPortraitMode||portraitMode||hairGender):undefined} onBack={()=>{setEnglishHairFocus(false);setEnglishStep(englishStep==='choose'?'setup':'choose')}} onManual={openEnglishManual} onCreate={createEnglishPortrait} onChangePhoto={requestPhotoUpload} onDismiss={dismissEnglishSetup} focusHair={englishHairFocus}/>,document.body)}{easyUi}{sourceWarning&&<PaidWorkWarning kind="replace" preview={sourceWarning.preview} busy={processActive||blockingAssetBusy} onClose={()=>setSourceWarning(null)} onDownload={()=>{const warning=sourceWarning;setSourceWarning(null);if(warningIsCurrent(warning))void exportImage()}} onProceed={confirmSourceReplacement}/>}{processReceipt&&!easyMode&&!englishFlow&&createPortal(<ProcessResultNotice notice={processReceipt} remaining={processReceipt.remaining} onClose={()=>setProcessReceipt(null)} onDownload={()=>{const trial=processReceipt.kind==='trial';setProcessReceipt(null);if(trial)onRequestUnlock?.();else void exportImage()}} />,document.body)}{backgroundColorOpen&&createPortal(<StudioBackgroundColor initialColor={(()=>{const id=state.current.find(l=>layerKind(l)==='background')?.assetId||'';return /^custom-color-[a-f\d]{6}$/i.test(id)?'#'+id.slice(-6):'#FFFFFF'})()} onPreview={previewBackgroundColor} onApply={applyBackgroundColor} onCancel={cancelBackgroundColor}/>,document.body)}{touch?<header inert={easyMode} className="studio-touch-header"><button aria-label="กลับหน้าหลัก" disabled={!ready||blockingAssetBusy||processActive||accountSaveNotice?.state==='saving'} onClick={requestExit}>‹</button><strong>IDพร้อม <em>Studio</em></strong><div className="studio-touch-header-actions">{onProcessPhoto&&<button type="button" className={'studio-header-upload'+(!sourcePhoto?' studio-header-upload-start':'')} aria-label={sourcePhoto?'เปลี่ยนรูป':'เพิ่มรูป'} title={sourcePhoto?'เปลี่ยนรูป':'เพิ่มรูป'} disabled={!ready||processActive||blockingAssetBusy} onClick={requestPhotoUpload}><svg className="studio-header-upload-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg><span>{sourcePhoto?'เปลี่ยนรูป':'เพิ่มรูป'}</span></button>}{!easyMode&&memberMenu}<StudioMobileFileMenu sharedAccount={Boolean(memberMenu)} onPurchased={onPurchased} onEasyMode={!easyMode?()=>{if(brushSession.current){setStatus('กรุณาจบการใช้แปรงก่อนเปลี่ยนโหมด');return}setComparing(false);setPicker(false);setEasyMode(true)}:undefined} onRights={onOpenRights||onRequestUnlock} onLogout={requestLogout} disabled={!ready||blockingAssetBusy||processActive} onSave={onSaveWork?save:undefined} onOpen={()=>fileRef.current.click()} onWorks={onOpenSavedWorks} onExport={exportImage}/></div></header>:<header inert={easyMode} className="studio-design-header"><div className="studio-design-brand"><img src="/assets/id-phrom-favicon.png?v=291" alt=""/><strong>IDพร้อม <em>Studio</em></strong></div><button type="button" className="studio-design-easy" disabled={processActive||blockingAssetBusy} onClick={()=>{if(brushSession.current){setStatus('กรุณาจบการใช้แปรงก่อนเปลี่ยนโหมด');return}setComparing(false);setPicker(false);setEasyMode(true)}}>โหมดง่าย</button><span className="studio-design-document">รูปติดบัตร · มาตรฐาน</span><div className="studio-design-history" aria-label="ประวัติการแก้ไข"><button className="studio-rail-history" disabled={!ready||blockingAssetBusy||processActive} onClick={()=>history(true)} aria-label="ย้อนกลับ"><b><StudioHistoryIcon/></b><span>ย้อนกลับ</span></button><button className="studio-rail-history" disabled={!ready||blockingAssetBusy||processActive} onClick={()=>history(false)} aria-label="ทำซ้ำ"><b><StudioHistoryIcon redo/></b><span>ทำซ้ำ</span></button></div><div className="studio-design-file-actions">{!easyMode&&memberMenu}<StudioFileActions sharedAccount={Boolean(memberMenu)} onPurchased={onPurchased} onRights={onOpenRights||onRequestUnlock} onLogout={requestLogout} disabled={!ready||blockingAssetBusy||processActive} onSave={onSaveWork?save:undefined} onOpen={()=>fileRef.current.click()} onWorks={onOpenSavedWorks} onExport={exportImage}/></div></header>}{touch&&processActive&&<div className="studio-header-process-progress"><progress aria-label="ความคืบหน้าประมวลผล" max="100" value={displayProgress}/></div>}{pendingStudioSource&&createPortal(<div role="presentation" style={{position:'fixed',inset:0,zIndex:2147483000,background:'rgba(20,14,38,.52)',backdropFilter:'blur(3px)',display:'grid',placeItems:'center',padding:20}}><section role="dialog" aria-modal="true" aria-label={englishFlow?'Select photo type':'เลือกประเภทภาพ'} style={{background:'#fff',color:'#241b35',borderRadius:20,padding:24,width:'min(100%,380px)',boxSizing:'border-box',textAlign:'center',fontFamily:'inherit',boxShadow:'0 20px 64px rgba(30,15,60,.20)'}}><h2 style={{margin:'0 0 6px',fontSize:20,fontWeight:700,lineHeight:1.5}}>{englishFlow?'Select photo type':'เลือกประเภทภาพ'}</h2><p style={{margin:0,fontSize:14,color:'#71677f',lineHeight:1.6}}>{englishFlow?'Choose before checking your photo.':'เลือกหญิงหรือชายก่อนตรวจสอบรูป'}</p><div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:12,margin:'22px 0 14px'}}>{[['female',englishFlow?'Female':'หญิง'],['male',englishFlow?'Male':'ชาย']].map(([mode,label])=><button type="button" key={mode} style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:8,minHeight:100,padding:14,border:'1px solid #ddd0fa',borderRadius:14,background:'#f7f3ff',color:'#7139d5',fontFamily:'inherit',fontSize:15,fontWeight:600,cursor:'pointer'}} onClick={()=>{const pending=pendingStudioSource;setPendingStudioSource(null);if(warningIsCurrent(pending.scope))void addSourcePhoto(pending.file,{confirmed:pending.confirmed,selectedMode:mode})}}><svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{mode==='female'?<><circle cx="12" cy="8" r="5"/><path d="M12 13v9M8 18h8"/></>:<><circle cx="9" cy="15" r="5"/><path d="m13 11 8-8M15 3h6v6"/></>}</svg>{label}</button>)}</div><button type="button" style={{background:'transparent',border:0,color:'#71677f',fontFamily:'inherit',fontSize:14,padding:'10px 20px',cursor:'pointer'}} onClick={()=>setPendingStudioSource(null)}>{englishFlow?'Cancel':'ยกเลิก'}</button></section></div>,document.body)}<input hidden ref={photoInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif" onCancel={()=>{sourceInputConsent.current=null}} onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file)addSourcePhoto(file);else sourceInputConsent.current=null}}/><input hidden ref={fileRef} type="file" accept=".idstudio,.json" onChange={load}/><fieldset inert={easyMode} className="studio-operation-lock" disabled={processActive}><div className="studio-body"><nav ref={touchToolsMenuRef} id="studio-tool-rail" className={"studio-tools"+(touch?" studio-mobile-tool-menu":"")} hidden={touch&&!touchToolsOpen} aria-label="เครื่องมือ Studio">{[['move','↗','ย้าย'],['warp','≈','บิดรูป'],['erase','◩','ยางลบ'],['paint','✎','บรัชระบายสี'],['restore','◒','คืนขอบ']].map(([id,icon,name])=><React.Fragment key={id}><button aria-label={name} disabled={touch&&(!ready||blockingAssetBusy||processActive||comparing)} className={tool===id?'active':''} onClick={()=>selectEditorTool(id)}><b><StudioToolIcon kind={id}/></b><span>{name}</span></button>{!touch&&id==='move'&&<button type="button" aria-label="ปรับคอเสื้อ" title="ปรับคอเสื้อ" aria-pressed={tool==='neck'} disabled={!ready||blockingAssetBusy||processActive||comparing} className={tool==='neck'?'active':''} onClick={()=>{setRightPanelCollapsed(false);setInspectorSection('properties');setPicker(false);selectEditorTool('neck')}}><b><StudioToolIcon kind="neck"/></b><span>ปรับคอเสื้อ</span></button>}</React.Fragment>)}{touch&&<><button className="studio-rail-history" disabled={!ready||blockingAssetBusy||processActive} onClick={()=>history(true)} aria-label="ย้อนกลับ"><b><StudioToolIcon kind="undo"/></b><span>ย้อนกลับ</span></button><button className="studio-rail-history" disabled={!ready||blockingAssetBusy||processActive} onClick={()=>history(false)} aria-label="ทำซ้ำ"><b><StudioToolIcon kind="redo"/></b><span>ทำซ้ำ</span></button><button aria-label="เลื่อนภาพ" title="เลื่อนภาพ" aria-pressed={tool==='pan'} disabled={!ready||blockingAssetBusy||processActive||comparing} className={tool==='pan'?'active':''} onClick={()=>{if(touch){setTouchToolsOpen(false);if(chooseCanvasTool('pan'))return;}setTool('pan');setCursor(null);setLayerGuide(false);setPicker(false);setTouchLayersOpen(false);if(touch){setToolRailOpen(true);setTouchOpen(false);setTouchMore('tool')}}}><b><StudioToolIcon kind="pan"/></b><span>เลื่อนภาพ</span></button></>}{!touch&&<><button aria-label="เลื่อนภาพ" title="เลื่อนภาพ" aria-pressed={tool==='pan'} disabled={!ready||blockingAssetBusy||processActive||comparing} className={tool==='pan'?'active':''} onClick={()=>{setTool('pan');setCursor(null);setLayerGuide(false);setPicker(false);setTouchLayersOpen(false);if(touch){setToolRailOpen(true);setTouchOpen(false);setTouchMore('tool')}}}><b><StudioToolIcon kind="pan"/></b><span>เลื่อนภาพ</span></button></>}</nav>{touch&&touchLayersOpen&&<section className="studio-touch-layer-picker" aria-label="เลือกเลเยอร์"><button className="studio-layer-none" aria-label="ไม่เลือกเลเยอร์" aria-pressed={!selected} onClick={()=>choosePart(null)}><StudioToolIcon kind="none"/><span>ไม่เลือก</span></button>{layerControls}<div className="studio-layer-actions"><button disabled={!current||!ready||blockingAssetBusy} onClick={()=>reorder(1)} aria-label="ขึ้น" title="ขึ้น"><StudioToolIcon kind="layer-up"/></button><button disabled={!current||!ready||blockingAssetBusy} onClick={()=>reorder(-1)} aria-label="ลง" title="ลง"><StudioToolIcon kind="layer-down"/></button><button disabled={!current||!ready||layers.length>=20} onClick={duplicate} aria-label="คัดลอก" title="คัดลอก"><StudioToolIcon kind="layer-copy"/></button></div></section>}<section className="studio-workspace">{!touch&&<><button type="button" className="studio-design-panel-toggle studio-design-panel-toggle-left" aria-label={leftPanelCollapsed?'ขยายแผงตัวเลือก':'ยุบแผงตัวเลือก'} title={leftPanelCollapsed?'ขยายแผงตัวเลือก':'ยุบแผงตัวเลือก'} aria-expanded={!leftPanelCollapsed} aria-controls="studio-design-library" onClick={()=>setLeftPanelCollapsed(v=>!v)}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={leftPanelCollapsed?'m9 6 6 6-6 6':'m15 6-6 6 6 6'}/></svg></button><button type="button" className="studio-design-panel-toggle studio-design-panel-toggle-right" aria-label={rightPanelCollapsed?'ขยายแผงเลเยอร์':'ยุบแผงเลเยอร์'} title={rightPanelCollapsed?'ขยายแผงเลเยอร์':'ยุบแผงเลเยอร์'} aria-expanded={!rightPanelCollapsed} aria-controls="studio-design-inspector" onClick={()=>setRightPanelCollapsed(v=>!v)}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={rightPanelCollapsed?'m15 6-6 6 6 6':'m9 6 6 6-6 6'}/></svg></button></>}{touch&&<div className="studio-touch-floating-actions" role="toolbar" aria-label="เครื่องมือและประวัติ"><div className="studio-touch-action-group" role="group" aria-label="เครื่องมือปรับภาพ"><button ref={touchToolsButtonRef} type="button" className="studio-floating-history studio-floating-tools" aria-label={touchToolsOpen?'ปิดเครื่องมือ':'เปิดเครื่องมือ'} title="เครื่องมือ" aria-expanded={touchToolsOpen} aria-controls="studio-tool-rail" disabled={!ready||blockingAssetBusy||processActive} onClick={toggleTouchTools}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 5h10.5M18.5 5H21M3 12h2.5M10.5 12H21M3 19h10.5M18.5 19H21"/><circle cx="16" cy="5" r="2.5"/><circle cx="8" cy="12" r="2.5"/><circle cx="16" cy="19" r="2.5"/></svg></button>{(()=>{const id=tool==='transform'?'move':tool,name={move:'ย้าย',neck:'ปรับคอเสื้อ',warp:'บิดรูป',erase:'ยางลบ',paint:'บรัชระบายสี',restore:'คืนขอบ',pan:'เลื่อนภาพ'}[id];return name&&<button type="button" className="studio-floating-history active" aria-label={'เครื่องมือที่เลือก: '+name} title={'เครื่องมือที่เลือก: '+name} aria-pressed="true" disabled={!ready||blockingAssetBusy||processActive||comparing} onClick={reopenCurrentToolAdjust}><StudioToolIcon kind={id}/></button>})()}</div><div className="studio-touch-history" role="group" aria-label="ประวัติการแก้ไข"><button className="studio-floating-history" aria-label="ย้อนกลับ" disabled={!ready||blockingAssetBusy||processActive} onClick={()=>history(true)}><StudioToolIcon kind="undo"/></button><button className="studio-floating-history" aria-label="ทำซ้ำ" disabled={!ready||blockingAssetBusy||processActive} onClick={()=>history(false)}><StudioToolIcon kind="redo"/></button></div><div className="studio-touch-action-group studio-touch-view-actions" role="group" aria-label="มุมมองภาพ"><button className="studio-floating-history studio-floating-layers" aria-label={touchLayersOpen?'ซ่อนเลเยอร์':'เลือกเลเยอร์'} aria-expanded={touchLayersOpen} disabled={!ready||blockingAssetBusy||processActive} onClick={()=>{setTouchToolsOpen(false);setTouchLayersOpen(v=>!v);setTouchOpen(false);setTouchMore(false);setPicker(false)}}><StudioToolIcon kind="layers"/></button><button className={'studio-floating-history'+(comparing?' active':'')} aria-label="ก่อน/หลัง" title={comparing?'กำลังดูภาพก่อนปรับ · กดเพื่อดูภาพหลังปรับ':'เปรียบเทียบภาพก่อน–หลัง'} aria-pressed={comparing} disabled={!ready||!compareReady||blockingAssetBusy||processActive} onClick={()=>setComparing(v=>!v)}><StudioToolIcon kind="compare"/></button></div></div>}<div ref={stageRef} className="studio-stage" onContextMenu={e=>e.preventDefault()} onDragStart={e=>e.preventDefault()} onPointerDown={e=>{if(!isPrimaryEditingPointer(e))return;updateCursor(e);down(e)}} onPointerMove={move} onPointerLeave={()=>{brushPreviewActive.current=false;setCursor(null)}} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end} onWheel={e=>queueView(v=>({...v,zoom:Math.max(.3,Math.min(5,v.zoom*(e.deltaY<0?1.1:.9)))}))}><canvas ref={resultCanvasSize?null:canvasRef} width={previewSize?.width??(englishFlow?1824:(placementRef.current?.W||1128)*2)} height={previewSize?.height??(englishFlow?2432:(placementRef.current?.H||1536)*2)} style={{aspectRatio:previewSize?`${W}/${H}`:`${placementRef.current?.W||1128}/${placementRef.current?.H||1536}`,transform:`translate(${view.x}px,${view.y}px) scale(${view.zoom})`}}/>{englishFlow&&englishInlineAi&&englishInlineAi.choiceStep==='ready'&&Boolean(englishInlineAi.outfit)&&!processActive&&!englishStep&&<EnglishPhotoActions stageRef={stageRef} canvasRef={canvasRef} drawerRef={pickerDrawerRef} toolbarRef={touchToolsMenuRef} viewKey={view.x+':'+view.y+':'+view.zoom} busy={blockingAssetBusy||processActive} disabled={!ready} onCreate={()=>void createEnglishPortrait({...englishInlineAi,keepCurrentHair:!englishInlineAi.hair}).catch(e=>appearanceFailure('hair',e.message))} onCancel={()=>setEnglishInlineAi(null)}/>}{!englishFlow&&!easyMode&&thaiPendingHair&&(!thaiChoiceFlow||thaiChoiceFlow.step==='ready')&&Boolean(thaiHairNeedsOutfit||thaiOutfitAiDraft?.outfit||currentSuit||paidReplacementOutfit()||(hairGender==='male'&&hairOutfitReference(layers.find(l=>layerKind(l)==='head'))))&&sourcePhoto&&!processActive&&<EnglishPhotoActions stageRef={stageRef} canvasRef={canvasRef} drawerRef={pickerDrawerRef} toolbarRef={touchToolsMenuRef} viewKey={view.x+':'+view.y+':'+view.zoom} busy={assetBusy||processActive} disabled={!ready} createLabel={assetBusy?'กำลังเตรียมภาพ…':'ตกลง'} cancelLabel="ยกเลิก" message={thaiHairNeedsOutfit?'กรุณาเลือกชุด แล้วเลือกใส่ชุดอัตโนมัติ':''} groupLabel={thaiOutfitAiDraft?'ยืนยันสร้างภาพชุดที่เลือกด้วย AI':'สร้างภาพจากรูปต้นฉบับตามทรงผมและเมคอัพที่เลือก'} onCreate={thaiHairNeedsOutfit?acknowledgeThaiHairFirst:thaiOutfitAiDraft?()=>{void confirmThaiOutfitAi()}:confirmThaiHair} onCancel={()=>{setThaiOutfitAiDraft(null);cancelThaiHair()}}/>}{!easyMode&&!englishFlow&&(hairPlacementProgress!==null||(processActive&&(processProgress.cancelling===true||!isProcessCancelled()||makeupBusy)&&(!makeupBusy||!makeupCancelled)))&&<StudioImageProcessing stageRef={stageRef} canvasRef={canvasRef} viewKey={view.x+':'+view.y+':'+view.zoom} progress={hairPlacementProgress??displayProgress} title={hairPlacementProgress!==null?(hairPlacementProgress>=100?'วางทรงผมแล้ว':'กำลังจัดวางทรงผม…'):processProgress.cancelling===true?'กำลังยกเลิกการประมวลผล…':Number(displayProgress)>=100?'ภาพพร้อมแล้ว':PHOTO_EDITING_TITLE} description={hairPlacementProgress!==null?(hairPlacementProgress>=100?'':'กำลังจัดวางทรงผม'):Number(displayProgress)>=100?'':processProgress.cancelling===true?'กำลังยกเลิก…':photoEditingStage(displayProgress)} onCancel={hairPlacementProgress===null&&processActive&&Number(displayProgress)<100&&!processProgress.cancelling?()=>{void closeProcessing()}:undefined} cancelDisabled={processProgress.cancelling===true}/>} {englishFlow&&!easyMode&&(processActive||hairPlacementProgress!==null)&&(!(makeupBusy)||!makeupCancelled)&&<div className="english-stage-progress" role="status" aria-live="polite" aria-busy={Number(hairPlacementProgress??displayProgress)<100} onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onWheel={e=>e.stopPropagation()}><ProcessingIndicator value={hairPlacementProgress??displayProgress}/><div className="english-stage-progress-heading"><strong>{processProgress.cancelling?'Cancelling':hairPlacementProgress!==null?'Positioning hair':Number(displayProgress)>=100?'Photo ready':'Editing photo'}</strong></div><div className="english-stage-progress-footer"><span>{processProgress.cancelling?'Cancelling…':hairPlacementProgress!==null?(hairPlacementProgress>=100?'Ready':'Aligning hairstyle'):Number(displayProgress)>=100?'Ready':makeupBusy?'Applying makeup':Number(displayProgress)>=85?'Refining image':Number(displayProgress)>=31?'Composing image':'Preparing image'}</span>{processActive&&Number(displayProgress)<100&&!processProgress.cancelling&&<a href="#cancel-edit" role="button" onClick={e=>{e.preventDefault();e.stopPropagation();void closeProcessing()}} onKeyDown={e=>{if(e.key===' '){e.preventDefault();e.stopPropagation();void closeProcessing()}}}>Cancel</a>}</div></div>}{(['move','transform'].includes(tool))&&<svg ref={outlineRef} className="studio-selection-outline" viewBox="0 0 900 1200" aria-hidden={!['move','transform'].includes(tool)}><g transform={current?`translate(${450+current.x} ${600+current.y}) rotate(${current.rotation}) scale(${layerAxes(current).x} ${layerAxes(current).y}) translate(-450 -600)`:''}>{selectionBoxes.map((b,i)=><rect className="studio-shape-body" style={{pointerEvents:'none'}} key={i} x={b.x-5} y={b.y-5} width={b.w+10} height={b.h+10} rx="8" vectorEffect="non-scaling-stroke"/>)}{['move','transform'].includes(tool)&&current&&!current.locked&&selectionBoxes.map((b,i)=>{const k=Math.max(.03,outlineRatio*current.scale),pad=current.collarParts?24/k:5,ry=b.y-pad-48/k;return <g key={'handles'+i}><path d={`M${b.x+b.w/2} ${b.y-5}V${ry}`} vectorEffect="non-scaling-stroke"/>{[[b.x-pad,b.y-pad],[b.x+b.w+pad,b.y-pad],[b.x+b.w+pad,b.y+b.h+pad],[b.x-pad,b.y+b.h+pad],[b.x+b.w/2,ry]].map(([x,y],j)=><g key={j}><circle className="studio-shape-grip" role="button" tabIndex="0" aria-label={j===4?'หมุนเลเยอร์':'ปรับขนาดมุม '+(j+1)} cx={x} cy={y} r={(current.collarParts?12:16)/k} onPointerDown={e=>startShape(e,j===4?'shape-rotate':'shape-scale')} onKeyDown={e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const n=['ArrowRight','ArrowUp'].includes(e.key)?1:-1;if(singleCollarSide){const v=collarControlValues(current,singleCollarSide);change(collarControlPatch(current,singleCollarSide,j===4?'rotation':'scale',j===4?v.rotation+n:v.scale+n));return}change(j===4?{rotation:Math.max(-180,Math.min(180,current.rotation+n))}:{scale:Math.max(.1,Math.min(3,current.scale+n*.01))})}}/><circle className="studio-shape-dot" cx={x} cy={y} r={6/k} vectorEffect="non-scaling-stroke"/></g>)}{!singleCollarSide&&(englishFlow||layerKind(current)!=='suit')&&[[b.x+b.w/2,b.y-pad,'y','top','บีบด้านบน'],[b.x-pad,b.y+b.h/2,'x','left','บีบด้านซ้าย'],[b.x+b.w+pad,b.y+b.h/2,'x','right','บีบด้านขวา']].map(([x,y,axis,side,label])=><g key={side}><circle className="studio-shape-grip" role="button" tabIndex="0" aria-label={label} cx={x} cy={y} r={16/k} onPointerDown={e=>startShape(e,'shape-squeeze-'+axis,b,side)} onKeyDown={e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const key=axis==='x'?'squeezeX':'squeezeY',n=['ArrowRight','ArrowUp'].includes(e.key)?1:-1;change(squeezeTransform(current,b,axis,(current[key]??1)+n*.01,side))}}/><circle className="studio-shape-dot" cx={x} cy={y} r={6/k} vectorEffect="non-scaling-stroke"/></g>)}</g>})}</g></svg>}{brushTool&&!comparing&&cursor&&<div ref={cursorRef} aria-label="พื้นที่แปรง" className="studio-warp-cursor" style={{left:cursor.x,top:cursor.y,width:cursor.size,height:cursor.size}}/>}{showTrialWatermark&&!easyMode&&watermarkRect&&<PreviewWatermark ref={watermarkRef} className="studio-trial-watermark" style={watermarkRect} aria-hidden="true"/>}</div>{!easyMode&&trialCardStrip}<footer className="studio-design-zoom">{!touch&&<button type="button" aria-label="ย่อมุมมอง" disabled={processActive} onClick={()=>queueView({...view,zoom:Math.max(.3,view.zoom-.1)})}>−</button>}<button aria-label="รีเซ็ตมุมมอง" onClick={()=>queueView({zoom:1,x:0,y:0})}>{Math.round(view.zoom*100)}%{touch&&' · รีเซ็ตมุมมอง'}</button>{!touch&&<><button type="button" aria-label="ขยายมุมมอง" disabled={processActive} onClick={()=>queueView({...view,zoom:Math.min(5,view.zoom+.1)})}>+</button><button type="button" className="studio-design-fit" aria-label="แสดงภาพพอดีหน้าจอ" onClick={()=>queueView({zoom:1,x:0,y:0})}><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/></svg></button><button aria-label="ก่อน/หลัง" title={comparing?'กำลังดูภาพก่อนปรับ · กดเพื่อดูภาพหลังปรับ':'เปรียบเทียบภาพก่อน–หลัง'} aria-pressed={comparing} disabled={!ready||!compareReady} className={'studio-design-compare'+(comparing?' active':'')} onClick={()=>setComparing(v=>!v)}><StudioToolIcon kind="compare"/></button></>}</footer></section><div className="studio-side-panels">{touch&&touchMore&&<><button className="studio-change-tools" onClick={()=>{setTouchToolsOpen(true);setToolRailOpen(true);setTouchOpen(false);setTouchMore(false)}}>เปลี่ยนเครื่องมือ</button><button className="studio-touch-panel-close" aria-label="ปิดแผงเครื่องมือ" onClick={()=>{setTouchMore(false);setTouchOpen(false);setToolRailOpen(true)}}><span aria-hidden="true">⌄</span></button></>}<aside id="studio-design-inspector" className="studio-panel studio-adjustment" aria-label="ปรับภาพ" inert={Boolean(assetSelection)||(!touch&&rightPanelCollapsed)} aria-hidden={!touch&&rightPanelCollapsed?true:undefined}>{!englishFlow&&<h2 className="studio-section-title">ปรับภาพ</h2>}{!touch&&<nav className="studio-design-inspector-tabs" aria-label="แผงปรับแต่ง">{[['layers','เลเยอร์'],['properties','คุณสมบัติ']].map(([id,label])=><button key={id} type="button" className={inspectorSection===id?'active':''} aria-pressed={inspectorSection===id} onClick={e=>{setInspectorSection(id);const panel=e.currentTarget.closest('aside');if(desktopCollar)panel.scrollTo({top:0});else panel.querySelector(id==='layers'?'.studio-design-layer-section':'.studio-adjust-scroll')?.scrollIntoView({block:'start',behavior:'smooth'})}}>{label}</button>)}</nav>}{touch&&photoControls}{touch?adjustmentControls:<>{(!desktopCollar||inspectorSection==='layers')&&<div className="studio-design-layer-section">{desktopLayerControls}</div>}{(!desktopCollar||inspectorSection==='properties')&&<div className="studio-adjust-scroll" aria-label="เครื่องมือปรับแต่ง">{adjustmentControls}</div>}</>}</aside></div></div>{touch&&touchOpen&&['move','transform'].includes(tool)&&!picker&&!touchMore&&<TouchAdjust extraControls={headBalanceControl} onChooseTool={()=>{setTouchToolsOpen(true);setToolRailOpen(true);setTouchOpen(false);setTouchMore(false)}} current={current} open={touchOpen} setOpen={v=>{setTouchOpen(v);if(!v)setToolRailOpen(true)}} tab={touchTab} setTab={setTouchTab} side={touchSide} setSide={setTouchSide} change={change} remember={remember} disabled={!ready||blockingAssetBusy||processActive||comparing} warped={Boolean(assets.current.get(current?.id)?.warped)} more={touchMore} setMore={setTouchMore}/>}<div className="studio-floating-picker"><div id="studio-design-library" className="studio-design-library" inert={!touch&&leftPanelCollapsed} aria-hidden={!touch&&leftPanelCollapsed?true:undefined}>{!touch&&photoControls}<div className="studio-design-library-options">{visiblePicker&&<section ref={pickerDrawerRef} className="studio-picker-drawer" aria-label="ตัวเลือกองค์ประกอบ" onPointerDownCapture={startPickerSwipe} onPointerMoveCapture={movePickerSwipe} onPointerUpCapture={endPickerSwipe} onPointerCancelCapture={endPickerSwipe} onClickCapture={e=>{if(Date.now()<pickerSuppressClickRef.current){e.preventDefault();e.stopPropagation()}}}><section className="studio-catalog">{!touch&&studioNameplateForm}{policeStudioInsignia&&governmentInsigniaUi}{appearanceError?.kind===visiblePicker&&<p role="alert" style={{display:'block',color:'#ffc5c5',fontSize:13,margin:'0 0 8px'}}>{appearanceError.message}</p>}{visiblePicker&&visiblePicker!=='hair'&&visiblePicker!=='makeup'&&!policeStudioInsignia&&<>{visiblePicker==='suit'&&touch&&!englishFlow&&suitCategoryTabs}{visiblePicker==='suit'&&<label className="uniform-search-field"><input type="search" value={suitSearch} onChange={e=>setSuitSearch(e.target.value)} placeholder={englishFlow?'Search':'ค้นหาตามชื่อชุดหรือสถาบัน'} aria-label={englishFlow?'Search':'ค้นหาชุด'}/></label>}{visiblePicker==='suit'&&!catalogOptions.some(o=>(assetGroup==='all'||o.group===assetGroup)&&uniformMatchesSearch(o,suitSearch))&&<p role="status">ไม่พบชุดที่ตรงกับคำค้น</p>}<div className="studio-choice-rail-wrap"><button className="studio-rail-arrow" aria-label="เลื่อนตัวเลือกไปทางซ้าย" onClick={()=>scrollCatalog(-1)}>‹</button><div ref={catalogRailRef} className="studio-catalog-grid" onScroll={e=>{if(visiblePicker==='suit')suitRailPositions.current[assetGroup]=e.currentTarget.scrollLeft}} id={visiblePicker==='suit'?'studio-suit-choices':undefined} role={visiblePicker==='suit'?'tabpanel':undefined} aria-labelledby={visiblePicker==='suit'?'studio-suit-tab-'+['all',...groups].indexOf(assetGroup):undefined}><button className="studio-none-choice" aria-label={'ไม่เลือก'+ASSET_NAMES[visiblePicker]} disabled={blockingAssetBusy||!ready} aria-busy={assetSelection?.kind===visiblePicker&&assetSelection.id===null} onClick={()=>selectAsset(visiblePicker,null)}><span><StudioToolIcon kind="none"/></span><small>{['suit','background'].includes(visiblePicker)?'ไม่เลือก':'ไม่ติด'}{ASSET_NAMES[visiblePicker]}</small></button>{catalogOptions.filter(o=>visiblePicker!=='suit'||((assetGroup==='all'||o.group===assetGroup)&&uniformMatchesSearch(o,suitSearch))).map((o,i)=>{const card=<button key={o.id||i} aria-label={'เลือก'+ASSET_NAMES[visiblePicker]+' '+(o.name||o.title||o.id)} aria-busy={assetSelection?.kind===visiblePicker&&assetSelection.id===(o.id||o.template)} className={(assetSelection?.kind===visiblePicker?assetSelection.id===(o.id||o.template):(layers.find(l=>layerKind(l)===visiblePicker)?.assetId===o.id||(visiblePicker==='suit'&&layers.find(l=>layerKind(l)==='suit')?.templatePath===o.template)))?'active':''} disabled={blockingAssetBusy||!ready||(visiblePicker==='suit'&&suitQuotaReached(o))} title={visiblePicker==='suit'&&suitQuotaReached(o)?`เลือกชุดครบ ${suitChoiceLimit} ชุดแล้ว`:undefined} onPointerEnter={e=>{if(e.pointerType!=='touch')warmCatalogChoice(visiblePicker,o)}} onFocus={()=>warmCatalogChoice(visiblePicker,o)} onPointerDown={()=>{if(visiblePicker==='suit')void warmSuitPreview(o.template).catch(()=>{})}} onClick={e=>{if(visiblePicker==='suit')rememberSuitPreview(o.template,e.currentTarget.querySelector('img'));void selectAsset(visiblePicker,o,{manualOverride:visiblePicker==='suit'&&!englishFlow})}}><span style={visiblePicker==='suit'&&isJobOutfit(o)?{position:'relative'}:undefined}>{visiblePicker==='collar'?<><CatalogPreview src={o.previewLeft||o.left} eager={i<4} assetKind={visiblePicker} assetOption={o}/>{touch&&<CatalogPreview src={o.previewRight||o.right} eager={i<4} assetKind={visiblePicker} assetOption={o}/>}</>:<CatalogPreview src={o.preview||o.src||o.template} eager={i<4} suitTemplate={visiblePicker==='suit'?o.template:null} assetKind={visiblePicker} assetOption={o}/>} </span>{(visiblePicker!=='suit'||!isJobOutfit(o))&&<small>{o.name||o.title||o.id}</small>}</button>;return visiblePicker==='suit'?<div key={o.id||i} className="english-outfit-card">{card}<button type="button" className="english-outfit-ai" title={basicFreeHairOnly?THAI_BASIC_AI_MESSAGE:undefined} aria-label={(englishFlow?'Edit with AI ':'ใส่ชุดด้วย AI ')+(o.name||o.title||o.id)} disabled={basicFreeHairOnly||(workEditExhausted&&workEditBalance?.key!=='account')||blockingAssetBusy||processActive||!ready} onClick={()=>englishFlow?startOutfitAi(o):createThaiOutfitAi(o)}>{suitNeedsPro(o)?'◆ สมัครโปร':englishFlow?'Edit with AI':'ใส่ชุดอัตโนมัติ'}</button></div>:card})}{visiblePicker==='background'&&<button type="button" aria-label="เลือกสีพื้นหลังเอง" disabled={blockingAssetBusy||!ready||processActive||comparing} onClick={openBackgroundColor}><span style={{background:'conic-gradient(red,yellow,lime,cyan,blue,magenta,red)',borderRadius:8}}/><small>เลือกสีเอง</small></button>}</div><button className="studio-rail-arrow" aria-label="เลื่อนตัวเลือกไปทางขวา" onClick={()=>scrollCatalog(1)}>›</button></div></>}{touch&&studioNameplateForm}{visiblePicker==='makeup'&&<MakeupPanel portraitFinish={portraitFinishChoice(makeupHead?.femaleEyeStyle,makeupHead?.initialFemaleEyeStyle,sourcePhoto?.idpromFemaleEyeStyle)} onPortraitFinishSelect={selectPortraitFinish} hasAiPair={hasPairedPortraitFinish(makeupHead)} canSelectPortraitFinish={false} lookId={makeupStyles.look||null} intensity={makeupIntensity} onSelect={applyMakeup} onIntensityChange={previewMakeupIntensity} onIntensityCommit={applyMakeupIntensity} canAdjustIntensity={Boolean(makeupHead?.makeupStyles?.look&&makeupHead?.makeupBaseSource&&(!makeupHead?.mask||makeupHead?.youcamNativeHead)&&!makeupHead?.warpSource&&!makeupHead?.eraseRestoreSource)} onRestore={restoreMakeup} canRestore={Boolean(makeupHead?.makeupBaseSource)} disabled={processActive||blockingAssetBusy||!ready||Boolean(makeupHead?.locked)} hasHead={Boolean(makeupHead)}/>}
{(visiblePicker==='suit'||visiblePicker==='hair')&&workEditBalance?.jobId===activeEditJob&&workEditBalance&&<p className="studio-basic-ai-note" role="status">ตัดต่ออัตโนมัติคงเหลือ {workEditBalance.remaining} ครั้ง{workEditBalance.remaining===0?' · ยังวางชุดเองได้':''}</p>}
{visiblePicker==='suit'&&basicFreeHairOnly&&<p className="studio-basic-ai-note" role="status">แพ็กเกจรับรูปนี้ใช้ AI เปลี่ยนได้เฉพาะทรงผมฟรีกับชุดเดิม · เปลี่ยนชุดได้ด้วย PNG</p>}
{visiblePicker==='suit'&&!englishFlow&&(suitPolicy.limited||suitPolicyError)&&<p role="status" style={{padding:'8px 12px',margin:0}}>{suitPolicyError||`เลือกชุดแล้ว ${suitPolicy.choices.length}/${suitChoiceLimit} ชุด · กลับมาเลือกชุดเดิมได้`}</p>}{visiblePicker==='hair'&&<section className="studio-hair-panel">{thaiOutfitAiDraft&&!thaiPendingHair&&<p className="studio-outfit-hair-hint" style={{display:'block',margin:'8px 0'}} role="status">กรุณาเลือกทรงผม</p>}{!englishInlineAi&&<div className="studio-hair-gender">{[['female','หญิง'],['male','ชาย']].map(([id,name])=><button key={id} className={hairGender===id?'active':''} disabled={Boolean(portraitMode&&portraitMode!==id)} onClick={()=>{setHairGender(id);setThaiPendingHair(null);setThaiHairFinishChoice(null);setThaiChoiceFlow(null);pendingHairProcessRef.current=null;if(!englishFlow&&processHairPending&&state.current.some(l=>l.id===sourceLayerRef.current)){setPortraitMode(id);if(sourcePhoto){sourcePhoto.idpromPortraitMode=id;sourcePhoto.idpromFemaleEyeStyle=id==='female'?'makeup':'natural'}}}}>{name}</button>)}</div>}<div className="studio-choice-rail-wrap"><button className="studio-rail-arrow" aria-label="เลื่อนตัวเลือกไปทางซ้าย" onClick={()=>scrollCatalog(-1)}>‹</button><div ref={catalogRailRef} className="studio-catalog-grid" onPointerDown={e=>stopHairRail(e.currentTarget)} onWheel={e=>stopHairRail(e.currentTarget)} onScroll={e=>{hairRailPositions.current[hairGender]=e.currentTarget.scrollLeft}}>{(englishFlow&&hairGender==='female'||Boolean(englishInlineAi))&&<button className={'studio-none-choice'+(!(englishInlineAi?englishInlineAi.hair:selectedHair)?' active':'')} aria-pressed={!(englishInlineAi?englishInlineAi.hair:selectedHair)} onClick={()=>chooseHair('')} aria-label={englishInlineAi?'Keep current hairstyle':englishFlow?'AI Picks':'AI เลือกให้'}><AutoHairTile gender={hairGender} english={englishFlow} selected={!(englishInlineAi?englishInlineAi.hair:selectedHair)} label={englishInlineAi?'Keep Current':undefined}/></button>}{[...visibleHairOptions].sort((a,b)=>hairGender==='female'?0:Number(/^youcam-[fm]/.test(a.id))-Number(/^youcam-[fm]/.test(b.id))).map((h,i)=><button key={h.id} aria-label={h.sourceOriginal?h.name:englishFlow?(isPremiumHair(h.id)?'Diamond hairstyle: '+h.name:'Free hairstyle: '+h.name):'เลือก'+(hairGender==='male'?'ทรงผมชาย ':'ทรงผมหญิง ')+h.name} aria-pressed={(englishInlineAi?englishInlineAi.hair:selectedHair)===h.id} className={(englishInlineAi?englishInlineAi.hair:selectedHair)===h.id?'active':''} disabled={Boolean(englishInlineAi&&isFreeFemaleHair(h.id))||!isSourceOrCurrentMaleHair(h.id)&&!isFreeFemaleHair(h.id)&&!canRestoreHair(h.id)&&!paidHairAccess&&(trialHairRemaining<=0||!isTrialHairAllowed(h.id))} onClick={()=>chooseHair(h.id)}><span className="studio-hair-face-preview" style={{position:'relative'}}>{h.src&&<CatalogPreview src={h.src+(h.id?.startsWith('seedream-')?'?hair='+encodeURIComponent(HAIR_DESIGN_VERSION):'')} eager={i<4} maleHair={hairGender==='male'} englishHair={h.interfaceLanguage==='en'}/>}{h.sourceOriginal&&<small className="source-original-hair-label">{h.name}</small>}{(englishFlow?isPremiumHair(h.id):((isPremiumHair(h.id)&&!premiumHairAllowed)||(!isSourceOrCurrentMaleHair(h.id)&&!isFreeFemaleHair(h.id)&&!canRestoreHair(h.id)&&!paidHairAccess&&(trialHairRemaining<=0||!isTrialHairAllowed(h.id)))))&&<svg role="img" aria-label={englishFlow?'Diamond hairstyle · 30-day plan':'ปลดล็อกทรงผมด้วยโปร 159 บาท'} width="16" height="16" viewBox="0 0 24 22" style={{position:'absolute',right:4,top:4,width:16,height:16,background:'none',border:'none',borderRadius:0,boxShadow:'none',pointerEvents:'none'}}><title>{englishFlow?'Available with an active 30-day plan':'เลือกแพ็กเกจเพื่อประมวลผลทรงผม'}</title><path d="M2 7 7 1.5h10L22 7 12 20.5Z" fill="#42bfd9" stroke="#249dbb" strokeWidth="0.8" strokeLinejoin="round"/><path d="m7 1.5 5 5.5 5-5.5M2 7h20M7 1.5l5 19 5-19" fill="none" stroke="#c7f3fa" strokeWidth="0.7" strokeLinejoin="round"/><path d="M3 6.5 7.1 2h2L6.6 6.5Z" fill="#e8fbff"/></svg>}</span>{!englishFlow&&isFreeFemaleHair(h.id)&&<small>ฟรี</small>}</button>)}</div><button className="studio-rail-arrow" aria-label="เลื่อนตัวเลือกไปทางขวา" onClick={()=>scrollCatalog(1)}>›</button></div></section>}</section></section>}</div></div><nav className="studio-catalog-tabs studio-bottom-choices" aria-label="หมวดองค์ประกอบ">{[['makeup','เมคอัพ'],['neck','ปรับคอเสื้อ'],['suit','ชุด'],['hair','ทรงผม'],['collar','เข็มปกคอ'],['chest','เข็มติดอก'],['ribbon','แพรแถบ'],['background','พื้นหลัง']].filter(([id])=>(!englishFlow||hairGender==='female'||id!=='makeup')&&(touch||id!=='neck')&&(insigniaForLanguage()||!['collar','chest','ribbon'].includes(id))).map(([id,name])=><React.Fragment key={id}><button title={touch&&id==='hair'&&sourcePhoto&&!hairConfirmed?'เลือกทรงผมเพื่อประมวลผลจากรูปต้นฉบับ':name} className={[!touch&&id==='suit'?'studio-suit-toggle':'',(id==='neck'?tool==='neck'&&!picker&&(!touch||touchMore==='tool'):visiblePicker===id)?'active':'',touch&&id==='hair'&&sourcePhoto&&!hairConfirmed?'studio-hair-attention':''].filter(Boolean).join(' ')} disabled={id==='neck'?touch&&(!ready||blockingAssetBusy||processActive||comparing):!ready||blockingAssetBusy||comparing} aria-pressed={id==='neck'?tool==='neck'&&!picker&&(!touch||touchMore==='tool'):visiblePicker===id} aria-controls={!touch&&id==='suit'&&visiblePicker==='suit'&&groups.length>0?'studio-suit-submenu':undefined} aria-expanded={!touch&&id==='suit'?visiblePicker==='suit'&&suitCategoriesOpen:id==='neck'?tool==='neck'&&!picker&&(!touch||touchMore==='tool'):visiblePicker===id} onClick={()=>{if(id==='neck'){if(!touch){setRightPanelCollapsed(false);setInspectorSection('properties')}setPicker(false);selectEditorTool('neck');return}if(!touch){setLeftPanelCollapsed(false);setSuitCategoriesOpen(id==='suit'?(visiblePicker!=='suit'||!suitCategoriesOpen):false)}setTouchLayersOpen(false);setPicker(touch&&visiblePicker===id?false:id);setTouchMore(false);setTouchMenu(false);if(visiblePicker==='suit')rememberSuitRail();if(id!=='suit')setAssetGroup('all');if(id!=='hair'&&visiblePicker!=='hair'&&id!=='suit')catalogRailRef.current?.scrollTo({left:0})}}>{id==='neck'?<StudioToolIcon kind="neck"/>:<StudioChoiceIcon kind={id}/>}<span>{name}</span>{!touch&&id==='suit'&&<svg className="studio-suit-toggle-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>}</button>{!touch&&!englishFlow&&id==='suit'&&visiblePicker==='suit'&&groups.length>0&&<div id="studio-suit-submenu" className="studio-suit-submenu" hidden={!suitCategoriesOpen}>{suitCategoryTabs}</div>}</React.Fragment>)}</nav></div></fieldset>{historyNotice&&<div className="studio-processing-overlay" style={{zIndex:31000}}><section className="studio-processing-card" role="dialog" aria-modal="true" aria-labelledby="studio-history-title" aria-busy={historyNotice.saving===true}><h2 id="studio-history-title">{historyNotice.kind==='reprocess'?'บันทึกงานเดิมก่อนประมวลผลใหม่ไหม?':'ประวัติการแก้ไข'}</h2><p>{historyNotice.kind==='reprocess'?'ประวัติย้อนกลับเก็บได้จำกัด บันทึกงานเดิมเป็นสำเนาเพื่อกลับมาแก้ไขภายหลัง แม้ประวัติเก่าถูกตัดออก':historyNotice.message}</p>{historyNotice.error&&<p role="alert">{historyNotice.error}</p>}<div style={{display:'flex',gap:8,flexWrap:'wrap',justifyContent:'center',marginTop:20}}>{historyNotice.kind==='reprocess'?<><button disabled={historyNotice.saving} onClick={async()=>{setHistoryNotice(n=>({...n,saving:true,error:null}));if(await save({showPopup:false,createCopy:true})){setHistoryNotice(null);await processPhoto({...historyNotice.processOptions,continueWithoutSave:true})}else setHistoryNotice(n=>n?({...n,saving:false,error:'ยังบันทึกงานเดิมไม่สำเร็จ ลองบันทึกอีกครั้ง หรือเลือกประมวลผลต่อ'}):null)}}>บันทึกสำเนาแล้วประมวลผล</button><button disabled={historyNotice.saving} onClick={()=>{setHistoryNotice(null);void processPhoto({...historyNotice.processOptions,continueWithoutSave:true})}}>ประมวลผลต่อ</button><button disabled={historyNotice.saving} onClick={()=>setHistoryNotice(null)}>ยกเลิก</button></>:<><button onClick={()=>{setHistoryNotice(null);void save({createCopy:true})}}>บันทึกงานนี้เป็นสำเนา</button><button onClick={()=>{setHistoryNotice(null);onOpenSavedWorks?.()}}>เปิดงานที่บันทึก</button><button onClick={()=>{const back=historyNotice.pendingBack;setHistoryNotice(null);if(back)void history(true)}}>{historyNotice.pendingBack?'ย้อนกลับต่อ':'ตกลง'}</button></>}</div></section></div>}{portraitProcessError&&!showTrialLimitOffer&&<div className="studio-processing-overlay studio-process-error-overlay" style={{zIndex:31000}}><section className="studio-processing-card studio-process-error-card" role="alertdialog" aria-modal="true" aria-labelledby="studio-process-error-title" aria-describedby={thaiTrialLimitOpen?undefined:"studio-process-error-message"}><div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:10,marginBottom:14}}><h2 id="studio-process-error-title" style={{margin:0}}>{typeof portraitProcessError==='object'?portraitProcessError.title:'ประมวลผลไม่สำเร็จ'}</h2></div>{!thaiTrialLimitOpen&&<p id="studio-process-error-message">{typeof portraitProcessError==='object'?portraitProcessError.message:PROCESS_FAILURE_HINT}</p>}{englishFlow&&typeof portraitProcessError==='object'&&(portraitProcessError.stage||portraitProcessError.status)&&<p className="studio-error-diagnostic">{englishFlow?'Step':'ขั้นตอน'}: {portraitProcessError.stage||portraitProcessError.code}{portraitProcessError.status?' · HTTP '+portraitProcessError.status:''}</p>}<div style={{display:"flex",gap:8,justifyContent:"center",marginTop:20}}>{typeof portraitProcessError==='object'&&portraitProcessError.code==='face_validation'&&<button disabled={blockingAssetBusy||processActive||!ready} onClick={()=>{setPortraitProcessError(null);requestPhotoUpload()}}>{englishFlow?'Choose another photo':'เลือกรูปใหม่'}</button>}{typeof portraitProcessError==='object'&&['upload','network','timeout','model_initialization','recover_result'].includes(portraitProcessError.code)&&<button disabled={blockingAssetBusy||processActive||!ready} onClick={()=>{setPortraitProcessError(null);void processPhoto({...retryProcessOptionsRef.current,explicitCreate:true,continueWithoutSave:true,recoverExistingJob:portraitProcessError?.code==='recover_result'})}}>{portraitProcessError?.code==='recover_result'?(englishFlow?'Recover original result':'รับผลเดิม'):(englishFlow?'Retry':'ลองอีกครั้ง')}</button>}{portraitProcessError?.code==='auth_required'&&onDownloadSignIn&&<button onClick={()=>{setPortraitProcessError(null);onDownloadSignIn()}}>{englishFlow?'Sign in':'เข้าสู่ระบบ'}</button>}<button autoFocus onClick={()=>setPortraitProcessError(null)}>{englishFlow?'Close':'ปิด'}</button></div></section></div>}{portraitChoiceOpen&&!easyMode&&<div className="studio-processing-overlay studio-portrait-choice-overlay" style={{zIndex:31000}} onClick={e=>{if(e.target===e.currentTarget)setPortraitChoiceOpen(false)}} onKeyDown={e=>{if(e.key==='Escape')setPortraitChoiceOpen(false)}}><section className="studio-processing-card studio-portrait-choice-card" role="dialog" aria-modal="true" aria-labelledby="studio-portrait-choice-title"><button type="button" className="studio-return-button" onClick={()=>setPortraitChoiceOpen(false)}>{englishFlow?'← Back to Studio':'← กลับ Studio'}</button><h2 id="studio-portrait-choice-title">{englishFlow?'Choose the photo type':'กรุณาเลือกชนิดรูป'}</h2><div className="studio-portrait-choice-buttons">{[['female',englishFlow?'Women':'รูปผู้หญิง'],['male',englishFlow?'Men':'รูปผู้ชาย']].map(([mode,label],i)=><button key={mode} className="studio-portrait-choice-button" disabled={blockingAssetBusy||processActive||!ready} autoFocus={i===0} onClick={()=>{if(englishFlow){trackPhotoType(mode,'select');if(sourcePhoto){sourcePhoto.idpromPortraitMode=mode;sourcePhoto.idpromFemaleEyeStyle=mode==='female'?'makeup':'natural'}setPortraitMode(mode);setHairGender(mode);setEasyPhotoTypeSelected(true);setSelectedHair('');setEasyFaceFinish(mode==='female'?'makeup':'natural');setPortraitChoiceOpen(false);setEnglishDraft({gender:mode,hair:'',finish:mode==='female'?'makeup':'natural',outfitPath:''});setEnglishStep('choose');setEnglishRoute(null);setStatus('');return}trackPhotoType(mode,'select');sourcePhoto.idpromPortraitMode=mode;setPortraitMode(mode);setHairGender(mode);setEasyPhotoTypeSelected(true);setPortraitChoiceOpen(false);if(mode==='female'){if(sourcePhoto)sourcePhoto.idpromFemaleEyeStyle='makeup';setEasyFaceFinish('makeup');setProcessHairPending(true);setSelectedHair(firstGenerationHairFor('female'));setPicker('hair');setToolRailOpen(true);return}if(sourcePhoto)sourcePhoto.idpromFemaleEyeStyle='natural';setProcessHairPending(true);setPicker(false);setSelectedHair('');void processPhoto({hairId:firstGenerationHairFor('male',true),portraitMode:'male',continueWithoutSave:true})}}><span className="studio-portrait-choice-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M10 13a6 6 0 0 1 12 0v4a6 6 0 0 1-12 0v-4Z"/><path d="M5 29v-2c0-4 4-6 11-6s11 2 11 6v2"/>{mode==='female'?<path d="M7 23V12a9 9 0 0 1 18 0v11M10 13c4 0 6-2 7-5 1 3 3 4 5 5"/>:<path d="M10 12c1-4 6-5 12-2M10 13V9a6 6 0 0 1 12 0v4"/>}</svg></span><span>{label}</span><svg className="studio-portrait-choice-arrow" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m8 5 5 5-5 5"/></svg></button>)}</div></section></div>}{savePopup&&<div className={"studio-processing-overlay"+(easyMode?" easy-save-overlay":"")} style={{zIndex:31000}}><section className="studio-processing-card" role="dialog" aria-modal="true" aria-labelledby="studio-save-title" aria-busy={savePopup.state==='saving'}>{savePopup.state==='saving'&&<span className="studio-processing-spinner" aria-hidden="true"/>}<h2 id="studio-save-title">{savePopup.title||(savePopup.state==='saving'?'กำลังบันทึก…':savePopup.state==='success'?'บันทึกเรียบร้อย':'บันทึกไม่สำเร็จ')}</h2>{savePopup.message&&<p role="status">{savePopup.message}</p>}{savePopup.state!=='saving'&&<button autoFocus style={{marginTop:20}} onClick={()=>{const exit=savePopup.exitAfter;setSavePopup(null);if(exit)onClose(snapshot())}}>{savePopup.exitAfter?'กลับหน้าหลัก':'ตกลง'}</button>}</section></div>}{exitPrompt?.easyResult&&<EasyResultExitPrompt busy={processActive||blockingAssetBusy} onClose={()=>setExitPrompt(false)} onReceive={()=>{const warning=exitPrompt;setExitPrompt(false);if(warningIsCurrent(warning))void exportImage()}} onExit={()=>{const warning=exitPrompt;setExitPrompt(false);finishWarningExit(warning)}}/>}{exitPrompt&&!exitPrompt.easyResult&&<PaidWorkWarning kind="exit" preview={exitPrompt.preview} busy={processActive||blockingAssetBusy||accountSaveNotice?.state==='saving'} onClose={()=>setExitPrompt(false)} onDownload={()=>{const warning=exitPrompt;setExitPrompt(false);if(warningIsCurrent(warning))void exportImage()}} onSaveExit={onSaveWork?async()=>{const warning=exitPrompt;setExitPrompt(false);if(!warningIsCurrent(warning))return;if(await save({exitAfter:true})){setSavePopup(null);finishWarningExit(warning)}}:undefined} onProceed={()=>{const warning=exitPrompt;setExitPrompt(false);finishWarningExit(warning)}}/>}</main>
}



































