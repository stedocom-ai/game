/* 星港集市：实体库存、委托与一次性奖权。主牌与行动由 engine.js 管理。 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SGMarket = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const GOODS = {
    Shield: {name:'护航信标', count:3, price:2, desc:'可跨轮持有。抵消对自己的组合的一次偷取或摧毁，已Pass也能用。每人最多持有1张。'},
    Locker: {name:'星港寄存', count:2, price:1, desc:'另外封存手中1张常规资源，不计余牌分；下轮轮抽后取回。'},
    EventOrder: {name:'事件委托', count:1, price:3, desc:'下轮轮抽和纪元补牌结算后，任选1张临时事件牌（含黑洞）。使用时照常支付费用。'},
    NebulaKit: {name:'星云取样器', count:1, price:2, desc:'下轮一次，用1星云＋1其他常规资源建立1组星云成长，按正常公式计分。'},
    DualStrike: {name:'双轨打击模组', count:1, price:2, desc:'下轮首次陨石打击可先摧毁对手1组，再转换自己1组，仍只建立1组陨石打击。'},
    WishAmp: {name:'许愿增幅器', count:1, price:2, desc:'下轮一次正常流星许愿，选择抽牌或额外得分时，可再获得愿力＋1。'},
    LunarDock: {name:'登月对接器', count:1, price:3, desc:'下轮首次登月付一份配方、用一个行动，建立2组并各自计分、抽牌；星光璀璨时共10分、抽2张。'}
  };
  const TASKS = {
    StarSurvey: {name:'深空测绘', count:1, price:2, stat:'star', goal:3, condition:'正常建立3组星座。', reward:'临时星辰闪耀1张、临时星星2张。'},
    WishChorus: {name:'三愿合鸣', count:1, price:2, stat:'meteor', goal:3, condition:'完成3次许愿，选择不限；流星雨算一次。', reward:'临时流星雨1张、一次正常许愿可选两个不同效果。'},
    MoonLine: {name:'月面补给线', count:1, price:2, stat:'lunar', goal:4, condition:'建立4组登月，其中同一Round至少建立2组。登月对接可计2组。', reward:'临时火箭、临时太空人、临时摘星揽月各1张。'},
    NebulaNet: {name:'星云稳定网', count:1, price:2, stat:'nebula', goal:3, condition:'正常建立3组星云，达成时至少持有3组。', reward:'任选1张临时事件，并获得两次定向换牌。'},
    OuterRim: {name:'外环制衡', count:1, price:2, stat:'asteroidEffects', goal:3, condition:'成功摧毁或自我转换合计3次。双轨可在一次行动中计两次。', reward:'临时小行星带1张、一次双轨打击。'}
  };
  const RESOURCES = ['Star', 'Meteor', 'Rocket', 'Astronaut', 'Nebula', 'Asteroid'];
  const TRADE_TARGETS = ['Star', 'Meteor', 'Rocket', 'Astronaut'];
  const EVENTS = {StarRain:'星雨', Blackhole:'黑洞', MeteorShower:'流星雨', StarlightPower:'星辰闪耀', CelestialHarvest:'摘星揽月', AsteroidBelt:'小行星带'};
  const RESOURCE_NAMES = {Star:'星星', Meteor:'流星', Rocket:'火箭', Astronaut:'太空人', Nebula:'星云', Asteroid:'陨石'};
  const PRIZES = {
    EarnedDual: {name:'任务奖 · 双轨打击', desc:'一次陨石打击可同时摧毁和转换。'},
    EarnedWish: {name:'任务奖 · 许愿双选', desc:'一次正常许愿可选择两项不同效果。'},
    Swap: {name:'任务奖 · 定向换牌', desc:'用1张常规资源换1张临时星星、流星、火箭或太空人。'}
  };
  const ids = source => Object.entries(source).flatMap(([key, def]) => Array.from({length:def.count}, (_, i) => `${key}-${i + 1}`));
  const ordinaryIds = ids(GOODS);
  const taskIds = ids(TASKS);
  const allIds = new Set([...ordinaryIds, ...taskIds]);
  const keyOf = id => id.slice(0, id.lastIndexOf('-'));
  const regularResource = card => !!card && !card.temporary && RESOURCES.includes(card.key);

  function shuffle(market, values) {
    for (let i = values.length - 1; i > 0; i--) {
      market.rng = (Math.imul(market.rng, 1664525) + 1013904223) >>> 0;
      const other = Math.floor(market.rng / 4294967296 * (i + 1));
      [values[i], values[other]] = [values[other], values[i]];
    }
    return values;
  }

  function makeMarket(state) {
    const market = {
      round:0, rng:(state.rng ^ 0x2aee4d83) >>> 0,
      goods:{deck:ordinaryIds.slice(), discard:[]}, tasks:{deck:taskIds.slice(), discard:[]},
      offers:[], retired:[], players:state.players.map(() => ({items:[], task:null, queue:[], prizes:[]}))
    };
    shuffle(market, market.goods.deck);
    shuffle(market, market.tasks.deck);
    return market;
  }

  function discardOffer(market, id) {
    const stack = Object.hasOwn(TASKS, keyOf(id)) ? market.tasks : market.goods;
    stack.discard.push(id);
  }

  function marketDraw(market, stack, legal) {
    let index = stack.deck.findLastIndex(legal);
    if (index < 0 && stack.discard.some(legal)) {
      stack.deck.push(...shuffle(market, stack.discard.splice(0)));
      index = stack.deck.findLastIndex(legal);
    }
    return index < 0 ? null : stack.deck.splice(index, 1)[0];
  }

  function offerTask(market) {
    // Keep completed cards out until the ordinary task supply runs out.
    // "retired" is also the completed pile in saves from the previous rules.
    const tasks = market.tasks;
    if (!tasks.deck.length && !tasks.discard.length) {
      tasks.deck.push(...shuffle(market, market.retired.splice(0)));
    }
    const id = marketDraw(market, tasks, () => true);
    if (id) market.offers.push({id, soldTo:null});
  }

  function restoreTask(game) {
    // Repair old empty stalls only while everyone still has a chance to buy.
    const {phase, players, market} = game.state;
    if (phase !== 'DRAFT' && phase !== 'PLAY') return;
    if (players.some(p => p.passed) || market.offers.some(o => taskIds.includes(o.id))) return;
    if (!market.tasks.deck.length && !market.tasks.discard.length && market.retired.length) offerTask(market);
  }

  function prepare(game) {
    const state = game.state;
    state.market ??= makeMarket(state);
    const market = state.market;
    if (market.round === state.round) return;
    for (const offer of market.offers) if (offer.soldTo === null) discardOffer(market, offer.id);
    market.offers = [];
    market.players.forEach((holding, index) => {
      for (let i = holding.items.length - 1; i >= 0; i--) {
        const item = holding.items[i];
        if (item.expires !== null && item.expires < state.round) {
          if (item.parcel) game._destination(item.parcel);
          discardOffer(market, item.id);
          holding.items.splice(i, 1);
        }
      }
      holding.prizes = holding.prizes.filter(prize => prize.expires >= state.round);
      if (holding.task && holding.task.end < state.round) {
        game._log(`${state.players[index].name} 的委托「${TASKS[keyOf(holding.task.id)].name}」到期。`);
        discardOffer(market, holding.task.id);
        holding.task = null;
      }
    });
    const skipLocker = state.epoch === 'TimeFold' && state.epochRound === 1;
    for (let i = 0; i < state.players.length - 1; i++) {
      const id = marketDraw(market, market.goods, id => !skipLocker || keyOf(id) !== 'Locker');
      if (id) market.offers.push({id, soldTo:null});
    }
    offerTask(market);
    market.round = state.round;
  }

  function taskNote(task, nebulaCount) {
    const key = keyOf(task.id);
    const def = TASKS[key];
    let progress = `${task.amount} / ${def.goal}`;
    if (key === 'MoonLine') progress += ` · 同轮两组${Object.values(task.byRound).some(n => n >= 2) ? '已完成' : '尚未完成'}`;
    if (key === 'NebulaNet') progress += ` · 当前星云 ${nebulaCount} / 3`;
    return {key, name:def.name, progress, condition:def.condition, reward:def.reward, expires:task.end, starts:task.start};
  }

  function view(game) {
    const state = game.state;
    const market = state.market;
    if (!market) return {offers:[], players:[]};
    return {
      offers:market.offers.map(offer => {
        const key = keyOf(offer.id);
        const kind = Object.hasOwn(GOODS, key) ? 'good' : 'task';
        const def = kind === 'good' ? GOODS[key] : TASKS[key];
        return {...offer, key, kind, name:def.name, price:def.price, desc:def.desc || def.condition, condition:def.condition, reward:def.reward};
      }),
      players:market.players.map((holding, i) => ({
        items:[...holding.items.map(item => ({key:keyOf(item.id), name:GOODS[keyOf(item.id)].name, desc:GOODS[keyOf(item.id)].desc, expires:item.expires})),
          ...holding.prizes.filter(prize => prize.key !== 'Swap').map(prize => ({key:prize.key, ...PRIZES[prize.key], expires:prize.expires}))],
        task:holding.task ? taskNote(holding.task, state.players[i].combos.Nebula) : null,
        swaps:holding.prizes.filter(prize => prize.key === 'Swap').length
      }))
    };
  }

  function purchase(game, order) {
    const state = game.state;
    const market = state.market;
    const player = state.players[state.currentPlayer];
    const holding = market.players[player.id];
    const offer = market.offers.find(offer => offer.id === order?.offerId && offer.soldTo === null);
    if (!offer) throw new Error('这张商品或任务已经售出。');
    const key = keyOf(offer.id);
    const isTask = Object.hasOwn(TASKS, key);
    const def = isTask ? TASKS[key] : GOODS[key];
    if (!Array.isArray(order.payment) || order.payment.length !== def.price || new Set(order.payment).size !== def.price) {
      throw new Error(`请选 ${def.price} 张不同的常规资源。`);
    }
    const payment = order.payment.map(id => player.hand.find(card => card.id === id));
    if (!payment.every(regularResource)) throw new Error('只能使用手中的常规资源支付。');
    if (isTask && holding.task) throw new Error('每人最多同时持有一张未完成任务。');
    if (key === 'Shield' && holding.items.some(item => keyOf(item.id) === 'Shield')) throw new Error('你已经持有护航信标。');
    let parcel;
    if (key === 'Locker') {
      parcel = player.hand.find(card => card.id === order.storedId);
      if (!regularResource(parcel) || order.payment.includes(parcel.id)) throw new Error('请另选一张未用于付款的常规资源寄存。');
    }
    const leaving = new Set([...order.payment, ...(parcel ? [parcel.id] : [])]);
    player.hand = player.hand.filter(card => !leaving.has(card.id));
    payment.forEach(card => game._destination(card));
    offer.soldTo = player.id;
    if (isTask) {
      holding.task = {id:offer.id, start:state.round + 1, end:state.round + 3, amount:0, byRound:{}};
    } else {
      holding.items.push({id:offer.id, usable:key === 'Shield' ? state.round : state.round + 1,
        expires:key === 'Shield' ? null : state.round + 1, ...(parcel ? {parcel} : {})});
    }
    game._log(`${player.name} 付${def.price}张常规资源${isTask ? '接下任务' : '购入'}「${def.name}」。`);
  }

  function afterDraft(game) {
    const state = game.state;
    const market = state.market;
    for (const index of game._order()) {
      const holding = market.players[index];
      holding.items = holding.items.filter(item => {
        if (item.usable !== state.round) return true;
        const key = keyOf(item.id);
        if (key === 'Locker') {
          state.players[index].hand.push(item.parcel);
          game._log(`${state.players[index].name} 取回1张星港寄存牌。`);
        } else if (key === 'EventOrder') holding.queue.push({kind:'event'});
        else return true;
        discardOffer(market, item.id);
        return false;
      });
    }
  }

  function available(item, state) {
    return item.usable <= state.round && (item.expires === null || item.expires >= state.round);
  }

  function has(game, playerId, key) {
    const state = game.state;
    const holding = state.market.players[playerId];
    return holding.items.some(item => keyOf(item.id) === key && available(item, state)) ||
      holding.prizes.some(prize => prize.key === key && prize.expires >= state.round);
  }

  function consume(game, playerId, key) {
    const state = game.state;
    const holding = state.market.players[playerId];
    const item = holding.items.findIndex(item => keyOf(item.id) === key && available(item, state));
    if (item >= 0) {
      discardOffer(state.market, holding.items.splice(item, 1)[0].id);
      return;
    }
    const prize = holding.prizes.findIndex(prize => prize.key === key && prize.expires >= state.round);
    if (prize < 0) throw new Error('没有可使用的集市效果。');
    holding.prizes.splice(prize, 1);
  }

  function swap(game, cardId, targetKey) {
    const state = game.state;
    const player = state.players[state.currentPlayer];
    const card = player.hand.find(card => card.id === cardId);
    if (!TRADE_TARGETS.includes(targetKey) || !regularResource(card)) throw new Error('请选择常规资源与合法的临时资源。');
    consume(game, player.id, 'Swap');
    player.hand.splice(player.hand.indexOf(card), 1);
    game._destination(card);
    game._temporary(player, targetKey);
    game._log(`${player.name} 使用1次任务换牌。`);
  }

  function commonReward(game) {
    const state = game.state;
    const cards = [];
    while (cards.length < 3) {
      if (!state.deck.length && state.discard.length) state.deck = game._shuffle(state.discard.splice(0));
      if (!state.deck.length) break;
      cards.push(state.deck.pop());
    }
    return cards;
  }

  function reward(game, player, holding, key) {
    const state = game.state;
    const temporary = card => game._temporary(player, card);
    const prize = name => holding.prizes.push({key:name, expires:state.round + 1});
    switch (key) {
      case 'StarSurvey': temporary('StarlightPower'); temporary('Star'); temporary('Star'); break;
      case 'WishChorus': temporary('MeteorShower'); prize('EarnedWish'); break;
      case 'MoonLine': temporary('Rocket'); temporary('Astronaut'); temporary('CelestialHarvest'); break;
      case 'NebulaNet': holding.queue.push({kind:'event'}); prize('Swap'); prize('Swap'); break;
      case 'OuterRim': temporary('AsteroidBelt'); prize('EarnedDual'); break;
    }
    const picks = commonReward(game);
    if (picks.length) holding.queue.push({kind:'reward', cards:picks});
  }

  function record(game, playerId, result) {
    const state = game.state;
    const holding = state.market.players[playerId];
    const task = holding.task;
    if (!task || state.round < task.start || state.round > task.end) return;
    const key = keyOf(task.id);
    const def = TASKS[key];
    const player = state.players[playerId];
    const delta = result[def.stat] || 0;
    task.amount += delta;
    if (key === 'MoonLine' && delta) task.byRound[state.round] = (task.byRound[state.round] || 0) + delta;
    if (task.amount < def.goal) return;
    if (key === 'MoonLine' && !Object.values(task.byRound).some(value => value >= 2)) return;
    if (key === 'NebulaNet' && player.combos.Nebula < 3) return;
    state.market.retired.push(task.id);
    holding.task = null;
    game._log(`${player.name} 完成任务「${def.name}」。`);
    reward(game, player, holding, key);
  }

  function choice(game) {
    const state = game.state;
    if (state.phase !== 'PLAY' || !state.market) return null;
    const player = state.currentPlayer;
    const next = state.market.players[player].queue[0];
    if (!next) return null;
    if (next.kind === 'event') {
      return {kind:'event', player, title:'领取临时事件', desc:'任选一张临时事件牌。它会进入你的手牌，使用时支付原费用。',
        options:Object.entries(EVENTS).map(([id, name]) => ({id, label:name}))};
    }
    return {kind:'reward', player, title:'领取任务挑牌奖', desc:'从主牌库抽出的牌中选一张，其余置于主牌库底。',
      options:next.cards.map(card => ({id:card.id, label:EVENTS[card.key] || RESOURCE_NAMES[card.key], cardKey:card.key}))};
  }

  function resolve(game, id) {
    const state = game.state;
    const availableChoice = choice(game);
    if (!availableChoice?.options.some(option => option.id === id)) throw new Error('这个集市选项已失效。');
    const player = state.players[availableChoice.player];
    const pending = state.market.players[player.id].queue.shift();
    if (pending.kind === 'event') {
      game._temporary(player, id);
      game._log(`${player.name} 领取1张临时事件。`);
    } else {
      const picked = pending.cards.find(card => card.id === id);
      player.hand.push(picked);
      state.deck.unshift(...pending.cards.filter(card => card.id !== id).reverse());
      game._log(`${player.name} 领取1张任务挑牌奖。`);
    }
    return pending.kind;
  }

  function validate(game, checkCard, bad) {
    const state = game.state;
    const market = state.market;
    const integer = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
    if (!market || market.round !== state.round || !integer(market.rng, 0, 0xffffffff) ||
        !Array.isArray(market.offers) || !Array.isArray(market.retired) || !Array.isArray(market.players) || market.players.length !== state.players.length) bad('市场结构');
    const seen = new Set();
    function visit(id, allowed) {
      if (!allIds.has(id) || !allowed.includes(id) || seen.has(id)) bad('市场库存');
      seen.add(id);
    }
    for (const [stack, allowed] of [[market.goods, ordinaryIds], [market.tasks, taskIds]]) {
      if (!Array.isArray(stack?.deck) || !Array.isArray(stack?.discard)) bad('市场牌库');
      for (const id of [...stack.deck, ...stack.discard]) visit(id, allowed);
    }
    const offerIds = new Set();
    let regularShown = 0;
    let tasksShown = 0;
    for (const offer of market.offers) {
      if (!allIds.has(offer?.id) || offerIds.has(offer.id) || (offer.soldTo !== null && !integer(offer.soldTo, 0, state.players.length - 1))) bad('市场货位');
      offerIds.add(offer.id);
      if (taskIds.includes(offer.id)) tasksShown++;
      else regularShown++;
      if (offer.soldTo === null) visit(offer.id, [...allIds]);
    }
    if (regularShown > state.players.length - 1 || tasksShown > 1) bad('市场货位数量');
    for (const id of market.retired) visit(id, taskIds);
    for (const holding of market.players) {
      if (!Array.isArray(holding?.items) || !Array.isArray(holding.queue) || !Array.isArray(holding.prizes)) bad('市场持有区');
      let shields = 0;
      for (const item of holding.items) {
        visit(item?.id, ordinaryIds);
        const key = keyOf(item.id);
        if (!integer(item.usable, 1, state.round + 1) || (key === 'Shield' ? item.expires !== null : item.expires !== item.usable)) bad('商品生效轮次');
        if (key === 'Shield' && ++shields > 1) bad('重复护航信标');
        if (key === 'Locker') {
          if (!regularResource(item.parcel)) bad('寄存牌');
          checkCard(item.parcel, 'market');
        } else if (item.parcel !== undefined) bad('额外寄存牌');
      }
      const task = holding.task;
      if (task !== null) {
        visit(task?.id, taskIds);
        if (!integer(task.start, 2, state.round + 1) || task.end !== task.start + 2 || task.end < state.round ||
            !integer(task.amount, 0, Number.MAX_SAFE_INTEGER) || !task.byRound || Array.isArray(task.byRound) || typeof task.byRound !== 'object') bad('任务期限或进度');
        for (const [round, count] of Object.entries(task.byRound)) {
          if (!integer(Number(round), task.start, state.round) || !integer(count, 1, task.amount)) bad('登月任务进度');
        }
      }
      for (const pending of holding.queue) {
        if (!pending || !['event','reward'].includes(pending.kind)) bad('市场领奖队列');
        if (pending.kind === 'reward') {
          if (!Array.isArray(pending.cards) || pending.cards.length < 1 || pending.cards.length > 3) bad('任务挑牌');
          for (const card of pending.cards) checkCard(card, 'market');
        }
      }
      for (const prize of holding.prizes) {
        if (!Object.hasOwn(PRIZES, prize?.key) || !integer(prize.expires, state.round, state.round + 1)) bad('任务奖权');
      }
    }
    if (seen.size !== allIds.size) bad('市场牌张不守恒');
  }

  return {GOODS, TASKS, prepare, restoreTask, afterDraft, view, purchase, has, consume, swap, record, choice, resolve, validate};
});
