/* Stargazing rules 2026-12-17. Pure, serializable hotseat game engine. */
(function (root, factory) {
  const api = factory(typeof module === 'object' && module.exports ? require('./market.js') : root.SGMarket);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SG = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (MARKET) {
  'use strict';
  const VERSION = 'stargazing-2026-12-17-orbit9';
  const ORBIT8 = 'stargazing-2026-12-14-orbit8';
  const ORBIT7 = 'stargazing-2026-12-14-orbit7';
  const PREVIOUS_VERSION = 'stargazing-2026-12-04';
  const WISH = Object.freeze({draw:2,shower:4,echo:5,ascension:13});
  const GEMINI_LIMIT = 3;
  const LEGACY_VERSION = 'stargazing-2026-10-14';
  const CARDS = {
    Star: {name:'星星',en:'Star',icon:'✦',img:'assets/star.jpg',desc:'3张星星 → 星座组合，基础6分'},
    Meteor: {name:'流星',en:'Meteor',icon:'☄',img:'assets/meteor.jpg',desc:'3张流星 → 流星许愿，基础3分并三选一'},
    Rocket: {name:'火箭',en:'Rocket',icon:'↟',img:'assets/rocket.jpg',desc:'火箭 + 太空人 → 登月计划，基础3分、抽1张'},
    Astronaut: {name:'太空人',en:'Astronaut',icon:'◉',img:'assets/astronaut.jpg',desc:'与1张火箭建立登月计划'},
    Nebula: {name:'星云',en:'Nebula',icon:'❋',img:'assets/nebula.jpg',desc:'2张星云 → 星云成长，按新计数获得2n+1分'},
    Asteroid: {name:'陨石',en:'Asteroid',icon:'◆',img:'assets/meteorite.jpg',desc:'英文现名Asteroid；与星星组成陨石打击，基础0分'},
    StarRain: {name:'星雨',en:'Star Rain',icon:'✧',img:'assets/image_2.png',event:true,desc:'无额外费用，抽2张'},
    Blackhole: {name:'黑洞',en:'Blackhole',icon:'◌',img:'assets/image_7.png',event:true,desc:'弃掉其余手牌X张，得X分并抽X+2张；熵增时得2X分'},
    MeteorShower: {name:'流星雨',en:'Meteor Shower',icon:'☄',img:'assets/image_3.png',event:true,desc:'支付1流星 + 1其他牌，结算一次流星许愿'},
    StarlightPower: {name:'星辰闪耀',en:'Starlight Power',icon:'✶',img:'assets/image_6.png',event:true,desc:'支付1星星，获得1星座及6分，或每2组现有星座抽1张，向上取整'},
    CelestialHarvest: {name:'摘星揽月',en:'Celestial Harvest',icon:'☾',img:'assets/image_5.png',event:true,desc:'抽1张，或每4组登月抽1张，向上取整，最多4张'},
    AsteroidBelt: {name:'小行星带',en:'Asteroid Belt',icon:'◇',img:'assets/image_4.png',event:true,desc:'免费抽1张，或支付1陨石 + 1其他牌偷取1个合法组合'}
  };
  const COMBOS = {
    Star:{name:'星座组合',en:'Constellation Assembly',icon:'✦',recipe:{Star:3},base:6,control:6,desc:'3星星；基础6分'},
    Meteor:{name:'流星许愿',en:'Meteor Wish',icon:'☄',recipe:{Meteor:3},base:3,control:3,desc:'3流星，基础3分。选抽2张、额外获得新组数＋2分或愿力+1'},
    Lunar:{name:'登月计划',en:'Lunar Mission',icon:'↟',recipe:{Rocket:1,Astronaut:1},base:3,control:3,desc:'1火箭 + 1太空人；基础3分，抽1张'},
    Nebula:{name:'星云成长',en:'Nebula Growth',icon:'❋',recipe:{Nebula:2},base:3,control:3,desc:'2星云。建立第n组得2n+1分，转换成星云只得控制值3分'},
    Asteroid:{name:'陨石打击',en:'Asteroid Strike',icon:'◆',recipe:{Asteroid:1,Star:1},base:0,control:0,desc:'1陨石 + 1星星；摧毁对手组合或转换自己的组合'}
  };
  const BASES = {
    Defense:{name:'防御网',en:'Defense Network',icon:'⛨',combo:'Asteroid',threshold:3,desc:'后续轮初获得临时陨石；已解锁时打出陨石打击额外4分'},
    Launch:{name:'发射场',en:'Launch Pad',icon:'↟',combo:'Lunar',threshold:5,desc:'解锁立即获得临时摘星揽月；后续全局偶数轮初再获得1张'},
    Wishing:{name:'许愿机',en:'Wishing Machine',icon:'✧',combo:'Meteor',threshold:4,desc:'已解锁时打出流星许愿或流星雨额外6分'},
    Dyson:{name:'戴森球',en:'Dyson Sphere',icon:'☀',combo:'Star',threshold:5,desc:'只保护你的星座不被毁/偷；每轮末每个现有星座得3分'},
    Matter:{name:'物质工厂',en:'Matter Factory',icon:'⚛',combo:'Nebula',threshold:5,desc:'后续轮初每3个现有星云成长抽1张（向下取整）'}
  };
  const EPOCHS = {
    Discovery:{name:'大发现时代',en:'Age of Discovery',icon:'◎',desc:'轮抽结束后，按先手顺序各抽2张，不参与轮抽'},
    Brilliance:{name:'星光璀璨',en:'Starlight Brilliance',icon:'✦',desc:'正常建立组合及流星雨额外2分；偷取/转换/星辰闪耀不触发'},
    Gemini:{name:'双子座相位',en:'Gemini Phase',icon:'Ⅱ',desc:'首次行动前和每次行动结算后，手牌为正偶数可抽1张，每人每轮最多3次'},
    TimeFold:{name:'时空折叠',en:'Time Fold',icon:'∞',desc:'两轮各轮抽6张；首轮保留常规手牌，次轮弃置；均无Pass分'},
    Entropy:{name:'熵增纪元',en:'Entropy Epoch',icon:'◌',desc:'常规黑洞移出主牌库；每轮轮初获得临时黑洞，弃牌分翻倍，抽牌数仍X+2'}
  };
  const CONTRACTS = {
    Starlight:{name:'星光飞升',en:'Starlight Ascension',icon:'✦',desc:'总分至少250',check:p=>p.score>=250},
    Orbital:{name:'寰宇架构',en:'Orbital Archipelago',icon:'◎',desc:'5个基地全部解锁 + 总分至少160',check:p=>Object.values(p.bases).every(Boolean)&&p.score>=160},
    Fleet:{name:'无尽舰队',en:'Endless Fleet',icon:'↟',desc:'至少13个登月计划 + 总分至少180',check:p=>p.combos.Lunar>=13&&p.score>=180},
    Gravity:{name:'引力奇点',en:'Gravitational Singularity',icon:'◌',steals:6,score:80,desc:'累计成功偷取至少6次 + 总分至少80',check:p=>p.steals>=CONTRACTS.Gravity.steals&&p.score>=CONTRACTS.Gravity.score},
    Dream:{name:'织梦者',en:'Dreamweaver',icon:'❋',desc:'8流星许愿 + 4星座 + 3星云成长 + 总分至少160',check:p=>p.combos.Meteor>=8&&p.combos.Star>=4&&p.combos.Nebula>=3&&p.score>=160},
    Reception:{name:'群星接引',en:'Star Reception',icon:'✧',desc:'8星座 + 任一种其他组合至少6个 + 总分至少170',check:p=>p.combos.Star>=8&&Math.max(p.combos.Meteor,p.combos.Lunar,p.combos.Nebula,p.combos.Asteroid)>=6&&p.score>=170}
  };
  const RESOURCES = {Star:4,Meteor:3,Rocket:2,Astronaut:2,Nebula:2,Asteroid:1};
  // Share the same calculations across previews, play and deferred Dual Strikes.
  const starlightDraws = starCount => Math.ceil(starCount / 2);
  const harvestDraws = lunarCount => Math.min(4, Math.ceil(lunarCount / 4));
  const wishPoints = meteorCount => meteorCount + 2;
  const echoDue = p => p.wish >= WISH.echo && p.wishProgress === 1;
  const ECHO_CHOICES = Object.freeze(['draw','points']);
  // Use the same seat rotation for the packets and their public labels.
  const draftRecipient = (state,seat) =>
    (seat + (state.round%2 ? 1 : -1) + state.players.length) % state.players.length;
  function draftRoute(state,first) {
    let seat=first;
    const names=[state.players[seat].name];
    for(let i=0;i<state.players.length;i++){
      seat=draftRecipient(state,seat);
      names.push(state.players[seat].name);
    }
    return names.join(' → ');
  }
  const nebulaPoints = newCount => 2 * newCount + 1;
  function conversionPoints(_player, from, to) {
    const loss = COMBOS[from].control;
    const gain = COMBOS[to].control;
    return {loss, gain, net:gain - loss};
  }
  const clone = obj => JSON.parse(JSON.stringify(obj));
  const equalPayload = (a,b) => JSON.stringify(a)===JSON.stringify(b);
  const zeros = obj => Object.fromEntries(Object.keys(obj).map(k=>[k,0]));
  const flags = obj => Object.fromEntries(Object.keys(obj).map(k=>[k,false]));
  // The deck list belongs to the table. Never withdraw a card mid-game.
  function mainCards(count,version=VERSION) {
    const out=[];
    for (const [key,mult] of Object.entries(RESOURCES)) {
      const trim=version===VERSION&&(key==='Rocket'||key==='Astronaut')?1:0;
      for(let i=0;i<count*mult-trim;i++) out.push({id:`${key}-${i}`,key,temporary:false});
    }
    for (const [key,def] of Object.entries(CARDS)) if(def.event) out.push({id:`${key}-0`,key,temporary:false});
    if(version!==PREVIOUS_VERSION)out.push({id:'StarlightPower-1',key:'StarlightPower',temporary:false});
    return out;
  }
  class Engine {
    constructor(config={}) {
      if(config.saved) {
        this.state=clone(config.saved);
        // Older deck editions keep their own card counts. Do not infer previous
        // qualifying plays from combo ownership (theft and conversion change it).
        const s=this.state;
        if ([LEGACY_VERSION,PREVIOUS_VERSION,ORBIT7,ORBIT8].includes(s?.version)) {
          if (Array.isArray(s.players)) for (const p of s.players) {
            if (p && typeof p==='object' && !Object.hasOwn(p,'wishProgress')) p.wishProgress=0;
          }
          if (s.version===ORBIT8) s.version=VERSION;
        }
        if(this.state.version===LEGACY_VERSION) {
          if(this.state.market!==undefined||this.state.pendingAction!==undefined)throw new Error('旧版存档含有不兼容的市场状态。');
          this.state.version=PREVIOUS_VERSION;
          this.state.pendingAction=null;this.state.turnStartPending=false;
          this.assertIntegrity(true);
          MARKET.prepare(this);
        }
        this.assertIntegrity();
        if(this.state.version===PREVIOUS_VERSION&&this.state.phase!=='GAME_OVER') {
          this._upgrade();
          this.assertIntegrity();
        }
        return;
      }
      const count=config.count===undefined?3:config.count;
      if(![3,4].includes(count)) throw new Error('新版仅支持3或4名玩家。');
      this.state={version:VERSION,rng:(config.seed??Math.floor(Math.random()*4294967296))>>>0,temporarySeq:0,
        round:1,firstPlayer:0,currentPlayer:0,phase:'DRAFT',epoch:null,epochRound:1,epochDeck:[],epochDiscard:[],
        deck:[],discard:[],eventZone:[],epochSetAside:[],players:Array.from({length:count},(_,id)=>({id,name:String(config.names?.[id]||`玩家${id+1}`).trim().slice(0,24)||`玩家${id+1}`,hand:[],score:0,combos:zeros(COMBOS),bases:flags(BASES),wish:0,wishProgress:0,steals:0,geminiUses:0,passed:false})),
        contracts:[],actionsUsed:0,geminiPending:false,turnStartPending:false,pendingAction:null,handoffSeq:0,draftPacks:[],draftPicked:[],draftStep:1,packetSize:0,logs:[],roundSummary:null,winners:[]};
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
    // Only the physical Black Hole sits out. Supply cards never enter this pile.
    _isolateBlackHole() {
      const s=this.state;
      if(s.epoch!=='Entropy')return;
      const take=pile=>{
        const i=pile.findIndex(c=>c.key==='Blackhole');
        if(i!==-1)s.epochSetAside.push(...pile.splice(i,1));
      };
      take(s.deck);take(s.eventZone);
    }
    _upgrade() {
      const s=this.state;
      s.version=ORBIT7;
      // Don't reorder an existing draw pile or rewrite hands, scores and permanent unlocks.
      s.deck.unshift({id:'StarlightPower-1',key:'StarlightPower',temporary:false});
      s.epochSetAside=[];
      if(s.epoch==='Entropy') {
        this._isolateBlackHole();
        // Preserve the packet size and all other card choices. Only drafts/rewards
        // not yet delivered can contain an ordinary Black Hole on an older table.
        const replace=cards=>{
          const i=cards.findIndex(c=>c.key==='Blackhole');
          if(i!==-1){s.epochSetAside.push(cards[i]);cards[i]=s.deck.pop();}
        };
        s.draftPacks.forEach(replace);
        for(const h of s.market.players)for(const q of h.queue)if(q.kind==='reward')replace(q.cards);
      }
      for(const p of s.players)p.geminiUses=Math.min(p.geminiUses,GEMINI_LIMIT);
      if(s.players[s.currentPlayer].geminiUses>=GEMINI_LIMIT)s.geminiPending=false;
      MARKET.restoreTask(this);
    }
    _prepareRound() {
      const s=this.state;
      if(!s.epoch) {
        if(!s.epochDeck.length)s.epochDeck=this._shuffle(s.epochDiscard.splice(0));
        s.epoch=s.epochDeck.pop();s.epochRound=1;
      }
      this._isolateBlackHole();
      MARKET.prepare(this);
      s.phase='DRAFT';s.roundSummary=null;s.actionsUsed=0;s.geminiPending=false;s.turnStartPending=false;
      this._log(`第${s.round} Round：${EPOCHS[s.epoch].name}（第${s.epochRound}/2轮）。先手：${s.players[s.firstPlayer].name}。`);
      s.players.forEach(p=>{p.passed=false;p.geminiUses=0;p.geminiChecked=false;});
      for(const i of this._order()) {
        const p=s.players[i];
        if(p.wish>=WISH.draw)this._draw(p,1);
        if(p.wish>=WISH.shower){this._temporary(p,'MeteorShower');this._log(`${p.name} 的愿力获得临时流星雨。`);}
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
      else this._log(`每人${s.packetSize}张独立牌包。传牌顺序 ${draftRoute(s,s.firstPlayer)}。最后1张自动保留。`);
    }
    pick(cardId) {
      const s=this.state;
      if(s.phase!=='DRAFT')throw new Error('当前不是轮抽阶段。');
      const pid=s.currentPlayer,pack=s.draftPacks[pid],at=pack.findIndex(c=>c.id===cardId);
      if(s.draftPicked[pid]||at<0)throw new Error('请从当前牌包选择1张牌。');
      s.players[pid].hand.push(pack.splice(at,1)[0]);s.draftPicked[pid]=true;
      this._log(`${s.players[pid].name} 已锁定第${s.draftStep}次轮抽。`);
      if(s.draftPicked.every(Boolean)) {
        const rotated=s.players.map(()=>[]);
        s.draftPacks.forEach((packet,i)=>{rotated[draftRecipient(s,i)]=packet;});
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
      MARKET.afterDraft(this);
      this._log('轮抽结束，进入出牌阶段。');s.phase='PLAY';s.currentPlayer=s.firstPlayer;this._startTurn();
    }
    _startTurn() {
      const s=this.state,p=s.players[s.currentPlayer];
      s.actionsUsed=0;s.handoffSeq++;s.geminiPending=false;s.turnStartPending=true;
      this._finishTurnStart();
      this._log(`${p.name} 的 Turn 开始，可执行最多2个行动。`);
    }
    _finishTurnStart() {
      const s=this.state;if(!s.turnStartPending||s.pendingAction||MARKET.choice(this))return;
      const p=s.players[s.currentPlayer];s.turnStartPending=false;
      // Returning to an unchanged hand after a skip is not a new opportunity.
      if(!p.geminiChecked)this._checkGemini();
    }
    _checkGemini() {
      const s=this.state,p=s.players[s.currentPlayer];
      if(s.epoch!=='Gemini'||s.phase!=='PLAY'||p.passed||s.turnStartPending||s.pendingAction||MARKET.choice(this))return;
      p.geminiChecked=true;
      s.geminiPending=p.hand.length>0&&p.hand.length%2===0&&p.geminiUses<GEMINI_LIMIT&&s.deck.length+s.discard.length>0;
    }
    _afterActionRewards() {
      if(MARKET.choice(this))return;
      this._checkGemini();
      this._maybeAutoPass();
    }
    resolveGemini(use) {
      const s=this.state,p=s.players[s.currentPlayer];
      if(s.phase!=='PLAY'||!s.geminiPending||s.pendingAction||s.turnStartPending||MARKET.choice(this))throw new Error('当前没有待处理的双子座能力。');
      if(typeof use!=='boolean')throw new Error('请选择使用或跳过双子座能力。');
      p.geminiChecked=true;
      if(use){
        if(this._draw(p,1)){p.geminiUses++;this._log(`${p.name} 使用双子座能力（${p.geminiUses}/${GEMINI_LIMIT}）。`);}
      }else this._log(`${p.name} 跳过本次双子座抽牌。`);
      s.geminiPending=false;this.assertIntegrity();
    }
    _ready() {
      const s=this.state;
      if(s.phase!=='PLAY')throw new Error('当前不是出牌阶段。');
      if(s.pendingAction||MARKET.choice(this)||s.turnStartPending)throw new Error('请先处理市场或护航选择。');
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
      if(s.phase!=='PLAY'||s.geminiPending||s.turnStartPending||s.pendingAction||MARKET.choice(this)||s.actionsUsed>=2||p.passed||!Array.isArray(selectedIds)||!selectedIds.length)return [];
      const ids=[...selectedIds].sort();
      if(new Set(ids).size!==ids.length)return [];
      const cards=ids.map(id=>p.hand.find(c=>c.id===id));if(cards.some(c=>!c))return [];
      const counts={};cards.forEach(c=>{counts[c.key]=(counts[c.key]||0)+1;});
      const out=[];
      const add=(label,desc,payload)=>out.push({id:String(out.length),label,desc,payload:{...payload,cards:ids}});
      const wishOptions=(kind,key,eventId)=>{
        const base={kind,key,...(eventId?{eventId}:{})};
        const labels={draw:'抽2张牌',points:`额外获得${wishPoints(p.combos.Meteor+1)}分`,wish:'愿力+1'};
        // Include the choice in the authorised play so cancelling a preview
        // never spends the cards, and a client cannot claim a second echo.
        const offer=(title,desc,payload)=>{
          if(!echoDue(p))return add(title,desc,payload);
          for(const echoChoice of ECHO_CHOICES)
            add(title+' · 回响 '+labels[echoChoice],desc,{...payload,echoChoice});
        };
        for(const choice of ['draw','points','wish'])offer(`流星许愿 · ${labels[choice]}`,'基础分、已解锁奖励只结算一次；不使用许愿强化。',{...base,choice});
        if(kind!=='combo')return;
        if(MARKET.has(this,p.id,'WishAmp'))for(const choice of ['draw','points'])offer(`许愿增幅 · ${labels[choice]}＋愿力+1`,'消耗许愿增幅器，正常三流星配方；只记录一次许愿。',{...base,choice,boost:'WishAmp'});
        if(MARKET.has(this,p.id,'EarnedWish')) {
          for(const choice of Object.keys(labels))for(const extraChoice of Object.keys(labels)) {
            if(choice===extraChoice)continue;
            offer(`任务双愿 · ${labels[choice]}＋${labels[extraChoice]}`,'消耗一次任务双选权，选择两个不同效果；组数、基础分与打出奖励不重复。',{...base,choice,extraChoice,boost:'EarnedWish'});
          }
        }
      };
      for(const [key,def] of Object.entries(COMBOS)) {
        const plain=Object.values(def.recipe).reduce((a,b)=>a+b,0)===cards.length&&Object.entries(def.recipe).every(([k,n])=>counts[k]===n);
        const nebulaAlt=key==='Nebula'&&cards.length===2&&counts.Nebula===1&&cards.some(c=>c.key!=='Nebula'&&!c.temporary&&!CARDS[c.key].event)&&MARKET.has(this,p.id,'NebulaKit');
        if(!plain&&!nebulaAlt)continue;
        if(key==='Meteor')wishOptions('combo',key);
        else if(key==='Asteroid') {
          const physical=MARKET.has(this,p.id,'DualStrike');
          const dual=physical?'DualStrike':MARKET.has(this,p.id,'EarnedDual')?'EarnedDual':null;
          const automatic=physical?{boost:'DualStrike'}:{};
          const conversions=[];
          for(const from of Object.keys(COMBOS))if(p.combos[from]+(from==='Asteroid'?1:0)>0)for(const to of Object.keys(COMBOS))if(from!==to){
            const {loss,gain}=conversionPoints(p,from,to);
            conversions.push({from,to,desc:`旧计数−1扣${loss}分，新计数+1得${gain}分；不触发新组合效果`});
          }
          for(const target of this._targets())add(`摧毁 ${s.players[target.player].name} 的${COMBOS[target.type].name}`,`对手计数−1，扣${COMBOS[target.type].control}分；你的打击计数先+1${physical?'；消耗首次打击的双轨模组':''}`,{kind:'combo',key,choice:'destroy',target,...automatic});
          for(const {from,to,desc} of conversions)add(`转换 ${COMBOS[from].name} → ${COMBOS[to].name}`,desc+(physical?'；消耗首次打击的双轨模组':''),{kind:'combo',key,choice:'convert',from,to,...automatic});
          if(dual)for(const target of this._targets())for(const {from,to,desc} of conversions)add(`双轨：摧毁${s.players[target.player].name}的${COMBOS[target.type].name}，再转换${COMBOS[from].name}→${COMBOS[to].name}`,'先摧毁后自转换；仅建立一组打击，护航只抵消摧毁，不会取消自转换。 '+desc,{kind:'combo',key,choice:'dual',target,from,to,boost:dual});
        } else if(key==='Lunar'&&MARKET.has(this,p.id,'LunarDock')) {
          const points=2*(COMBOS.Lunar.base+(s.epoch==='Brilliance'?2:0));
          add('登月对接器 · 建立2组登月计划',`消耗登月对接器。用一份配方和一个行动，获得${points}分并抽2张。`,{kind:'combo',key});
        } else add(`建立${def.name}${nebulaAlt?' · 星云取样配方':''}`,key==='Nebula'?`新计数${p.combos.Nebula+1}，基础${nebulaPoints(p.combos.Nebula+1)}分（控制价值3）${nebulaAlt?'；消耗1份星云取样器':''}`:def.desc,{kind:'combo',key,...(nebulaAlt?{boost:'NebulaKit'}:{})});
      }
      for(const event of cards.filter(c=>CARDS[c.key].event)) {
        const key=event.key,others=cards.filter(c=>c.id!==event.id),base={kind:'event',key,eventId:event.id};
        if(key==='MeteorShower'&&others.length===2&&others.some(c=>c.key==='Meteor'))wishOptions('event',key,event.id);
        if(key==='StarlightPower'&&others.length===1&&others[0].key==='Star') {
          add('星辰闪耀 · 获得1星座及6分','可解锁戴森球，但不是正常建立组合，不触发星光璀璨',{...base,choice:'gain'});
          add(`星辰闪耀 · 抽${starlightDraws(p.combos.Star)}张牌`,'每2组现有星座抽1张，向上取整',{...base,choice:'draw'});
        }
        if(key==='AsteroidBelt'&&others.length===2&&others.some(c=>c.key==='Asteroid'))for(const target of this._targets())add(`偷取 ${s.players[target.player].name} 的${COMBOS[target.type].name}`,`双方计数转移1，双方分数按控制价值${COMBOS[target.type].control}转移，不触发组合效果`,{...base,choice:'steal',target});
        if(others.length===0) {
          if(key==='StarRain')add('星雨 · 抽2张牌',CARDS[key].desc,base);
          if(key==='Blackhole')add(`黑洞 · 弃${p.hand.length-1}张并抽${p.hand.length+1}张`,CARDS[key].desc,base);
          if(key==='AsteroidBelt')add('小行星带 · 免费抽1张牌','不偷取，也不增加任何组合计数',{...base,choice:'draw'});
          if(key==='CelestialHarvest') {
            add('摘星揽月 · 抽1张牌','无额外费用',{...base,choice:'one'});
            add(`摘星揽月 · 登月供给抽${harvestDraws(p.combos.Lunar)}张`,'每4组现有登月计划抽1张，向上取整，最多4张',{...base,choice:'fleet'});
          }
        }
      }
      return out;
    }
    hasLegalAction() {
      const s=this.state;if(s.phase!=='PLAY'||s.geminiPending||s.turnStartPending||s.pendingAction||MARKET.choice(this)||s.actionsUsed>=2||s.players[s.currentPlayer].passed)return false;
      const hand=s.players[s.currentPlayer].hand,c={};hand.forEach(x=>c[x.key]=(c[x.key]||0)+1);
      if(c.Star>=3||c.Meteor>=3||c.Nebula>=2||(c.Rocket&&c.Astronaut)||(c.Asteroid&&c.Star))return true;
      if(c.Nebula&&MARKET.has(this,s.currentPlayer,'NebulaKit')&&hand.some(card=>card.key!=='Nebula'&&!card.temporary&&!CARDS[card.key].event))return true;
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
      const s=this.state;const points=key==='Nebula'?nebulaPoints(p.combos.Nebula+1):COMBOS[key].base;
      p.combos[key]++;p.score+=points;
      let bonus=s.epoch==='Brilliance'?2:0;
      if(key==='Meteor'&&before.Wishing)bonus+=6;
      if(key==='Asteroid'&&before.Defense)bonus+=4;
      p.score+=bonus;this._log(`${p.name} 建立${COMBOS[key].name}：基础${points}分${bonus?`，额外${bonus}分`:''}。`);
      this._unlock(p);
      if(key==='Lunar')this._draw(p,1);
      if(key==='Meteor')this._wishEffect(p,choice);
    }
    _wishEffect(p,choice) {
      if(choice==='draw')this._draw(p,2);
      else if(choice==='points'){const extra=wishPoints(p.combos.Meteor);p.score+=extra;this._log(`${p.name} 许愿获得额外${extra}分。`);}
      else if(choice==='wish'){
        p.wish++;
        this._log(`${p.name} 愿力升至${p.wish}；胜利资格仅在Round末检查。`);
        if(p.wish===WISH.shower){
          this._temporary(p,'MeteorShower');
          this._log(`${p.name} 立即获得1张临时流星雨。`);
        }
      }
      else throw new Error('许愿效果无效。');
    }
    _atomic(callback) {
      const old=clone(this.state);
      try {const result=callback();this.assertIntegrity();return result;}
      catch(error){this.state=old;throw error;}
    }
    play(payload) {
      this._ready();
      if(this.state.actionsUsed>=2)throw new Error('已经完成2个行动，请结束Turn或Pass。');
      const match=this.options(payload?.cards).find(o=>equalPayload(o.payload,payload));
      if(!match)throw new Error('此出牌、费用或目标不合法；没有支付任何牌。');
      return this._atomic(()=>{
        const s=this.state;
        const p=s.players[s.currentPlayer],before={...p.bases};
        const context={actor:p.id,stats:{star:0,meteor:0,lunar:0,nebula:0,asteroidEffects:0},
          recordAsteroid:payload.kind==='combo'&&payload.key==='Asteroid',conversion:null,defense:null};
        const trackWish=p.wish>=WISH.echo && (payload.key==='Meteor'||payload.key==='MeteorShower');
        const paid=p.hand.filter(c=>payload.cards.includes(c.id));
        p.hand=p.hand.filter(c=>!payload.cards.includes(c.id));paid.forEach(c=>this._destination(c));
        this._log(`${p.name} 行动${s.actionsUsed+1}/2：${match.label}。`);
        if(payload.boost)MARKET.consume(this,p.id,payload.boost);
        if(payload.kind==='combo') {
          this._normalCombo(p,payload.key,before,payload.choice);
          const stat={Star:'star',Meteor:'meteor',Lunar:'lunar',Nebula:'nebula'}[payload.key];
          if(stat)context.stats[stat]++;
          if(payload.key==='Meteor'&&payload.boost)this._wishEffect(p,payload.boost==='WishAmp'?'wish':payload.extraChoice);
          if(payload.key==='Lunar'&&MARKET.has(this,p.id,'LunarDock')) {
            MARKET.consume(this,p.id,'LunarDock');
            this._normalCombo(p,'Lunar',before);context.stats.lunar++;
            this._log(`${p.name} 登月对接器以一份配方建立两组；本次仍只用一个Action。`);
          }
          if(payload.key==='Asteroid') {
            if(payload.choice==='dual'||payload.choice==='convert')context.conversion={from:payload.from,to:payload.to};
            // A normal destroy now pauses AFTER impact. A preselected dual from an
            // older client already carries the conversion, so never prompt twice.
            if(payload.choice==='destroy'){
              if(payload.boost==='DualStrike')context.dual='DualStrike';
              else if(MARKET.has(this,p.id,'EarnedDual'))context.dual='EarnedDual';
            }
            if(payload.choice==='destroy'||payload.choice==='dual') {
              if(!this._beginInteraction(context,payload.target,false))return;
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
            case 'MeteorShower':this._normalCombo(p,'Meteor',before,payload.choice);context.stats.meteor++;break;
            case 'StarlightPower':
              if(payload.choice==='gain'){p.combos.Star++;p.score+=6;this._unlock(p);}
              else this._draw(p,starlightDraws(p.combos.Star));
              break;
            case 'CelestialHarvest':this._draw(p,payload.choice==='one'?1:harvestDraws(p.combos.Lunar));break;
            case 'AsteroidBelt':
              if(payload.choice==='draw')this._draw(p,1);
              else if(!this._beginInteraction(context,payload.target,true))return;
              break;
          }
        }
        if(trackWish) {
          p.wishProgress=1-p.wishProgress;
          if(payload.echoChoice) {
            this._log(`${p.name} 触发愿力回响，进度归零。`);
            this._wishEffect(p,payload.echoChoice);
          } else this._log(`${p.name} 愿力回响进度 1/2。`);
        }
        this._finishAction(context);
      });
    }
    _beginInteraction(context,target,steal) {
      context.defense={target:clone(target),steal};
      if(MARKET.has(this,target.player,'Shield')) {
        this.state.pendingAction=context;this.state.handoffSeq++;
        this._log(`请${this.state.players[target.player].name} 决定是否使用护航信标。`);
        return false;
      }
      this._interact(this.state.players[context.actor],target,steal);
      if(context.recordAsteroid)context.stats.asteroidEffects++;
      return true;
    }
    _convert(p,from,to) {
      if(!Object.hasOwn(COMBOS,from)||!Object.hasOwn(COMBOS,to)||from===to||p.combos[from]<1)throw new Error('自我转换的来源或目标无效。');
      const {loss,gain,net}=conversionPoints(p,from,to);
      p.combos[from]--;p.combos[to]++;p.score+=net;
      this._log(`${p.name} 转换组合，扣${loss}分，得${gain}分，分数净变化${net}。`);this._unlock(p);
    }
    _finishAction(context) {
      const s=this.state,p=s.players[context.actor];
      if(context.actor!==s.currentPlayer)throw new Error('不能完成另一名玩家的行动。');
      if(context.dual&&!context.awaitConversion) {
        s.pendingAction={...context,awaitConversion:true};
        return;
      }
      if(context.conversion){this._convert(p,context.conversion.from,context.conversion.to);context.stats.asteroidEffects++;}
      s.pendingAction=null;s.actionsUsed++;
      MARKET.record(this,p.id,context.stats);
      this._afterActionRewards();
    }
    _maybeAutoPass() {
      const s=this.state;
      if(s.phase==='PLAY'&&s.actionsUsed>=1&&!s.pendingAction&&!s.turnStartPending&&!s.geminiPending&&!MARKET.choice(this)&&!s.players[s.currentPlayer].hand.length) {
        this._log(`${s.players[s.currentPlayer].name} 全部效果与奖励结算后手牌为空，自动Pass。`);this._passCurrent();
      }
    }
    _interact(p,target,steal) {
      const other=this.state.players[target.player],type=target.type,value=COMBOS[type].control;
      if(!other||other.id===p.id||other.combos[type]<1||(type==='Star'&&other.bases.Dyson))throw new Error('互动目标已经失效。');
      other.combos[type]--;other.score-=value;
      if(steal){p.combos[type]++;p.score+=value;p.steals++;this._unlock(p);}
      this._log(`${other.name} 的${COMBOS[type].name}计数−1，扣${value}分${steal?`；${p.name} 对应计数+1并得${value}分`:''}。以前的额外分保留。`);
    }
    endTurn() {
      this._ready();if(this.state.actionsUsed<1)throw new Error('至少执行1个行动才可结束Turn；否则请Pass。');
      this._log(`${this.state.players[this.state.currentPlayer].name} 结束Turn，保留手牌并继续留在本轮。`);
      this._advanceTurn();this.assertIntegrity();
    }
    marketView() {return clone(MARKET.view(this));}
    marketChoice() {
      const s=this.state,pending=s.pendingAction;
      if(pending?.awaitConversion) {
        const p=s.players[pending.actor], earned=pending.dual==='EarnedDual';
        const options=[{id:'skip',label:earned?'跳过并保留任务奖励':'跳过转换'}];
        for(const from of Object.keys(COMBOS))if(p.combos[from]>0)
          for(const to of Object.keys(COMBOS))if(to!==from)options.push({id:from+'>'+to,from,to});
        return {kind:'dualConvert',player:p.id,title:'双轨打击 · 转换自己的组合',
          desc:pending.stats.asteroidEffects?'摧毁成功，可继续转换 1 组。':'护航挡下了摧毁，你仍可转换 1 组。',
          earned,options};
      }
      if(pending) {
        const target=pending.defense.target,p=s.players[target.player];
        return {kind:'shield',player:p.id,title:'护航信标 · 防守选择',
          desc:`${s.players[pending.actor].name} 将${pending.defense.steal?'偷取':'摧毁'}你的${COMBOS[target.type].name}。使用信标只抵消这次对手互动，双轨的自转换仍会结算。`,
          options:[{id:'use',label:'使用护航信标',desc:'消耗一张信标，抵消这次偷取或摧毁。'},{id:'decline',label:'保留信标，不抵消',desc:'这次互动照常结算。'}]};
      }
      return clone(MARKET.choice(this));
    }
    resolveMarketChoice(id) {
      return this._atomic(()=>{
        const s=this.state,pending=s.pendingAction;
        if(pending?.awaitConversion) {
          const option=this.marketChoice().options.find(o=>o.id===id);
          if(!option)throw new Error('请选择可转换的组合或跳过。');
          if(option.from&&pending.dual==='EarnedDual')MARKET.consume(this,pending.actor,'EarnedDual');
          if(!option.from)this._log(s.players[pending.actor].name+' 跳过双轨转换。');
          this._finishAction({...pending,stats:{...pending.stats},conversion:option.from?{from:option.from,to:option.to}:null});
          return 'dualConvert';
        }
        if(pending) {
          if(!['use','decline'].includes(id))throw new Error('请选择使用护航或保留信标。');
          const target=pending.defense.target;
          if(id==='use'){MARKET.consume(this,target.player,'Shield');this._log(`${s.players[target.player].name} 使用护航信标，抵消本次互动。`);}
          else {this._interact(s.players[pending.actor],target,pending.defense.steal);if(pending.recordAsteroid)pending.stats.asteroidEffects++;}
          s.pendingAction=null;s.handoffSeq++;
          this._finishAction(pending);return 'shield';
        }
        const kind=MARKET.resolve(this,id);
        if(s.turnStartPending)this._finishTurnStart();
        else this._afterActionRewards();
        return kind;
      });
    }
    marketSwap(cardId,targetKey) {
      this._ready();return this._atomic(()=>{MARKET.swap(this,cardId,targetKey);this._maybeAutoPass();});
    }
    pass(order) {
      this._ready();return this._atomic(()=>{if(order!==undefined)MARKET.purchase(this,order);this._passCurrent();});
    }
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
    objectiveKeys(p) {
      const s=this.state;
      // Reopening a completed game must keep its original scoring and winners.
      const prior=s.version===PREVIOUS_VERSION&&s.phase==='GAME_OVER';
      const goals=s.contracts.filter(k=>prior&&k==='Gravity'?p.steals>=5&&p.score>=80:CONTRACTS[k].check(p));
      if(p.wish>=(prior?12:WISH.ascension))goals.push('Ascension');
      return goals;
    }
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
      if(s.epochRound===2)s.deck.push(...s.epochSetAside.splice(0));
      s.deck=this._shuffle([...s.deck,...s.discard,...s.eventZone]);s.discard=[];s.eventZone=[];
      if(s.epochRound===2){s.epochDiscard.push(s.epoch);s.epoch=null;}else s.epochRound=2;
      s.round++;s.firstPlayer=(s.firstPlayer+1)%s.players.length;this._prepareRound();this.assertIntegrity();
    }
    export() {this.assertIntegrity();return JSON.stringify(this.state);}
    assertIntegrity(skipMarket=false) {
      const s=this.state,bad=message=>{throw new Error(`存档/状态无效：${message}`);};
      const previous=s?.version===PREVIOUS_VERSION;
      if(!s||!previous&&s.version!==ORBIT7&&s.version!==VERSION)bad('规则版本不兼容');
      const geminiCap=previous?5:GEMINI_LIMIT;
      if(!Array.isArray(s.players)||![3,4].includes(s.players.length))bad('玩家人数');
      if(!['DRAFT','PLAY','ROUND_END','GAME_OVER'].includes(s.phase))bad('阶段');
      const integer=(n,min,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
      if(!integer(s.round,1)||!integer(s.firstPlayer,0,s.players.length-1)||!integer(s.currentPlayer,0,s.players.length-1)||!integer(s.actionsUsed,0,2)||!integer(s.handoffSeq,0)||!integer(s.rng,0,4294967295)||!integer(s.temporarySeq,0)||typeof s.geminiPending!=='boolean'||typeof s.turnStartPending!=='boolean'||!Object.hasOwn(s,'pendingAction'))bad('轮次或行动数据');
      if(!Object.hasOwn(EPOCHS,s.epoch)||![1,2].includes(s.epochRound))bad('纪元');
      if(!Array.isArray(s.epochDeck)||!Array.isArray(s.epochDiscard))bad('纪元牌库');
      const epochs=[s.epoch,...s.epochDeck,...s.epochDiscard];if(epochs.length!==5||new Set(epochs).size!==5||epochs.some(k=>!Object.hasOwn(EPOCHS,k)))bad('五张纪元牌未守恒');
      if(!Array.isArray(s.contracts)||s.contracts.length!==4||new Set(s.contracts).size!==4||s.contracts.some(k=>!Object.hasOwn(CONTRACTS,k)))bad('公开契约');
      if(!Array.isArray(s.logs)||s.logs.length>500||s.logs.some(l=>!l||!integer(l.round,1)||typeof l.text!=='string'))bad('记录');
      if(!Array.isArray(s.winners)||s.winners.some(i=>!integer(i,0,s.players.length-1)))bad('胜者');
      const expected=new Map(mainCards(s.players.length,s.version).map(c=>[c.id,c.key])),seen=new Set(),seenTemp=new Set();
      const checkCards=(cards,zone)=>{
        if(!Array.isArray(cards))bad('卡牌区域');
        for(const c of cards) {
          if(!c||!Object.hasOwn(CARDS,c.key)||typeof c.id!=='string'||typeof c.temporary!=='boolean')bad('卡牌格式');
          if(c.temporary) {
            if(zone!=='hand'||seenTemp.has(c.id)||!new RegExp(`^${c.key}~[1-9][0-9]*$`).test(c.id)||Number(c.id.split('~')[1])>s.temporarySeq)bad('临时牌位置或编号');
            seenTemp.add(c.id);
          } else {
            if(seen.has(c.id)||expected.get(c.id)!==c.key)bad('主牌重复、遗失或未知编号');seen.add(c.id);
            if(!previous&&s.epoch==='Entropy'&&c.key==='Blackhole'&&!['setAside','hand','events'].includes(zone))bad('黑洞未移出牌库');
            if(zone==='setAside'&&(s.epoch!=='Entropy'||c.key!=='Blackhole'))bad('纪元场外牌');
            if(zone==='discard'&&CARDS[c.key].event)bad('事件进入资源弃牌堆');
            if(zone==='events'&&!CARDS[c.key].event)bad('资源进入事件区');
          }
        }
      };
      checkCards(s.deck,'deck');checkCards(s.discard,'discard');checkCards(s.eventZone,'events');
      if(!previous)checkCards(s.epochSetAside,'setAside');
      if(!Array.isArray(s.draftPacks)||s.draftPacks.length!==s.players.length||!Array.isArray(s.draftPicked)||s.draftPicked.length!==s.players.length||s.draftPicked.some(v=>typeof v!=='boolean')||!integer(s.draftStep,1)||!integer(s.packetSize,0,7))bad('轮抽区域');
      s.draftPacks.forEach(pack=>checkCards(pack,'draft'));
      s.players.forEach((p,i)=>{
        if(p.geminiChecked!==undefined&&typeof p.geminiChecked!=='boolean')bad('双子座待处理状态');
        if(p.id!==i||typeof p.name!=='string'||p.name.length>24||!integer(p.score,-Number.MAX_SAFE_INTEGER)||!integer(p.wish,0)||!integer(p.wishProgress,0,p.wish>=WISH.echo?1:0)||!integer(p.steals,0)||!integer(p.geminiUses,0,geminiCap)||typeof p.passed!=='boolean'||!p.combos||!p.bases)bad('玩家数据');
        if(Object.keys(p.combos).length!==5||Object.keys(p.bases).length!==5)bad('计数类型');
        for(const k of Object.keys(COMBOS))if(!integer(p.combos[k],0))bad('组合计数');
        for(const k of Object.keys(BASES))if(typeof p.bases[k]!=='boolean')bad('永久基地');
        checkCards(p.hand,'hand');
        if(p.passed&&p.hand.some(c=>c.temporary||s.epoch!=='TimeFold'||s.epochRound!==1))bad('Pass后持有不应保留的手牌');
      });
      if(!skipMarket)MARKET.validate(this,(card,zone)=>checkCards([card],zone),bad);
      if(seen.size!==expected.size)bad('主牌数量不守恒');
      if(s.pendingAction!==null) {
        const pending=s.pendingAction;
        if(skipMarket||!pending||Array.isArray(pending)||typeof pending!=='object'||s.phase!=='PLAY'||s.actionsUsed>=2||s.geminiPending||s.turnStartPending||pending.actor!==s.currentPlayer||typeof pending.recordAsteroid!=='boolean')bad('待续行动');
        const statKeys=['star','meteor','lunar','nebula','asteroidEffects'];
        if(!pending.stats||Object.keys(pending.stats).length!==statKeys.length||statKeys.some(k=>k==='asteroidEffects'&&pending.awaitConversion?!integer(pending.stats[k],0,1):pending.stats[k]!==0))bad('待续任务记录');
        const defense=pending.defense,target=defense?.target;
        if(!defense||typeof defense.steal!=='boolean'||!target||!integer(target.player,0,s.players.length-1)||target.player===pending.actor||!Object.hasOwn(COMBOS,target.type))bad('护航互动目标');
        const defender=s.players[target.player];
        if((target.type==='Star'&&defender.bases.Dyson)||pending.recordAsteroid===defense.steal)bad('护航互动状态');
        if(pending.awaitConversion!==undefined&&pending.awaitConversion!==true)bad('待续转换');
        if(pending.dual!==undefined||pending.awaitConversion){
          if(!['DualStrike','EarnedDual'].includes(pending.dual)||!pending.recordAsteroid||pending.conversion!==null||s.players[pending.actor].combos.Asteroid<1||
            (pending.dual==='EarnedDual'&&!MARKET.has(this,pending.actor,'EarnedDual')))bad('待续转换');
        }
        if(!pending.awaitConversion&&(defender.combos[target.type]<1||!MARKET.has(this,target.player,'Shield')))bad('护航互动状态');
        if(pending.conversion!==null) {
          const {from,to}=pending.conversion||{};
          if(!pending.recordAsteroid||!Object.hasOwn(COMBOS,from)||!Object.hasOwn(COMBOS,to)||from===to||s.players[pending.actor].combos[from]<1)bad('待续转换');
        }
      }
      const marketChoice=skipMarket?null:MARKET.choice(this);
      if(!skipMarket&&s.market.players.some((holding,i)=>s.players[i].passed&&holding.queue.length))bad('Pass后仍待领取奖励');
      if(s.turnStartPending&&(s.phase!=='PLAY'||s.actionsUsed!==0||s.geminiPending||s.pendingAction||!marketChoice))bad('轮初市场选择');
      if(marketChoice&&s.actionsUsed===0&&!s.turnStartPending)bad('领取轮初事件前未暂停双子座检查');
      if(s.epochRound!==(s.round%2?1:2))bad('纪元轮次不一致');
      if(s.phase==='DRAFT') {
        if(s.packetSize<2||s.draftStep>=s.packetSize||s.actionsUsed!==0||s.geminiPending||s.turnStartPending||s.pendingAction||s.players.some(p=>p.passed))bad('轮抽进度');
        const order=this._order(),picked=s.draftPicked.filter(Boolean).length;
        if(picked>=s.players.length||s.currentPlayer!==order[picked])bad('轮抽玩家不一致');
        if(order.some((i,pos)=>s.draftPicked[i]!== (pos<picked)))bad('锁定轮抽不是先手顺序');
        if(s.draftPacks.some((pack,i)=>pack.length!==s.packetSize-s.draftStep+1-(s.draftPicked[i]?1:0)))bad('轮抽包长度不一致');
      } else if(s.draftPacks.some(p=>p.length)||s.draftPicked.some(Boolean))bad('出牌阶段仍有轮抽牌');
      if(s.phase==='PLAY'&&s.players[s.currentPlayer].passed)bad('已Pass玩家仍行动');
      if(s.geminiPending) {
        const p=s.players[s.currentPlayer];
        if(s.phase!=='PLAY'||s.epoch!=='Gemini'||p.passed||p.hand.length===0||p.hand.length%2!==0||p.geminiUses>=geminiCap||s.turnStartPending||s.pendingAction||marketChoice)bad('双子座待处理状态');
      }
      if(s.phase==='PLAY'&&s.actionsUsed>=1&&!s.players[s.currentPlayer].hand.length&&!s.pendingAction&&!marketChoice)bad('行动后空手未Pass');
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
  return {Engine,CARDS,COMBOS,BASES,EPOCHS,CONTRACTS,VERSION,WISH,GEMINI_LIMIT,starlightDraws,harvestDraws,wishPoints,echoDue,ECHO_CHOICES,draftRecipient,draftRoute,nebulaPoints,conversionPoints,MARKET_GOODS:MARKET.GOODS,MARKET_TASKS:MARKET.TASKS};
});
