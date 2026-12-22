/* Public highlight composition. The timeline reads a settled story and never touches the engine. */
(function(root){
  'use strict';
  const SG=root.SG, {sin,cos,PI,min,max}=Math,TAU=2*PI;
  const clamp=t=>min(1,max(0,t));
  const themes={
    Dyson:['#ffd883','恒星加冕'], Launch:['#91deff','月面启航'], Wishing:['#e6acff','愿望共鸣'],
    Defense:['#72e5ff','天幕展开'], Matter:['#ffa5d9','星云绽放'], Task:['#88f4ce','任务完成'],
    Winner:['#ffdd94','星港凯旋'], Wish12:['#c4c0ff','愿力飞升'],
    TimeFold:['#85f5e4','时空折叠'],Gemini:['#c4b1ff','双子座相位'],Entropy:['#ff99ac','熵增纪元'],
    Brilliance:['#ffdf8a','星光璀璨'],Discovery:['#99d8ff','大发现时代']
  };
  const catalog={Starlight:'starlight',Orbital:'orbital',Fleet:'fleet',Gravity:'gravity',Dream:'dream',Reception:'reception'};
  const imgCache={};
  function contracts(story){
    const keys=new Set((story.winners||[]).flatMap(w=>w.goals));
    return [...keys].filter(k=>catalog[k]).map(k=>{
      if(!imgCache[k]){const im=new Image();im.dataset.contractKey=k;im.src='assets/contracts/'+catalog[k]+'.jpg';imgCache[k]=im;}
      return imgCache[k];
    });
  }
  function idFor(s){
    if(s.winners?.length)return 'Winner';
    if(s.wish12)return 'Wish12';
    if(s.unlocked)return s.unlocked;
    if(s.task)return 'Task';
    if(s.kind==='epoch'&&s.newEpoch)return 'Epoch';
    return null;
  }
  function palette(id,s){return themes[id==='Epoch'?s.key:id]||themes.Winner}
  function duration(id){return ({Epoch:2740,Winner:4550,Task:3350})[id]||3900}
  function create(tag,cls,text){
    const n=document.createElement(tag);n.className=cls;if(text!==undefined)n.textContent=text;return n;
  }
  function paint(ctx,id,t,options){
    const painter=Object.hasOwn(SG.BASES,id)?root.NovaBases:root.NovaAwards;
    ctx.save();
    try{painter?.draw(ctx,id,t,options);}finally{ctx.restore()}
  }
  const posters=new Map();
  function poster(host,s){
    const id=idFor(s),key=id+s.key;
    if(!id)return;
    const canvas=create('canvas','gallery-art');canvas.width=258;canvas.height=166;
    host.append(canvas);
    function make(){
      if(!host.isConnected)return;
      const c=canvas.getContext('2d');if(!c)return;
      if(!posters.has(key)){
        c.save();c.translate(129,83);c.scale(.31,.31);
        const options={epoch:s.key,double:!!s.double,images:contracts(s).filter(i=>i.complete&&i.naturalWidth)};
        try{paint(c,id,id==='Launch'?1.75:2.46,options);posters.set(key,canvas);}catch(e){console.warn('预览缩略图',e)}finally{c.restore()}
      } else c.drawImage(posters.get(key),0,0);
    }
    const images=contracts(s);
    if(images.some(i=>!i.complete))Promise.allSettled(images.map(im=>im.decode())).then(make);
    else requestAnimationFrame(make);
  }
  function labels(s,id) {
    let tag=s.actor||s.tag, title, small, lines=[], bonus=[];
    const stash=s.bases||[];
    const points=(s.highlights||s.lines).slice();
    if(id==='Epoch')return [s.tag,s.title,SG.EPOCHS[s.key].en,s.lines,[]];
    if(id==='Winner'){
      const list=s.winners;
      tag=list.length>1?'并列获胜':'本局获胜';
      title=list.map(w=>w.name).join(' · ');
      small='星港凯旋';
      lines=list.map(w=>(list.length>1?w.name+' · ':'')+w.goals.map(k=>k==='Ascension'?'愿力飞升':SG.CONTRACTS[k]?.name).join('、')+'  ·  '+w.score+' 分');
      if(s.kind!=='pass')bonus.push(s.title+' · '+points.join('　'));
    }else if(id==='Task'){
      tag+='  ·  完成任务';
      title=s.task.name;small='星港委托';
      lines=points;
      const reward=s.task.reward||'';
      if(reward)bonus.push(reward);
    }else if(id==='Wish12'){
      tag+='  ·  愿力达到 13 级';small='飞升条件已满足';title='愿力飞升';
      lines=points;bonus.push('计作 1 项胜利目标，轮末统一判定');
    }else{
      title=SG.BASES[id].name;
      tag+='  ·  永久解锁基站';
      small=themes[id][1];lines=points;
      if(id==='Launch')bonus.push('获得临时摘星揽月');
    }
    if(s.attack&&id!=='Winner')lines.unshift(s.title);
    for(const d of s.details||[])if(!/永久解锁|完成任务|飞升.*轮末判定|获胜/.test(d))bonus.unshift(d);
    if(s.task&&id!=='Task')bonus.push('完成任务 · '+s.task.name);
    if(s.wish12&&id!=='Wish12'&&id!=='Winner')bonus.push('愿力飞升 · 轮末判定');
    for(const k of stash)if(k!==id)bonus.push('解锁 '+SG.BASES[k].name);
    return [tag,title,small,lines,bonus];
  }
  function dataFor(s,id){
    const [accent]=palette(id,s);
    const [tag,title,small,lines,bonus]=labels(s,id);
    const front=create('section','nova-subject');
    front.setAttribute('role','status');
    const header=create('div','nova-mast');
    const crest=create('div','nova-crest',small);
    const headline=create('strong','nova-title',title);
    if(title.length>10)headline.classList.add('long');
    header.append(create('div','nova-owner',tag),headline,crest);
    const readout=create('div','nova-readout');
    const entries=lines.filter(Boolean);
    // Translate entire lines before separating the emphasized figures.
    const localized=entries.map(line=>root.SGLang?.t(line)??line);
    const rows=localized.length>2&&id!=='Winner'?[localized[0],localized.slice(1).join('　')]:localized;
    rows.forEach((line,i)=>{
      const row=create('div',i?'nova-tally':'nova-result');
      const parts=line.split(/((?:[+\u2212]?\d+)(?:\s*→\s*\d+)*(?:\s*(?:张|组|分|次|pts?\b))?)/g);
      parts.forEach((part,k)=>row.append(k%2?create('b','',part):document.createTextNode(part)));
      readout.append(row);
    });
    if(bonus.length)readout.append(create('div','nova-extra',bonus.map(line=>root.SGLang?.t(line)??line).join('  ·  ')));
    if(readout.textContent.length>70||rows.length>2)readout.classList.add('dense');
    front.append(header,readout);front.style.setProperty('--spark',accent);
    return front;
  }
  // A deterministic sky, with perspective changing during the reveal. No image transforms.
  const sky=Array.from({length:272},(_,j)=>[j*2.39996,.05+((j*9237)%997)/997,.43+((j*577)%277)/233]);
  function background(c,w,h,t,col){
    const z=clamp(t/2.25), punch=Math.exp(-(((t-1.96)*3.1)**2)),r=Math.hypot(w,h)*.61;
    const g=c.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,col+'33');g.addColorStop(.53,'#071630c7');g.addColorStop(1,'#040919fb');
    c.fillStyle=g;c.fillRect(-w/2,-h/2,w,h);
    c.globalCompositeOperation='lighter';
    for(const [a,d,s] of sky){
      const D=d*r*(.84+z*.21+.062*punch),x=D*cos(a+t*.006),y=D*sin(a+t*.006);
      if(Math.abs(x)>w*.52||Math.abs(y)>h*.52)continue;
      c.globalAlpha=.33+.19*sin(1.95*t+a)+.18*punch;
      c.fillStyle=s>1.21?col:'#d7ebff';c.fillRect(x,y,s,s);
      if(s>1.21&&d>.26){
        c.beginPath();c.moveTo(x,y);c.lineTo(x*(1+.022*punch),y*(1+.022*punch));c.strokeStyle=col;c.lineWidth=.8;c.stroke();
      }
    }
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
  }
  function run(fx,s,id,length,delay=0){
    const frame=create('div','nova-frame');
    const canvas=create('canvas','nova-cosmos'),front=dataFor(s,id),c=canvas.getContext('2d');
    if(!c)throw Error('Canvas unavailable');
    frame.dataset.scene=id;
    const [accent]=palette(id,s);
    frame.style.setProperty('--spark',accent);frame.style.setProperty('--span',length+'ms');
    frame.style.setProperty('--wait',delay+'ms');
    canvas.setAttribute('aria-hidden','true');
    frame.append(canvas,front,create('div','nova-countdown'));
    fx.layer.classList.add('nova-cinema');
    fx.layer.append(frame);
    const art=contracts(s),opts={double:!!s.double,epoch:s.key,images:[]};
    let w,h,ratio,ox,oy,unit,head=front.firstChild,tail=front.lastChild;
    const size=()=>{
      w=Math.max(1,frame.clientWidth);h=Math.max(1,frame.clientHeight);
      ratio=min(root.devicePixelRatio||1,1.65,1920/w,1260/h);
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
      ox=w*.5;const top=head.offsetTop+head.offsetHeight,bottom=tail.offsetTop;
      oy=(top+bottom)*.50;
      unit=min(w/(w<600?760:918),max(135,bottom-top)/505);
    };
    size();root.addEventListener('resize',size);fx.cleanup.push(()=>root.removeEventListener('resize',size));
    const start=performance.now()+delay;
    let job;
    function loop(now){
      if(!frame.isConnected)return;
      const time=clamp((now-start)/length);
      const t=time*3.9;
      try{
        if(now<start){job=requestAnimationFrame(loop);return}
        c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h);c.save();c.translate(ox,h*.5);
        background(c,w,h,t,accent);c.restore();
        c.save();c.translate(ox,oy);c.scale(unit,unit);
        opts.images=art.filter(im=>im.complete&&im.naturalWidth);
        paint(c,id,t,opts);c.restore();
      }catch(e){console.warn('保留本次结算文字',e);return;}
      if(time<1)job=requestAnimationFrame(loop);
    }
    job=requestAnimationFrame(loop);
    fx.cleanup.push(()=>cancelAnimationFrame(job));
  }
  root.NovaDirector=Object.freeze({run,idFor,duration,poster,palette,themes});
})(window);

