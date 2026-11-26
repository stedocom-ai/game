/* Stargazing rules 2026-10-14. Pure, serializable hotseat game engine. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SG = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 'stargazing-2026-10-14';
  const CARDS = {
    Star: {name:'星星',en:'Star',icon:'✦',img:'assets/star.jpg',desc:'3张星星 → 星座组合，基础6分'},
    Meteor: {name:'流星',en:'Meteor',icon:'☄',img:'assets/meteor.jpg',desc:'3张流星 → 流星许愿，基础3分并三选一'},
    Rocket: {name:'火箭',en:'Rocket',icon:'↟',img:'assets/rocket.jpg',desc:'火箭 + 太空人 → 登月计划，基础4分、抽1张'},
    Astronaut: {name:'太空人',en:'Astronaut',icon:'◉',img:'assets/astronaut.jpg',desc:'与1张火箭建立登月计划'},
    Nebula: {name:'星云',en:'Nebula',icon:'❋',img:'assets/nebula.jpg',desc:'2张星云 → 星云成长，按新计数获得2n+1分'},
    Asteroid: {name:'陨石',en:'Asteroid',icon:'◆',img:'assets/meteorite.jpg',desc:'英文现名Asteroid；与星星组成陨石打击，基础0分'},
    StarRain: {name:'星雨',en:'Star Rain',icon:'✧',img:'assets/image_2.png',event:true,desc:'无额外费用，抽2张'},
    Blackhole: {name:'黑洞',en:'Blackhole',icon:'◌',img:'assets/image_7.png',event:true,desc:'弃掉其余手牌X张，得X分并抽X+2张；熵增时得2X分'},
    MeteorShower: {name:'流星雨',en:'Meteor Shower',icon:'☄',img:'assets/image_3.png',event:true,desc:'支付1流星 + 1其他牌，结算一次流星许愿'},
    StarlightPower: {name:'星辰闪耀',en:'Starlight Power',icon:'✶',img:'assets/image_6.png',event:true,desc:'支付1星星：获得1星座及6分，或按现有星座数抽牌'},
    CelestialHarvest: {name:'摘星揽月',en:'Celestial Harvest',icon:'☾',img:'assets/image_5.png',event:true,desc:'抽1张，或每3组现有登月计划抽1张（向下取整）'},
    AsteroidBelt: {name:'小行星带',en:'Asteroid Belt',icon:'◇',img:'assets/image_4.png',event:true,desc:'免费抽1张，或支付1陨石 + 1其他牌偷取1个合法组合'}
  };
  const COMBOS = {
    Star:{name:'星座组合',en:'Constellation Assembly',icon:'✦',recipe:{Star:3},base:6,control:6,desc:'3星星；基础6分'},
    Meteor:{name:'流星许愿',en:'Meteor Wish',icon:'☄',recipe:{Meteor:3},base:3,control:3,desc:'3流星；基础3分，抽2张 / 额外4分 / 愿力+1三选一'},
    Lunar:{name:'登月计划',en:'Lunar Mission',icon:'↟',recipe:{Rocket:1,Astronaut:1},base:4,control:4,desc:'1火箭 + 1太空人；基础4分，抽1张'},
    Nebula:{name:'星云成长',en:'Nebula Growth',icon:'❋',recipe:{Nebula:2},base:3,control:3,desc:'2星云；新计数n时得2n+1分，控制价值始终3'},
    Asteroid:{name:'陨石打击',en:'Asteroid Strike',icon:'◆',recipe:{Asteroid:1,Star:1},base:0,control:0,desc:'1陨石 + 1星星；摧毁对手组合或转换自己的组合'}
  };
  const BASES = {
    Defense:{name:'防御网',en:'Defense Network',icon:'⛨',combo:'Asteroid',threshold:3,desc:'后续轮初获得临时陨石；已解锁时打出陨石打击额外4分'},
    Launch:{name:'发射场',en:'Launch Pad',icon:'↟',combo:'Lunar',threshold:5,desc:'解锁立即获得临时摘星揽月；后续全局偶数轮初再获得1张'},
    Wishing:{name:'许愿机',en:'Wishing Machine',icon:'✧',combo:'Meteor',threshold:4,desc:'已解锁时打出流星许愿或流星雨额外6分'},
    Dyson:{name:'戴森球',en:'Dyson Sphere',icon:'☀',combo:'Star',threshold:5,desc:'只保护你的星座不被毁/偷；每轮末每个现有星座得3分'},
    Matter:{name:'物质工厂',en:'Matter Factory',icon:'⚛',combo:'Nebula',threshold:4,desc:'后续轮初每3个现有星云成长抽1张（向下取整）'}
  };
  const EPOCHS = {
    Discovery:{name:'大发现时代',en:'Age of Discovery',icon:'◎',desc:'轮抽结束后，按先手顺序各抽2张，不参与轮抽'},
    Brilliance:{name:'星光璀璨',en:'Starlight Brilliance',icon:'✦',desc:'正常建立组合及流星雨额外2分；偷取/转换/星辰闪耀不触发'},
    Gemini:{name:'双子座相位',en:'Gemini Phase',icon:'Ⅱ',desc:'每Turn开始可选：正偶数手牌抽1张；每人每Round最多5次'},
    TimeFold:{name:'时空折叠',en:'Time Fold',icon:'∞',desc:'两轮各轮抽6张；首轮保留常规手牌，次轮弃置；均无Pass分'},
    Entropy:{name:'熵增纪元',en:'Entropy Epoch',icon:'◌',desc:'轮初获得临时黑洞；黑洞弃牌分翻倍，抽牌数仍X+2'}
  };
  const CONTRACTS = {
    Starlight:{name:'星光飞升',en:'Starlight Ascension',icon:'✦',desc:'总分至少250',check:p=>p.score>=250},
    Orbital:{name:'寰宇架构',en:'Orbital Archipelago',icon:'◎',desc:'5个基地全部解锁 + 总分至少160',check:p=>Object.values(p.bases).every(Boolean)&&p.score>=160},
    Fleet:{name:'无尽舰队',en:'Endless Fleet',icon:'↟',desc:'至少13个登月计划 + 总分至少180',check:p=>p.combos.Lunar>=13&&p.score>=180},
    Gravity:{name:'引力奇点',en:'Gravitational Singularity',icon:'◌',desc:'累计成功偷取至少5次 + 总分至少80',check:p=>p.steals>=5&&p.score>=80},
    Dream:{name:'织梦者',en:'Dreamweaver',icon:'❋',desc:'8流星许愿 + 4星座 + 3星云成长 + 总分至少160',check:p=>p.combos.Meteor>=8&&p.combos.Star>=4&&p.combos.Nebula>=3&&p.score>=160},
    Reception:{name:'群星接引',en:'Star Reception',icon:'✧',desc:'8星座 + 任一种其他组合至少6个 + 总分至少170',check:p=>p.combos.Star>=8&&Math.max(p.combos.Meteor,p.combos.Lunar,p.combos.Nebula,p.combos.Asteroid)>=6&&p.score>=170}
  };
  const RESOURCES = {Star:4,Meteor:3,Rocket:2,Astronaut:2,Nebula:2,Asteroid:1};
  const clone = obj => JSON.parse(JSON.stringify(obj));
  const equalPayload = (a,b) => JSON.stringify(a)===JSON.stringify(b);
  const zeros = obj => Object.fromEntries(Object.keys(obj).map(k=>[k,0]));
  const flags = obj => Object.fromEntries(Object.keys(obj).map(k=>[k,false]));
  function mainCards(count) {
    const out=[];
    for (const [key,mult] of Object.entries(RESOURCES)) for(let i=0;i<count*mult;i++) out.push({id:`${key}-${i}`,key,temporary:false});
    for (const [key,def] of Object.entries(CARDS)) if(def.event) out.push({id:`${key}-0`,key,temporary:false});
    return out;
  }
  class Engine {
    constructor(config={}) {
      if(config.saved) {
        this.state=clone(config.saved);
        this.assertIntegrity();
        return;
      }
      const count=config.count===undefined?3:config.count;
      if(![3,4].includes(count)) throw new Error('新版仅支持3或4名玩家。');
      this.state={version:VERSION,rng:(config.seed??Math.floor(Math.random()*4294967296))>>>0,temporarySeq:0,
        round:1,firstPlayer:0,currentPlayer:0,phase:'DRAFT',epoch:null,epochRound:1,epochDeck:[],epochDiscard:[],
        deck:[],discard:[],eventZone:[],players:Array.from({length:count},(_,id)=>({id,name:String(config.names?.[id]||`玩家${id+1}`).trim().slice(0,24)||`玩家${id+1}`,hand:[],score:0,combos:zeros(COMBOS),bases:flags(BASES),wish:0,steals:0,geminiUses:0,passed:false})),
        contracts:[],actionsUsed:0,geminiPending:false,handoffSeq:0,draftPacks:[],draftPicked:[],draftStep:1,packetSize:0,logs:[],roundSummary:null,winners:[]};
      const s=this.state;
      s.contracts=this._shuffle(Object.keys(CONTRACTS)).slice(0,4);
      s.epochDeck=this._shuffle(Object.keys(EPOCHS));
      s.deck=this._shuffle(mainCards(count));
      s.firstPlayer=Math.floor(this._random()*count);
      this._prepareRound();
      this.assertIntegrity();
    }
    _random() { const s=this.state; s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0; return s.rng/4294967296; }
    _shuffle(arr) { for(let i=arr.length-1;i>0;i--){ const j=Math.floor(this._random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]; }return arr; }
    _log(text) { const s=this.state;s.logs.push({round:s.round,text});if(s.logs.length>500)s.logs.shift(); }
    _order() { const s=this.state;return s.players.map((_,i)=>(s.firstPlayer+i)%s.players.length); }
    _temporary(p,key) { const s=this.state;p.hand.push({id:`${key}~${++s.temporarySeq}`,key,temporary:true}); }
    _destination(card) { if(card.temporary)return;this.state[CARDS[card.key].event?'eventZone':'discard'].push(card); }
    _draw(p,num) {
      const s=this.state;let got=0;
      for(let i=0;i<num;i++) {
        if(!s.deck.length&&s.discard.length){s.deck=this._shuffle(s.discard.splice(0));this._log('资源弃牌堆重洗；本轮事件区不参与。');}
        if(!s.deck.length)break;
        p.hand.push(s.deck.pop());got++;
      }
      if(num>0)this._log(`${p.name} 抽取${got}张牌${got<num?`（原需${num}张，牌已不足）`:''}。`);
      return got;
    }
    _prepareRound() {
      const s=this.state;
      if(!s.epoch) {
        if(!s.epochDeck.length)s.epochDeck=this._shuffle(s.epochDiscard.splice(0));
        s.epoch=s.epochDeck.pop();s.epochRound=1;
      }
      s.phase='DRAFT';s.roundSummary=null;s.actionsUsed=0;s.geminiPending=false;
      this._log(`第${s.round} Round：${EPOCHS[s.epoch].name}（第${s.epochRound}/2轮）。先手：${s.players[s.firstPlayer].name}。`);
      s.players.forEach(p=>{p.passed=false;p.geminiUses=0;});
      for(const i of this._order()) {
        const p=s.players[i];
        if(p.wish>=2)this._draw(p,1);
        if(p.wish>=6){this._temporary(p,'MeteorShower');this._log(`${p.name} 的愿力获得临时流星雨。`);}
        if(p.bases.Defense){this._temporary(p,'Asteroid');this._log(`${p.name} 的防御网获得临时陨石。`);}
        if(p.bases.Launch&&s.round%2===0){this._temporary(p,'CelestialHarvest');this._log(`${p.name} 的发射场获得临时摘星揽月。`);}
        if(p.bases.Matter)this._draw(p,Math.floor(p.combos.Nebula/3));
        if(s.epoch==='Entropy')this._temporary(p,'Blackhole');
      }
      s.packetSize=Math.min(s.epoch==='TimeFold'?6:7,Math.floor((s.deck.length+s.discard.length)/s.players.length));
      s.draftPacks=s.players.map(()=>[]);s.draftPicked=s.players.map(()=>false);s.draftStep=1;
      for(let n=0;n<s.packetSize;n++)for(const i of this._order()) {
        if(!s.deck.length)s.deck=this._shuffle(s.discard.splice(0));
        s.draftPacks[i].push(s.deck.pop());
      }
      s.currentPlayer=s.firstPlayer;s.handoffSeq++;
      if(s.packetSize<=1){this._finishDraft();}
      else this._log(`每人${s.packetSize}张独立牌包；向${s.round%2?'左':'右'}传递。最后1张自动保留。`);
    }
    pick(cardId) {
      const s=this.state;
      if(s.phase!=='DRAFT')throw new Error('当前不是轮抽阶段。');
      const pid=s.currentPlayer,pack=s.draftPacks[pid],at=pack.findIndex(c=>c.id===cardId);
      if(s.draftPicked[pid]||at<0)throw new Error('请从当前牌包选择1张牌。');
      s.players[pid].hand.push(pack.splice(at,1)[0]);s.draftPicked[pid]=true;
      this._log(`${s.players[pid].name} 已锁定第${s.draftStep}次轮抽。`);
      if(s.draftPicked.every(Boolean)) {
        const direction=s.round%2?1:-1;
        const rotated=s.players.map(()=>[]);
        s.draftPacks.forEach((packet,i)=>{rotated[(i+direction+s.players.length)%s.players.length]=packet;});
        s.draftPacks=rotated;s.draftStep++;s.draftPicked=s.players.map(()=>false);
        if(s.draftPacks.every(p=>p.length<=1)){this._finishDraft();this.assertIntegrity();return;}
        s.currentPlayer=s.firstPlayer;
      } else {
        s.currentPlayer=(pid+1)%s.players.length;
      }
      s.handoffSeq++;this.assertIntegrity();
    }
    _finishDraft() {
      const s=this.state;
      s.draftPacks.forEach((pack,i)=>{s.players[i].hand.push(...pack);pack.length=0;});
      s.draftPicked=s.players.map(()=>false);
      if(s.epoch==='Discovery')for(const i of this._order())this._draw(s.players[i],2);
      this._log('轮抽结束，进入出牌阶段。');s.phase='PLAY';s.currentPlayer=s.firstPlayer;this._startTurn();
    }
    _startTurn() {
      const s=this.state,p=s.players[s.currentPlayer];
      s.actionsUsed=0;s.handoffSeq++;
      s.geminiPending=s.epoch==='Gemini'&&p.hand.length>0&&p.hand.length%2===0&&p.geminiUses<5;
      this._log(`${p.name} 的 Turn 开始，可执行最多2个行动。`);
    }
    resolveGemini(use) {
      const s=this.state,p=s.players[s.currentPlayer];
      if(s.phase!=='PLAY'||!s.geminiPending)throw new Error('当前没有待处理的双子座能力。');
      if(typeof use!=='boolean')throw new Error('请选择使用或跳过双子座能力。');
      if(use){p.geminiUses++;this._draw(p,1);this._log(`${p.name} 使用双子座能力（${p.geminiUses}/5）。`);}
      else this._log(`${p.name} 跳过本Turn的双子座能力。`);
      s.geminiPending=false;this.assertIntegrity();
    }
    _ready() {
      const s=this.state;
      if(s.phase!=='PLAY')throw new Error('当前不是出牌阶段。');
      if(s.geminiPending)throw new Error('请先决定是否使用双子座能力。');
      if(s.players[s.currentPlayer].passed)throw new Error('此玩家已经退出本轮。');
    }
    _targets() {
      const s=this.state,out=[];
      s.players.forEach((p,i)=>{if(i!==s.currentPlayer)for(const type of Object.keys(COMBOS))if(p.combos[type]>0&&!(type==='Star'&&p.bases.Dyson))out.push({player:i,type});});
      return out;
    }
    options(selectedIds) {
      const s=this.state,p=s.players[s.currentPlayer];
      if(s.phase!=='PLAY'||s.geminiPending||s.actionsUsed>=2||p.passed||!Array.isArray(selectedIds)||!selectedIds.length)return [];
      const ids=[...selectedIds].sort();
      if(new Set(ids).size!==ids.length)return [];
      const cards=ids.map(id=>p.hand.find(c=>c.id===id));if(cards.some(c=>!c))return [];
      const counts={};cards.forEach(c=>{counts[c.key]=(counts[c.key]||0)+1;});
      const out=[];
      const add=(label,desc,payload)=>out.push({id:String(out.length),label,desc,payload:{...payload,cards:ids}});
      const wishOptions=(kind,key,eventId)=>{
        for(const [choice,label,desc] of [['draw','抽2张牌','获得基础3分后抽2张'],['points','额外获得4分','基础3分之外再得4分'],['wish','愿力+1','基础3分并提升愿力；新门槛不会立即补发轮初奖励']])add(`流星许愿 · ${label}`,desc,{kind,key,...(eventId?{eventId}:{}),choice});
      };
      for(const [key,def] of Object.entries(COMBOS)) {
        if(Object.values(def.recipe).reduce((a,b)=>a+b,0)!==cards.length||!Object.entries(def.recipe).every(([k,n])=>counts[k]===n))continue;
        if(key==='Meteor')wishOptions('combo',key);
        else if(key==='Asteroid') {
          for(const target of this._targets())add(`摧毁 ${s.players[target.player].name} 的${COMBOS[target.type].name}`,`对手计数−1，扣${COMBOS[target.type].control}分；你的打击计数先+1`,{kind:'combo',key,choice:'destroy',target});
          for(const from of Object.keys(COMBOS))if(p.combos[from]+(from==='Asteroid'?1:0)>0)for(const to of Object.keys(COMBOS))if(from!==to)add(`转换 ${COMBOS[from].name} → ${COMBOS[to].name}`,`旧计数−1扣${COMBOS[from].control}分，新计数+1得${COMBOS[to].control}分；不触发新组合效果`,{kind:'combo',key,choice:'convert',from,to});
        } else add(`建立${def.name}`,key==='Nebula'?`新计数${p.combos.Nebula+1}，基础${2*(p.combos.Nebula+1)+1}分（控制价值3）`:def.desc,{kind:'combo',key});
      }
      for(const event of cards.filter(c=>CARDS[c.key].event)) {
        const key=event.key,others=cards.filter(c=>c.id!==event.id),base={kind:'event',key,eventId:event.id};
        if(key==='MeteorShower'&&others.length===2&&others.some(c=>c.key==='Meteor'))wishOptions('event',key,event.id);
        if(key==='StarlightPower'&&others.length===1&&others[0].key==='Star') {
          add('星辰闪耀 · 获得1星座及6分','可解锁戴森球，但不是正常建立组合，不触发星光璀璨',{...base,choice:'gain'});
          add(`星辰闪耀 · 抽${p.combos.Star}张牌`,'按当前星座数量抽牌',{...base,choice:'draw'});
        }
        if(key==='AsteroidBelt'&&others.length===2&&others.some(c=>c.key==='Asteroid'))for(const target of this._targets())add(`偷取 ${s.players[target.player].name} 的${COMBOS[target.type].name}`,`双方计数转移1，双方分数按控制价值${COMBOS[target.type].control}转移，不触发组合效果`,{...base,choice:'steal',target});
        if(others.length===0) {
          if(key==='StarRain')add('星雨 · 抽2张牌',CARDS[key].desc,base);
          if(key==='Blackhole')add(`黑洞 · 弃${p.hand.length-1}张并抽${p.hand.length+1}张`,CARDS[key].desc,base);
          if(key==='AsteroidBelt')add('小行星带 · 免费抽1张牌','不偷取，也不增加任何组合计数',{...base,choice:'draw'});
          if(key==='CelestialHarvest') {
            add('摘星揽月 · 抽1张牌','无额外费用',{...base,choice:'one'});
            add(`摘星揽月 · 登月供给抽${Math.floor(p.combos.Lunar/3)}张`,'每3组现有登月计划抽1张，向下取整',{...base,choice:'fleet'});
          }
        }
      }
      return out;
    }
    hasLegalAction() {
      const s=this.state;if(s.phase!=='PLAY'||s.geminiPending||s.actionsUsed>=2)return false;
      const hand=s.players[s.currentPlayer].hand,c={};hand.forEach(x=>c[x.key]=(c[x.key]||0)+1);
      if(c.Star>=3||c.Meteor>=3||c.Nebula>=2||(c.Rocket&&c.Astronaut)||(c.Asteroid&&c.Star))return true;
      if(c.StarRain||c.Blackhole||c.CelestialHarvest||c.AsteroidBelt)return true;
      return Boolean((c.StarlightPower&&c.Star)||(c.MeteorShower&&c.Meteor&&hand.length>=3));
    }
    _unlock(p) {
      for(const [key,b] of Object.entries(BASES))if(!p.bases[key]&&p.combos[b.combo]>=b.threshold){
        p.bases[key]=true;this._log(`${p.name} 永久解锁${b.name}。`);
        if(key==='Launch'){this._temporary(p,'CelestialHarvest');this._log(`${p.name} 立即获得1张临时摘星揽月。`);}
      }
    }
    _normalCombo(p,key,before,choice) {
      const s=this.state;const points=key==='Nebula'?2*(p.combos.Nebula+1)+1:COMBOS[key].base;
      p.combos[key]++;p.score+=points;
      let bonus=s.epoch==='Brilliance'?2:0;
      if(key==='Meteor'&&before.Wishing)bonus+=6;
      if(key==='Asteroid'&&before.Defense)bonus+=4;
      p.score+=bonus;this._log(`${p.name} 建立${COMBOS[key].name}：基础${points}分${bonus?`，额外${bonus}分`:''}。`);
      this._unlock(p);
      if(key==='Lunar')this._draw(p,1);
      if(key==='Meteor') {
        if(choice==='draw')this._draw(p,2);
        else if(choice==='points'){p.score+=4;this._log(`${p.name} 许愿获得额外4分。`);}
        else {p.wish++;this._log(`${p.name} 愿力升至${p.wish}；胜利资格仅在Round末检查。`);}
      }
    }
    play(payload) {
      this._ready();const s=this.state;
      if(s.actionsUsed>=2)throw new Error('已经完成2个行动，请结束Turn或Pass。');
      const match=this.options(payload?.cards).find(o=>equalPayload(o.payload,payload));
      if(!match)throw new Error('此出牌、费用或目标不合法；没有支付任何牌。');
      const old=clone(s);
      try {
        const p=s.players[s.currentPlayer],before={...p.bases};
        const paid=p.hand.filter(c=>payload.cards.includes(c.id));
        p.hand=p.hand.filter(c=>!payload.cards.includes(c.id));paid.forEach(c=>this._destination(c));
        this._log(`${p.name} 行动${s.actionsUsed+1}/2：${match.label}。`);
        if(payload.kind==='combo') {
          this._normalCombo(p,payload.key,before,payload.choice);
          if(payload.key==='Asteroid') {
            if(payload.choice==='destroy')this._interact(p,payload.target,false);
            else {
              p.combos[payload.from]--;p.score-=COMBOS[payload.from].control;
              p.combos[payload.to]++;p.score+=COMBOS[payload.to].control;
              this._log(`${p.name} 转换组合，分数净变化${COMBOS[payload.to].control-COMBOS[payload.from].control}。`);this._unlock(p);
            }
          }
        } else {
          switch(payload.key) {
            case 'StarRain':this._draw(p,2);break;
            case 'Blackhole': {
              const n=p.hand.length;p.hand.splice(0).forEach(c=>this._destination(c));
              const pts=n*(s.epoch==='Entropy'?2:1);p.score+=pts;
              this._log(`${p.name} 黑洞弃置${n}张其余手牌，获得${pts}分。`);this._draw(p,n+2);break;
            }
            case 'MeteorShower':this._normalCombo(p,'Meteor',before,payload.choice);break;
            case 'StarlightPower':
              if(payload.choice==='gain'){p.combos.Star++;p.score+=6;this._unlock(p);}
              else this._draw(p,p.combos.Star);
              break;
            case 'CelestialHarvest':this._draw(p,payload.choice==='one'?1:Math.floor(p.combos.Lunar/3));break;
            case 'AsteroidBelt':if(payload.choice==='draw')this._draw(p,1);else this._interact(p,payload.target,true);break;
          }
        }
        s.actionsUsed++;
        if(!p.hand.length){this._log(`${p.name} 全部效果结算后手牌为空，自动Pass。`);this._passCurrent();}
        this.assertIntegrity();
      } catch(err){this.state=old;throw err;}
    }
    _interact(p,target,steal) {
      const other=this.state.players[target.player],type=target.type,value=COMBOS[type].control;
      other.combos[type]--;other.score-=value;
      if(steal){p.combos[type]++;p.score+=value;p.steals++;this._unlock(p);}
      this._log(`${other.name} 的${COMBOS[type].name}计数−1，扣${value}分${steal?`；${p.name} 对应计数+1并得${value}分`:''}。以前的额外分保留。`);
    }
    endTurn() {
      this._ready();if(this.state.actionsUsed<1)throw new Error('至少执行1个行动才可结束Turn；否则请Pass。');
      this._log(`${this.state.players[this.state.currentPlayer].name} 结束Turn，保留手牌并继续留在本轮。`);
      this._advanceTurn();this.assertIntegrity();
    }
    pass() {this._ready();this._passCurrent();this.assertIntegrity();}
    _passCurrent() {
      const s=this.state,p=s.players[s.currentPlayer];
      const keep=s.epoch==='TimeFold'&&s.epochRound===1;
      const normals=p.hand.filter(c=>!c.temporary),pts=s.epoch==='TimeFold'?0:normals.length;
      p.hand.filter(c=>c.temporary).forEach(c=>this._destination(c));
      if(keep)p.hand=normals;
      else {normals.forEach(c=>this._destination(c));p.hand=[];}
      p.score+=pts;p.passed=true;
      this._log(`${p.name} Pass退出本轮：${keep?`保留${normals.length}张常规牌`:`弃置${normals.length}张常规牌`}，得${pts}分；临时牌归还供应区。`);
      this._advanceTurn();
    }
    _advanceTurn() {
      const s=this.state;
      if(s.players.every(p=>p.passed)){this._settleRound();return;}
      let next=s.currentPlayer;do {next=(next+1)%s.players.length;}while(s.players[next].passed);
      s.currentPlayer=next;this._startTurn();
    }
    objectiveKeys(p) {const s=this.state;return [...s.contracts.filter(k=>CONTRACTS[k].check(p)),...(p.wish>=12?['Ascension']:[])];}
    _settleRound() {
      const s=this.state,dyson=[];
      for(const p of s.players)if(p.bases.Dyson){const pts=3*p.combos.Star;p.score+=pts;dyson.push({player:p.id,points:pts});this._log(`${p.name} 戴森球轮末结算一次：+${pts}分。`);}
      const objectives=s.players.map(p=>({player:p.id,keys:this.objectiveKeys(p)}));
      s.roundSummary={round:s.round,dyson,objectives,retained:s.players.map(p=>p.hand.length)};
      s.geminiPending=false;
      if(objectives.some(o=>o.keys.length)) {
        const max=Math.max(...objectives.map(o=>o.keys.length));
        const candidates=s.players.filter(p=>this.objectiveKeys(p).length===max),best=Math.max(...candidates.map(p=>p.score));
        s.winners=candidates.filter(p=>p.score===best).map(p=>p.id);s.phase='GAME_OVER';
        this._log(`游戏结束。${s.winners.map(i=>s.players[i].name).join('、')}${s.winners.length>1?'共享胜利':'获胜'}。`);
      } else {s.phase='ROUND_END';this._log('本轮结束，尚无人满足胜利条件。');}
      s.handoffSeq++;
    }
    nextRound() {
      const s=this.state;if(s.phase!=='ROUND_END')throw new Error('只有轮末结算完成且游戏未结束时，才能开始下一轮。');
      for(const p of s.players) {
        const retained=[];
        for(const card of p.hand)if(card.temporary)this._destination(card);else if(s.epoch==='TimeFold'&&s.epochRound===1)retained.push(card);else this._destination(card);
        p.hand=retained;
      }
      s.deck=this._shuffle([...s.deck,...s.discard,...s.eventZone]);s.discard=[];s.eventZone=[];
      if(s.epochRound===2){s.epochDiscard.push(s.epoch);s.epoch=null;}else s.epochRound=2;
      s.round++;s.firstPlayer=(s.firstPlayer+1)%s.players.length;this._prepareRound();this.assertIntegrity();
    }
    export() {this.assertIntegrity();return JSON.stringify(this.state);}
    assertIntegrity() {
      const s=this.state,bad=message=>{throw new Error(`存档/状态无效：${message}`);};
      if(!s||s.version!==VERSION)bad('规则版本不兼容');
      if(!Array.isArray(s.players)||![3,4].includes(s.players.length))bad('玩家人数');
      if(!['DRAFT','PLAY','ROUND_END','GAME_OVER'].includes(s.phase))bad('阶段');
      const integer=(n,min,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
      if(!integer(s.round,1)||!integer(s.firstPlayer,0,s.players.length-1)||!integer(s.currentPlayer,0,s.players.length-1)||!integer(s.actionsUsed,0,2)||!integer(s.handoffSeq,0)||!integer(s.rng,0,4294967295)||!integer(s.temporarySeq,0)||typeof s.geminiPending!=='boolean')bad('轮次或行动数据');
      if(!Object.hasOwn(EPOCHS,s.epoch)||![1,2].includes(s.epochRound))bad('纪元');
      if(!Array.isArray(s.epochDeck)||!Array.isArray(s.epochDiscard))bad('纪元牌库');
      const epochs=[s.epoch,...s.epochDeck,...s.epochDiscard];if(epochs.length!==5||new Set(epochs).size!==5||epochs.some(k=>!Object.hasOwn(EPOCHS,k)))bad('五张纪元牌未守恒');
      if(!Array.isArray(s.contracts)||s.contracts.length!==4||new Set(s.contracts).size!==4||s.contracts.some(k=>!Object.hasOwn(CONTRACTS,k)))bad('公开契约');
      if(!Array.isArray(s.logs)||s.logs.length>500||s.logs.some(l=>!l||!integer(l.round,1)||typeof l.text!=='string'))bad('记录');
      if(!Array.isArray(s.winners)||s.winners.some(i=>!integer(i,0,s.players.length-1)))bad('胜者');
      const expected=new Map(mainCards(s.players.length).map(c=>[c.id,c.key])),seen=new Set(),seenTemp=new Set();
      const checkCards=(cards,zone)=>{
        if(!Array.isArray(cards))bad('卡牌区域');
        for(const c of cards) {
          if(!c||!Object.hasOwn(CARDS,c.key)||typeof c.id!=='string'||typeof c.temporary!=='boolean')bad('卡牌格式');
          if(c.temporary) {
            if(zone!=='hand'||seenTemp.has(c.id)||!new RegExp(`^${c.key}~[1-9][0-9]*$`).test(c.id)||Number(c.id.split('~')[1])>s.temporarySeq)bad('临时牌位置或编号');
            seenTemp.add(c.id);
          } else {
            if(seen.has(c.id)||expected.get(c.id)!==c.key)bad('主牌重复、遗失或未知编号');seen.add(c.id);
            if(zone==='discard'&&CARDS[c.key].event)bad('事件进入资源弃牌堆');
            if(zone==='events'&&!CARDS[c.key].event)bad('资源进入事件区');
          }
        }
      };
      checkCards(s.deck,'deck');checkCards(s.discard,'discard');checkCards(s.eventZone,'events');
      if(!Array.isArray(s.draftPacks)||s.draftPacks.length!==s.players.length||!Array.isArray(s.draftPicked)||s.draftPicked.length!==s.players.length||s.draftPicked.some(v=>typeof v!=='boolean')||!integer(s.draftStep,1)||!integer(s.packetSize,0,7))bad('轮抽区域');
      s.draftPacks.forEach(pack=>checkCards(pack,'draft'));
      s.players.forEach((p,i)=>{
        if(p.id!==i||typeof p.name!=='string'||p.name.length>24||!integer(p.score,-Number.MAX_SAFE_INTEGER)||!integer(p.wish,0)||!integer(p.steals,0)||!integer(p.geminiUses,0,5)||typeof p.passed!=='boolean'||!p.combos||!p.bases)bad('玩家数据');
        if(Object.keys(p.combos).length!==5||Object.keys(p.bases).length!==5)bad('计数类型');
        for(const k of Object.keys(COMBOS))if(!integer(p.combos[k],0))bad('组合计数');
        for(const k of Object.keys(BASES))if(typeof p.bases[k]!=='boolean')bad('永久基地');
        checkCards(p.hand,'hand');
        if(p.passed&&p.hand.some(c=>c.temporary||s.epoch!=='TimeFold'||s.epochRound!==1))bad('Pass后持有不应保留的手牌');
      });
      if(seen.size!==expected.size)bad('主牌数量不守恒');
      if(s.epochRound!==(s.round%2?1:2))bad('纪元轮次不一致');
      if(s.phase==='DRAFT') {
        if(s.packetSize<2||s.draftStep>=s.packetSize||s.actionsUsed!==0||s.geminiPending||s.players.some(p=>p.passed))bad('轮抽进度');
        const order=this._order(),picked=s.draftPicked.filter(Boolean).length;
        if(picked>=s.players.length||s.currentPlayer!==order[picked])bad('轮抽玩家不一致');
        if(order.some((i,pos)=>s.draftPicked[i]!== (pos<picked)))bad('锁定轮抽不是先手顺序');
        if(s.draftPacks.some((pack,i)=>pack.length!==s.packetSize-s.draftStep+1-(s.draftPicked[i]?1:0)))bad('轮抽包长度不一致');
      } else if(s.draftPacks.some(p=>p.length)||s.draftPicked.some(Boolean))bad('出牌阶段仍有轮抽牌');
      if(s.phase==='PLAY'&&s.players[s.currentPlayer].passed)bad('已Pass玩家仍行动');
      if(s.geminiPending) {
        const p=s.players[s.currentPlayer];
        if(s.phase!=='PLAY'||s.epoch!=='Gemini'||s.actionsUsed!==0||p.hand.length===0||p.hand.length%2!==0||p.geminiUses>=5)bad('双子座待处理状态');
      }
      if(s.phase==='PLAY'&&s.actionsUsed>=1&&!s.players[s.currentPlayer].hand.length)bad('行动后空手未Pass');
      if(['ROUND_END','GAME_OVER'].includes(s.phase)&&!s.players.every(p=>p.passed))bad('未全员Pass就结算');
      if(['ROUND_END','GAME_OVER'].includes(s.phase)) {
        const summary=s.roundSummary;
        const objectives=s.players.map(p=>({player:p.id,keys:this.objectiveKeys(p)}));
        const dyson=s.players.filter(p=>p.bases.Dyson).map(p=>({player:p.id,points:3*p.combos.Star}));
        if(!summary||summary.round!==s.round||!equalPayload(summary.objectives,objectives)||!equalPayload(summary.dyson,dyson)||!equalPayload(summary.retained,s.players.map(p=>p.hand.length)))bad('轮末摘要');
        const max=Math.max(...objectives.map(o=>o.keys.length));
        if(s.phase==='ROUND_END'&&(max!==0||s.winners.length))bad('轮末胜利状态');
        if(s.phase==='GAME_OVER') {
          const candidates=s.players.filter(p=>this.objectiveKeys(p).length===max),best=Math.max(...candidates.map(p=>p.score));
          const winners=candidates.filter(p=>p.score===best).map(p=>p.id);
          if(max===0||!equalPayload(s.winners,winners))bad('并列胜者');
        }
      } else if(s.roundSummary!==null||s.winners.length)bad('未结算的摘要或胜者');
      return true;
    }
  }
  return {Engine,CARDS,COMBOS,BASES,EPOCHS,CONTRACTS,VERSION};
});
