'use strict';

// One authoritative table. Only the server may serialize this object.
const { isDeepStrictEqual } = require('node:util');
const { Engine } = require('./engine.js');
const Stories = require('./stories.js').SGStories;

const id = x => typeof x === 'string' && x.length > 0 && x.length <= 64;
const ids = a => Array.isArray(a) && a.length > 0 && a.length <= 3 &&
  a.every(id) && new Set(a).size === a.length;
const record = x => !!x && typeof x === 'object' && !Array.isArray(x);
const check = (ok, message = '操作参数无效，请重新选择。') => {
  if (!ok) throw new Error(message);
};

function checkOrder(order) {
  check(record(order) && id(order.offerId) && ids(order.payment));
  const locker = order.offerId.startsWith('Locker-');
  check(Object.keys(order).length === (locker ? 3 : 2) &&
    (!locker || id(order.storedId)), '请核对购买费用与寄存的牌。');
}

function logReport(state, story) {
  if (!story) return;
  const prefix = story.title + '  ';
  const lines = story.lines.map((line, i) =>
    i === 0 && line.startsWith(prefix) ? line.slice(prefix.length).trim() : line);
  const text = [story.tag, story.title, ...lines].join(' · ');
  state.logs.push({round:state.round, text, report:true});
  if (state.logs.length > 500) state.logs.shift();
}

class Match {
  #picks;
  #next;
  #held;

  constructor({names, seed, saved} = {}) {
    if (saved) {
      this.engine = new Engine({saved:saved.state});
      const s = this.engine.state;
      const valid = (a, fn) => Array.isArray(a) && a.length === s.players.length && a.every(fn);
      // If the new rules replaced a still-locked Black Hole, just that seat
      // chooses again. A previously invalid lock must not pass validation.
      const picks=Array.isArray(saved.picks)&&saved.state.version!==s.version&&s.epoch==='Entropy'
        ? saved.picks.map((pick,i)=>pick==='Blackhole-0'&&s.phase==='DRAFT'&&
          saved.state.draftPacks[i]?.some(c=>c.id===pick)?null:pick)
        : saved.picks;
      check(valid(picks, (pick, i) => pick === null ||
        (s.phase === 'DRAFT' && s.draftPacks[i].some(card => card.id === pick))) &&
        !saved.picks.every(Boolean) && !s.draftPicked.some(Boolean) &&
        valid(saved.nextReady, x => x === false || (s.phase === 'ROUND_END' && x === true)) &&
        !saved.nextReady.every(Boolean) && Boolean(saved.held) === Boolean(s.pendingAction),
        '房间的轮抽或结算进度无效。');
      this.#picks = [...picks];
      this.#next = [...saved.nextReady];
      this.#held = structuredClone(saved.held ?? null);
    } else {
      check(Array.isArray(names) && [3,4].includes(names.length) &&
        names.every(n => typeof n === 'string' && n.trim().length), '需要三或四名玩家。');
      this.engine = new Engine({count:names.length, names, seed});
      this.#picks = names.map(() => null);
      this.#next = names.map(() => false);
      this.#held = null;
    }
  }

  get picks() { return [...this.#picks]; }
  get locked() { return this.#picks.map(Boolean); }
  get nextReady() { return [...this.#next]; }

  export() {
    return structuredClone({state:this.engine.state, picks:this.#picks, nextReady:this.#next, held:this.#held});
  }

  apply(seat, action, args = []) {
    const s = this.engine.state;
    check(Number.isInteger(seat) && seat >= 0 && seat < s.players.length, '座位无效。');
    check(typeof action === 'string' && Array.isArray(args) && args.length <= 2);
    const [arg] = args;
    const picks = this.picks, next = this.nextReady;
    if (s.phase === 'DRAFT') {
      if (action === 'unpick') {
        check(args.length === 1 && id(arg) && picks[seat] === arg, '对局已更新，已为你同步最新桌面。');
        this.#picks[seat] = null;
        return null;
      }
      check(action === 'pick' && args.length === 1 && id(arg), '请先完成轮抽。');
      check(!picks[seat], '本次选牌已锁定。');
      check(s.draftPacks[seat].some(card => card.id === arg), '请从自己的牌包中选一张。');
      picks[seat] = arg;
      // Keep partial picks out of the hotseat engine. No one receives a packet
      // early, and a reconnecting player can recover their own private lock.
      if (!picks.every(Boolean)) { this.#picks = picks; return null; }
    } else if (s.phase === 'ROUND_END') {
      check(action === 'nextRound' && !args.length, '本轮已经结束，请确认下一轮。');
      check(!next[seat], '你已确认下一轮。');
      next[seat] = true;
      if (!next.every(Boolean)) { this.#next = next; return null; }
    } else {
      check(s.phase === 'PLAY', '本局已经结束。');
      const choice = this.engine.marketChoice();
      check(seat === (choice?.player ?? s.currentPlayer), '请等待当前玩家完成操作。');
      if (choice) {
        check(action === 'resolveMarketChoice' && args.length === 1 && id(arg) &&
          choice.options.some(option => option.id === arg), '请选择当前待处理的选项。');
      } else if (s.geminiPending) {
        check(action === 'resolveGemini' && args.length === 1 && typeof arg === 'boolean',
          '请先决定是否使用双子座能力。');
      } else {
        check(['play','endTurn','pass','marketSwap'].includes(action), '当前不能这样操作。');
      }
    }

    // Stage the whole command, including any multi-seat rotation and report.
    // If validation fails, the original state and pending decisions survive.
    const game = new Engine({saved:s});
    const before = Stories.snapshot(game);
    let effect = {};
    switch (action) {
      case 'pick':
        for (let i = 0; i < picks.length; i++) game.pick(picks[game.state.currentPlayer]);
        picks.fill(null);
        break;
      case 'nextRound':
        game.nextRound();
        next.fill(false);
        break;
      case 'resolveGemini':
        game.resolveGemini(arg);
        break;
      case 'resolveMarketChoice':
        game.resolveMarketChoice(arg);
        effect = {id:arg};
        break;
      case 'pass':
        check(args.length <= 1);
        if (args.length) checkOrder(arg);
        game.pass(arg);
        break;
      case 'endTurn':
        check(args.length === 0);
        game.endTurn();
        break;
      case 'marketSwap':
        check(args.length === 2 && args.every(id));
        game.marketSwap(arg, args[1]);
        break;
      case 'play': {
        check(args.length === 1 && record(arg) && ids(arg.cards));
        // The client only selects a server-generated option. Never trust a
        // client-provided score, receipt, owner, or extra effect.
        const option = game.options(arg.cards).find(o => isDeepStrictEqual(o.payload, arg));
        check(option, '出牌、费用或目标已失效，请重新选择。');
        const {cards, kind, key, from, to, target} = option.payload;
        const paidRegular = s.players[seat].hand.filter(c => !c.temporary && cards.includes(c.id)).length;
        effect = {kind, key, from, to, target, paidRegular};
        game.play(option.payload);
        break;
      }
      default: throw new Error('未知操作。');
    }
    const story = Stories.report(before, Stories.snapshot(game), effect, this.#held);
    logReport(game.state, story);
    game.assertIntegrity();
    this.engine.state = game.state;
    this.#picks = picks;
    this.#next = next;
    // Preserve pre-attack public counts across a restart. The final verdict
    // (and the only attack animation) is generated after the defender responds.
    this.#held = game.state.pendingAction ? {before, payload:effect} : null;
    return story;
  }
}

module.exports = Match;
