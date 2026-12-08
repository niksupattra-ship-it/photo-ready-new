export const ACCOUNT_CREDIT_CODE_PACKAGE='account_credit';
export const ACCOUNT_CREDIT_CODE_PREFIX='IDP2-';

export function normalizePackageUnlockCode(value){
 if(typeof value!=='string'||value.length>256)return '';
 const code=value.replace(/\s+/g,'').toUpperCase();
 return code.length>0&&code.length<=128&&/^[A-Z0-9-]+$/.test(code)?code:'';
}
export const isAccountCreditCode=value=>normalizePackageUnlockCode(value).startsWith(ACCOUNT_CREDIT_CODE_PREFIX);
