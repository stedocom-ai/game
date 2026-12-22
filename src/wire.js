/* Incremental projections. The server compares only the snapshots already filtered
   for this seat. Old clients, fresh sessions and evicted baselines get full state. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory();
 else root.SGWire=factory();
})(globalThis,()=>{
 'use strict';
 const object=x=>x!==null&&typeof x==='object';
 const same=(a,b)=>a===b||(a&&b&&a.round===b.round&&a.text===b.text&&a.report===b.report);
 function logDiff(a,b){
  // Newest messages append at the right. The log can roll over at 500.
  const n=Math.min(a.length,b.length);
  for(let size=n;size>0&&size>n-32;size--){
   let i=0;
   while(i<size&&same(a[a.length-size+i],b[i]))i++;
   if(i===size)return size===a.length&&size===b.length?null:[size,b.slice(size)];
  }
  return n||a.length!==b.length?[0,b]:null;
 }
 function diff(prev,next){
  const ops=[];
  function visit(a,b,path){
   if(a===b)return;
   if(object(a)&&object(b)&&Array.isArray(a)===Array.isArray(b)){
    if(Array.isArray(a)){
     if(a.length===b.length){
      for(let i=0;i<a.length;i++)if(a[i]!==b[i])visit(a[i],b[i],path.concat(i));
      return;
     }
    }else{
     const keys=Object.keys(b);
     if(Object.keys(a).length===keys.length&&keys.every(k=>Object.hasOwn(a,k))){
      for(const k of keys)if(a[k]!==b[k]&&!(k==='logs'&&path.length===1&&path[0]==='state'))visit(a[k],b[k],path.concat(k));
      return;
     }
    }
   }
   ops.push([path,b]);
  }
  visit(prev,next,[]);
  const logs=logDiff(prev.state.logs,next.state.logs);
  return logs?{ops,logs}:{ops};
 }
 function restore(last,packet){
  if(!packet.delta)return packet;
  const {delta,base,...view}=packet;
  if(!last?.game||last.rev!==base||last.seat!==view.seat||last.code!==view.code)throw new Error('Missing sync baseline');
  const game=structuredClone(last.game);
  for(const [path,value]of delta.ops){
   let part=game;
   if(!path.length)throw new Error('Missing patch path');
   for(let i=0;i<path.length;i++){
    const k=path[i];
    if(k==='__proto__'||k==='constructor'||k==='prototype'||!Object.hasOwn(part,k))throw new Error('Invalid patch path');
    if(i===path.length-1)part[k]=value;else part=part[k];
   }
  }
  if(delta.logs){
   const [keep,lines]=delta.logs;
   game.state.logs=game.state.logs.slice(game.state.logs.length-keep).concat(lines);
  }
  return {...view,game,players:view.players||last.players};
 }
 return Object.freeze({diff,restore});
});
