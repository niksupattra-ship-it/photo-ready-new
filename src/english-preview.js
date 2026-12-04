// Thai-only production. Shared editor modules retain these neutral helpers.
export const ENGLISH_COPY=Object.freeze({});
export const englishPreviewEnabled=()=>false;
export const insigniaForLanguage=()=>true;
export const outfitsForLanguage=items=>items;
export const defaultPortraitBackground=()=>({id:'default',src:'/assets/background.jpg'});
export function languageLink(location=globalThis.location){const url=new URL(location.href);if(/^\/en(?:\/|$)/.test(url.pathname))url.pathname='/';url.searchParams.delete('lang');return url.pathname+url.search+url.hash}
export const translateEnglish=value=>value;
export const interfaceText=value=>value;
export const localizedLink=value=>value;
export const interfaceLocale=()=>'th-TH';
export const startEnglishPreview=()=>()=>{};
