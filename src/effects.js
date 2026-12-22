/* A single disposable visual channel. Only app.js is allowed to commit actions. */
(function(root){
  'use strict';
  const {cos,sin,PI,min,max,exp,abs}=Math, TAU=2*PI;
  const colors={Star:'#ffda7b',Brilliance:'#ffdf92',Lunar:'#94e2ff',Discovery:'#91d2ff',Gemini:'#b8aeff',Nebula:'#ffacd2',Entropy:'#ff9abb',TimeFold:'#79e6d9',Meteor:'#a2f0d9',Blackhole:'#c9a9ff',Shield:'#85e7ff'};
  const key='stargazing.motion.v1',modes=['完整','简短','关闭'];
  let mode=0,current=null;
  const reduce=()=>!!root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function node(tag,cls,label) {
    const n=document.createElement(tag);n.className=cls;
    if(label!==undefined)n.textContent=label;
    return n;
  }
  function init(){
    try {mode=Number(root.localStorage.getItem(key))||0;}catch(_){}
    if(!modes[mode])mode=0;
    const btn=document.getElementById('fx-mode-btn');
    function refresh(){
      if(!btn)return;
      btn.textContent='演出 · '+modes[mode];
      btn.title='切换完整演出、简短战报或关闭演出。系统减少动态效果时使用静态战报。';
    }
    refresh();
    btn?.addEventListener('click',()=>{stop();mode=(mode+1)%3;refresh();try{root.localStorage.setItem(key,String(mode));}catch(_){}});
    root.addEventListener('keydown',e=>{if(current&&e.key==='Escape'&&!document.getElementById('modal')?.open){e.preventDefault();stop(true);}});
    root.addEventListener('pagehide',()=>stop());
    document.addEventListener('pointerdown',e=>{if(current&&!current.cinematic&&!current.layer.contains(e.target))stop(false,true);},true);
    // A visitor reading an invitation should not have to download the asteroid atlas.
    let loaded=false;
    root.prepareStage=()=>{
      if(!loaded&&mode===0&&!reduce()){
        loaded=true;root.SGStage?.preload?.();
      }
    };
    btn?.addEventListener('click',root.prepareStage);
  }
  function mute(){root.NovaLibrary?.silence();if(current?.audio){current.audio();current.audio=null;}}
  function stop(done=false,soft=false){
    const fx=current;if(!fx)return;
    if(soft)fx.audio?.(.145);else mute();
    current=null;clearTimeout(fx.timer);cancelAnimationFrame(fx.frame||0);
    fx.stage?.();
    for(const a of fx.motion)a?.cancel();
    for(const f of fx.cleanup)f();
    fx.layer.remove();
    if(done)fx.onDone?.();
  }
  function find(mark){
    if(!mark)return null;
    return document.querySelector('[data-player-index="'+mark.player+'"] [data-combo-key="'+mark.type+'"]');
  }
  function ping(fx,n,delay=0){
    if(!n?.animate)return;
    fx.motion.push(n.animate([{boxShadow:'0 0 0 transparent'},{offset:.22,background:fx.color+'47',boxShadow:'0 0 0 2px '+fx.color+',0 0 23px '+fx.color+'63',transform:'scale(1.07)'},{transform:'none'}],{duration:940,delay,easing:'ease-out'}));
  }
  function addClose(fx){
    const close=node('button','fx-skip',fx.preview?'返回预览  ×':'跳过演出  ›');close.type='button';
    fx.layer.append(close);fx.layer.addEventListener('click',()=>stop(true));
    const old=document.activeElement;
    for(const n of document.querySelectorAll('header.site-header,#app')){
      const prev=n.inert;n.inert=true;fx.cleanup.push(()=>n.inert=prev);
    }
    close.focus({preventScroll:true});
    fx.cleanup.push(()=>{if(old?.isConnected)old.focus?.({preventScroll:true});});
  }
  function impact(fx,story,sound){
    const a=story.attack,el=fx.layer,app=document.getElementById('app'),which=a.blocked?'shield':'hit';
    el.classList.add('fx-impact',which);
    el.id='asteroid-feedback';
    const heading=node('div','fx-attack-heading');
    heading.append(node('small','',story.tag),node('strong','','陨 石 打 击'));
    const label=node('div','fx-before',a.owner+' · '+a.combo+' × '+a.old);
    const box=copy(story);el.append(heading,label,box);
    const mark=fx.preview?null:find(a),counter=mark?.querySelector('b');
    if(counter&&!fx.preview&&Number(counter.textContent)===a.now){
      // The model has settled. Only the visible digit waits for the strike.
      counter.textContent=a.old;
      const reveal=()=>{counter.textContent=a.now;};
      const timer=setTimeout(reveal,1500);
      fx.cleanup.push(()=>{clearTimeout(timer);reveal();});
    }
    app.style.setProperty('--asteroid-impact-delay','1500ms');app.classList.add('asteroid-screen-shake--'+which);
    fx.cleanup.push(()=>{app.classList.remove('asteroid-screen-shake--'+which);app.style.removeProperty('--asteroid-impact-delay');});
    fx.stage=root.SGStage.play({host:el,shield:a.blocked,img:a.img,target:mark,impact:1500,duration:3800});
    if(sound)fx.audio=root.NovaLibrary?.asteroid(which,1500);
    if(!fx.preview)for(const m of story.marks)ping(fx,find(m),m.player===a.player?1920:1610);
  }
  function copy(story){
    const box=node('section','fx-copy');box.setAttribute('role','status'); 
    box.append(node('small','fx-tag',story.tag),node('strong','fx-title',story.title));
    for(const [index,line] of story.lines.entries()){
      const msg=index===0&&line.startsWith(story.title+'  ')?'组合数量  '+line.slice(story.title.length).trim():line;
      box.append(node('div','fx-line',msg));
    }
    return box;
  }
  function show(story,{sound=false,preview=false,onDone=null}={}){
    stop();
    const full=(mode===0||preview)&&!reduce();
    const strike=full&&story.kind==='asteroid'&&root.SGStage;
    const highlight=root.NovaDirector?.idFor(story);
    const major=full&&highlight;
    const delay=major&&strike?2710:0;
    const length=major?(strike?3050:root.NovaDirector.duration(major)):0;
    const layer=node('div','fx-root'),color=story.attack?.blocked?colors.Shield:colors[story.key]||(story.kind==='market'?'#8fe8d4':story.kind==='transfer'?'#bab2ff':'#ffc77f');
    const fx=current={layer,color,preview,onDone,cleanup:[],motion:[],cinematic:!!(strike||major||preview)};
    layer.style.setProperty('--accent',color);layer.dataset.fx=story.key;layer.dataset.kind=story.kind;
    const silentView=mode===2&&!preview;
    const ms=major?length+delay:strike?3800:highlight?2850:silentView?2500:preview?3200:!full?(story.kind==='asteroid'?2330:1650):story.kind==='pass'?1250:story.lines.length>2||story.achievement?2850:2220;
    fx.timer=setTimeout(()=>{if(current===fx)stop(true);},ms);
    if(!silentView)document.body.append(layer);
    if(fx.cinematic)addClose(fx);
    if(strike)impact(fx,story,sound);
    if(sound){
      const old=fx.audio;
      const other=root.NovaLibrary?.play(story,highlight,delay/1000,!full,(ms-delay-85)/1000);
      const short=(!strike&&story.kind==='asteroid')?root.NovaLibrary?.asteroid(story.attack.blocked?'shield':'hit',0):null;
      fx.audio=fade=>{old?.();other?.(fade);short?.();};
    }
    if(silentView)return;
    if(major){
      root.NovaDirector.run(fx,story,major,length,delay);
      return;
    }
    if(strike)return;
    if(preview)layer.classList.add('fx-preview');
    if(!full||story.kind==='pass')layer.classList.add('fx-brief');
    const box=node('div','fx-ribbon');layer.append(box);
    if(full&&story.kind!=='pass'){
      const art=node('canvas','fx-art');art.width=440;art.height=288;art.setAttribute('aria-hidden','true');
      box.append(art);miniature(fx,art,story,ms);
      if(!preview){
        for(const m of story.marks)ping(fx,find(m),250);
        if(story.offerId)ping(fx,document.querySelector('.market-mini-offer[data-offer-id="'+story.offerId+'"]'),110);
        if(story.kind==='epoch'||story.kind==='phase')ping(fx,document.querySelector('.epoch-banner'),400);
        if(story.unlocked)ping(fx,document.querySelector('.bases-panel [data-base-key="'+story.unlocked+'"]')||document.querySelector('.bases-panel .base-open'),480);
        if(story.achievement&&!story.unlocked)ping(fx,document.querySelector('.market-strip'),480);
      }
    }
    box.append(copy(story));
    if(!preview){
      const place=()=>{
        const board=document.querySelector('.center-column')?.getBoundingClientRect();
        const width=min(innerWidth-16,board?.width||innerWidth,full?584:450);
        box.style.width=width+'px';box.style.left=max(8,min(innerWidth-width-8,board?board.left+(board.width-width)/2:(innerWidth-width)/2))+'px';
        box.style.top=max(8,min(innerHeight*.15,(board?.top||0)+1))+'px';
      };
      place();root.addEventListener('resize',place);fx.cleanup.push(()=>root.removeEventListener('resize',place));
    }
    if(full&&box.animate)fx.motion.push(box.animate([{opacity:0,transform:'translateY(-9px) scale(.97)'},{opacity:1,transform:'none',offset:.09},{opacity:1,offset:.89},{opacity:0,transform:'translateY(-5px)'}],{duration:ms,fill:'both'}));
  }
  // Draw each miniature in local coordinates. The right side stays free for exact totals.
  function miniature(fx,art,story,ms){
    const c=art.getContext('2d');if(!c)return;
    let k=story.key;const accent=fx.color,start=performance.now();
    const tile=story.img?new Image():null;if(tile)tile.src=story.img;
    const destination=story.newIcon?new Image():null;if(destination)destination.src=story.newIcon;
    function line(x,y,X,Y,w,col){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();}
    function arc(x,y,r,col,w=1,from=0,to=TAU){c.beginPath();c.arc(x,y,r,from,to);c.lineWidth=w;c.strokeStyle=col;c.stroke();}
    function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}
    function halo(x,y,r,col){
      const f=c.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,col);f.addColorStop(.32,col+'77');f.addColorStop(1,col+'00');
      c.fillStyle=f;c.fillRect(x-r,y-r,r*2,r*2);
    }
    function star(x,y,r){
      halo(x,y,2.32*r,accent);
      c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+.1*r,y-.1*r,x+.8*r,y);c.quadraticCurveTo(x+.1*r,y+.1*r,x,y+r);
      c.quadraticCurveTo(x-.1*r,y+.1*r,x-.8*r,y);c.quadraticCurveTo(x-.1*r,y-.1*r,x,y-r);c.fillStyle='#fff9d8';c.fill()
    }
    function emblem(x,y,r,tileImage=tile){
      dot(x,y,r,'#112747');
      if(tileImage?.naturalWidth){
        c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();
        c.drawImage(tileImage,x-r,y-r*1.5,r*2,r*3);c.restore();
      }else star(x,y,r*.64);
      arc(x,y,r,accent,1.25);arc(x,y,r+4,accent+'6a');
    }
    const cycle=now=>{
      if(current!==fx)return;
      const t=max(0,(now-start)/1000),u=min(1,t/.85),v=1-(1-u)**3,b=TAU*t;
      c.setTransform(2,0,0,2,220,144);c.clearRect(-110,-72,220,144);
      for(let i=1;i<45;i++){const x=102*sin(27*i),y=63*cos(6.7*i);c.globalAlpha=.46+.41*sin(i*6+t*4);dot(x,y,i%6===0?1.3:.62,accent)}
      c.globalAlpha=1;
      if(['Star','StarlightPower','Brilliance'].includes(k)){
        const pts=[[-80,17],[-51,-22],[-10,-11],[14,-40],[54,-14],[74,19],[28,32],[-10,-11]];
        pts.forEach(([x,y],i)=>{const j=min(1,max(0,t*8-i*.78));if(i){const [X,Y]=pts[i-1];line(X,Y,X+j*(x-X),Y+j*(y-Y),1.5,'#ffdd95bb')}if(j)star(x,y,j*(6+2*sin(t*4+i)))});
        const pulse=min(1,max(0,t-.57));arc(-10,-11,7+53*pulse,'rgba(255,224,143,'+(1-pulse)+')',1.4);
      }else if(k==='Lunar'||k==='CelestialHarvest'){
        const x=-62+100*v,y=51-74*v+3*sin(b*.65);
        halo(43,-24,44,'#578bd1');dot(43,-24,26,'#dbeeff');dot(36,-30,24,'#294165');
        for(let ship=0;ship<(story.double?2:1);ship++){
        c.save();
        if(ship){c.translate(-24,22);c.scale(.8,.8)}
        for(let i=0;i<31;i++){
          const age=((i*7.5+t*26)%31)/31;
          dot(x-55*age+age*8*sin(17*i),y+54*age,3*(1-age),'#ffcb86')
        }
        c.save();c.translate(x,y);c.rotate(.77);halo(0,15,14,'#ffac52');
        c.fillStyle='#e8734d';c.beginPath();c.moveTo(-13,13);c.lineTo(0,-7);c.lineTo(13,13);c.lineTo(0,9);c.fill();
        c.fillStyle='#fff0d1';c.beginPath();c.ellipse(0,0,7,18,0,0,TAU);c.fill();dot(0,-5,4,'#132d4f');c.restore();c.restore();}
      }else if(['Meteor','StarRain','MeteorShower'].includes(k)){
        for(let i=0;i<7;i++){
          let f=(t*.68+i*.186)%1.32;
          const x=142-f*229+(i%3-1)*14,y=-85+f*117+sin(i*12)*29;
          const gr=c.createLinearGradient(x,y,x+65,y-37);gr.addColorStop(0,accent);gr.addColorStop(1,accent+'00');line(x,y,x+66,y-38,3,gr);star(x,y,5.5+i%3)
        }
      }else if(['Entropy','Blackhole','Nebula'].includes(k)){
        const neb=k==='Nebula';c.save();c.rotate(neb?-.27:-.38);c.scale(1,neb?.83:.54);
        c.globalCompositeOperation='lighter';
        for(let i=0;i<133;i++){
          const a=i*2.4+t*(neb?.72:1.45),r=neb?(18+32*sin(3*a*.33+i*2.61))*v:(19+(i*9-t*24+1060)%69);
          const x=cos(a)*r,y=sin(a)*r;
          c.globalAlpha=neb?.13:.37;
          if(neb)halo(x,y,10+i%18,i%2?accent:'#9c6eff');else arc(0,0,r,i%2?'#ea8cff':'#7796ff',1.1,a,a+.68)
        }
        c.restore();if(neb)star(0,0,12+2*sin(b));else{dot(0,0,22,'#000412');arc(0,0,22,accent,1.5);star(-25,12,5)}
      }else if(story.kind==='epoch'||k==='Gemini'){
        for(let i=0;i<3;i++){
          c.save();c.rotate(t*.56+i*PI/3);c.scale(1,.4);
          arc(0,0,57,accent+'99');const a=2*t+i;halo(57*cos(a),57*sin(a),12,accent);c.restore();
        }
        if(k==='Gemini'||k==='TimeFold'){for(const sign of [-1,1])star(24*cos(t)*sign,14*sin(t)*sign,12)}else star(0,0,16);
      }else if(story.kind==='market'){
        c.save();c.translate(0,24*(1-v));c.scale(max(.03,abs(cos(PI*v))),1);
        c.rotate(-.11+.06*sin(3*t));c.fillStyle='#0b2535';c.strokeStyle=accent;c.lineWidth=1.7;
        c.beginPath();c.roundRect(-31,-43,62,86,7);c.fill();c.stroke();arc(0,0,21,accent+'88');
        const short=(x,y,X,Y)=>line(x,y,X,Y,1.8,accent);
        const rect=(x,y,w,h)=>{c.strokeStyle=accent;c.lineWidth=1.6;c.beginPath();c.roundRect(x,y,w,h,2.5);c.stroke();};
        if(k==='Shield'){c.beginPath();c.moveTo(0,-14);c.lineTo(12,-10);c.lineTo(11,6);c.lineTo(0,15);c.lineTo(-11,6);c.lineTo(-12,-10);c.closePath();c.stroke();star(0,0,7)}
        else if(k==='Locker'){
          rect(-12,-4,24,16);arc(0,-4,7,accent,2,PI,TAU);star(0,4,5);
        }else if(k==='EventOrder'){
          rect(-14,-10,28,20);short(-13,-9,0,2);short(0,2,13,-9);star(0,3,5);
        }else if(k==='LunarDock'){
          dot(-2,-1,13,accent);dot(-7,-4,12,'#0b2535');star(-6,-4,6);
        }else if(k==='NebulaKit'){
          for(let j=0;j<3;j++){c.save();c.rotate(j*PI/3+.68*t);c.scale(1,.38);arc(0,0,16,accent,1.4);c.restore()}star(0,0,7);
        }else if(k==='DualStrike'||k==='Swap'){
          for(const s of [-1,1]){c.save();c.rotate(s===-1?PI:0);short(-10,-5,11,-5);short(6,-10,11,-5);short(6,0,11,-5);c.restore()}
        }else if(k==='WishAmp'){
          short(-12,9,1,0);short(-9,13,4,4);star(6,-5,10);
        }else if(root.SG.MARKET_TASKS[k]){
          short(-8,13,-8,-12);short(-8,-12,12,-5);short(12,-5,-8,1);star(-8,13,4);
        }else star(0,0,13);
        c.restore();star(35,-35,7);star(-35,25,4);
      }else{
        const x=-58+116*v;arc(-52,0,27,accent+'62');arc(52,0,27,accent+'62');line(-44,0,44,0,1.4,accent);
        const at=story.attack?.blocked?v<.5?x:-58+116*(1-v):x;
        if(destination)emblem(-58,0,18);
        emblem(at,-18*sin(v*PI),22,v>.55&&destination?destination:tile);
        star(0,0,6+(1-Math.abs(.5-v)*2)*15);star(41,22,5);
      }
      if(t*1000<ms)fx.frame=requestAnimationFrame(cycle);
    };
    fx.frame=requestAnimationFrame(cycle);
  }
  function examples(){
    const icon=root.SGStories.icon;
    const hit=blocked=>({key:blocked?'Shield':'Asteroid',kind:'asteroid',tag:'观测员 → 领航员',title:blocked?'护航拦截':'陨石命中',
      lines:[blocked?'领航员 · 登月计划  2 → 2 组 · 已保留':'领航员 · 登月计划  2 → 1 组  −3 分','观测员 · 陨石打击  1 → 2 组',blocked?'护航信标 −1 · 观测员 +2 分':'星光璀璨 · 观测员 +2 分'],
      attack:{type:'Lunar',owner:'领航员',old:2,now:blocked?2:1,img:icon('Lunar'),combo:'登月计划',blocked}});
    return [hit(false),hit(true),...[
      ['Star','星座组合','星座组合  4 → 5 组','+6 分 · 永久解锁 戴森球'],
      ['Lunar','登月计划','登月计划  2 → 4 组','+10 分 · 抽 2 张','登月对接器生效 · 星光璀璨'],
      ['Meteor','流星许愿','流星许愿  3 → 4 组','+3 分 · 愿力 3 → 4 · 立即获得1张临时流星雨','永久解锁 许愿机'],
      ['Nebula','星云成长','星云成长  4 → 5 组','+11 分 · 永久解锁 物质工厂'],
      ['Blackhole','黑洞','弃 4 张 · +8 分 · 抽 6 张','熵增纪元'],
      ['AsteroidBelt','偷取成功','领航员 · 星云成长  4 → 3 组  −3 分','观测员 · 星云成长  0 → 1 组  +3 分'],
      ['Locker','星港寄存','支付 1 张常规资源 · 下轮轮抽后取回','余牌 +2 分'],
      ['TimeFold','时空折叠','轮抽 6 张 · 常规余牌带到下轮','本轮无余牌分']
    ].map(([key,title,...lines])=>({key,title,lines,img:icon(key),tag:key==='TimeFold'?'新纪元':key==='Locker'?'星港集市':'观测员',
      kind:key==='TimeFold'?'epoch':key==='Locker'?'market':'combo',marks:[]}))];
  }
  root.SGEffects=Object.freeze({init,show,stop,mute,examples});
})(window);

