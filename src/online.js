/* One seat per room in this browser. Only random seat keys live on the device.
   All moves, including simultaneous choices, are acknowledged by the same server. */
(function(root){
 'use strict';
 const KEY='stargazing.table.', hex=bytes=>Array.from(crypto.getRandomValues(new Uint8Array(bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 const valid=c=>typeof c==='string'&&/^[A-Z0-9]{6}$/.test(c);
 const param=new URLSearchParams(location.search);
 const invite=valid(param.get('room'))?param.get('room'):'';
 let code=invite,key='',view=null,busy=false,failed=false,ticket=0,wake,poll,error='',callbacks;
 let resultEnd=0,resultTimer;
 function clearCountdown(){clearTimeout(resultTimer);resultEnd=0}
 function tickResults(){
  clearTimeout(resultTimer);
  if(!resultEnd)return;
  const ms=resultEnd-Date.now();
  if(ms<=0)return exit('结算时间已到，房间已自动关闭。');
  const s=Math.ceil(ms/1000);
  const clock=document.getElementById('results-timer');
  if(clock)clock.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  resultTimer=setTimeout(tickResults,Math.min(1000,ms));
 }
 const pause=t=>new Promise(done=>{const timer=setTimeout(done,t);wake=()=>{clearTimeout(timer);done()}});
 const nextRequest={create:0,join:0,room:0};
 const closed=new Set(['该座位已释放，请重新加入。','没有这个房间的座位，请重新加入。','房间已关闭。','找不到房间，可能已解散或过期。']);
 function unavailable(status,reason){
  const error=new Error(reason||(status===429?'房间请求较多，请稍后重试。':'当前游戏服务繁忙，请稍后再试。'));
  error.status=status;
  error.expired=(status===403||status===404)&&closed.has(reason);
  return error;
 }
 function saved(){
  const seats=[];
  try{for(const k of Object.keys(localStorage).filter(k=>k.startsWith(KEY))){
    if(!valid(k.slice(KEY.length)))continue;
    try{
     const s=JSON.parse(localStorage.getItem(k));
     if(s&&k===KEY+s.code&&s.at>Date.now()-86400000&&(!s.until||s.until>Date.now())&&s.token?.length===64)seats.push(s);
     else localStorage.removeItem(k);
    }catch{localStorage.removeItem(k)}
  }}catch{}
  return seats.sort((a,b)=>b.at-a.at);
 }
 function forget(c){try{localStorage.removeItem(KEY+c)}catch{}}
 function remember(){
  try{localStorage.setItem(KEY+code,JSON.stringify({code,token:key,name:view.players[view.seat].name,at:Date.now(),until:resultEnd||undefined}))}
  catch{callbacks.hint('无法保存座位，请勿关闭此页。')}
 }
 function url(c){return location.origin+location.pathname+(c?'?room='+c:'')}
 function halt(){ticket++;poll?.abort();wake?.();poll=null}
 function status(text){callbacks.status(text)}
 async function request(body,secret,controller=new AbortController()){
  const scope=body.op==='create'||body.op==='join'?body.op:'room';
  if(nextRequest[scope]>Date.now())throw unavailable(429);
  const base=view;
  const roster=base?.players?.reduce((bits,p,i)=>p?.online?bits|1<<i:bits,0);
  const timer=setTimeout(()=>controller.abort(),body.op==='watch'?30500:20000);
  try{
   const response=await fetch('/api',{method:'POST',cache:'no-store',redirect:'error',signal:controller.signal,
     headers:{'Content-Type':'application/json','Authorization':'Bearer '+secret},body:JSON.stringify({...body,proto:2,roster})});
   if(response.status===429){
    const seconds=response.headers.get('Retry-After');
    const delay=/^\d+$/.test(seconds)?Math.max(1000,Number(seconds)*1000):2000;
    nextRequest[scope]=Date.now()+Math.min(60000,delay+Math.floor(Math.random()*400));
   }
   // A proxy can serve HTML even for a 403 or 404. Only explicit game errors release a seat.
   const v=await response.json().catch(()=>null);
   if(!response.ok)throw unavailable(response.status,typeof v?.error==='string'?v.error:'');
   if((body.op==='watch'&&v?.idle===true)||(body.op==='leave'&&v?.left===true))return v;
   if(!valid(v?.code)||!Number.isSafeInteger(v.rev)||!Number.isInteger(v.seat))throw unavailable(response.status);
   if(v.delta){
    try{return root.SGWire.restore(base,v)}
    catch{
     if(body.op==='sync')throw unavailable(response.status);
     return request({op:'sync',code:body.code,since:base?.rev},secret,controller);
    }
   }
   if(!Array.isArray(v.players)||!v.players[v.seat]||v.idle||v.left)throw unavailable(response.status);
   return v;
  }finally{clearTimeout(timer)}
 }
 function receive(v,action){
  const old=view;
  failed=false;error='';
  if(!v.idle&&(!old||v.rev>=old.rev)){
   if(v.game?.state.phase==='GAME_OVER'&&Number.isFinite(v.resultMs)){
    const deadline=Date.now()+v.resultMs;
    resultEnd=Math.min(resultEnd||deadline,deadline);
   }
   view=v;code=v.code;remember();history.replaceState(null,'',url(code));
   if(!old||old.stamp!==view.stamp||action)callbacks.render(view,old,action);
   if(resultEnd)tickResults();
  }
  status('');
 }
 function exit(message,keep=false){
  clearCountdown();halt();if(!keep)forget(code);view=null;key='';code='';busy=failed=false;error=message;
  history.replaceState(null,'',url());callbacks.render(null,null,'exit');
 }
 async function watch(t){
  let tries=0;
  // Results are immutable. The clock needs no further network requests.
  while(t===ticket&&view&&!busy&&!resultEnd){
   // A tab becoming visible or going back online must also respect Retry-After.
   const wait=nextRequest.room-Date.now();
   if(wait>0){await pause(wait);continue}
   let v;
   try{
    poll=new AbortController();
    // After an outage request an immediate snapshot instead of waiting for another move.
    v=await request({op:'watch',code,stamp:failed?undefined:view.stamp,since:view.rev},key,poll);
   }catch(e){
    if(t!==ticket)return;
    if(e.expired)return exit(e.message);
    failed=true;status('断线重连中…');
    const backoff=Math.min(9000,900*2**(tries++));
    await pause(Math.max(nextRequest.room-Date.now(),backoff*(.8+Math.random()*.4)));
    continue;
   }
   if(t!==ticket)return;
   tries=0;receive(v);
  }
 }
 async function send(op,params={},secret=key){
  if(busy)return;
  if(failed&&op==='act'){wake?.();callbacks.hint('正在恢复连接，请等桌面同步后再试。');return}
  halt();const t=ticket;
  busy=true;error='';
  const body={op,code,step:view?.step,id:hex(16),since:view?.rev,...params};
  if(!view?.game)callbacks.render(view,view,'busy');
  status('同步中…');
  let v,issue;
  // A lost response may follow a committed action. Resume the read-only watch, never replay it.
  try{v=await request(body,secret)}catch(e){issue=e}
  if(t!==ticket)return;
  busy=false;
  if(!v){
   if(issue.expired&&op!=='join'&&op!=='create')return exit(issue.message);
   error=issue.status?issue.message:'连接中断，请检查网络后重试。';
   if(view?.game)callbacks.hint(error);
   else callbacks.render(view,view,'error');
   status('');
  }else if(v.left)return exit('',v.retained);
  else{key=secret;receive(v,op==='act'?params.action:op)}
  if(view)watch(t);
 }
 function resume(c){
  const s=saved().find(x=>x.code===c);
  if(s){code=c;send('sync',{code:c},s.token)}
  else callbacks.render(null,null,'home');
 }
 function leave(){
  if(busy)return;
  if(resultEnd)return exit('');
  if(failed)return exit('',true);
  send('leave');
 }
 function lobby(host){
  const a={busy,error,leave,resize:count=>send('resize',{count}),ready:ready=>send('ready',{ready}),start:()=>send('start'),
    saved:saved().map(({code,name})=>({code,name})),resume,invite:view?url(code):code,
    listen:callbacks.listen,theatre:callbacks.theatre,local:callbacks.local,
    create:(name,count,pin)=>send('create',{name,count,...(pin?{pin}:{})},hex(32)),
    join:(name,c,pin)=>send('join',{name,code:c,...(pin?{pin}:{})},hex(32))};
  if(view)root.StarLobby.room(host,view,a);
  else root.StarLobby.home(host,a);
 }
 function bind(c){
  callbacks=c;
  root.addEventListener('online',()=>wake?.());
  document.addEventListener('visibilitychange',()=>{
   if(!document.hidden&&resultEnd)return tickResults();
   if(!document.hidden&&view&&!busy){halt();watch(ticket)}
  });
  if(code&&saved().some(s=>s.code===code))resume(code);
  else callbacks.render(null,null,'home');
 }
 root.StarLink={bind,lobby,leave,act:(action,args)=>send('act',{action,args}),get busy(){return busy}};
})(window);
