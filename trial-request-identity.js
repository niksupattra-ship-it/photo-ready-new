import {createHash,createHmac,timingSafeEqual} from 'node:crypto';
import {isIP} from 'node:net';

function networkAddress(req,onRailway){
 // Railway's public edge replaces X-Real-IP. Away from that ingress, use
 // the actual peer and ignore client-supplied forwarding headers.
 const address=String((onRailway?req.get('X-Real-IP'):req.socket?.remoteAddress)||'').trim();
 const family=isIP(address);
 if(family===4)return address;
 if(family!==6||address.includes('%'))return null;
 const ip=new URL(`http://[${address}]/`).hostname.slice(1,-1);
 const mapped=/^::ffff:([a-f0-9]+):([a-f0-9]+)$/.exec(ip);
 if(mapped){
  const words=mapped.slice(1).map(value=>parseInt(value,16));
  return words.flatMap(word=>[word>>8,word&255]).join('.');
 }
 // Temporary IPv6 addresses on the same network share their first 64 bits.
 const [left,right]=ip.split('::'),prefix=left?left.split(':'):[];
 if(right!==undefined){
  const suffix=right?right.split(':'):[];
  prefix.push(...Array(8-prefix.length-suffix.length).fill('0'),...suffix);
 }
 return prefix.slice(0,4).join(':')+'::/64';
}

export function trialRequestIdentity(req,res,walletId,{secret,onRailway,secure=false}){
 const address=networkAddress(req,onRailway);
 if(!walletId||!secret||!address)return null;
 const hmac=value=>createHmac('sha256',secret).update(value).digest('hex');
 const cookieName='idprom_trial_device';
 const sign=id=>hmac('idprom-trial-cookie-v1:'+id);
 const cookie=String(req.get('cookie')||'').split(';').map(value=>value.trim()).find(value=>value.startsWith(cookieName+'='));
 const match=/^([a-f0-9]{64})\.([a-f0-9]{64})$/.exec(cookie?.slice(cookieName.length+1)||'');
 const verified=match&&timingSafeEqual(Buffer.from(sign(match[1]),'hex'),Buffer.from(match[2],'hex'));
 const deviceId=verified?match[1]:hmac('idprom-trial-device-v1:'+walletId);
 res.cookie(cookieName,deviceId+'.'+sign(deviceId),{
  httpOnly:true,sameSite:'lax',secure,path:'/',maxAge:10*365*24*60*60*1000
 });
 return {
  fingerprint:'device_v1_'+createHash('sha256').update(deviceId).digest('hex'),
  networkKey:'network_v1_'+hmac('idprom-trial-network-v1:'+address)
 };
}
