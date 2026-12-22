/* Offline, deterministic stereo foley. Render in sample time, including the room tail.
   A single AudioBufferSource per gesture keeps the timing stable during visual effects. */
(function(root) {
  'use strict';
  const scenes=root.ResonanceScenes, gestures=root.ResonanceFoley;
  const scores=[root.AuroraOrbit,root.AuroraHarmonics,root.AuroraEvents];
  // The three event scores replace the same numbered foley takes. An older
  // standalone host that omits this script can still play the original cues.
  if(root.StardustAudio)scores.push(root.StardustAudio);
  const source=new Map(scores.flatMap(score=>Object.keys(score.labels).map(id=>[id,score])));
  const labels={
    Star:['星光三和弦','枫木音阶','银色泛音'],
    Lunar:['点火升空','气阀与引擎','深空推进'],
    Block:['合金卸力','铜板回弹','护盾反射'],
    Pick:['抽出卡片','软木轻触','指尖拨音'],
    Turn:['星轨交接','木铃轻叩','月台回声'],
    Draw:['纸牌滑入','木桌落牌','翻页轻响'],
    ...gestures.labels,...scenes.labels,...Object.assign({},...scores.map(x=>x.labels))
  };
  // Slots 0–2 are current takes. Revised cues also keep 3–5 for Aurora and
  // selected first-edition recordings use 6. Never compact these serialized IDs.
  const fresh=new Map([root.SonataFactory,root.SonataCombos].flatMap(score=>Object.keys(score.labels).map(id=>[id,score])));
  const revisions={...root.SonataFactory.labels,...root.SonataCombos.labels,
    Market:['橡皮印章','按压回弹','木柄重印'],Blackhole:['引力坍塌','时间断层','深空挽歌']};
  const revised=Object.freeze(Object.keys(revisions));
  for(const id of revised)labels[id]=[...revisions[id],...labels[id]];
  labels.Epoch=[...labels.Epoch,null,null,null,'天穹展开'];
  labels.Meteor.push('风铃许愿');
  const has=(id,v)=>Object.hasOwn(labels,id)&&Number.isInteger(v)&&typeof labels[id][v]==='string';
  const recommended=Object.freeze({Launch:1,Wishing:2,Task:0,Turn:0,Epoch:6,StarRain:0,MeteorShower:0,CelestialHarvest:0});
  for(const row of Object.values(labels)) Object.freeze(row);
  Object.freeze(labels);
  const rate=24000, tau=2*Math.PI, noop=()=>{}, memory=new Map(), active=new Set();
  const accents=new Set(['Task','Wish12','Winner','Defense','Launch','Wishing','Dyson','Matter']);
  const lengths={Pick:.23,Turn:.76,Draw:.36,Block:.96,Star:1.22,Lunar:1.58,...gestures.lengths,...scenes.lengths,...Object.assign({},...scores.map(x=>x.lengths))};
  const at=t=>Math.round(t*rate), hz=n=>293.66477*Math.pow(2,n/12);
  const timbres=[
    // ratio, gain, fraction of decay. Slight splitting in metal modes gives beating.
    [[1,.77,1],[1.004,.24,.88],[2.002,.35,.49],[2.76,.22,.26],[4.05,.105,.21],[5.31,.055,.09]],
    [[1,.87,.85],[2.001,.49,.47],[3.011,.27,.39],[4.025,.15,.31],[5.053,.06,.19],[8.13,.045,.1]],
    [[.5,.38,.8],[.995,.49,.82],[1.003,.45,1],[1.5,.16,.7],[2.012,.25,.5],[3.96,.06,.5]]
  ];
  function compose(ctx,id,v,pair,remake=false) {
    const score=remake?fresh.get(id):source.get(id);
    const big=accents.has(id), seconds=score?.lengths[id]??lengths[id], n=at(seconds);
    const buffer=ctx.createBuffer(2,n,rate), l=buffer.getChannelData(0),r=buffer.getChannelData(1);
    let seed=4311317+v*121+(pair?271:0);
    for(const ch of id) seed=Math.imul(seed,31)+ch.charCodeAt(0)|0;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2147483648-1;
    // Constant pitch modes use a damped digital resonator with precomputed coefficients.
    function ring(t,f,g,d,attack=.002,x=0) {
      if(f>9800||f<20)return;
      const start=at(t),end=Math.min(n,start+at(d*6.1)),step=f*tau/rate;
      const radius=Math.exp(-1/(rate*d)),a=2*radius*Math.cos(step),b=radius*radius;
      const onset=Math.exp(-1/(rate*attack)), gl=g*(1-.63*x),gr=g*(1+.63*x);
      let y=0,z=-Math.sin(step)/radius,muted=1;
      for(let i=start;i<end;i++){
        const s=y*(1-muted);
        l[i]+=gl*s;r[i]+=gr*s;
        const k=a*y-b*z;z=y;y=k;muted*=onset;
      }
    }
    // Time varying band-pass noise. Interrupting the pressure with low fluctuations
    // turns a smooth air current into a pulsing exhaust or a short mechanical scrape.
    function air(t,len,lo,hi,g,peak=.25,pan=0,travel=0,q=.52,flutter=0) {
      const N=at(len),start=at(t),end=Math.min(start+N,n),turn=1/Math.max(peak*N,1);
      const tail=1/Math.max((1-peak)*N,1),df=Math.pow(hi/lo,1/N);
      let f=lo,low=0,band=0,bump=0,target=0,speed=0;
      for(let i=start,j=0;i<end;i++,j++) {
        if((j&15)===0)speed=2*Math.sin(Math.PI*Math.min(6200,f)/rate);
        if(flutter&&j%103===0)target=rand();
        bump+=(target-bump)*.043;
        f*=df;
        low+=speed*band;
        band+=speed*(rand()-low-q*band);
        let env=Math.min(j*turn,(N-j)*tail);
        env=env*env*(3-2*env);
        const s=band*g*env*(1+flutter*bump),x=pan+j/N*travel;
        l[i]+=s*(1-.65*x);r[i]+=s*(1+.65*x);
      }
    }
    function glide(t,d,f0,f1,g,peak=.28,pan=0,travel=0,rich=.17) {
      const N=at(d),start=at(t),end=Math.min(n,start+N),ratio=Math.pow(f1/f0,1/N);
      let phi=0,speed=tau*f0/rate;
      for(let i=start,j=0;i<end;i++,j++) {
        const u=j/N,env=Math.min(u/peak,(1-u)/(1-peak)),x=pan+u*travel;
        phi+=speed;speed*=ratio;
        const s=(Math.sin(phi)+rich*Math.sin(phi*2.004))*g*env*env*(3-2*env);
        l[i]+=s*(1-.7*x);r[i]+=s*(1+.7*x);
      }
    }
    function bell(t,p,g=.3,d=.23,x=0,tone=v) {
      const freq=hz(p),attack=[.004,.0013,.021][tone];
      g*=Math.pow(2,-p/54);
      for(const [ratio,weight,sustain] of timbres[tone])
        ring(t,ratio*freq,weight*g,d*sustain,attack/Math.sqrt(ratio),x);
      if(tone===1){
        ring(t,182,g*.34,.04,.002,x);
        ring(t,407,g*.13,.024,.0005,x);
      }
      air(t,tone===1?.035:.044,tone===1?1360:3860,720,g*(tone===1?.16:.052),.043,x);
    }
    function notes(t,seq,gap,g=.3,d=.25,spread=1,tone=v) {
      seq.forEach((p,i)=>bell(t+gap*i,p,g*(i===seq.length-1?1.12:i===0?1:.8),d,
        spread*(i/Math.max(1,seq.length-1)-.5),tone));
    }
    function pad(t,seq,g,d=.54,attack=.14) {
      for(const [i,p] of seq.entries()){
        const f=hz(p),x=.46*(i%2?1:-1);
        ring(t+.019*i,f*.995,g,d,attack,x);
        ring(t+.019*i,f*1.004,g*.95,d,attack,-x);
        ring(t+.019*i,f*2.001,g*.37,d*.84,attack*1.33,x);
      }
    }
    function latch(t,g=1,x=0,metal=true) {
      const f=metal?584:231;
      air(t,.043,metal?4540:2240,640,g*.28,.04,x);
      for(const [k,w] of [[1,.43],[1.41,.26],[2.54,.18],[4.22,.1]])
        ring(t,f*k,g*w,.024/k,.0007,x);
      ring(t,104,.24*g,.042,.002,x);
    }
    function thud(t,g=1) {
      glide(t,.38,158,41,g*.45,.05);
      ring(t,64,g*.24,.145,.009);
      air(t,.24,520,97,g*.6,.03,0,0,.77,.72);
    }
    function ignite(t,side) {
      latch(t,.68,side,v!==1);latch(t+.067,.5,side*.5);
      air(t+.045,.23,4400,1260,.2,.24,side);
      thud(t+.121,v===2?1.28:.89);
      air(t+.093,1.24,[178,382,90][v],[682,1420,420][v],1.05,.22,side,-.35*side,.83,.96);
      air(t+.103,.94,950,[2780,4620,1260][v],.17,.34,-side,side,.84,.67);
      air(t+.15,1.21,310,135,.89,.37,-side,side,.62,.96);
      glide(t+.096,1.23,[48,77,32][v],[173,319,97][v],.22,.32,side,-side,.53);
      if(v===2)glide(t+.29,.9,107,479,.096,.51);
    }
    function shimmers(t,count,span,g) {
      const pitches=[12,14,19,21,24,28,31];
      for(let i=0;i<count;i++){
        const when=t+span*(i+.33*rand()+.4)/count;
        const f=hz(pitches[(i*5+v)%pitches.length]);
        ring(when,f,g*(.66+.3*rand()),.086,.007,rand()*.82);
      }
    }
    const tools={l,r,n,rate,at,hz,rand,ring,air,glide,thud,tau};
    if(score){
      score.render(id,v,pair,tools);
      root.AuroraHall.send(score.rooms?.[id]??id,tools);
    }else if(Object.hasOwn(scenes.labels,id))scenes.render(id,v,pair,tools);
    else if(Object.hasOwn(gestures.labels,id))gestures.render(id,v,pair,tools);
    else switch(id){
      case 'Turn': {
        // A short left-to-right handoff. Keep both voices centered enough for a phone speaker.
        if(v===0){
          for(const [t,f,x,g,d] of [[0,493.88,-.26,.68,.062],[.133,659.25,.24,.85,.123]]){
            ring(t,f,g,d,.006,x);ring(t,f*.5,g*.31,d*.82,.009,x);
            ring(t+.002,2.01*f,g*.16,d*.53,.005,x);
            ring(t+.01,f*1.004,g*.14,d*.8,.022,-x);
          }
        }else if(v===1){
          for(const [t,f,x,g] of [[0,392,-.26,.71],[.112,587.33,.25,1]]){
            ring(t,f,g,.052,.0018,x);ring(t,f*2.71,g*.29,.024,.002,x);
            ring(t,f*1.5,g*.19,.039,.002,x);ring(t,f/2,g*.33,.073,.004,x);
            air(t,.038,1580,590,.081,.055,x,x);
          }
        }else{
          ring(.001,440,.8,.19,.019,0);ring(.006,880,.175,.09,.013,-.16);
          ring(.035,220,.36,.163,.031,.1);ring(.094,660,.48,.141,.024,.22);
          ring(.135,442,.14,.137,.04,-.26);
        }
        break;
      }
      case 'Pick':
        air(0,.108,[1750,680,2860][v],[4630,1510,1200][v],.23,.51,-.2,.45,.83,.53);
        if(v===2)bell(.024,7,.13,.039,0,1);else latch(.052,.18,0,false);
        break;
      case 'Draw':
        for(let i=0;i<2;i++)air(.043*i,.163,[4390,1790,3060][v],807,.19,.43,-.6,.93,.79,.62);
        if(v===1){
          ring(.17,162,.24,.032,.002,.22);ring(.171,323,.08,.024,.001,.19);
        }else{
          air(.114,.129,v?3780:2040,620,.126,.51,.19,.21,.9,.35);
          if(v===2)air(.202,.099,1200,3540,.17,.16,.39,-.8,.84,.55);
        }
        break;
      case 'Star':
        notes(.001,[[0,7,16],[-5,4,9],[7,14,24]][v],[.135,.112,.164][v],.36,.26);
        pad(.25,[-12,0,7],.082,.31,.047);shimmers(.24,7,.38,.038);
        break;
      case 'Lunar':
        ignite(0,pair?-.61:-.2);
        if(pair)ignite(.147,.61);
        break;
      case 'Block':
        latch(0,.8,0,v!==1);thud(0,.71);
        for(const f of [1,1.49,2.28,3.09,6.34])
          ring(.01,[356,241,496][v]*f,.36/f,.235/Math.sqrt(f),.0016,rand()*.48);
        air(.03,.552,1050,4307,.136,.112,.01,.7);
        if(v===2)glide(.064,.485,270,1260,.09,.12);
        break;
    }
    // Cross-fed, filtered early reflections. Keep short UI foley almost dry.
    const dry=id==='Pick'||id==='Draw',send=score ? .083 : dry ? .034 : big ? .224 : .167;
    const a=at(.0391),b=at(.0519),c=at(.1337),d=at(.1449);
    let wetL=0,wetR=0,lowL=0,lowR=0;
    for(let i=0;i<n;i++){
      wetL=.41*wetL+.59*((i>=a?r[i-a]:0)+(i>=d?l[i-d]*.45:0));
      wetR=.41*wetR+.59*((i>=b?l[i-b]:0)+(i>=c?r[i-c]*.45:0));
      const fade=Math.min(1,(n-1-i)/(rate*(dry?.03:.148)));
      const x=l[i]+send*wetL,y=r[i]+send*wetR;
      lowL+=.006*(x-lowL);lowR+=.006*(y-lowR);
      l[i]=(x-lowL)*fade;r[i]=(y-lowR)*fade;
    }
    root.ResonanceMix.balance([l,r],rate,id);
    if(remake&&(id==='Meteor'||id==='Lunar')){
      for(let i=0;i<n;i++){l[i]*=.83;r[i]*=.83}
    }
    return buffer;
  }
  // Precomputed copies of the most expensive scenes avoid blocking the
  // first visual frame on slower machines. The synth is also the fallback.
  function cached(ctx,key,id){
    const clip=root.SonataPCM?.[key],encoded=clip||root.OrbitCache?.[key];
    if(!encoded)return null;
    try{
      const pcm=root.atob(encoded),frames=clip?pcm.length/4:at(lengths[id]);
      if(pcm.length!==4*frames)return null;
      const buf=ctx.createBuffer(2,frames,clip?48000:rate);
      for(let c=0;c<2;c++){
        const samples=buf.getChannelData(c);
        for(let i=0,j=2*c;i<frames;i++,j+=4){
          const q=pcm.charCodeAt(j)+(pcm.charCodeAt(j+1)<<8);
          samples[i]=(q>32767?q-65536:q)/32767;
        }
      }
      return buf;
    }catch(_){return null}
  }
  let context=null;
  function getAudio(){
    if(!context||context.state==='closed'){
      const Ctor=root.AudioContext||root.webkitAudioContext;
      if(!Ctor)return null;
      context=new Ctor();
    }
    return context;
  }
  function warmup() {
    try{
      const ctx=getAudio();
      if(!ctx)return Promise.resolve(false);
      return Promise.resolve(ctx.state==='running'?true:ctx.resume()).then(()=>ctx.state==='running',()=>false);
    }catch(_){return Promise.resolve(false)}
  }
  function stop(){for(const end of [...active])end()}
  function play(id,variant=0,options={}){
    if(!Object.hasOwn(labels,id))return noop;
    const v=has(id,+variant)?+variant:(recommended[id]??0),pair=!!options?.double&&(id==='Lunar'||id==='Launch');
    const key=id+'/'+v+(pair?'/pair':'');
    let ctx,source,bus,envelope,done=false,started=false;
    function release(){
      done=true;active.delete(cancel);
      try{source?.disconnect();envelope?.disconnect();bus?.disconnect()}catch(_){}
    }
    function cancel(fade=.042){
      if(done)return;
      done=true;active.delete(cancel);
      if(!started)return release();
      try{
        const t=ctx.currentTime;
        bus.gain.cancelScheduledValues(t);
        bus.gain.setValueAtTime(bus.gain.value,t);
        bus.gain.linearRampToValueAtTime(0,t+fade);
        source.stop(t+fade+.003);
      }catch(_){release()}
    }
    try{
      ctx=getAudio();if(!ctx)return noop;
      const pending=ctx.state==='running'?null:warmup();
      source=ctx.createBufferSource();bus=ctx.createGain();
      const recording=root.SGClips?.load(key,ctx);
      if(!recording&&!memory.has(key)){
        if(memory.size>=20)memory.delete(memory.keys().next().value);
        memory.set(key,cached(ctx,key,id)||compose(ctx,id,v%3,pair,v<3&&fresh.has(id)));
      }
      if(!recording)source.buffer=memory.get(key);
      const limit=x=>Math.min(1.5,Math.max(0,x));
      bus.gain.value=Number.isFinite(options?.volume)?limit(options.volume):1;
      cancel.setVolume=x=>{if(!done)bus.gain.setTargetAtTime(limit(x),ctx.currentTime,.012)};
      cancel.alive=()=>!done;
      envelope=ctx.createGain();
      source.connect(envelope);envelope.connect(bus);bus.connect(ctx.destination);source.onended=release;
      active.add(cancel);
      const begin=()=>{
        if(done||ctx.state!=='running')return release();
        try{
          const when=ctx.currentTime+Math.min(6,Math.max(0,Number(options?.delay)||0));
          const max=options.window;
          if(max>0&&max<source.buffer.duration){
            const fade=Math.min(.56,max*.25);
            envelope.gain.setValueAtTime(1,when+max-fade);
            envelope.gain.linearRampToValueAtTime(0,when+max);
          }
          source.start(when);
          if(max>0&&max<source.buffer.duration)source.stop(when+max+.01);
          started=true;
        }catch(_){release()}
      };
      if(recording){
        Promise.all([recording,pending]).then(([buffer])=>{
          if(done)return;
          source.buffer=buffer;begin();
        },release).catch(release);
      }else if(pending)pending.then(begin,release);else begin();
      return cancel;
    }catch(_){release();return noop}
  }
  root.NovaSound=Object.freeze({labels,has,revised,recommended,warmup,play,stop});
})(typeof window==='undefined'?globalThis:window);
