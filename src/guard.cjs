'use strict';
// All budgets are shared by the one App Service worker. No identifiers in the log.
const crypto=require('node:crypto'),net=require('node:net');
const derive=require('node:util').promisify(crypto.scrypt);
const azure=Boolean(process.env.WEBSITE_SITE_NAME);
const salt=crypto.randomBytes(32), windows=new Map(), rejected=new Map();
const busy='当前游戏服务繁忙，请稍后再试。', frequent='操作过于频繁，请稍后重试。';
const MiB=1024*1024;
let activeHashes=0;
const pendingHashes=[];
class Fault extends Error {
 constructor(message,status=400,retry=0){super(message);this.status=status;this.retry=retry}
}
function check(ok,text,status){if(!ok)throw new Fault(text,status)}
function deny(reason,seconds=5,message=frequent,status=429){
 rejected.set(reason,(rejected.get(reason)||0)+1);
 throw new Fault(message,status,Math.max(1,Math.min(60,Math.ceil(seconds))));
}
// Token buckets allow simultaneous moves from people sharing a school Wi-Fi address.
function budget(id,area,burst,perMinute=burst,cost=1){
 const now=Date.now(),key=area+'|'+id;
 let b=windows.get(key);
 if(!b){
  if(windows.size>=16000)deny('capacity',15,busy,503);
  b={n:burst,t:now,ttl:Math.max(120000,Math.ceil(60000*burst/perMinute))};
  windows.set(key,b);
 }
 b.n=Math.min(burst,b.n+Math.max(0,now-b.t)*perMinute/60000);
 b.t=now;
 if(b.n<cost)deny(area,(cost-b.n)*60/perMinute);
 b.n-=cost;
}
function sweep(){
 const now=Date.now();
 for(const [key,b] of windows)if(now-b.t>b.ttl)windows.delete(key);
 if(rejected.size){
  console.info('Stargazing limits (last minute)',JSON.stringify(Object.fromEntries(rejected)));
  rejected.clear();
 }
}
function normalize(s){
 if(!s||typeof s!=='string')return '';
 s=s.trim().replace(/^\[([a-fA-F\d:.]+)\](?::\d+)?$/,'$1').replace(/^(\d+\.\d+\.\d+\.\d+):\d+$/,'$1').replace(/^::ffff:(?=\d+\.)/i,'');
 if(net.isIPv4(s))return s;
 if(!net.isIPv6(s))return '';
 const [hi,lo]=s.toLowerCase().split('::');
 const head=hi?hi.split(':'):[],tail=lo?lo.split(':'):[];
 const parts=[...head,...Array(Math.max(0,8-head.length-tail.length)).fill('0'),...tail].map(x=>parseInt(x,16));
 if(parts.slice(0,5).every(x=>!x)&&parts[5]===65535)return [parts[6]>>8,parts[6]&255,parts[7]>>8,parts[7]&255].join('.');
 return parts.slice(0,4).map(n=>n.toString(16)).join(':')+'::/64';
}
function client(req){
 // Only the direct Azure front end is trusted. Ignore forwarding on local servers.
 const addr=azure&&normalize(req.headers['x-forwarded-for']?.split(',').at(-1));
 return crypto.createHmac('sha256',salt).update(addr||normalize(req.socket.remoteAddress)||'unknown').digest('hex').slice(0,24);
}
function headers(req,res,path){
 const listen=path==='/listen.html';
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('Cross-Origin-Resource-Policy','same-origin');
 res.setHeader('X-Frame-Options',listen?'SAMEORIGIN':'DENY');
 if(path==='/'||path.endsWith('.html')){
  res.setHeader('Cross-Origin-Opener-Policy','same-origin');
  res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  res.setHeader('Content-Security-Policy',[
   "default-src 'none'","base-uri 'none'","object-src 'none'","form-action 'self'",
   "frame-ancestors "+(listen?"'self'":"'none'"),"frame-src 'self'","script-src 'self'",
   "script-src-attr 'none'","connect-src 'self'","style-src 'self' 'unsafe-inline'",
   "font-src 'self' data:","img-src 'self' data: blob:","media-src 'self' blob:"
  ].join('; '));
 }
 const protocol=azure?req.headers['x-forwarded-proto']?.split(',').at(-1)?.trim():(req.socket.encrypted?'https':'http');
 if(azure&&protocol==='https')res.setHeader('Strict-Transport-Security','max-age=15552000');
 if(azure&&protocol==='http'&&path!=='/healthz'){
  // Never forward credentials in a redirect. Never trust a supplied Host in Location.
  const host=process.env.WEBSITE_HOSTNAME;
  if(!['GET','HEAD'].includes(req.method)||!host||!/^[\w.-]+$/i.test(host))throw new Fault('请从游戏页面操作。',403);
  res.writeHead(308,{Location:'https://'+host+(req.url.startsWith('/')?req.url:'/'),'Cache-Control':'no-store'});res.end();return false;
 }
 return true;
}
function source(req){
 const site=req.headers['sec-fetch-site'],origin=req.headers.origin;
 check(!site||site==='same-origin'||site==='none','请从游戏页面操作。',403);
 if(origin!==undefined){
  const scheme=azure||req.socket.encrypted?'https':'http';
  check(origin===scheme+'://'+req.headers.host,'请从游戏页面操作。',403);
 }
}
const operations=new Set(['watch','sync','create','join','resize','start','ready','act','leave']);
const fields=new Set(['op','code','step','id','since','stamp','proto','roster','name','count','ready','action','args','pin']);
function validate(b){
 const invalid='格式错误。';
 check(b&&typeof b==='object'&&!Array.isArray(b)&&operations.has(b.op),'无法识别该操作。');
 check(Object.keys(b).every(k=>fields.has(k)),invalid);
 if(b.op!=='create')check(typeof b.code==='string'&&/^[A-Z2-9]{6}$/.test(b.code),'房间号或口令不正确。');
 if(b.pin!==undefined)check(['create','join'].includes(b.op)&&typeof b.pin==='string'&&(b.pin===''||/^[0-9]{4,8}$/.test(b.pin)),'口令请填 4 至 8 位数字。');
 if(b.since!==undefined)check(Number.isSafeInteger(b.since)&&b.since>=0,invalid);
 for(const k of ['stamp','step','id','action'])if(b[k]!==undefined)check(typeof b[k]==='string'&&b[k].length<=80,invalid);
 if(b.op==='act'){
  check(typeof b.action==='string'&&Array.isArray(b.args)&&b.args.length<=2,invalid);
  // Bound the work passed to the rules before cloning any table.
  const visit=(x,depth)=>{
   check(depth<=5,invalid);
   if(x===null||typeof x==='boolean'||Number.isSafeInteger(x))return;
   if(typeof x==='string')return check(x.length<=128,invalid);
   check(x&&typeof x==='object'&&Object.keys(x).length<=16,invalid);
   for(const [k,v]of Object.entries(x)){
    check(k.length<48&&!['constructor','__proto__','prototype'].includes(k),invalid);
    visit(v,depth+1);
   }
  };
  visit(b.args,0);
 }
}
function allowance(ip,op){
 if(op==='create'){
  budget(ip,'create',12,6);
  budget(ip,'create-hour',30,0.5);
  budget('*','global-create',32,15);
 }else if(op==='join')budget(ip,'join',60,36);
 else budget(ip,'game',950,900);
}
async function pinHash(pin,nonce){
 if(activeHashes>=2){
  if(pendingHashes.length>=12)deny('private-busy',2,busy,429);
  await new Promise(next=>pendingHashes.push(next));
 }else activeHashes++;
 try{return await derive(pin,nonce,32,{N:32768,r:8,p:1,maxmem:64*MiB})}
 finally{const next=pendingHashes.shift();if(next)next();else activeHashes--}
}
async function makeLock(pin){
 if(!pin)return null;
 const nonce=crypto.randomBytes(16);
 const hash=await pinHash(pin,nonce);
 return {salt:nonce.toString('hex'),value:hash.toString('hex')};
}
async function openLock(d,pin,ip){
 if(!d.lock)return;
 const invalid='房间号或口令不正确。';
 check(pin,invalid,403);
 budget(ip+'/'+d.code,'room-pin',6,5);
 budget(d.code,'all-pin',14,10);
 budget(ip,'network-pin',40,20);
 const expected=Buffer.from(d.lock.value,'hex');
 const hash=await pinHash(pin,Buffer.from(d.lock.salt,'hex'));
 check(expected.length===hash.length&&crypto.timingSafeEqual(expected,hash),invalid,403);
}
module.exports={Fault,check,deny,budget,client,headers,source,validate,allowance,sweep,makeLock,openLock,MiB};

