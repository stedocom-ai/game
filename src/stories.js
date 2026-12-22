/* Public, replayable reports. Hand contents and deck order never enter a report. */
(function(root) {
  'use strict';
  const SG=root.SG;
  const combos=Object.keys(SG.COMBOS);
  const name=k=>SG.COMBOS[k].name, signed=n=>n>0?'+'+n:String(n).replace('-', '−');
  const count=(who,k,a,b)=>who+' · '+name(k)+'  '+a+' → '+b+' 组';
  const icon=k=>SG.CARDS[k==='Lunar'?'Rocket':k]?.img || '';
  function snapshot(game) {
    const s=game.state,m=game.marketView();
    return {round:s.round, phase:s.phase, epoch:s.epoch, epochRound:s.epochRound, actor:s.currentPlayer, first:s.firstPlayer,
      winners:[...s.winners],packetSize:s.packetSize, pending:s.pendingAction, choice:game.marketChoice()?.kind, offers:m.offers, summary:s.roundSummary,
      players:s.players.map((p,i)=>({id:p.id,name:p.name,score:p.score,combos:{...p.combos},bases:{...p.bases},
        wish:p.wish,wishProgress:p.wishProgress,uses:p.geminiUses,passed:p.passed,hand:p.hand.length,regular:p.hand.filter(c=>!c.temporary).length,
        holding:m.players[i],objectives:game.objectiveKeys(p)}))};
  }
  function epoch(after) {
    const def=SG.EPOCHS[after.epoch],start=after.epochRound===1;
    const rules={
      TimeFold:'轮抽 '+after.packetSize+' 张 · '+(start?'常规余牌带到下轮，本轮无余牌分':'本轮结束清空余牌，无余牌分'),
      Entropy:'常规黑洞移至场外 · 每轮获临时黑洞 · 弃牌得分翻倍',
      Discovery:'轮抽完成后，每人额外抽 2 张',
      Gemini:'首次行动前和每次行动后，手牌为正偶数可抽 1 张，每轮限 3 次',
      Brilliance:'正常建立组合和流星雨每组额外得 2 分'
    };
    return {key:after.epoch,title:def.name,kind:'epoch',newEpoch:start,tag:'第 '+after.round+' 轮 · '+(start?'新纪元':'纪元第 2 轮'),
      lines:[rules[after.epoch],after.players[after.first].name+' 先手'+(after.packetSize>1?' · 传牌顺序 '+SG.draftRoute(after,after.first):'')],marks:[]};
  }
  function report(before,after,payload={},held) {
    if(before.round!==after.round)return epoch(after);
    if(after.pending&&!after.pending.awaitConversion)return null;
    if(before.phase==='DRAFT') {
      if(after.phase==='DRAFT')return null;
      const additions=before.players.filter(p=>p.holding.items.some(i=>i.key==='Locker')).map(p=>p.name);
      const received=before.players.filter(p=>p.holding.items.some(i=>i.key==='EventOrder')).map(p=>p.name);
      return {key:after.epoch,kind:'phase',tag:'第 '+after.round+' 轮',title:'轮抽完成',marks:[],
        lines:[after.players[after.actor].name+' 先行动'+(after.epoch==='Discovery'?' · 大发现补牌已结算':''),
          additions.length?additions.join('、')+' 取回寄存牌':'',received.length?received.join('、')+' 可在行动前领取事件':''].filter(Boolean)};
    }
    // Once impact has been reported, the optional conversion has its own
    // baseline. Never replay the hit or credit a second Asteroid Strike.
    const followUp=before.pending?.awaitConversion;
    const waiting=followUp?null:before.pending;
    const start=waiting&&held?held.before:before;
    const resume=waiting&&!held?waiting.stageReceipt:null;
    const id=start.actor,p=start.players[id],a=after.players[id];
    const [from,to]=followUp?String(payload.id).split('>'):[];
    const effect=followUp&&to?{key:'Convert',from,to}:waiting ? (held?.payload||{key:waiting.defense.steal?'AsteroidBelt':'Asteroid',target:waiting.defense.target,...waiting.conversion}) : payload;
    const target=effect.target, blocked=!!waiting&&payload.id==='use';
    const dyson=i=>after.summary?.dyson?.find(d=>d.player===i)?.points||0;
    const net=(i)=>after.players[i].score-start.players[i].score-dyson(i)+(i===id&&Number.isInteger(resume?.scored)&&resume.scored>=0&&resume.scored<=6?resume.scored:0);
    const marks=[],details=[],lines=[],stats=[];
    let key=effect.key,title,kind='combo',tag=p.name,attack=null;
    const offer=after.offers.find(o=>o.soldTo===id&&before.offers.some(old=>old.id===o.id&&old.soldTo===null));
    if(offer) {
      key=offer.key;title=offer.name;kind='market';tag=p.name+(offer.kind==='task'?' · 接取任务':' · 购入商品');
      lines.push('支付 '+offer.price+' 张常规资源 · '+(offer.kind==='task'?'下轮开始，限 3 轮':key==='Shield'?'立即生效':key==='Locker'?'下轮轮抽后取回':'下轮生效'));
      if(a.holding.task&&offer.kind==='task')lines.push(a.holding.task.condition);
      if(net(id)>0)stats.push('余牌 +'+net(id)+' 分');
      if(after.epoch==='TimeFold'&&a.hand)stats.push('保留 '+a.hand+' 张');
    } else if(!!target) {
      const i=target.player,k=target.type,o=start.players[i],b=after.players[i],steal=key==='AsteroidBelt';
      const success=b.combos[k]===o.combos[k]-1;
      if(!blocked&&!success)return null;
      title=blocked?(steal?'护航挡下偷取':'护航拦截'):(steal?'偷取成功':'陨石命中');
      kind=steal?'transfer':'asteroid';tag=p.name+' → '+o.name;
      lines.push(count(o.name,k,o.combos[k],b.combos[k])+(blocked?' · 已保留':net(i)?'  '+signed(net(i))+' 分':''));
      if(blocked)stats.push('护航信标 −1');
      if(steal&&blocked)lines.push(count(p.name,k,p.combos[k],a.combos[k]));
      attack={...target,blocked,old:o.combos[k],now:b.combos[k],owner:o.name,img:icon(k),combo:name(k)};
      marks.push({player:i,type:k,blocked});
    } else if(key) {
      kind=effect.kind==='event'?'event':effect.from?'convert':'combo';
      title=effect.from?'组合转换':(SG.COMBOS[key]?.name||SG.CARDS[key]?.name);
      if(key==='Blackhole')stats.push('弃 '+Math.max(0,p.hand-1)+' 张');
    } else if(followUp&&p.holding.task&&!a.holding.task) {
      kind='market';key='Reward';title='完成任务 · '+p.holding.task.name;
      lines.push(p.holding.task.reward);
    } else if(before.choice==='event'||before.choice==='reward') {
      kind='market';key=before.choice==='event'?'EventOrder':'Reward';
      title=before.choice==='event'?'临时事件已领取':'任务奖励已领取';
      lines.push('手牌 '+p.hand+' → '+a.hand+' 张');
    } else if(a.uses > p.uses) {
      title='双子座相位';kind='event';key='Gemini';lines.push('本轮已用 '+a.uses+' / '+SG.GEMINI_LIMIT+' 次 · 抽取 '+(a.hand-p.hand)+' 张');
    } else if(a.holding.swaps<p.holding.swaps) {
      title='定向换牌';kind='market';key='Swap';lines.push('剩余 '+a.holding.swaps+' 次 · 不消耗行动');
    } else if(!p.passed&&a.passed) {
      title='退出本轮';kind='pass';key='Pass';lines.push(a.hand?'保留 '+a.hand+' 张常规牌':'余牌结算  '+signed(net(id))+' 分');
    } else return null;
    if(effect.key) {
      const converted=effect.from&&effect.to;
      for(const k of key==='Asteroid'?['Asteroid',...combos.filter(t=>t!=='Asteroid')]:combos) {
        const next=a.combos[k],build=k==='Asteroid'&&key==='Asteroid';
        // A save made during defense already includes the attacker's new combo.
        const old=build&&waiting&&!held?Math.max(0,p.combos[k]-1):p.combos[k];
        if(old===next&&!build)continue;
        const countText=build&&converted&&effect.from===k?old+' → '+(old+1)+' → '+next:old+' → '+next;
        lines.push((target?p.name+' · ':'')+name(k)+'  '+countText+' 组');
        marks.push({player:id,type:k});
      }
      if(converted){
        const {loss,gain}=SG.conversionPoints(p,effect.from,effect.to);
        details.push('转换 '+name(effect.from)+' → '+name(effect.to)+'（扣'+loss+'分，得'+gain+'分）');
      }
      if(net(id))stats.push((target?p.name+' ':'')+signed(net(id))+' 分');
      if(a.wish!==p.wish)stats.push('愿力 '+p.wish+' → '+a.wish);
      const gain=key==='CelestialHarvest'?a.hand-p.hand+1:a.regular-(key==='Blackhole'?0:p.regular-(effect.paidRegular||0));
      if(gain>0||key==='CelestialHarvest')stats.push('抽 '+gain+' 张');
      const consumed=p.holding.items.filter(item=>!a.holding.items.some(it=>it.key===item.key));
      for(const item of consumed)details.push(item.name+'生效');
      if(p.holding.task&&!a.holding.task)details.push('完成任务 · '+p.holding.task.name);
      else if(p.holding.task&&p.holding.task.progress!==a.holding.task?.progress)details.push(a.holding.task.name+' '+a.holding.task.progress);
      if(a.passed&&!p.passed)details.push('手牌用尽，自动退出本轮');
      if(!lines.length&&!stats.length)lines.push(blocked?'本次偷取已取消':'手牌 '+p.hand+' → '+a.hand+' 张');
    }
    const bases=Object.keys(SG.BASES).filter(k=>a.bases[k]&&(!p.bases[k]||(k==='Defense'&&resume?.unlocked===true)));
    for(const k of bases)details.push('永久解锁 '+SG.BASES[k].name+(k==='Launch'?' · 获得临时摘星揽月':''));
    const task=p.holding.task&&!a.holding.task?p.holding.task:null;
    if(p.wish<SG.WISH.shower&&a.wish>=SG.WISH.shower)details.push('立即获得1张临时流星雨');
    if(p.wish<SG.WISH.echo&&a.wish>=SG.WISH.echo)details.push('下次许愿开始累计回响');
    if(p.wish>=SG.WISH.echo && (key==='Meteor'||key==='MeteorShower')) {
      details.push(a.wishProgress?'回响 1/2 · 下次触发':'回响 2/2 · 本次触发');
    }
    // The cue name is stable so players keep their saved audio settings.
    const wish12=p.wish<SG.WISH.ascension&&a.wish>=SG.WISH.ascension;
    const winners=after.phase==='GAME_OVER'?after.winners.map(i=>{
      const w=after.players[i];return {name:w.name,score:w.score,goals:w.objectives};
    }):[];
    if(winners.length)details.push(winners.map(w=>w.name).join('、')+(winners.length>1?' 并列获胜':' 获胜'));
    for(const k of a.objectives)if(!p.objectives.includes(k)&&after.phase==='PLAY')details.push((k==='Ascension'?'愿力飞升':SG.CONTRACTS[k].name)+' 达标 · 轮末判定');
    if(stats.length)lines.push(stats.join(' · '));
    if(details.length)lines.push(details.join('　'));
    if(after.phase==='GAME_OVER'||after.phase==='ROUND_END'){
      if(after.summary?.dyson?.length)lines.push('戴森球得分另见轮末结算');
    }
    return {key,kind,title,tag,lines,marks,attack,offerId:offer?.id,img:icon(effect.from||attack?.type||key),newIcon:icon(effect.to),unlocked:bases[0],bases,task,winners,wish12,actor:p.name,stats,details,double:key==='Lunar'&&a.combos.Lunar-p.combos.Lunar===2,
      highlights:lines.slice(0,lines.length-(details.length?1:0)-(after.summary?.dyson?.length?1:0)),
      achievement:!!(bases.length||task||wish12||winners.length)};
  }
  root.SGStories={snapshot,report,epoch,icon};
})(typeof module==='object'&&module.exports?Object.assign(module.exports,{SG:require('./engine.js')}):window);
