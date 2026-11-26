/* Compact original-art UI; reviewed rules remain unchanged in engine.js. */
(function () {
  'use strict';
  const SAVE_KEY = 'stargazing.hotseat.2026-10-14';
  const RULE_VERSION = '2026-10-14';
  const root = document.getElementById('app');
  const dialog = document.getElementById('modal');
  const modalBody = document.getElementById('modal-body');
  const modalFooter = document.getElementById('modal-footer');
  const saveStatus = document.getElementById('save-status');
  const exportButton = document.getElementById('export-btn');
  const importInput = document.getElementById('import-file');
  const SG = window.SG;
  const comboKeys = ['Star', 'Meteor', 'Lunar', 'Nebula', 'Asteroid'];
  const baseKeys = ['Defense', 'Launch', 'Wishing', 'Dyson', 'Matter'];
  const comboShort = { Star: '星座', Meteor: '许愿', Lunar: '登月', Nebula: '星云', Asteroid: '打击' };
  const comboIcons = { Star: '✦', Meteor: '☄', Lunar: '↑', Nebula: '❋', Asteroid: '◆' };
  const baseShort = { Defense: '防御网', Launch: '发射场', Wishing: '许愿机', Dyson: '戴森球', Matter: '物质工厂' };
  const fallbackCards = {
    Star: ['星星', 'Star', 'assets/star.jpg', '3张 → 星座组合'],
    Meteor: ['流星', 'Meteor', 'assets/meteor.jpg', '3张 → 流星许愿'],
    Rocket: ['火箭', 'Rocket', 'assets/rocket.jpg', '火箭＋太空人 → 登月'],
    Astronaut: ['太空人', 'Astronaut', 'assets/astronaut.jpg', '太空人＋火箭 → 登月'],
    Nebula: ['星云', 'Nebula', 'assets/nebula.jpg', '2张 → 星云成长'],
    Asteroid: ['陨石', 'Asteroid', 'assets/meteorite.jpg', '陨石＋星星 → 陨石打击'],
    StarRain: ['星雨', 'Star Rain', 'assets/image_2.png', '抽2张牌'],
    Blackhole: ['黑洞', 'Blackhole', 'assets/image_7.png', '弃其余手牌，得分并抽牌'],
    MeteorShower: ['流星雨', 'Meteor Shower', 'assets/image_3.png', '配1流星＋1其他牌 → 许愿'],
    StarlightPower: ['星辰闪耀', 'Starlight Power', 'assets/image_6.png', '配1星星 → 星座或抽牌'],
    CelestialHarvest: ['摘星揽月', 'Celestial Harvest', 'assets/image_5.png', '抽1张，或每3登月抽1张'],
    AsteroidBelt: ['小行星带', 'Asteroid Belt', 'assets/image_4.png', '抽1张，或付费偷取组合']
  };
  const contractDescriptions = {
    Starlight: '总分至少250分。', Orbital: '解锁全部5座基地，并达到160分。',
    Fleet: '拥有至少13组登月计划，并达到180分。', Gravity: '累计成功偷取至少5次，并达到80分。',
    Dream: '至少8组许愿、4组星座、3组星云，并达到160分。',
    Reception: '至少8组星座、另一同种组合至少6组，并达到170分。'
  };
  const contractImages = {
    Starlight: 'assets/contracts/starlight.jpg', Orbital: 'assets/contracts/orbital.jpg',
    Fleet: 'assets/contracts/fleet.jpg', Gravity: 'assets/contracts/gravity.jpg',
    Dream: 'assets/contracts/dream.jpg', Reception: 'assets/contracts/reception.jpg'
  };
  let game = null;
  let menuVisible = true;
  let revealed = false;
  let seenHandoff = null;
  let selected = new Set();
  let setupCount = 3;
  const setupNames = ['玩家1', '玩家2', '玩家3', '玩家4'];
  let draftChoice = null;
  let storageProblemShown = false;
  let toastTimer = null;
  let baseObserver = null;
  let baseFitNodes = null;

  function el(tag, className, text) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text !== undefined && text !== null) item.textContent = String(text);
    return item;
  }
  function add(parent, ...children) { children.filter(Boolean).forEach(child => parent.appendChild(child)); return parent; }
  function btn(text, className, callback, disabled) {
    const item = el('button', className, text); item.type = 'button'; item.disabled = !!disabled;
    if (callback) item.addEventListener('click', callback);
    return item;
  }
  function definition(collection, key) {
    if (!collection) return {};
    if (Array.isArray(collection)) return collection.find(item => item.key === key || item.id === key) || {};
    return collection[key] || {};
  }
  function defName(collection, key, fallback) { return definition(collection, key).name || fallback || key; }
  function objectiveName(key) { return key === 'Ascension' ? '愿力飞升' : defName(SG.CONTRACTS, key, key); }
  function playerName(index) {
    const player = game && game.state.players[index];
    return player ? player.name : String(index);
  }
  function objectiveKeys(player) { return game.objectiveKeys(player); }
  function notify(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message; toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { toast.hidden = true; }, 4200);
  }
  function readSave() { try { return window.localStorage.getItem(SAVE_KEY); } catch (_) { return null; } }
  function saveGame() {
    if (!game) return;
    try {
      window.localStorage.setItem(SAVE_KEY, game.export());
      saveStatus.textContent = '已自动保存 · 本机浏览器';
    } catch (_) {
      saveStatus.textContent = '自动保存不可用 · 可手动导出';
      if (!storageProblemShown) { notify('当前浏览器不能保存本地存档，对局仍可继续；可使用“导出存档”。'); storageProblemShown = true; }
    }
  }
  function resetPrivate() { revealed = false; selected = new Set(); draftChoice = null; }
  function attachGame(next) {
    game = next; menuVisible = false; seenHandoff = next.state.handoffSeq; resetPrivate();
    exportButton.disabled = false; render();
  }
  function command(callback) {
    if (!game) return;
    const before = game.state.handoffSeq;
    try {
      callback(); selected = new Set(); draftChoice = null;
      if (game.state.handoffSeq !== before) resetPrivate();
      seenHandoff = game.state.handoffSeq; saveGame(); render();
      if (game.state.handoffSeq !== before) { closeModal(); window.scrollTo({ top: 0, behavior: 'auto' }); }
    } catch (error) { notify(error.message || '这个操作目前不可用。'); render(); }
  }
  function openModal(title, body, buttons, reference) {
    dialog.classList.toggle('reference-dialog', !!reference);
    document.getElementById('modal-title').textContent = title;
    modalBody.replaceChildren(body); modalBody.scrollTop = 0; modalFooter.replaceChildren(...(buttons || []));
    if (!dialog.open) dialog.showModal();
  }
  function clearModal() {
    dialog.classList.remove('reference-dialog');
    modalBody.replaceChildren(); modalFooter.replaceChildren();
    document.getElementById('modal-title').textContent = '';
  }
  function closeModal() { if (dialog.open) dialog.close(); clearModal(); }
  function confirm(title, copy, detail, action, actionText, danger) {
    const body = el('div'); add(body, el('p', 'confirm-copy', copy));
    if (detail) add(body, el('div', 'confirm-detail', detail));
    openModal(title, body, [btn('取消', 'secondary', closeModal), btn(actionText || '确认', danger ? 'danger' : 'primary', () => { closeModal(); action(); })]);
  }
  function startNew(count, names) {
    try { attachGame(new SG.Engine({ count, names })); saveGame(); }
    catch (error) { notify(error.message || '无法开始对局。'); }
  }
  function resume() {
    const stored = readSave();
    if (!stored) { notify('没有找到可继续的本地存档。'); return; }
    try { attachGame(new SG.Engine({ saved: JSON.parse(stored) })); saveStatus.textContent = '已读取本地存档'; }
    catch (error) { notify('存档未能通过验证：' + (error.message || '数据格式不正确')); }
  }
  function menu() {
    const wrapper = el('div', 'menu');
    const copy = el('section', 'menu-copy');
    add(copy, el('span', 'eyebrow', 'STARGAZING EX'), el('h1', '', '仰望星空'));
    add(copy, el('p', '', '在同一台设备上轮抽星空资源，建立组合与永久基地。轮到谁，就把设备交给谁；每次最多两个行动，直到所有人结束这一轮。'));
    const features = el('div', 'menu-features');
    ['3／4位真人', '完全离线', '私密交接', '每Turn最多2行动'].forEach(text => add(features, el('span', 'badge', text)));
    add(copy, features, el('p', 'small muted', '规则版 ' + RULE_VERSION + ' · 无AI玩家，无联网对战。'));
    const setup = el('section', 'setup panel');
    add(setup, el('h2', '', '召集探索者'), el('p', 'muted small', '名字只用于这台设备上的对局。'));
    const picker = el('div', 'count-picker');
    [3, 4].forEach(count => add(picker, btn(count + ' 人对局', count === setupCount ? 'selected' : '', () => { setupCount = count; menuVisible = true; render(); })));
    add(setup, picker);
    const nameGrid = el('div', 'name-grid'); const inputs = [];
    for (let i = 0; i < setupCount; i++) {
      const field = el('div', 'field'); const label = el('label', '', '探索者 ' + (i + 1));
      const input = el('input'); input.type = 'text'; input.id = 'player-name-' + i; input.maxLength = 24;
      input.value = setupNames[i]; input.autocomplete = 'off'; label.htmlFor = input.id;
      input.addEventListener('input', () => { setupNames[i] = input.value; });
      inputs.push(input); add(nameGrid, add(field, label, input));
    }
    add(setup, nameGrid, btn('开始新对局  →', 'primary', () => {
      const names = inputs.map((input, i) => input.value.trim() || '玩家' + (i + 1));
      if (readSave()) confirm('开始新对局', '新对局会替换浏览器中的自动存档。', '如果要保留旧对局，可以先继续并导出存档。', () => startNew(setupCount, names), '开始新局');
      else startNew(setupCount, names);
    }));
    const stored = readSave();
    if (stored) {
      const saved = el('div', 'saved-game'); let description = '这台浏览器保存着一场对局。';
      try {
        const parsed = JSON.parse(stored); const state = parsed.state || parsed;
        if (state && Number.isInteger(state.round) && Array.isArray(state.players)) description = '上次对局：' + state.players.length + '人 · Round ' + state.round + '。';
      } catch (_) { description = '找到本地存档；继续时将检查其完整性。'; }
      add(saved, el('p', '', description), btn('继续本地存档', 'secondary', resume)); add(setup, saved);
    }
    add(wrapper, copy, setup); return wrapper;
  }
  function publicPlayers() {
    const state = game.state; const panel = el('aside', 'players-panel panel');
    add(panel, add(el('div', 'section-title'), el('strong', '', '玩家战况'), el('span', 'muted', '分数 / 组合')));
    const list = el('div', 'players-list');
    state.players.forEach((player, index) => {
      const current = (state.phase === 'DRAFT' || state.phase === 'PLAY') && index === state.currentPlayer;
      const item = el('section', 'player-box' + (current ? ' current' : '') + (player.passed ? ' passed' : ''));
      add(item, add(el('div', 'player-heading'), el('strong', '', player.name), el('b', 'score', player.score)));
      const status = el('div', 'player-status');
      if (index === state.firstPlayer) add(status, el('span', 'badge gold', '本轮先手'));
      if (player.passed) add(status, el('span', 'badge dim', '已Pass'));
      else if (current) add(status, el('span', 'badge mint', state.phase === 'DRAFT' ? '正在选牌' : '当前Turn'));
      else add(status, el('span', 'badge dim', '等待'));
      add(item, status);
      const counters = el('div', 'counts-grid');
      comboKeys.forEach(key => {
        const counter = el('div', 'combo-count tag-' + key); counter.title = defName(SG.COMBOS, key, comboShort[key]);
        add(counter, el('span', '', comboIcons[key] + ' ' + comboShort[key]), el('b', '', player.combos[key])); add(counters, counter);
      });
      add(item, counters, add(el('div', 'player-foot'), el('span', '', '愿力 ' + player.wish + '/12'), el('span', '', '偷取 ' + player.steals + '次'), el('span', '', '手牌 ' + player.hand.length)));
      const bases = el('div', 'bases-strip');
      baseKeys.forEach(key => { const mark = el('span', 'base-mark' + (player.bases[key] ? ' on' : ''), baseShort[key]); mark.title = (player.bases[key] ? '永久已解锁：' : '尚未解锁：') + defName(SG.BASES, key, baseShort[key]); add(bases, mark); });
      add(item, bases); add(list, item);
    });
    const log = el('section', 'log-panel'); add(log, el('h3', 'section-title', '系统日志'));
    const entries = el('div', 'log-list');
    (state.logs || []).slice(-25).reverse().forEach(entry => add(entries, add(el('div', 'log-entry'), el('span', 'log-round', 'R' + entry.round), el('span', '', entry.text))));
    return add(panel, list, add(log, entries));
  }
  function epochEffect() {
    const state = game.state; const drafting = state.phase === 'DRAFT';
    if (state.epoch === 'Discovery') return drafting ? '轮抽完成后，每人额外抽2张。额外牌不参与传包。' : '本轮轮抽后的额外抽2张已完成。';
    if (state.epoch === 'Brilliance') return '正常建立组合、结算流星雨：额外2分。偷取、转换及星辰闪耀不触发。';
    if (state.epoch === 'Gemini') {
      const player = state.players[state.currentPlayer];
      return '每Turn开始，正偶数手牌可选抽1张；每人每Round最多5次。' +
        (state.phase === 'PLAY' ? ' ' + player.name + '已用 ' + player.geminiUses + '/5次' + (state.geminiPending ? '，请先完成本Turn的抽牌选择。' : '。') : '');
    }
    if (state.epoch === 'TimeFold') return '本轮每人轮抽6张。Pass时' + (state.epochRound === 1 ? '保留常规手牌至下一Round' : '弃置常规手牌，不再跨Round保留') + '，不获得弃牌分；临时牌始终归还。';
    if (state.epoch === 'Entropy') return '本轮轮初已获得临时黑洞。黑洞弃牌得分翻倍为2X，抽牌仍为X+2张。';
    return SG.EPOCHS[state.epoch].desc;
  }
  function epochBanner() {
    const state = game.state; const def = SG.EPOCHS[state.epoch];
    const banner = el('section', 'epoch-banner epoch-' + state.epoch);
    banner.setAttribute('aria-label', '当前纪元及本轮规则');
    add(banner, add(el('div', 'epoch-top'), el('h2', 'epoch-name', def.icon + ' ' + def.name), el('span', 'epoch-position', '纪元第 ' + state.epochRound + ' / 2 轮')),
      el('p', 'epoch-effect', epochEffect()), el('p', 'epoch-next', state.phase === 'GAME_OVER' ? '本局已结束，无需推进纪元。' : state.epochRound === 2 ? (state.phase === 'ROUND_END' ? '进入下一Round时更换纪元' : '本Round结束后更换纪元') : '下一Round继续本纪元'));
    return banner;
  }
  function referencePlayerPicker(index, callback) {
    const picker = el('div', 'reference-player-picker');
    picker.setAttribute('aria-label', '选择要查看进度的玩家');
    game.state.players.forEach((player, id) => {
      const item = btn(player.name, id === index ? 'active' : '', () => callback(id));
      item.dataset.referencePlayer = String(id); item.setAttribute('aria-pressed', String(id === index)); add(picker, item);
    });
    return picker;
  }
  function referenceContext() {
    const state = game.state;
    return el('p', 'reference-context', 'Round ' + state.round + ' · ' + SG.EPOCHS[state.epoch].name + '（' + state.epochRound + '/2） · 仅查看公开信息，不消耗行动');
  }
  function contractProgress(key, player) {
    const score = ['score', '总分', player.score, {Starlight:250, Orbital:160, Fleet:180, Gravity:80, Dream:160, Reception:170}[key]];
    const rows = {
      Starlight: [], Orbital: [['bases', '永久解锁基地', baseKeys.filter(k => player.bases[k]).length, 5]],
      Fleet: [['Lunar', '当前登月计划', player.combos.Lunar, 13]], Gravity: [['steals', '累计成功偷取', player.steals, 5]],
      Dream: [['Meteor', '当前流星许愿', player.combos.Meteor, 8], ['Star', '当前星座组合', player.combos.Star, 4], ['Nebula', '当前星云成长', player.combos.Nebula, 3]],
      Reception: [['Star', '当前星座组合', player.combos.Star, 8], ['otherCombo', '其他同一类型组合（取最多者）', Math.max(...comboKeys.filter(k => k !== 'Star').map(k => player.combos[k])), 6]]
    };
    return (rows[key] || []).concat([score]);
  }
  function showContracts(index) {
    const state = game.state; const player = state.players[index === undefined ? state.currentPlayer : index];
    const body = el('div'); add(body, referenceContext(), referencePlayerPicker(player.id, showContracts));
    add(body, el('p', 'small muted', '本局选定以下4项契约。进度不锁定，只有Round结束时才判胜；卡图沿用实物，条件以面板文字为准。'));
    const gallery = el('div', 'contract-gallery');
    state.contracts.forEach(key => {
      const def = SG.CONTRACTS[key]; const card = el('section', 'contract-gallery-card'); card.dataset.contractKey = key;
      const picture = el('img', 'contract-art'); picture.src = contractImages[key]; picture.alt = def.en + ' 契约卡'; picture.draggable = false;
      const copy = el('div', 'contract-gallery-copy');
      add(copy, el('h3', '', def.name), el('p', 'contract-en', def.en), el('p', 'contract-req', contractDescriptions[key]));
      const progress = el('div', 'progress-list');
      contractProgress(key, player).forEach(([id, label, current, required]) => {
        const row = el('div', 'progress-row' + (current >= required ? ' met' : ''));
        Object.assign(row.dataset, {progressKey:id, current:String(current), required:String(required)});
        add(progress, add(row, el('span', '', label), el('strong', '', current + ' / ' + required + (current >= required ? ' ✓' : ''))));
      });
      const met = def.check(player);
      const settled = ['ROUND_END', 'GAME_OVER'].includes(state.phase);
      add(copy, progress, el('p', 'contract-status' + (met ? ' met' : ''), player.name + (met ? (settled ? '：结算时满足' : '：当前满足，待轮末判定') : (settled ? '：结算时未满足' : '：当前未满足'))));
      add(gallery, add(card, picture, copy));
    });
    add(body, gallery, el('p', 'small muted', '愿力达到12及以上还可满足“愿力飞升”，独立算1个目标；胜负在轮末统一比较目标数，再比较总分。'));
    openModal('本局胜利契约 · 4项', body, [btn('返回游戏', 'primary', closeModal)], true);
  }
  function baseList(player) {
    const list = el('div', 'base-list');
    baseKeys.forEach(key => {
      const def = SG.BASES[key]; const unlocked = player.bases[key];
      const item = el('div', 'base-item' + (unlocked ? ' unlocked' : '')); item.dataset.baseKey = key;
      const text = el('div', 'base-info');
      add(text, add(el('div', 'base-name'), el('strong', '', def.name), el('span', '', unlocked ? '已永久解锁' : player.combos[def.combo] + ' / ' + def.threshold)), el('p', 'base-desc', def.desc), el('span', 'base-req', def.threshold + '组' + defName(SG.COMBOS, def.combo)));
      add(list, add(item, el('span', 'base-icon', def.icon), text));
    });
    return list;
  }
  function showBases(index) {
    const state = game.state; const player = state.players[index === undefined ? state.currentPlayer : index];
    const body = el('div');
    add(body, referenceContext(), referencePlayerPicker(player.id, showBases), el('p', 'small muted', '首次达到门槛，基地永久解锁。数量下降不会失去能力；本行动中新解锁的打出奖励从后续行动生效。'), baseList(player));
    openModal(player.name + ' · 星际基站', body, [btn('返回游戏', 'primary', closeModal)], true);
  }
  function publicInformation() {
    const state = game.state; const stack = el('aside', 'info-stack panel');
    const player = state.players[state.currentPlayer];
    const contracts = el('section', 'info-panel contracts-panel');
    const entry = btn('', 'contract-open', () => showContracts()); entry.dataset.openContracts = 'true';
    add(entry, el('strong', 'entry-title', '胜利契约 · 4项  ↗'), el('span', 'entry-note', '点击查看卡图、条件与各玩家进度'));
    const names = el('div', 'contract-summary');
    state.contracts.forEach(key => {
      const satisfied = state.players.filter(p => SG.CONTRACTS[key].check(p)).map(p => p.name);
      const name = el('span', 'contract-summary-chip' + (satisfied.length ? ' met' : ''), SG.CONTRACTS[key].name);
      name.title = satisfied.length ? '当前满足：' + satisfied.join('、') + '；待轮末判定' : contractDescriptions[key]; add(names, name);
    });
    add(contracts, entry, names);
    const bases = el('section', 'info-panel bases-panel');
    add(bases, el('h3', 'section-title', player.name + ' · 星际基站'));
    const slot = el('div', 'base-slot'); const full = add(el('div', 'base-full'), baseList(player));
    const collapsed = el('div', 'base-collapsed');
    const baseEntry = btn('', 'base-open', () => showBases()); baseEntry.dataset.openBases = 'true';
    add(baseEntry, el('strong', 'entry-title', '已解锁 ' + baseKeys.filter(k => player.bases[k]).length + ' / 5  ↗'), el('span', 'entry-note', '点击查看全部基地效果'));
    const chips = el('div', 'base-chips');
    baseKeys.forEach(key => add(chips, el('span', 'base-mark' + (player.bases[key] ? ' on' : ''), baseShort[key] + (player.bases[key] ? ' ✓' : ''))));
    add(bases, add(slot, full, add(collapsed, baseEntry, chips)));
    const wish = el('section', 'wish-panel wish-section');
    add(wish, el('strong', 'wish-heading', '✨ ' + player.name + ' · 愿力 Lv.' + player.wish));
    const bar = el('div', 'wish-bar-bg'); const fill = el('div', 'wish-bar-fill'); fill.style.width = Math.min(100, player.wish / 12 * 100) + '%';
    bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-label', '愿力'); bar.setAttribute('aria-valuenow', String(player.wish)); bar.setAttribute('aria-valuemax', '12');
    add(wish, add(bar, fill));
    const legend = el('div', 'wish-legend');
    [[2,'重构'],[6,'事件'],[12,'飞升']].forEach(([level,label]) => add(legend, el('span', player.wish >= level ? 'active' : '', 'Lv.' + level + ' ' + label)));
    add(wish, legend, el('p', 'wish-desc', 'Lv.2：后续轮初抽1张；Lv.6：再获临时流星雨；Lv.12：轮末满足飞升（1目标）。'), el('p', 'zone-warning', '事件区 ' + state.eventZone.length + ' · 资源弃牌 ' + state.discard.length + '。事件只在轮末洗回，临时牌离手归还。'));
    return add(stack, contracts, bases, wish);
  }
  function updateBaseFit() {
    if (!baseFitNodes) return;
    const {panel, slot, full, collapsed} = baseFitNodes;
    const available = slot.clientHeight;
    // Hidden full content remains measurable, so resizing can also unfold it.
    const folded = available > 0 && full.scrollHeight > available + 2;
    panel.classList.toggle('folded', folded);
    full.inert = folded; full.setAttribute('aria-hidden', String(folded));
    collapsed.inert = !folded; collapsed.setAttribute('aria-hidden', String(!folded));
  }
  function observeBaseFit() {
    const panel = root.querySelector('.bases-panel'); if (!panel) return;
    baseFitNodes = {panel, slot:panel.querySelector('.base-slot'), full:panel.querySelector('.base-full'), collapsed:panel.querySelector('.base-collapsed')};
    updateBaseFit();
    if (window.ResizeObserver) {
      baseObserver = new window.ResizeObserver(updateBaseFit);
      baseObserver.observe(baseFitNodes.slot); baseObserver.observe(baseFitNodes.full);
    }
  }
  function cardButton(card, chosen, callback, disabled) {
    const fallback = fallbackCards[card.key] || [card.key, card.key, '', ''];
    const def = definition(SG.CARDS, card.key);
    const cardNode = btn('', 'card' + (chosen ? ' selected' : '') + (card.temporary ? ' temporary' : ''), callback, disabled);
    cardNode.dataset.cardId = String(card.id); cardNode.setAttribute('aria-pressed', String(!!chosen));
    cardNode.title = (card.temporary ? '临时 · ' : '') + (def.name || fallback[0]) + ' / ' + (def.en || fallback[1]) + '\n' + (def.desc || fallback[3]);
    cardNode.setAttribute('aria-label', (card.temporary ? '临时' : '') + (def.name || fallback[0]) + (chosen ? '，已选择' : ''));
    const picture = el('img', 'card-art'); picture.src = def.img || fallback[2]; picture.alt = ''; picture.draggable = false;
    picture.addEventListener('error', () => { picture.removeAttribute('src'); picture.alt = def.name || fallback[0]; }, { once: true });
    const text = el('div', 'card-copy');
    add(text, el('span', 'card-name', def.name || fallback[0]), el('span', 'card-en', def.en || fallback[1]), el('span', 'card-desc', def.desc || fallback[3]));
    if (card.temporary) add(text, el('span', 'token-label', '临时 · 离手即归还'));
    return add(cardNode, picture, text);
  }
  function focusCard(id) {
    const target = Array.from(root.querySelectorAll('[data-card-id]')).find(item => item.dataset.cardId === String(id));
    if (target) target.focus({ preventScroll: true });
  }
  function handoff() {
    const state = game.state; const wrapper = el('div', 'handoff');
    add(wrapper, el('div', 'handoff-symbol', '✦'), el('span', 'eyebrow', state.phase === 'DRAFT' ? 'PRIVATE DRAFT' : 'PRIVATE TURN'), el('h2', '', '请交给 ' + playerName(state.currentPlayer)));
    const phaseText = state.phase === 'DRAFT' ? '接下来查看自己的轮抽包与已有手牌。所有玩家锁定本次选择后，牌包才一起传递。' : '接下来显示你的私密手牌与行动选项。请确认其他玩家已移开视线。';
    add(wrapper, el('p', '', phaseText), el('p', 'small handoff-round', 'Round ' + state.round + ' · ' + SG.EPOCHS[state.epoch].name + ' · 纪元第 ' + state.epochRound + '/2轮'), btn('我是 ' + playerName(state.currentPlayer) + ' · 查看', 'primary', () => { revealed = true; render(); }), el('div', 'privacy-note', '交接期间，私密牌不会加载到页面中。'));
    return wrapper;
  }
  function draftView() {
    const state = game.state; const player = state.players[state.currentPlayer]; const view = el('div', 'draft-view');
    const heading = el('div', 'stage-header');
    add(heading, el('h2', '', player.name + '的轮抽包'), el('span', 'draft-step muted', '第' + state.draftStep + '次选择 · ' + (state.round % 2 ? '向左传' : '向右传'))); add(view, heading);
    const grid = el('div', 'card-grid draft-packet'); const packet = state.draftPacks[state.currentPlayer] || [];
    packet.forEach(card => {
      const item = cardButton(card, draftChoice === card.id, () => { draftChoice = card.id; render(); focusCard(card.id); });
      item.dataset.cardZone = 'packet'; add(grid, item);
    });
    add(view, grid);
    if (!packet.length) add(view, el('p', 'empty-hand', '当前轮抽包没有可选牌。'));
    const footer = el('div', 'draft-footer');
    add(footer, el('span', 'small muted', '已锁定 ' + state.draftPicked.filter(Boolean).length + ' / ' + state.players.length + ' 位玩家'), btn('确认选牌并交接', 'primary', () => command(() => game.pick(draftChoice)), draftChoice === null || !packet.some(card => card.id === draftChoice)));
    add(view, footer, el('p', 'turn-note', '所有人锁定后统一传包；每人本轮' + state.packetSize + '张，最后一张自动保留。'));
    return view;
  }
  function actionDots() {
    const node = el('div', 'action-dots'); const used = game.state.actionsUsed;
    for (let i = 0; i < 2; i++) add(node, el('span', 'action-dot' + (i < used ? ' used' : '')));
    return add(node, el('span', '', used + ' / 2 行动已用'));
  }
  function choiceButton(label, detail, callback, data) {
    const item = btn('', 'choice-button choice-card', callback);
    const type = data && (data.choiceFrom || data.choiceTo || data.choiceTargetType);
    if (type) {
      const resourceKey = type === 'Lunar' ? 'Rocket' : type;
      const picture = el('img'); picture.src = SG.CARDS[resourceKey].img; picture.alt = ''; picture.draggable = false;
      add(item, picture);
    } else {
      const effect = data && data.choiceEffect;
      const icon = effect === 'points' ? '✦' : effect === 'wish' ? '✧' : data && data.choiceMode === 'convert' ? '♻' : data && data.choiceMode === 'destroy' ? '⌖' : '◉';
      add(item, el('span', 'choice-icon', icon));
    }
    add(item, el('strong', '', label), el('span', 'choice-detail', detail));
    Object.entries(data || {}).forEach(([key,value]) => { item.dataset[key] = String(value); });
    return item;
  }
  function showOptionWizard(options) {
    // Every endpoint is a complete, prevalidated engine option. Intermediate
    // choices only redraw this dialog; no card is paid until askPlay commits.
    const choices = options.slice();
    const conversion = choices.filter(o => o.payload.choice === 'convert');
    const destroy = choices.filter(o => o.payload.choice === 'destroy');
    const targeted = choices.filter(o => o.payload.target);
    const openStep = (title, copy, buttons, back) => {
      const body = el('div', 'choice-steps');
      add(body, el('p', 'confirm-copy', copy), add(el('div', 'choice-grid'), ...buttons));
      const footer = [btn('取消出牌', 'secondary', closeModal)];
      if (back) footer.unshift(btn('上一步', 'secondary', back));
      openModal(title, body, footer);
    };
    const targetTypes = (subset, pid, back) => {
      const forPlayer = subset.filter(o => o.payload.target.player === pid);
      openStep('选择对方的组合', playerName(pid) + '：只能选择当前拥有且未受保护的组合。', forPlayer.map(o => {
        const type = o.payload.target.type;
        return choiceButton(defName(SG.COMBOS, type), '当前 ' + game.state.players[pid].combos[type] + ' 组 · 控制价值 ' + SG.COMBOS[type].control, () => askPlay(o), {choiceTargetType:type});
      }), back);
    };
    const targetPlayers = (subset, back) => {
      const ids = [...new Set(subset.map(o => o.payload.target.player))];
      openStep('选择目标玩家', '先选玩家，再选其组合。戴森球只保护星座，其他类型仍可被选择。', ids.map(pid => choiceButton(playerName(pid), '查看可选择的组合', () => targetTypes(subset, pid, () => targetPlayers(subset, back)), {choiceTargetPlayer:pid})), back);
    };
    const destinations = from => {
      const subset = conversion.filter(o => o.payload.from === from);
      openStep('转换 · 2/2 选择新类型', '用一个' + defName(SG.COMBOS, from) + '换成另一类组合。只加新类型控制价值，不触发新组合效果。', subset.map(o => {
        const to = o.payload.to; const value = SG.COMBOS[to].control;
        return choiceButton(defName(SG.COMBOS, to), '获得 ' + value + ' 分 · 净变化 ' + (value - SG.COMBOS[from].control) + ' 分', () => askPlay(o), {choiceTo:to});
      }), sources);
    };
    const sources = () => {
      const types = [...new Set(conversion.map(o => o.payload.from))];
      const p = game.state.players[game.state.currentPlayer];
      openStep('转换 · 1/2 选择旧组合', '先选择要转换掉的组合。陨石打击会先记+1，因此本次新建立的打击也能拿来转换。', types.map(from => {
        const quantity = p.combos[from] + (from === 'Asteroid' ? 1 : 0);
        return choiceButton(defName(SG.COMBOS, from) + ' × ' + quantity, '移除1组 · 扣 ' + SG.COMBOS[from].control + ' 分', () => destinations(from), {choiceFrom:from});
      }), modes);
    };
    const modes = () => {
      const buttons = [];
      if (destroy.length) buttons.push(choiceButton('摧毁对手组合', '对手计数−1并扣固定控制价值', () => targetPlayers(destroy, modes), {choiceMode:'destroy'}));
      if (conversion.length) buttons.push(choiceButton('转换自己的组合', '先选旧组合，再选想转换成的类型', sources, {choiceMode:'convert'}));
      openStep('陨石打击 · 选择效果', '先确定效果和目标；取消不会支付手牌。', buttons);
    };
    if (conversion.length) { modes(); return; }
    if (targeted.length === choices.length) { targetPlayers(targeted); return; }
    const unique = choices.filter((o,i,arr) => arr.findIndex(x => x.label === o.label) === i);
    openStep('请选择效果', '每次只选择一个效果，基础分和已解锁的奖励照常结算。', unique.map(o => choiceButton(o.label, o.desc || '', () => askPlay(o), {choiceEffect:o.payload.choice || o.payload.key})));
  }
  function attemptPlay() {
    const options = game.options(Array.from(selected));
    if (!options.length) { notify('请选择一组合法的配方或事件费用牌。'); return; }
    if (options.length === 1) askPlay(options[0]); else showOptionWizard(options);
  }
  function passDetail(player) {
    const state = game.state; const ordinary = player.hand.filter(card => !card.temporary).length;
    const temporary = player.hand.length - ordinary;
    let detail;
    if (state.epoch === 'TimeFold' && state.epochRound === 1) detail = '保留 ' + ordinary + ' 张常规牌进入下一Round；不获得弃牌分。';
    else if (state.epoch === 'TimeFold') detail = '弃置 ' + ordinary + ' 张常规牌；本轮没有弃牌分，也不保留到下一个Epoch。';
    else detail = '弃置 ' + ordinary + ' 张常规牌，获得 ' + ordinary + ' 分。资源去弃牌堆，事件去本轮事件区。';
    return detail + (temporary ? ' ' + temporary + ' 张临时牌立即归还，不计弃牌分。' : '');
  }
  function askPass() {
    const player = game.state.players[game.state.currentPlayer];
    confirm('Pass · 退出本Round', '本轮你将不再行动。其他玩家仍可以攻击或偷取你的组合，永久基地与轮末效果仍然有效。', passDetail(player), () => command(() => game.pass()), '确认Pass', true);
  }
  function askPlay(option) {
    const player = game.state.players[game.state.currentPlayer];
    const names = option.payload.cards.map(id => {
      const card = player.hand.find(item => item.id === id);
      return card ? (card.temporary ? '临时' : '') + defName(SG.CARDS, card.key, (fallbackCards[card.key] || [card.key])[0]) : '牌';
    });
    const body = el('div');
    add(body, el('p', 'confirm-copy', '效果、目标与费用已经确定；确认后只消耗一次Action。'), el('h3', '', option.label), el('p', 'confirm-copy', option.desc || ''), el('div', 'confirm-detail', '支付：' + names.join(' ＋ ')));
    add(body, el('p', 'small muted', '所有费用牌先离手，再完整结算效果。取消不会支付任何牌。'));
    openModal('确认这次行动', body, [btn('返回选牌', 'secondary', closeModal), btn('确认并执行行动', 'primary', () => { closeModal(); command(() => game.play(option.payload)); })]);
  }
  function playView() {
    const state = game.state; const player = state.players[state.currentPlayer]; const view = el('div', 'play-view');
    add(view, add(el('div', 'stage-header'), el('h2', '', player.name + ' 的 Turn'), actionDots()));
    if (state.geminiPending) {
      const gemini = el('section', 'gemini-box');
      add(gemini, el('h3', '', '♊ Gemini · Turn开始时的选择'), el('p', '', '现在有 ' + player.hand.length + ' 张手牌，符合正偶数条件。你可以抽1张牌，本Round已使用 ' + player.geminiUses + ' / 5 次。处理后才能行动、结束Turn或Pass。'));
      add(gemini, add(el('div', 'button-row'), btn('使用Gemini · 抽1张', 'primary', () => command(() => game.resolveGemini(true))), btn('这次不使用', 'secondary', () => command(() => game.resolveGemini(false)))));
      add(view, gemini);
    }
    const actionAllowed = !state.geminiPending && state.actionsUsed < 2;
    let legal = false;
    if (actionAllowed) legal = game.hasLegalAction();
    if (!state.geminiPending && state.actionsUsed >= 2) add(view, add(el('div', 'notice'), el('h3', '', '本Turn的两个行动已用完'), el('p', '', '仍有手牌：选择“结束Turn”保留它们，或选择“Pass”退出本Round。')));
    else if (!state.geminiPending && !legal) add(view, add(el('div', 'notice'), el('h3', '', '当前手牌没有合法出牌方式'), el('p', '', state.actionsUsed === 0 ? '本Turn不能空过并继续留在Round。请Pass，系统会按本Epoch处理剩余手牌。' : '不能再打出行动。你可以结束这个Turn保留手牌，或Pass退出本Round。')));
    const selectionBox = el('div', 'selection-box');
    add(selectionBox, add(el('div', 'selection-head'), el('strong', '', '已选 ' + selected.size + ' 张费用牌'), btn('清空选择', 'quiet', () => { selected = new Set(); render(); }, selected.size === 0)));
    const options = actionAllowed && selected.size ? game.options(Array.from(selected)) : [];
    const copy = options.length ? (options.length === 1 ? options[0].label + '：' + options[0].desc : '这组牌可以出牌。点击下方按钮，再逐步选择效果和目标。') : (selected.size ? '这组牌不能完成一个合法行动，请检查配方、费用与可用目标。' : '点击下方手牌选择配方或事件费用。');
    add(selectionBox, el('p', '', copy));
    add(view, selectionBox);
    add(view, el('p', 'turn-note', '一次Action只打一个组合或事件。第一行动抽到的牌可以用于第二行动，效果全部结算后才交接。'));
    return view;
  }
  function handView() {
    const state = game.state; const region = el('section', 'player-area'); region.id = 'player-area';
    if (!revealed || !['DRAFT','PLAY'].includes(state.phase)) {
      add(region, el('p', 'hand-locked', ['ROUND_END','GAME_OVER'].includes(state.phase) ? '本轮行动已结束。' : '交接中 · 手牌已隐藏')); return region;
    }
    const p = state.players[state.currentPlayer]; const drafting = state.phase === 'DRAFT';
    add(region, add(el('div', 'hand-heading'), el('strong', '', drafting ? '已有手牌 · ' + p.hand.length + ' 张（轮抽参考）' : p.name + ' · 手牌 ' + p.hand.length + ' 张'), el('span', 'muted small', drafting ? '不会随牌包传递' : state.actionsUsed + ' / 2 行动已用')));
    const grid = el('div', 'card-container' + (drafting ? ' draft-owned-hand' : '')); grid.id = 'hand-container';
    const enabled = !drafting && !state.geminiPending && state.actionsUsed < 2 && game.hasLegalAction();
    p.hand.forEach(card => {
      const item = cardButton(card, !drafting && selected.has(card.id), () => {
        if (selected.has(card.id)) selected.delete(card.id); else selected.add(card.id);
        render(); focusCard(card.id);
      }, !enabled);
      item.dataset.cardZone = 'hand';
      if (drafting) item.className += ' reference-card'; add(grid, item);
    });
    if (!p.hand.length) add(grid, el('p', 'empty-hand', drafting ? '还没有已拥有的牌，先从上方牌包选一张。' : '没有剩余手牌。'));
    add(region, grid);
    if (!drafting) {
      const options = enabled && selected.size ? game.options(Array.from(selected)) : [];
      const bar = el('div', 'action-bar btn-group');
      add(bar, btn('打出组合 / 事件', 'primary', attemptPlay, !options.length), btn('结束Turn · 留手牌', 'secondary', () => command(() => game.endTurn()), state.geminiPending || state.actionsUsed < 1), btn('Pass · 退出Round', 'danger', askPass, state.geminiPending));
      add(region, bar, el('p', 'turn-note', '结束Turn保留手牌且仍留在本轮；Pass退出本Round。完成第二行动后仍可选择两者。'));
    }
    return region;
  }
  function resultRow(player, index, winner) {
    const row = el('div', 'result-row' + (winner ? ' winner' : ''));
    const detail = el('div'); const keys = objectiveKeys(player);
    add(detail, el('strong', '', (winner ? '✦ ' : '') + player.name), el('p', '', keys.length ? '达成：' + keys.map(objectiveName).join('、') : '本轮尚无达成目标'), el('p', '', '愿力 ' + player.wish + ' · 成功偷取 ' + player.steals + ' 次'));
    return add(row, detail, el('b', 'score', player.score + '分'));
  }
  function roundEndView() {
    const state = game.state; const summary = state.roundSummary || {}; const view = el('div');
    add(view, el('span', 'eyebrow', 'ROUND-END · 公共结算'), el('h2', '', 'Round ' + state.round + ' 航行完成'), el('p', 'muted small', '所有人已Pass。轮末效果和胜利检查已经完成；确认汇总后再进入下一Round。'));
    const dyson = summary.dyson || [];
    if (dyson.length) dyson.forEach(entry => add(view, el('p', 'summary-line', '☀ ' + playerName(entry.player) + ' · 戴森球 +' + entry.points + '分')));
    else add(view, el('p', 'summary-line', '本轮没有戴森球得分。'));
    if (state.epoch === 'TimeFold' && state.epochRound === 1) {
      add(view, el('p', 'summary-line', 'Time Fold：各玩家保留常规手牌，临时牌已归还，不获得弃牌分。'));
      (summary.retained || []).forEach((count, index) => add(view, el('p', 'small muted', playerName(index) + '：保留 ' + count + ' 张常规牌。')));
    }
    const list = el('div', 'round-results'); state.players.forEach((player, index) => add(list, resultRow(player, index, false))); add(view, list);
    add(view, btn('所有人已确认 · 开始下一Round  →', 'primary summary-cta', () => command(() => game.nextRound())), el('p', 'turn-note', '下一Round会回收事件区、轮换先手，并按Epoch与已解锁能力准备手牌。'));
    return view;
  }
  function gameOverView() {
    const state = game.state; const view = el('div');
    const winners = state.winners || [];
    add(view, el('span', 'eyebrow', 'THE STARS REMEMBER'), el('h2', 'winner-heading', winners.map(playerName).join('、') + (winners.length > 1 ? ' · 并列获胜' : ' · 获胜')), el('p', 'muted small', '先比较达成的公开目标数量（含愿力飞升），再比较总分。两者相同，共享胜利。'));
    const ordered = state.players.map((player, index) => ({ player, index })).sort((a, b) => objectiveKeys(b.player).length - objectiveKeys(a.player).length || b.player.score - a.player.score);
    const list = el('div', 'final-results'); ordered.forEach(({ player, index }) => add(list, resultRow(player, index, winners.includes(index)))); add(view, list);
    add(view, btn('回到开始页面', 'secondary summary-cta', () => { menuVisible = true; resetPrivate(); render(); })); return view;
  }
  function renderGame() {
    const state = game.state;
    if (seenHandoff !== state.handoffSeq) { resetPrivate(); seenHandoff = state.handoffSeq; }
    const layout = el('div', 'game-grid'); layout.id = 'main-layout';
    const center = el('div', 'center-column');
    const phaseNames = {DRAFT:'轮抽阶段', PLAY:'出牌阶段', ROUND_END:'轮末结算', GAME_OVER:'最终结算'};
    add(center, el('div', 'round-stage-title', 'Round ' + state.round + ' · ' + phaseNames[state.phase]), epochBanner());
    const stage = el('section', 'game-center'); stage.id = 'game-center';
    if (state.phase === 'ROUND_END') add(stage, roundEndView());
    else if (state.phase === 'GAME_OVER') add(stage, gameOverView());
    else if (!revealed) add(stage, handoff());
    else if (state.phase === 'DRAFT') add(stage, draftView());
    else add(stage, playView());
    add(center, stage, handView());
    add(layout, publicPlayers(), center, publicInformation()); return layout;
  }
  function render() {
    if (baseObserver) baseObserver.disconnect(); baseObserver = null; baseFitNodes = null;
    const menuMode = menuVisible || !game; const header = document.getElementById('game-status');
    if (header) {
      header.replaceChildren(); header.hidden = menuMode;
      if (!menuMode) {
        const s = game.state; const epoch = SG.EPOCHS[s.epoch];
        const epochBadge = el('span', 'epoch-badge', epoch.name + ' · ' + s.epochRound + '/2'); epochBadge.title = epoch.desc;
        add(header, el('span', 'status-badge', 'Round ' + s.round), el('span', 'status-badge', '牌库 ' + s.deck.length), epochBadge, el('span', 'status-badge', '先手 ' + playerName(s.firstPlayer)));
      }
    }
    root.className = menuMode ? 'app menu-mode' : 'app playing-mode';
    root.replaceChildren(menuMode ? menu() : renderGame());
    if (!menuMode) observeBaseFit();
  }

  function ruleSection(title, paragraphs, rows, headers) {
    const section = el('details', 'rule-section'); add(section, el('summary', '', title)); const content = el('div', 'rule-content');
    (paragraphs || []).forEach(text => add(content, el('p', '', text)));
    if (rows) {
      const table = el('table', 'rule-table');
      if (headers) { const head = el('thead'); const row = el('tr'); headers.forEach(text => add(row, el('th', '', text))); add(table, add(head, row)); }
      const body = el('tbody'); rows.forEach(values => { const row = el('tr'); values.forEach(text => add(row, el('td', '', text))); add(body, row); }); add(table, body); add(content, table);
    }
    return add(section, content);
  }
  function showHelp() {
    const body = el('div');
    add(body, el('p', 'small muted', '规则版 ' + RULE_VERSION + ' · 卡图沿用现有实物。陨石旧英文印名Meteorite，本程序内部名称Asteroid；同指一类资源。'));
    add(body, ruleSection('Turn、Round与私密轮抽', [
      'Round＝轮初准备＋轮抽＋所有玩家陆续行动，直到所有人Pass。Epoch持续两个Round。先手每轮顺时针轮换。',
      '轮抽每人7张，Time Fold为6张。每人独立包选1张，所有人锁定后统一传包；奇数Round向左，偶数向右。单屏以私密交接依次锁定选择，逻辑上是同一步同时传包。底部可以查看全部已有手牌作参考；准备牌与保留手牌不参与传包。',
      '每Turn开始先决定Gemini，再依次做最多两个Action。第一行动抽到的牌可用于第二行动。每Action只打一个组合或一个事件，费用与效果全部结算完才开始下一行动。',
      '结束Turn保留手牌，本轮之后还能行动；至少做过一个Action才能结束Turn。Pass退出本Round，并处理剩余手牌。第二行动后仍可选择两者。空手在即时效果全部完成后自动Pass。'
    ]));
    add(body, ruleSection('五种组合：配方、基础分与控制价值', ['材料离手后不留作实体组合，只记录数量。星云的递增得分依据建立前当前控制数量，包括偷取或转换后的数量。'], [
      ['星座', '3星星', '6', '6', '无额外效果'], ['流星许愿', '3流星', '3', '3', '三选一：抽2张／额外4分／愿力+1'],
      ['登月', '1火箭＋1太空人', '4', '4', '抽1张'], ['星云', '2星云', '3＋2×原数量', '3', '只正常支付2星云时递增计分'],
      ['陨石打击', '1陨石＋1星星', '0', '0', '摧毁对手，或转换自己一个组合；新记录的打击也可转换']
    ], ['组合', '配方', '基础分', '控制值', '效果']));
    add(body, ruleSection('偷取、摧毁与转换', [
      '合法目标的当前数量至少为1。摧毁：对手数量−1，并扣固定控制值；无人获得这笔分。偷取：对手数量−1、自己同类+1，双方按同一固定控制值扣分与加分，成功偷取累计+1。',
      '转换：自己旧类−1并扣旧控制值，另一类型+1并加新控制值；不付新配方，不触发新组合效果或打出奖励，不计成功偷取。星云转换与偷取都只得3分。',
      '以前获得的奖励与星云高额基础分不会被追回。偷来或转换的组合可解锁基地。戴森球只保护所属玩家的星座，其他组合仍可被攻击；可以转换自己的受保护星座。'
    ]));
    add(body, ruleSection('六种事件：先选效果与目标，再付费', [], [
      ['星雨', '无额外费', '抽2张。'], ['黑洞', '无额外费', '弃掉其余全部手牌，X含临时牌与事件但不含所打黑洞；得X分，抽X+2张。熵增时只把分数变为2X。'],
      ['流星雨', '1流星＋1其他任意牌', '按一次流星许愿记录数量、得基础3分并选择效果；触发已解锁许愿机与星光Epoch奖励。'],
      ['星辰闪耀', '两种效果都付1星星', '得1组星座与6分，或按当前星座数量抽牌。获得星座不算正常打组合，不触发星光奖励。'],
      ['摘星揽月', '无额外费', '抽1张，或每3组登月抽1张，向下取整。'], ['小行星带', '抽1张无额外费；偷取另付1陨石＋1其他任意牌', '选择抽牌，或偷取一个合法组合。']
    ], ['事件', '额外费用', '效果']));
    add(body, ruleSection('永久基地与愿力', ['基地首次达标立即、永久解锁，数量下降也不失去。打出奖励只看Action开始前是否已解锁；新解锁赠牌立即拿到，打出奖励从后续Action生效。'], [
      ['防御网', '3打击', '后续轮初得临时陨石；正常打打击额外4分。'], ['发射场', '5登月', '解锁立即得临时摘星揽月；后续偶数Round轮初再得1张。'],
      ['许愿机', '4许愿', '正常许愿或流星雨额外6分，基础与控制值仍3。'], ['戴森球', '5星座', '星座不能被对手摧毁/偷取；每Round轮末每星座+3分，解锁当轮也结算。'],
      ['物质工厂', '4星云', '后续轮初每3组当前星云抽1张，向下取整。'], ['愿力', '2／6／12', '2：后续轮初抽1张；6：再得临时流星雨；12及以上：轮末飞升条件。收益累计，达标时不补发轮初牌。']
    ], ['能力', '门槛', '效果']));
    add(body, ruleSection('五个Epoch与Time Fold', [], [
      ['大发现', '轮抽完成后，每人按先手顺序额外抽2张。'], ['星光璀璨', '正常打出组合或结算流星雨许愿，额外2分；偷取、转换与星辰闪耀获得星座不触发。'],
      ['双子相位', '每Turn开始，正偶数手牌可选抽1张；每Turn检查一次、每人每Round最多5次。临时牌计入手牌。'],
      ['时空折叠', '两轮都轮抽6张。第一轮Pass保留常规手牌、不计弃牌分；第二轮Pass弃掉常规牌、不计弃牌分。临时牌始终归还。'],
      ['熵增', '每人轮初得临时黑洞；所有黑洞弃牌得分翻倍，抽牌数量不变。']
    ], ['Epoch', '效果']));
    add(body, ruleSection('牌区、牌库耗尽与轮末胜利', [
      '常规资源使用或弃置进入资源弃牌堆。常规事件只要离手，就进入本轮事件区，仅Round结束清理时回归。临时牌使用或弃置立即归还，绝不进入上述牌区；普通Pass只为常规牌每张给1分。',
      '抽牌堆耗尽只重洗资源弃牌堆；两者都空就尽量抽到可用数量，不欠牌。轮抽不足时每人领相同的最大包，余牌留抽牌堆。',
      '所有人Pass后：先结算戴森球等轮末能力，再以当前计数/分数检查4张公开契约及愿力飞升。无人达标则清理牌区，按Time Fold保留合法手牌，轮换先手，推进Round与Epoch。',
      '游戏只在轮末判胜。比较达成的4张选定契约数＋愿力飞升（算1项），再比总分，仍相同则并列获胜。偷取次数与已解锁基地永久记录，其余数量按轮末当前值检查。'
    ]));
    add(body, ruleSection('六项契约（每局随机公开四项）', [], Object.entries(contractDescriptions).map(([key, description]) => [defName(SG.CONTRACTS, key, key), description]), ['契约', '达标条件']));
    openModal('规则速查', body, [btn('知道了', 'primary', closeModal)]);
  }
  function exportSave() {
    if (!game) return;
    const blob = new Blob([game.export()], { type: 'application/json' }); const url = URL.createObjectURL(blob);
    const link = el('a'); link.href = url; link.download = 'Stargazing-Round-' + game.state.round + '-' + RULE_VERSION + '.json';
    document.body.appendChild(link); link.click(); link.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function importSave(event) {
    const file = event.target.files && event.target.files[0]; event.target.value = '';
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { notify('没有导入：存档超过2MB，请选择这份游戏导出的JSON文件。'); return; }
    try {
      const incoming = new SG.Engine({ saved: JSON.parse(await file.text()) });
      const accept = () => { attachGame(incoming); saveGame(); notify('存档已验证并导入，请按私密交接继续。'); };
      if (game || readSave()) confirm('导入已验证的存档', '导入后会切换至这场对局并替换本地自动存档。', incoming.state.players.length + '人 · Round ' + incoming.state.round, accept, '导入并继续');
      else accept();
    } catch (error) { notify('没有导入：' + (error.message || '存档无法通过验证')); }
  }

  document.getElementById('modal-close').addEventListener('click', closeModal);
  dialog.addEventListener('cancel', clearModal);
  dialog.addEventListener('close', () => { if (!dialog.open) clearModal(); });
  document.getElementById('help-btn').addEventListener('click', () => { if (SG) showHelp(); });
  document.getElementById('home-link').addEventListener('click', event => { event.preventDefault(); menuVisible = true; resetPrivate(); render(); });
  document.getElementById('import-btn').addEventListener('click', () => importInput.click());
  exportButton.addEventListener('click', exportSave);
  importInput.addEventListener('change', importSave);
  window.addEventListener('resize', updateBaseFit);
  if (!SG) {
    root.replaceChildren(add(el('section', 'panel setup'), el('h2', '', '游戏文件未完整加载'), el('p', 'muted', '请把index.html、styles.css、app.js、engine.js与assets文件夹放在一起，然后重新打开index.html。')));
  } else render();
}());
