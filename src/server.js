'use strict';
// One Node process per site. Long polls contain only the authenticated player's view.
const fs=require('node:fs'),io=fs.promises,path=require('node:path'),crypto=require('node:crypto');
const http=require('node:http'),{pipeline}=require('node:stream'),zlib=require('node:zlib');
const Guard=require('./guard.cjs'),{Fault,check,deny,budget}=Guard;
const Wire=require('./wire.js');
const Match=require('./match.cjs'),{project}=require('./projection.js');
const home=process.env.STARGAZING_DATA || (process.env.WEBSITE_SITE_NAME?'/home/data/stargazing':path.join(__dirname,'.rooms'));
const db=path.resolve(home),rooms=new Map(),boot=crypto.randomBytes(6).toString('hex');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const roomPath=code=>path.join(db,code+'.json');
const ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const rng=()=>Array.from({length:6},()=>ALPHABET[crypto.randomInt(ALPHABET.length)]).join('');
const newPlayer=(name,key)=>({name,key,ready:false,joined:Date.now()});
const online=(r,p)=>!!p&&Date.now()-(r.seen.get(p.key)||0)<50000;
const cleanName=n=>typeof n==='string'?n.trim().normalize('NFC'):'';
const limit=150, resultTTL=10*60000, gameTTL=24*3600000, lobbyTTL=30*60000;
// The server commits the final move once. Reconnecting and reading results do
// not change that timestamp, even for matches saved before this release.
const finished=d=>d.game?.state?.phase==='GAME_OVER';
const closesAt=d=>d.updated+resultTTL;
function expiredRoom(d,lastSeen,now){
 return finished(d)?now>=closesAt(d):now-lastSeen>=(d.game?gameTTL:lobbyTTL);
}
async function retire(r){
 const code=r.d.code;
 if(rooms.get(code)!==r)return;
 try{await io.unlink(roomPath(code))}catch(e){if(e.code!=='ENOENT')throw e}
 rooms.delete(code);
 wake(r);
}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp3':'audio/mpeg'};
const files=new Map();
const publicNames=new Set([
 'index.html','welcome.html','listen.html','listen.js','styles.css','orbit.css','action.css','effects.css','nova.css','resonance.css','lobby.css','online.css','i18n.css',
 'i18n.js','i18n-shell.js','i18n-rules.js','i18n-fx.js','i18n-app.js','market.js','engine.js','resonance-levels.js','asteroid-audio.js','asteroid-stage.js',
 'stories.js','chimes.js','resonance-scenes.js','resonance-foley.js','aurora-orbit.js','aurora-harmonics.js','aurora-events.js','aurora-hall.js','sonata-combos.js',
 'sonata-factory.js','stardust-audio.js','nova-sound.js','nova-bases.js','nova-awards.js','nova-director.js','nova-library.js','effects.js','projection.js','lobby.js','wire.js',
 'online.js','app.js','clips.js','assets/asteroid-recordings.js','assets/sonata-pcm.js','assets/orbit-cache.js'
]);
let waiting=0;
function publicFile(key){
 return publicNames.has(key)||/^assets\/(?:contracts\/|audio\/)?[a-z0-9_-]+\.(?:webp|jpg|png|mp3)$/i.test(key);
}
function collect(dir=''){
 for(const entry of fs.readdirSync(path.join(__dirname,dir),{withFileTypes:true})){
  const key=dir+entry.name;
  if(entry.isDirectory()&&(key==='assets'||key.startsWith('assets/')))collect(key+'/');
  if(!entry.isFile()||!publicFile(key)||!types[path.extname(key)])continue;
  const file=path.join(__dirname,key),st=fs.statSync(file);
  const br=fs.existsSync(file+'.br')?fs.statSync(file+'.br').size:0;
  const tag=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0,12);
  files.set('/'+key,{file,size:st.size,br,type:types[path.extname(key)],tag:'W/"'+tag+'"',version:tag});
 }
}
collect();
// Cost in packaged bytes. The downloadable source has the same media in
// uncompressed formats, including a large inline audition library.
const sourceMedia=files.has('/assets/sonata-pcm.js');
const sourceWeight=sourceMedia?Math.max(1,[...files].filter(([u])=>u.startsWith('/assets/')).reduce((n,[,f])=>n+f.size,0)/(2.6*Guard.MiB)):1;
function json(res,body,status=200){
 if(res.destroyed||res.writableEnded)return;
 let data=Buffer.from(JSON.stringify(body));
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Type','application/json; charset=utf-8');
 if(data.length>660&&res.compress){data=zlib.gzipSync(data,{level:2});res.setHeader('Content-Encoding','gzip')}
 res.writeHead(status);res.end(data);
}
function room(data){
 return {d:data,match:data.game?new Match({saved:data.game}):null,seen:new Map(),listeners:new Set(),snapshots:new Map(),serial:Promise.resolve(),queue:0,tick:0,mask:0};
}
function enqueue(r,fn){
 if(r.queue>=16)deny('room-queue',2,'房间请求较多，请稍后重试。');
 r.queue++;
 const job=r.serial.then(fn).finally(()=>{r.queue--});
 r.serial=job.catch(()=>{});
 return job;
}
function stamp(r){return boot+'-'+r.d.rev+'-'+r.tick}
function step(d){
 const s=d.game?.state;
 if(!s)return 'lobby';
 if(s.phase==='DRAFT')return 'draft-'+s.round+'-'+s.draftStep;
 if(s.phase==='ROUND_END')return 'end-'+s.round;
 return 'turn-'+d.rev;
}
function send(r,key,res,since){
 if(rooms.get(r.d.code)!==r||finished(r.d)&&Date.now()>=closesAt(r.d))return json(res,{error:'房间已关闭。'},404);
 const d=r.d,seat=d.seats.findIndex(p=>p?.key===key);
 if(seat<0)return json(res,{error:'该座位已释放，请重新加入。'},403);
 const out={code:d.code,privateRoom:!!d.privateRoom,host:d.host,count:d.seats.length,seat,stamp:stamp(r),rev:d.rev,step:step(d),
  players:d.seats.map((p,i)=>p&&({seat:i,name:p.name,ready:p.ready,online:online(r,p)}))};
 if(r.match){
  const m=r.match;
  if(finished(d))out.resultMs=Math.max(0,closesAt(d)-Date.now());
  out.pick=m.picks[seat];out.nextReady=m.nextReady;
  if(res.incremental){
   let saved=r.snapshots.get(seat);
   if(!saved)r.snapshots.set(seat,saved=new Map());
   const prev=saved.get(since);
   const roster=mask(r);
   if(!saved.has(d.rev)){
    const view=project(m.engine,seat,m.locked);
    // Share the public log within a revision. Engine entries are append-only.
    if(!r.shared||r.shared.rev!==d.rev)r.shared={rev:d.rev,logs:view.state.logs};
    else view.state.logs=r.shared.logs;
    if(saved.size>=5)saved.delete(saved.keys().next().value);
    saved.set(d.rev,{view,roster});
   }
   const snap=saved.get(d.rev);
   if(prev&&since<=d.rev){
    out.delta=prev===snap?{ops:[]}:Wire.diff(prev.view,snap.view);
    out.base=since;
    if(prev.roster===roster&&res.roster===roster)delete out.players;
   }else out.game=snap.view;
   snap.roster=roster;
  }else out.game=project(m.engine,seat,m.locked);
  if(Number.isSafeInteger(since)&&since>=0&&since<d.rev)out.stories=d.stories.filter(e=>e.rev>since);
 }
 json(res,out);
}
function mask(r){return r.d.seats.reduce((m,p,i)=>m|(online(r,p)?1<<i:0),0)}
function wake(r){
 r.mask=mask(r);r.tick++;
 for(const finish of [...r.listeners])finish();
}
function touch(r,key){r.seen.set(key,Date.now());if(mask(r)!==r.mask)wake(r)}
function wait(r,key,b,res){
 if(b.stamp!==stamp(r))return send(r,key,res,b.since);
 if(res.destroyed||res.writableEnded)return;
 if(waiting>=480)deny('total-wait',5,'当前游戏服务繁忙，请稍后再试。');
 if(r.listeners.size>=16)deny('room-wait',5,'同一房间打开的窗口过多。');
 if([...r.listeners].filter(fn=>fn.owner===key).length>=3)deny('seat-wait',5,'座位正在同步，请稍后重试。');
 const done=()=>{clearTimeout(timer);if(r.listeners.delete(finish))waiting--;res.off('close',done)};
 const finish=()=>{done();send(r,key,res,b.since)};
 const timer=setTimeout(()=>{done();json(res,{idle:true})},19500);
 finish.owner=key;waiting++;r.listeners.add(finish);res.once('close',done);
}
async function store(r,d,m){
 d.updated=Date.now();d.rev++;
 const name=roomPath(d.code),tmp=name+'.tmp';
 if(m)d.game=m.export();
 await io.writeFile(tmp,JSON.stringify(d),{mode:0o600});await io.rename(tmp,name);
 r.d=d;r.match=m;
 for(const k of r.seen.keys())if(!d.seats.some(p=>p?.key===k))r.seen.delete(k);
 wake(r);
}
async function handle(b,key,res,ip){
 const {op,code}=b,name=cleanName(b.name);
 if(op==='create'||op==='join')check(name&&[...name].length<=12&&!/[\p{Cc}\p{Cf}]/u.test(name),'昵称请使用 1 至 12 个可见字符。');
 if(op==='create'){
  check([3,4].includes(b.count),'请选择 3 人或 4 人。');
  const old=[...rooms.values()].find(r=>r.d.seats.some(p=>p?.key===key));
  if(old)return enqueue(old,()=>send(old,key,res));
  const lobbies=[...rooms.values()].filter(x=>!x.d.game);
  if(lobbies.filter(x=>x.creator===ip).length>=12)deny('network-rooms',60,'当前网络创建的等候室较多，请先使用已有房间。');
  if(lobbies.length>=60)deny('lobbies',30,'当前游戏服务繁忙，请稍后再试。',503);
  check(rooms.size<limit,'房间数已满，请稍后再试。',503);
  let id=rng();while(rooms.has(id))id=rng();
  const seats=Array(b.count).fill(null);seats[0]=newPlayer(name,key);
  const r=room({code:id,seats,host:0,game:null,rev:0,stories:[],receipts:[],updated:Date.now()});
  r.creator=ip;
  rooms.set(id,r);r.seen.set(key,Date.now());
  return enqueue(r,async()=>{
   try{
    if(b.pin){r.d.lock=await Guard.makeLock(b.pin);r.d.privateRoom=true}
    await store(r,r.d,null);
   }catch(e){rooms.delete(id);throw e}
   send(r,key,res);
  });
 }
 let r=rooms.get(code);
 if(r&&expiredRoom(r.d,Math.max(r.d.updated,...r.seen.values()),Date.now())){
  const stale=r;
  await enqueue(stale,async()=>{
   if(expiredRoom(stale.d,Math.max(stale.d.updated,...stale.seen.values()),Date.now()))await retire(stale);
  });
  r=rooms.get(code);
 }
 if(!r&&op==='join')throw new Fault('房间号或口令不正确。',404);
 check(r,'找不到房间，可能已解散或过期。',404);
 if(op!=='join'){
  check(r.d.seats.some(p=>p?.key===key),op==='watch'?'没有这个房间的座位，请重新加入。':'该座位已释放，请重新加入。',403);
  budget(key,'seat',145,120);
  if(op==='sync')budget(key,'seat-sync',75,36);
 }
 if(op==='watch'){
  touch(r,key);return wait(r,key,b,res);
 }
 return enqueue(r,async()=>{
  check(rooms.get(code)===r&&(!finished(r.d)||Date.now()<closesAt(r.d)),'房间已关闭。',404);
  // Each move gets a fresh Engine. Published snapshots stay read-only until the
  // atomic file replacement succeeds, including during a failed or retried move.
  const d={...r.d,seats:r.d.seats.map(p=>p&&({...p})),stories:[...r.d.stories]};
  let seat=d.seats.findIndex(p=>p?.key===key);
  if(op==='join'&&seat===-1){
   if(d.game&&d.privateRoom)throw new Fault('房间号或口令不正确。',403);
   check(!d.game,'对局已开始，请原玩家用原浏览器重连。',409);
   await Guard.openLock(d,b.pin,ip);
   check(!d.seats.some(p=>p?.name===name),'已有同名玩家，请换一个昵称。');
   seat=d.seats.indexOf(null);check(seat!==-1,'房间已满。');
   d.seats[seat]=newPlayer(name,key);r.seen.set(key,Date.now());await store(r,d,null);
   return send(r,key,res);
  }
  check(seat!==-1,'该座位已释放，请重新加入。',403);
  touch(r,key);
  if(op==='join'||op==='sync')return send(r,key,res,b.since);
  if(op==='leave'){
   if(d.game){r.seen.delete(key);wake(r);return json(res,{left:true,retained:d.game.state.phase!=='GAME_OVER'})}
   d.seats[seat]=null;
   if(d.host===seat)d.host=d.seats.findIndex(Boolean);
   if(d.host===-1){await io.unlink(roomPath(code));rooms.delete(code);r.d=d;wake(r)}
   else await store(r,d,null);
   return json(res,{left:true});
  }
  check(typeof b.id==='string'&&/^[a-f0-9]{24,64}$/.test(b.id),'请求编号有误。');
  if(d.receipts.includes(key+b.id))return send(r,key,res,b.since);
  check(b.step===step(d),'对局已更新，已为你同步最新桌面。',409);
  let m=null,story;
  if(op==='resize'){
   check(!d.game&&seat===d.host,'只有房主可以在开局前调整人数。');
   check([3,4].includes(b.count),'请选择 3 人或 4 人。');
   if(b.count===d.seats.length)return send(r,key,res,b.since);
   if(b.count===4)d.seats.push(null);
   else{
    // Remove only an empty seat. Offline players keep their seats and readiness.
    const empty=d.seats.lastIndexOf(null);
    check(empty!==-1,'已有 4 人入座，需先有 1 人退出才能切换为 3 人局。',409);
    d.seats.splice(empty,1);
    d.host=d.seats.findIndex(p=>p?.key===key);
   }
  }else if(op==='ready'){
   check(!d.game&&seat!==d.host&&typeof b.ready==='boolean','暂时不能准备。');
   if(d.seats[seat].ready===b.ready)return send(r,key,res,b.since);
   d.seats[seat].ready=b.ready;
  }else if(op==='start'){
   check(!d.game&&seat===d.host,'只有房主可以开局。');
   check(d.seats.every((p,i)=>p&&online(r,p)&&(i===seat||p.ready)),'请等所有玩家入座并准备。');
   delete d.lock; // no one can join an active game
   m=new Match({names:d.seats.map(p=>p.name),seed:crypto.randomInt(1,4294967296)});
  }else if(op==='act'){
   check(d.game,'对局还未开始。');
   budget(key,'actions',60,45);
   if(b.action==='pick'||b.action==='unpick'){
    // Another tab may have changed this seat's lock on the same pack.
    // Other players' picks must never invalidate a pending unlock.
    const player=d.seats[seat];
    check(b.since===undefined||b.since>=(player.pickRev||0),'对局已更新，已为你同步最新桌面。',409);
    player.pickRev=d.rev+1;
   }
   m=new Match({saved:d.game});
   try{story=m.apply(seat,b.action,b.args)}
   catch(e){throw new Fault(/[\u4e00-\u9fff]/.test(e.message)?e.message:'当前无法执行此操作。',409)}
   if(story){d.stories.push({rev:d.rev+1,story});d.stories=d.stories.slice(-6)}
  }else throw new Fault('无法识别该操作。');
  d.receipts=[...d.receipts.slice(-31),key+b.id];
  await store(r,d,m);send(r,key,res,b.since);
 });
}
async function api(req,res,ip){
 budget(ip,'envelope',1150,1050);
 Guard.source(req);
 check(req.headers['content-type']?.split(';')[0].trim().toLowerCase()==='application/json','需要 JSON。',415);
 check(!req.headers['content-encoding']||req.headers['content-encoding']==='identity','格式错误。',415);
 check(!(Number(req.headers['content-length'])>8192),'请求过大。',413);
 const auth=req.headers.authorization;
 check(typeof auth==='string'&&/^Bearer [0-9a-f]{64}$/.test(auth),'座位凭据无效。',403);
 const key=hash(auth.slice(7)),chunks=[];
 let size=0;
 for await(const part of req){size+=part.length;check(size<=8192,'请求过大。',413);chunks.push(part)}
 let b;
 try{b=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks)))}
 catch{throw new Fault('格式错误。')}
 Guard.validate(b);
 Guard.allowance(ip,b.op);
 res.incremental=b.proto===2&&(b.op==='act'||b.op==='watch'||b.op==='start');
 res.roster=b.roster;
 await handle(b,key,res,ip);
}
async function serve(req,res){
 const url=req.url.split('?')[0];
 if(!Guard.headers(req,res,url))return;
 const ip=Guard.client(req);
 res.compress=/\bgzip\b/.test(req.headers['accept-encoding']);
 if(url==='/api'&&req.method==='POST')return api(req,res,ip);
 if(url==='/welcome.html')budget(ip,'welcome',150,60);
 if(url==='/healthz'&&['GET','HEAD'].includes(req.method)){
  budget(ip,'health',90);
  return json(res,{game:'Stargazing',version:'orbit-9'});
 }
 budget(ip,'files',2600,1250);
 const item=files.get(url==='/'?'/index.html':url);
 if(!item||!['GET','HEAD'].includes(req.method))return json(res,{error:'页面不存在。'},404);
 const page=item.type.startsWith('text/html');
 const site=req.headers['sec-fetch-site'];
 const destination=req.headers['sec-fetch-dest'];
 if(site==='cross-site'||site==='same-site'){
  check(page&&(!destination||destination==='document'),'请从游戏页面操作。',403);
 }
 if(url==='/listen.html'&&destination==='iframe')Guard.source(req);
 const immutable=!page&&req.url===url+'?v='+item.version;
 res.setHeader('Cache-Control',immutable?'public, max-age=31536000, immutable':
   url==='/welcome.html'?'public, max-age=3600':url.startsWith('/assets/')?'public, max-age=86400':'public, no-cache');res.setHeader('ETag',item.tag);res.setHeader('Vary','Accept-Encoding');
 if(req.headers['if-none-match']===item.tag){res.writeHead(304);return res.end()}
 res.setHeader('Content-Type',item.type);
 if(req.method==='HEAD')return res.end();
 const br=item.br&&/\bbr\b/.test(req.headers['accept-encoding']);
 const size=br?item.br:item.size;
 const cost=sourceMedia&&(url.startsWith('/assets/')||url==='/listen.js')?Math.ceil(size/sourceWeight):size;
 // Meter data-bearing responses, not cache hits. Leave gameplay bandwidth separate.
 if(url.startsWith('/assets/')||url==='/listen.js'){
  budget(ip,'assets',56*Guard.MiB,6*Guard.MiB,cost);
  budget('*','all-assets',96*Guard.MiB,8*Guard.MiB,cost);
 }
 else budget(ip,'pages',18*Guard.MiB,3*Guard.MiB,cost);
 if(br){
  res.setHeader('Content-Encoding','br');pipeline(fs.createReadStream(item.file+'.br'),res,()=>{});return;
 }
 const stream=fs.createReadStream(item.file);
 if(res.compress&&item.type.startsWith('text/')){res.setHeader('Content-Encoding','gzip');pipeline(stream,zlib.createGzip({level:2}),res,()=>{})}
 else pipeline(stream,res,()=>{});
}
async function init(){
 await io.mkdir(db,{recursive:true});
 for(const f of await io.readdir(db)){
  if(!/^[A-Z2-9]{6}\.json$/.test(f))continue;
  try{
   const d=JSON.parse(await io.readFile(path.join(db,f),'utf8'));
   if(d.code+'.json'!==f)continue;
   if(expiredRoom(d,d.updated,Date.now())){await io.unlink(roomPath(d.code));continue}
   const r=room(d);rooms.set(d.code,r);
  }catch{console.warn('Could not load one room file.')}
 }
 const started=Date.now();
 setInterval(Guard.sweep,60000).unref();
 setInterval(()=>{
  const now=Date.now();
  for(const [code,r] of rooms){
   if(mask(r)!==r.mask)wake(r);
   if(now-r.d.updated<90000)continue;
   if(r.queue)continue;
   enqueue(r,async()=>{
    const current=r.d;
    const lastSeen=Math.max(current.updated,...r.seen.values());
    if(expiredRoom(current,lastSeen,now))return retire(r);
    if(current.game||!mask(r)){
     if(!mask(r)&&now-lastSeen>120000){r.snapshots.clear();r.shared=null}
     return;
    }
    const d={...current};
    const expired=p=>p&&now-(r.seen.get(p.key)||Math.max(p.joined,started))>120000;
    if(!d.seats.some(expired))return;
    d.seats=d.seats.map(p=>expired(p)?null:p);
    if(!d.seats[d.host])d.host=d.seats.findIndex(p=>online(r,p));
    await store(r,d,null);
   }).catch(()=>console.warn('Room maintenance postponed.'));
  }
 },5000).unref();
 const server=http.createServer({maxHeaderSize:16384,requestTimeout:15000,headersTimeout:10000,connectionsCheckingInterval:5000},(req,res)=>serve(req,res).catch(e=>{
  if(res.destroyed||res.writableEnded)return;
  if(res.headersSent){res.destroy();return}
  if(!req.complete)res.setHeader('Connection','close');
  if(e.retry)res.setHeader('Retry-After',String(e.retry));
  if(!(e instanceof Fault))console.error('Room operation failed:',e.code||e.name);
  json(res,{error:e instanceof Fault?e.message:'同步暂时失败，请稍后重试。'},e.status||503)
 }));
 server.keepAliveTimeout=5000;server.maxRequestsPerSocket=300;
 server.maxConnections=768;server.setTimeout(35000);
 server.listen(Number(process.env.PORT||8080),process.env.HOST||'0.0.0.0',()=>console.log('Stargazing online',server.address().port));
}
init().catch(e=>{console.error(e.code||e.name);process.exit(1)});

