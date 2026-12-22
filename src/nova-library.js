/* Sample scenarios and local sound choices have no reference to the running game. */
(function(root){
  'use strict';
  const SG=root.SG, sound=root.NovaSound;
  const prefs='stargazing.nova.audio.1';
  const defaults=()=>({schema:2,mode:'custom',level:.84,variants:{},trims:{}});
  let config=defaults(), group=0, sampleStop, tapStop, activeSample, sampleMonitor;
  const valid=(n,max)=>Number.isFinite(n)&&n>=0&&n<=max;
  try{
    const p=JSON.parse(localStorage.getItem(prefs));
    if(p){
      if(['custom','none','crystal','wood'].includes(p.mode))config.mode=p.mode;
      if(valid(p.level,1))config.level=p.level;
      // Preserve explicit choices and per-take volumes from the previous release.
      const migrate=(id,n)=>!p.schema&&sound.revised.includes(id)&&[0,1,2].includes(n)?n+3:n;
      for(const id of Object.keys(sound.labels)){
        const v=migrate(id,p.variants?.[id]);
        if(sound.has(id,v))config.variants[id]=v;
      }
      for(const [slot,x] of Object.entries(p.trims||{})){
        if(!valid(x,1.5))continue;
        if(['Approach','Hit','Shield'].includes(slot)){config.trims[slot]=x;continue}
        const parts=slot.split('.'),[id,take]=parts;
        if(parts.length!==2||!Object.hasOwn(sound.labels,id))continue;
        const v=migrate(id,Number(take));
        if(['wood','crystal'].includes(take))config.trims[slot]=x;
        else if(sound.has(id,v))config.trims[id+'.'+v]=x;
      }
    }
  }catch(_){}
  let stored=true;
  function save(){try{localStorage.setItem(prefs,JSON.stringify(config));stored=true}catch(_){stored=false}}
  const sounds=[
    ['组合与操作',{Star:'星座组合',Lunar:'登月计划',Meteor:'流星许愿',Nebula:'星云成长',Convert:'组合转换',Pick:'轮抽锁定',Draw:'抽牌',Turn:'行动交接'}],
    ['事件与攻防',{Blackhole:'黑洞',StarRain:'星雨',MeteorShower:'流星雨',StarlightPower:'星辰闪耀',CelestialHarvest:'摘星揽月',AsteroidBelt:'小行星带偷取',Block:'拦下偷取'}],
    ['基站',{Defense:'防御网',Launch:'发射场',Wishing:'许愿机',Dyson:'戴森球',Matter:'物质工厂'}],
    ['集市与高光',{Market:'星港交易',Task:'完成任务',Epoch:'纪元更替',Wish12:'愿力飞升',Winner:'胜利结算'}],
    ['陨石特写',{Approach:'陨石飞近',Hit:'陨石命中',Shield:'护航拦截'}]
  ];
  const variant=id=>config.variants[id]??sound.recommended[id]??0;
  const recorded=id=>Object.hasOwn(sounds[4][1],id);
  const theme=()=>config.mode==='wood'||config.mode==='crystal';
  const slot=id=>recorded(id)?id:id+'.'+(theme()?config.mode:variant(id));
  const trim=id=>config.trims[slot(id)]??1;
  const gain=id=>config.level*trim(id);
  const levels=which=>({incoming:gain('Approach'),impact:gain(which==='hit'?'Hit':'Shield')});
  function asteroid(which,delay,solo){
    return root.SGAsteroidAudio.play(which,delay,{...levels(which),solo});
  }
  function silence(){
    clearInterval(sampleMonitor);
    sampleStop?.();sampleStop=null;tapStop?.();tapStop=null;
    activeSample?.button.classList.remove('monitoring');activeSample=null;
  }
  function tap(id,delay=0){
    if((config.mode==='custom'||id==='Turn'&&theme())&&gain(id)>0){
      tapStop?.();tapStop=sound.play(id,variant(id),{volume:gain(id),delay});
    }
  }
  function cue(story,major,brief){
    // One resolved gesture per scene. Triggering a station never replays its recipe.
    if(story.kind==='asteroid')return brief?null:major;
    if(major)return major;
    if(story.kind==='pass'||story.kind==='epoch'&&!story.newEpoch)return null;
    if(story.kind==='phase'||story.key==='Gemini')return 'Draw';
    if(story.kind==='market')return story.key==='Reward'||story.key==='EventOrder'&&!story.offerId?'Draw':'Market';
    if(story.kind==='convert')return 'Convert';
    if(story.attack?.blocked)return 'Block';
    if(story.kind==='event'&&story.key==='AsteroidBelt'&&!story.attack)return 'Draw';
    return story.key;
  }
  function play(story,major,delay=0,brief=false,windowSeconds=0){
    const id=cue(story,major,brief);
    if(!id||!Object.hasOwn(sound.labels,id)||config.mode==='none'||gain(id)===0)return null;
    if(theme()){
      if(story.kind==='asteroid')return null;
      return root.SGChimes.play(config.mode,story,gain(id));
    }
    return sound.play(id,variant(id),{volume:gain(id),delay,double:!!story.double,window:windowSeconds});
  }
  function el(tag,cls,text){
    const n=document.createElement(tag);n.className=cls;if(text!==undefined)n.textContent=text;return n;
  }
  function btn(text,click,cls='quiet'){const n=el('button',cls,text);n.type='button';n.addEventListener('click',click);return n}
  function audioPanel(enabled,toggle){
    const body=el('section','studio mixer');
    const panel=el('div','studio-top'),modes=el('div','studio-modes'),tabs=el('div','studio-groups'),list=el('div','studio-list');
    const state=el('div','studio-state');
    const master=btn('',()=>{silence();toggle();refresh()});
    const rows=new Map();
    function monitor(id,button,combo=false){
      silence();
      if(!enabled())return;
      const which=id==='Shield'?'shield':'hit';
      if(recorded(id))sampleStop=asteroid(which,combo||id==='Approach'?1500:0,combo?null:id==='Approach'?'incoming':'impact');
      else{
        if(config.mode==='none'){config.mode='custom';save();refresh()}
        const sample=theme()?{
          Convert:{kind:'convert'},Block:{kind:'transfer',attack:{blocked:true}},AsteroidBelt:{kind:'transfer'},
          Market:{kind:'market',key:'Locker'},Draw:{kind:'phase'},Epoch:{kind:'epoch',key:'Discovery'},
          Launch:{kind:'combo',key:'Lunar'},Wishing:{kind:'combo',key:'Meteor'},Dyson:{kind:'combo',key:'Star'},Matter:{kind:'combo',key:'Nebula'},
          Defense:{kind:'combo',key:'Asteroid'},Task:{kind:'combo',key:'Star'},Wish12:{kind:'combo',key:'Meteor'},Winner:{kind:'pass'}
        }[id]:null;
        sampleStop=theme()&&id!=='Pick'&&id!=='Turn'?root.SGChimes.play(config.mode,sample||{kind:'combo',key:id},gain(id)):sound.play(id,variant(id),{volume:gain(id)});
      }
      activeSample={id,button,combo,which};
      button.classList.add('monitoring');
      sampleMonitor=setInterval(()=>{
        if(!sampleStop?.alive?.()){
          clearInterval(sampleMonitor);button.classList.remove('monitoring');activeSample=null;sampleStop=null;
        }
      },90);
    }
    function control(id,name){
      const global=id==='master',box=el('div',global?'studio-level':'trim-box'),out=el('output','');
      const input=el('input',global?'nova-level':'trim-slider');
      input.type='range';input.min=0;input.max=global?100:150;input.step=1;
      input.setAttribute('aria-label',name+'音量');input.dataset.volume=id;
      const restore=btn('↺',()=>{set(1);listen()},'trim-reset');
      restore.setAttribute('aria-label','重置'+name+'音量');restore.title='恢复到 100%';
      function sync(){
        const amount=Math.round(100*(global?config.level:trim(id)));
        input.value=amount;input.setAttribute('aria-valuetext',amount+'%');
        input.style.setProperty('--fill',100*amount/Number(input.max)+'%');
        out.textContent=amount+'%';restore.disabled=amount===100;
        box.classList.toggle('zero',amount===0);
      }
      function set(value){
        if(global)config.level=value;
        else if(value===1)delete config.trims[slot(id)];
        else config.trims[slot(id)]=value;
        save();sync();
        if(!stored)refresh();
        if(activeSample){
          const a=activeSample;
          sampleStop?.setVolume?.(recorded(a.id)?levels(a.which):gain(a.id));
        }
      }
      function listen(){
        if(!enabled()||!config.level||global||!gain(id)||config.mode==='none'&&!recorded(id))return;
        if(activeSample&&(activeSample.id===id||activeSample.combo&&id==='Approach')&&sampleStop?.alive?.())return;
        monitor(id,rows.get(id).button);
      }
      input.addEventListener('input',()=>set(Number(input.value)/100));
      input.addEventListener('change',listen);
      if(global)box.append(el('span','','总音量'));
      box.append(input,out);if(!global)box.append(restore);
      sync();return {box,sync,input};
    }
    const volume=control('master','总');
    for(const [id,title]of [['custom','逐项定制'],['crystal','水晶琴'],['wood','木质拨弦'],['none','仅陨石']]){
      const n=btn(title,()=>{
        silence();config.mode=id;save();
        if(id==='none')group=4;
        draw();
      });n.dataset.tone=id;modes.append(n);
    }
    function refresh(){
      for(const n of modes.children)n.setAttribute('aria-pressed',String(n.dataset.tone===config.mode));
      for(const n of tabs.children)n.setAttribute('aria-pressed',String(Number(n.dataset.group)===group));
      for(const n of list.querySelectorAll('[data-voice]'))n.setAttribute('aria-pressed',String(config.mode==='custom'&&variant(n.dataset.voice)===Number(n.dataset.take)));
      master.textContent=enabled()?'音效已开':'开启音效';master.setAttribute('aria-pressed',String(enabled()));
      volume.sync();
      for(const [id,row]of rows){
        row.sync();
        row.button.disabled=theme()&&id==='Pick';
        row.input.disabled=row.button.disabled;
      }
      state.textContent=!stored?'浏览器未允许本地保存，调整仅在本次打开时有效。':!enabled()?'已静音。调整仍会保存，开启音效后可试听。':
        group===4?'分开调整飞行、命中与拦截。下方可连听完整过程。':
        theme()?'当前使用统一乐器。点击 A、B 或 C 可切回逐项定制。':
        config.mode==='none'?'当前只播放陨石特写。点击音色即可切回逐项定制。':
        '点选即试听并保存。每种音色独立记忆音量，0% 为静音。';
    }
    function draw(){
      list.replaceChildren();rows.clear();
      for(const [id,name]of Object.entries(sounds[group][1])){
        const line=el('div','studio-track'+(recorded(id)?' recorded':''));
        const button=btn('',()=>monitor(id,button),'track-play');
        button.title='试听'+name;button.setAttribute('aria-label','试听'+name);
        button.append(el('span','play-icon','▶'),el('strong','',name));line.append(button);
        const archive=el('div','legacy-voices');
        if(recorded(id)){
          line.append(el('span','record-title',{Approach:'由远及近 · 气流',Hit:'A4 压碎 → A3 碎裂',Shield:'B3 金属格挡'}[id]));
        }else sound.labels[id].forEach((title,i)=>{
          if(!title)return;
          const letter=i===6?'初版':(i>2?'上版 ':'')+String.fromCharCode(65+i%3);
          const b=btn('',()=>{
            silence();config.mode='custom';config.variants[id]=i;save();refresh();monitor(id,button);
          },'take');b.setAttribute('aria-label',name+' '+letter+' '+title);
          b.append(el('small','',letter),el('span','',title));
          b.dataset.voice=id;b.dataset.take=i;
          if(i===(sound.recommended[id]??0))b.title='推荐音色';
          (i<3?line:archive).append(b);
        });
        const knob=control(id,name);
        rows.set(id,{...knob,button});line.append(knob.box);
        if(archive.childElementCount)line.append(archive);
        list.append(line);
      }
      if(group===4){
        const sequence=el('div','sequence');
        for(const [id,title] of [['Hit','飞近 → 命中'],['Shield','飞近 → 拦截']]){
          const b=btn('▶  '+title,()=>monitor(id,b,true));b.dataset.chain=id;sequence.append(b);
        }
        list.append(sequence);
      }
      refresh();
    }
    sounds.forEach(([name],i)=>{const n=btn(name,()=>{silence();group=i;draw()});n.dataset.group=i;tabs.append(n)});
    const resetVolumes=btn('还原全部音量',()=>{silence();config.trims={};config.level=.84;save();refresh()},'quiet reset-takes');
    const reset=btn('恢复推荐音色',()=>{silence();config.variants={};config.mode='custom';save();refresh()},'quiet reset-takes');
    const foot=el('div','studio-foot'),file=el('input','voices-file'),status=el('div','voices-status');
    status.setAttribute('role','status');
    file.type='file';file.accept='.json,application/json';file.hidden=true;
    const format='stargazing-voices-v1';
    const current=()=>Object.fromEntries(Object.keys(sound.labels).map(id=>[id,variant(id)]));
    function applyTakes(v,action){
      if(!v||typeof v!=='object'||Array.isArray(v))throw Error();
      const entries=Object.entries(v);
      if(!entries.length||!entries.every(([id,take])=>sound.has(id,take)))throw Error();
      if(!body.isConnected)return;
      silence();config.variants={...config.variants,...v};config.mode='custom';save();draw();
      status.textContent=action+' '+entries.length+' 项音色。音量和对局进度保持不变。';
    }
    const compare=btn('对比试听',()=>{
      silence();
      const room=el('dialog','listening-room'),frame=el('iframe',''),dock=el('div','room-dock');
      const tip=el('span','','正在打开试听室…'),{port1,port2}=new MessageChannel();
      const back=btn('取消',()=>room.close(),'quiet room-cancel');
      let state='opening';
      const apply=btn('应用到游戏',()=>{
        if(state!=='ready')return;
        state='applying';apply.disabled=true;port1.postMessage('apply');
      },'primary room-apply');
      apply.disabled=true;
      room.setAttribute('aria-label','音色试听室');frame.title='音色试听室';
      // Keep choices and volume on the private port, even when file: requires "*".
      port1.onmessage=({data})=>{
        if(!room.open)return;
        if(state==='opening'&&data==='connected'){
          state='initializing';
          port1.postMessage({variants:current(),level:enabled()?Math.min(100,Math.round(100*config.level/.84)):0});
          return;
        }
        if(state==='initializing'&&data==='ready'){
          state='ready';clearTimeout(timeout);
          apply.disabled=false;tip.textContent='试听音量独立调节。应用后保留对局音量。';return;
        }
        if(state!=='applying')return;
        try{applyTakes(data,'已应用');room.close()}
        catch(_){state='ready';apply.disabled=false;tip.textContent='未能应用，请重新选择音色。'}
      };
      const url=new URL('listen.html',root.location.href);
      url.searchParams.set('lang',root.SGLang?.lang==='en'?'en':'zh');url.hash='game';
      const targetOrigin=url.protocol==='file:'?'*':root.location.origin;
      frame.addEventListener('load',()=>{
        if(room.open)frame.contentWindow?.postMessage({type:format},targetOrigin,[port2]);
      },{once:true});
      frame.src=url.href;
      dock.append(tip,back,apply);room.append(frame,dock);document.body.append(room);
      const timeout=setTimeout(()=>{if(apply.disabled)tip.textContent='请确认 listen.html 与游戏在同一目录。'},5000);
      room.onclose=()=>{clearTimeout(timeout);port1.close();port2.close();room.remove();compare.focus()};
      room.showModal();
    },'quiet voices-compare');
    const load=btn('导入音色',()=>file.click(),'quiet voices-import');
    const write=btn('导出音色',()=>{
      const variants=current();
      const link=el('a',''),url=URL.createObjectURL(new Blob([JSON.stringify({format,variants},null,2)],{type:'application/json'}));
      link.href=url;link.download='Stargazing-Voices.json';link.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      status.textContent='已导出 25 项定制音色。文件不包含音量和对局存档。';
    },'quiet voices-export');
    file.onchange=async()=>{
      const f=file.files?.[0];file.value='';
      if(!f)return;
      try{
        if(f.size>65536)throw Error();
        const parsed=JSON.parse(await f.text());
        if(parsed?.format!==format)throw Error();
        applyTakes(parsed.variants,'已导入');
      }catch(_){status.textContent='未更改音色。请选择试听页或游戏导出的音色 JSON 文件。'}
    };
    const tools=el('div','voices-tools'),options=el('div','voices-options');
    tools.append(compare,load,write,file);options.append(state,tools);
    foot.append(resetVolumes,reset);
    panel.append(modes,volume.box,master);
    body.append(panel,options,status,tabs,list,foot);draw();return body;
  }
  function featured(id,key,category,title,label,highlights,extra={}){
    const t={kind:'combo',key,category,title,label,exampleId:id,tag:'观测员',actor:'观测员',scene:id,lines:[...highlights],highlights,marks:[],details:[],...extra};
    if(SG.BASES[id]){t.unlocked=id;t.bases=[id];t.lines.push('永久解锁 '+SG.BASES[id].name);}
    t.tint=root.NovaDirector.palette(id,t)[0];return t;
  }
  function special(){
    const make=(id,k,lines,extras={})=>featured(id,k,root.NovaDirector.themes[id][1],SG.COMBOS[k].name,SG.BASES[id].name,lines,extras);
    return [
      make('Dyson','Star',['星座组合  4 → 5 组','+6 分']),
      make('Launch','Lunar',['登月计划  3 → 5 组','+10 分 · 抽 2 张'],{double:true,details:['登月对接器生效 · 星光璀璨']}),
      make('Wishing','Meteor',['流星许愿  3 → 4 组','+3 分 · 愿力 3 → 4'],{details:['立即获得1张临时流星雨']}),
      make('Matter','Nebula',['星云成长  4 → 5 组','+11 分']),
      make('Defense','Asteroid',['陨石打击  2 → 3 组','登月计划  2 → 1 组 · 星座组合  0 → 1 组','+3 分'],{kind:'convert'}),
      featured('Task','Star','星港委托','星座组合','任务完成',['星座组合  2 → 3 组','+6 分'],{task:{name:'深空测绘',reward:SG.MARKET_TASKS.StarSurvey.reward}}),
      featured('Wish12','Meteor','达成飞升条件','流星许愿','愿力飞升',['流星许愿  12 → 13 组','+9 分 · 愿力 12 → 13'],{wish12:true}),
      featured('Winner','Pass','轮末判定','胜利结算','星港凯旋',['群星接引 · 182 分'],{kind:'pass',winners:[{name:'观测员',score:182,goals:['Reception']}]})
    ];
  }
  function epochs(){
    return Object.keys(SG.EPOCHS).map(k=>{
      const s=root.SGStories.epoch({epoch:k,epochRound:1,round:3,first:0,players:[{name:'领航员'}],packetSize:k==='TimeFold'?6:7});
      return {...s,scene:'Epoch',category:'纪元更替',tint:root.NovaDirector.themes[k][0]};
    })
  }
  function ordinary(examples){
    const [hit,shield,star,lunar,meteor,nebula,hole,steal,locker]=examples;
    const icon=root.SGStories.icon;
    function demo(key,title,lines,extra={}){return {key,title,tag:'观测员',kind:'event',marks:[],img:icon(key),lines,...extra}}
    const normal=(s,lines)=>({...s,lines,category:'建立组合'});
    return [
      {...hit,category:'陨石打击'},{...shield,category:'护航信标'},
      normal(star,['星座组合  2 → 3 组','+6 分']),normal(lunar,['登月计划  2 → 3 组','+3 分 · 抽 1 张']),
      normal(meteor,['流星许愿  1 → 2 组','+3 分 · 愿力 1 → 2']),normal(nebula,['星云成长  2 → 3 组','+7 分']),
      demo('Convert','组合转换',['陨石打击  1 → 2 → 1 组','星云成长  2 → 3 组  ·  +3 分'],{kind:'convert',img:icon('Asteroid'),newIcon:icon('Nebula')}),
      hole,{...steal,kind:'transfer'},
      demo('Block','护航挡下偷取',['领航员 · 星云成长  4 → 4 组','护航信标 −1'],{kind:'transfer',img:icon('Nebula'),attack:{blocked:true}}),
      demo('StarRain','星雨',['抽 2 张']),demo('MeteorShower','流星雨',['流星许愿  1 → 2 组','+3 分 · 愿力 1 → 2']),
      demo('StarlightPower','星辰闪耀',['星座组合  1 → 2 组','+6 分']),demo('CelestialHarvest','摘星揽月',['抽 2 张']),locker
    ];
  }
  function prefetch(){
    if(!root.SGClips)return;
    for(const id of ['Blackhole','Market','Meteor','Epoch'])root.SGClips.prefetch(id+'/'+variant(id));
    for(const key of ['incoming','hit','shield'])root.SGClips.prefetch(key);
  }
  root.NovaLibrary=Object.freeze({special,epochs,ordinary,play,asteroid,audioPanel,tap,silence,prefetch});
})(window);

