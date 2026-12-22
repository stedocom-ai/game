/* Room boundary. Only a seat-specific projection, never Engine.export(), goes over the wire. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js'));
  else root.SGProjection = factory(root.SG);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (SG) {
  'use strict';

  const count = cards => ({length:cards.length});
  const card = ({id,key,temporary}) => ({id,key,temporary});
  const fields = (obj,keys) => Object.fromEntries(keys.map(k=>[k,obj[k]]));
  const playerFields = ['id','name','score','wish','wishProgress','steals','geminiUses','passed'];
  const publicFields = ['version','round','firstPlayer','currentPlayer','phase','epoch','epochRound',
    'actionsUsed','geminiPending','turnStartPending','handoffSeq','draftStep','packetSize'];

  function publicMarket(market) {
    // Only what the tabletop market displays. A stored parcel, queued reward cards,
    // discarded offers, random state and the next offers never cross the room boundary.
    return {
      round:market.round,
      offers:market.offers.map(({id,soldTo})=>({id,soldTo})),
      players:market.players.map(({items,task,prizes})=>({
        items:items.map(({id,usable,expires})=>({id,usable,expires})),
        task:task && {id:task.id,start:task.start,end:task.end,amount:task.amount,byRound:{...task.byRound}},
        prizes:prizes.map(({key,expires})=>({key,expires})),
        queue:[]
      }))
    };
  }

  function project(engine,seat,locked) {
    const s=engine.state;
    if(!Number.isInteger(seat)||seat<0||seat>=s.players.length)throw new Error('无效的玩家座位。');
    const p=s.pendingAction, summary=s.roundSummary, decision=engine.marketChoice();
    const state={
      ...fields(s,publicFields),
      players:s.players.map((player,i)=>({
        ...fields(player,playerFields),
        combos:fields(player.combos,Object.keys(SG.COMBOS)),
        bases:fields(player.bases,Object.keys(SG.BASES)),
        hand:i===seat?player.hand.map(card):count(player.hand)
      })),
      deck:count(s.deck),discard:count(s.discard),eventZone:count(s.eventZone),
      draftPacks:s.draftPacks.map((pack,i)=>i===seat&&s.phase==='DRAFT'?pack.map(card):[]),
      draftPicked:s.draftPicked.map((actual,i)=>s.phase==='DRAFT'&&!!(actual||locked?.[i])),
      contracts:[...s.contracts],winners:[...s.winners],
      market:publicMarket(s.market),
      pendingAction:p&&{actor:p.actor,defense:{steal:p.defense.steal,
        target:fields(p.defense.target,['player','type'])}},
      logs:s.logs.map(({round,text,report})=>report===true?{round,text,report:true}:{round,text}),
      roundSummary:summary&&{
        round:summary.round,retained:[...summary.retained],
        dyson:summary.dyson.map(({player,points})=>({player,points})),
        objectives:summary.objectives.map(({player,keys})=>({player,keys:[...keys]}))
      }
    };
    // marketChoice() has already reduced the queue to the one current decision.
    const choice=decision&&decision.player!==seat
      ?{kind:decision.kind,player:decision.player,options:[]}:decision;
    return {seat,state,choice};
  }

  function restore({seat,state,choice}) {
    // Reuse the same rules for recipe highlights, action previews, base effects
    // and contract progress. No client mutation, randomization or save methods.
    const rules=SG.Engine.prototype;
    const reader={state,_targets:rules._targets};
    const mayAct=()=>state.currentPlayer===seat&&!choice;
    return {
      seat,state,
      objectiveKeys:player=>rules.objectiveKeys.call(reader,player),
      marketView:()=>rules.marketView.call(reader),
      marketChoice:()=>choice,
      hasLegalAction:()=>mayAct()&&rules.hasLegalAction.call(reader),
      options:ids=>mayAct()?rules.options.call(reader,ids):[]
    };
  }

  return Object.freeze({project,restore});
});
