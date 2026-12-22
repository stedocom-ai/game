/* Shared tabletop components. In an online room the browser only has a seat view. */
(function () {
  'use strict';
  const link=window.StarLink;
  const hosted=location.protocol==='https:'||location.protocol==='http:';
  const online=hosted&&!new URLSearchParams(location.search).has('local');
  let room=null;
  const focusSeat=()=>online?room.seat:game.state.currentPlayer;
  const SAVE_KEY = 'stargazing.market.2026-12-04';
  const SOUND_KEY = 'stargazing.fx.sound';
  const RULE_VERSION = '2026-12-17 · Orbit 9';
  const FX = window.SGEffects, Stories = window.SGStories;
  let pendingReport = null;
  let previousView = '';
  const root = document.getElementById('app');
  const dialog = document.getElementById('modal');
  const modalBody = document.getElementById('modal-body');
  const modalFooter = document.getElementById('modal-footer');
  const saveStatus = document.getElementById('save-status');
  const exportButton = document.getElementById('export-btn');
  const importInput = document.getElementById('import-file');
  const soundButton = document.getElementById('fx-sound-btn');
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
    CelestialHarvest: ['摘星揽月', 'Celestial Harvest', 'assets/image_5.png', '抽1张，或每4组登月抽1张，向上取整，最多4张'],
    AsteroidBelt: ['小行星带', 'Asteroid Belt', 'assets/image_4.png', '抽1张，或付费偷取组合']
  };
  const contractDescriptions = {
    Starlight: '总分至少250分。', Orbital: '解锁全部5座基地，并达到160分。',
    Fleet: '拥有至少13组登月计划，并达到180分。', Gravity: '累计成功偷取至少6次，并达到80分。',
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
  const setupNames = ['', '', '', ''];
  let draftChoice = null;
  let storageProblemShown = false;
  let toastTimer = null;
  let marketChoiceAuthorized = null;
  let lastStory = null;
  let libraryTab = 'features';
  let resumeTheatre=null;
  let soundEnabled = readSoundPreference();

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
  function marketSnapshot() {
    return game && typeof game.marketView === 'function' ? game.marketView() : {offers:[], players:[]};
  }
  function currentMarketChoice() {
    return game && typeof game.marketChoice === 'function' ? game.marketChoice() : null;
  }
  function marketChoiceKey(choice) {
    return choice ? [game.state.handoffSeq, choice.kind, choice.player, choice.title, choice.options.map(option => option.id).join(',')].join('|') : '';
  }
  function regularResource(card) { return !card.temporary && ['Star','Meteor','Rocket','Astronaut','Nebula','Asteroid'].includes(card.key); }
  function cardName(card) { return (card.temporary ? '临时' : '') + defName(SG.CARDS, card.key, (fallbackCards[card.key] || [card.key])[0]); }
  function marketDef(key, kind) { return definition(kind === 'task' ? SG.MARKET_TASKS : SG.MARKET_GOODS, key); }
  function marketIcon(key, kind) {
    return ({Shield:'⛨',Locker:'▣',EventOrder:'✉',NebulaKit:'❋',DualStrike:'⌖',WishAmp:'☄',LunarDock:'↟'})[key] || (kind === 'task' ? '⚑' : '◇');
  }
  function marketExpiry(expires) { return expires === null || expires === undefined ? '可跨轮持有' : '有效至第 ' + expires + ' 轮末'; }
  function marketRewardText(reward) { return String(reward || '').replace(/[。；，\s]+$/, '') + '；另有一次主牌3选1。'; }
  function readSoundPreference() {
    try { return window.localStorage.getItem(SOUND_KEY) !== 'off'; }
    catch (_) { return true; }
  }
  function renderSoundPreference() {
    if (!soundButton) return;
    soundButton.textContent = '音效：' + (soundEnabled ? '开' : '关');
    soundButton.setAttribute('aria-pressed', String(soundEnabled));
  }
  function toggleSound() {
    soundEnabled = !soundEnabled;
    try { window.localStorage.setItem(SOUND_KEY, soundEnabled ? 'on' : 'off'); } catch (_) {}
    renderSoundPreference();
    if (soundEnabled) {window.SGAsteroidAudio?.warmup();window.NovaSound?.warmup();}
    else FX.mute();
  }
  function present(story, preview=false) {
    if (!story) return;
    try { FX.show(story, {sound:soundEnabled,preview,onDone:preview?showTheatre:null}); }
    catch (err) { console.warn('演出已跳过',err); FX.stop(); notify(story.title+' · '+story.lines.join(' · ')); }
  }
  function publicReport(story) {
    const logs=game.state.logs;
    const lines=story.lines.map((line,i)=>i===0&&line.startsWith(story.title+'  ')?line.slice(story.title.length).trim():line);
    const text=[story.tag,story.title,...lines].join(' · ');
    logs.push({round:game.state.round,text,report:true});
    if(logs.length>500)logs.shift();
    lastStory=story;
  }
  function showReports() {
    const body=el('section','voyage-log');
    const reports=game.state.logs.filter(l=>l.report===true).reverse();
    if (!reports.length) add(body,el('p','muted','本局的组合、事件和交易结果会记录在这里。'));
    reports.forEach(entry=>add(body,add(el('article'),el('b','','第 '+entry.round+' 轮'),el('p','',entry.text))));
    const buttons=[btn('回到对局','primary',closeModal)];
    if(lastStory)buttons.unshift(btn('重播最近一次','secondary',()=>{closeModal();present(lastStory);}));
    openModal('公开战报',body,buttons,true);
  }
  function showTheatre() {
    window.prepareStage?.();if(soundEnabled)window.NovaLibrary?.prefetch?.();
    FX.stop();
    const panel=el('div','theatre nova-library');
    const actions=el('nav','nova-tabs');
    const body=el('div','library-page');
    const choose=tab=>{
      libraryTab=tab;
      window.NovaLibrary?.silence();
      for(const b of actions.children)b.setAttribute('aria-pressed',String(b.dataset.tab===tab));
      body.replaceChildren();
      if(tab==='audio'){
        add(body,window.NovaLibrary.audioPanel(()=>soundEnabled,toggleSound));
      } else {
        const list=tab==='features'?window.NovaLibrary.special():tab==='epochs'?window.NovaLibrary.epochs():window.NovaLibrary.ordinary(FX.examples());
        const grid=el('div','nova-grid '+tab);
        for(const sample of list) {
          const tile=btn('','theatre-item',()=>{
            resumeTheatre={tab:libraryTab,scroll:modalBody.scrollTop,key:sample.exampleId||sample.key};
            closeModal();present(sample,true);
          });
          tile.dataset.example=sample.exampleId||sample.key;
          tile.style.setProperty('--tint',sample.tint||'#ffdb94');
          const badge=el('span','nova-emblem');
          if(sample.scene)window.NovaDirector.poster(badge,sample);
          else if(sample.img||sample.attack?.img){
            const img=el('img');img.src=sample.attack?.img||sample.img;img.alt='';add(badge,img);
          } else badge.textContent=sample.kind==='epoch'?'✧':'◇';
          const info=el('div','nova-label');
          add(tile,badge,add(info,el('small','',sample.category||sample.tag),el('strong','',sample.label||sample.title)),el('span','nova-arrow','▶'));
          add(grid,tile);
        }
        add(body,grid);
      }
      modalBody.scrollTop=0;
    };
    for(const [id,title] of [['features','高光特写'],['ordinary','组合与事件'],['epochs','五大纪元'],['audio','音效与音量']]){
      const button=btn(title,'quiet',()=>choose(id));button.dataset.tab=id;add(actions,button);
    }
    add(panel,actions,body);choose(libraryTab);
    openModal('演出预览',panel,[el('span','muted nova-foot','试播不影响对局和存档，按 Esc 可跳过。'),btn('返回','primary',closeModal)],true);
    if(resumeTheatre?.tab===libraryTab){
      const t=resumeTheatre;
      modalBody.scrollTop=t.scroll;
      panel.querySelector('[data-example="'+t.key+'"]')?.focus({preventScroll:true});
    }
    resumeTheatre=null;
  }
  function notify(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message; toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { toast.hidden = true; }, 4200);
  }
  function readSave() { try { return window.localStorage.getItem(SAVE_KEY); } catch (_) { return null; } }
  function saveGame() {
    if (!game||online) return;
    try {
      window.localStorage.setItem(SAVE_KEY, game.export());
      saveStatus.textContent = '已自动保存 · 本机浏览器';
    } catch (_) {
      saveStatus.textContent = '自动保存不可用 · 可手动导出';
      if (!storageProblemShown) { notify('当前浏览器不能保存本地存档，对局仍可继续；可使用“导出存档”。'); storageProblemShown = true; }
    }
  }
  function resetPrivate() { revealed = false; selected = new Set(); draftChoice = null; marketChoiceAuthorized = null; }
  function attachGame(next) {
    FX.stop();pendingReport=null;lastStory=null;previousView='';
    game=next;menuVisible=false;seenHandoff=next.state.handoffSeq;resetPrivate();
    exportButton.disabled=false;render();
  }
  function command(callback, payload={}) {
    if (online) {
      if(!link.busy)callback();
      return;
    }
    if (!game) return;
    const raw=game.state, before=Stories.snapshot(game),previousChoice=currentMarketChoice();
    const authorized=previousChoice ? marketChoiceAuthorized===marketChoiceKey(previousChoice) : revealed;
    const viewer=previousChoice?previousChoice.player:raw.currentPlayer;
    const choiceKey=marketChoiceKey(previousChoice),seq=raw.handoffSeq;
    if(payload?.cards) payload={...payload,paidRegular:raw.players[raw.currentPlayer].hand.filter(c=>!c.temporary&&payload.cards.includes(c.id)).length};
    try {callback();} catch(error){notify(error.message||'这个操作目前不可用。');render();return;}
    FX.stop();selected=new Set();draftChoice=null;
    const s=game.state,choice=currentMarketChoice(),nextKey=marketChoiceKey(choice);
    const transition=s.handoffSeq!==seq||nextKey!==choiceKey;
    if(transition){
      resetPrivate();closeModal();
      // Continue without another privacy screen only for the same verified viewer.
      const owner=choice?choice.player:s.currentPlayer;
      if(authorized&&viewer===owner&&before.phase==='PLAY'&&s.phase==='PLAY'&&choice?.kind!=='shield'&&previousChoice?.kind!=='shield'){
        if(choice)marketChoiceAuthorized=nextKey;
        else revealed=true;
      }
    }
    seenHandoff=s.handoffSeq;
    let story=null;
    try {
      story=Stories.report(before,Stories.snapshot(game),payload||{},pendingReport);
      if(story)publicReport(story);
    } catch(error){console.warn('跳过本次战报',error);}
    // Keep only public deltas across a reload mid-defense, never private cards.
    if(s.pendingAction?.recordAsteroid){
      const actor=s.pendingAction.actor,at=s.players[actor],was=before.players[actor];
      s.pendingAction.stageReceipt={scored:at.score-was.score,unlocked:at.bases.Defense&&!was.bases.Defense};
    }
    pendingReport=s.pendingAction?{before,payload}:null;
    saveGame();render();
    if(soundEnabled&&!story&&before.phase==='DRAFT'&&s.phase==='DRAFT')window.NovaLibrary?.tap('Pick');
    if(transition) window.scrollTo({top:0,behavior:'auto'});
    present(story);
    if (before.phase==='PLAY' && s.phase==='PLAY' && before.actor!==s.currentPlayer) notifyTurn(story);
  }
  function notifyTurn(story) {
    if (!soundEnabled) return;
    // Leave space for the purchase stamp or an automatic Pass after a play.
    const delay = !story || story.kind==='pass' ? 0 : story.kind==='market' ? .55 :
      story.kind==='asteroid' ? 1.83 : story.achievement ? 1.1 : .36;
    window.NovaLibrary?.tap('Turn',delay);
  }
  function openModal(title, body, buttons, reference) {
    dialog.classList.toggle('reference-dialog', !!reference);
    document.getElementById('modal-title').textContent = title;
    modalBody.replaceChildren(body); modalBody.scrollTop = 0; modalFooter.replaceChildren(...(buttons || []));
    if (!dialog.open) dialog.showModal();
  }
  function clearModal() {
    window.NovaLibrary?.silence();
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
    try {
      attachGame(new SG.Engine({ count, names }));
      const opening = Stories.epoch(Stories.snapshot(game));
      publicReport(opening); saveGame(); render(); present(opening);
    }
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
    add(copy, el('span', 'eyebrow', 'STARGAZING'), el('h1', '', '仰望星空'));
    add(copy, el('p', '', '轮抽手牌，建造星际基站。在星港抢先交易，或把最后一次行动留给愿望。'));
    const features = el('div', 'menu-features'); 
    ['3–4 人', '完全离线', '私密交接', '星港集市'].forEach(text => add(features, el('span', 'badge', text)));
    add(copy, features, add(el('div','nova-opening'),btn('演出预览','secondary theatre-open',()=>{libraryTab='features';showTheatre();}),btn('音效与音量','quiet nova-listen',()=>{libraryTab='audio';showTheatre();})));
    const setup = el('section', 'setup panel');
    add(setup, el('h2', '', '召集探索者' ), el('p', 'muted small', '共用一台设备，轮到自己再查看手牌。'));
    const picker = el('div', 'count-picker');
    [3, 4].forEach(count => add(picker, btn(count + ' 人对局', count === setupCount ? 'selected' : '', () => { setupCount = count; menuVisible = true; render(); })));
    add(setup, picker);
    const nameGrid = el('div', 'name-grid');  const inputs = [];
    for (let i = 0; i < setupCount; i++) {
      const field = el('div', 'field'); const label = el('label', '', '探索者 ' + (i + 1));
      const input = el('input'); input.type = 'text'; input.id = 'player-name-' + i; input.maxLength = 24;
      input.value = setupNames[i]; input.placeholder = '玩家' + (i+1); input.autocomplete = 'off'; label.htmlFor = input.id;
      input.addEventListener('input', () => { setupNames[i] = input.value; });
      inputs.push(input); add(nameGrid, add(field, label, input));
    }
    add(setup, nameGrid, btn('开始新对局  →', 'primary', () => {
      const names = inputs.map((input, i) => input.value.trim() || (window.SGLang.lang==='en'?'Player ':'玩家') + (i + 1));
      if (readSave()) confirm('开始新对局', '新对局会替换浏览器中的自动存档。', '如果要保留旧对局，可以先继续并导出存档。', () => startNew(setupCount, names), '开始新局');
      else startNew(setupCount, names);
    }));
    const stored = readSave();
    if (stored) {
      const saved = el('div', 'saved-game'); let description = '这台浏览器保存着一场对局。';
      try {
        const parsed = JSON.parse(stored); const state = parsed.state || parsed;
        if (state && Number.isInteger(state.round) && Array.isArray(state.players)) description = '上次对局 · ' + state.players.length + ' 人 · 第 ' + state.round + ' 轮';
      } catch (_) { description = '找到本地存档；继续时将检查其完整性。'; }
      add(saved, el('p', '', description), btn('继续本地存档', 'secondary', resume)); add(setup, saved);
    }
    add(wrapper, copy, setup); return wrapper;
  }
  function playerLabel(tag,name,suffix='') {
    const label=el(tag,'');
    const nick=el('span','',name);
    nick.setAttribute('translate','no');label.append(nick);
    if(suffix)label.append(' · ',el('span','',suffix));
    return label;
  }
  function publicPlayers() {
    const state = game.state; const panel = el('aside', 'players-panel panel');
    const market = marketSnapshot(); const pending = currentMarketChoice();
    add(panel, add(el('div', 'section-title'), el('strong', '', '玩家战况'), el('span', 'muted', '分数 / 组合')));
    const list = el('div', 'players-list');
    state.players.forEach((player, index) => {
      const current = !pending && (state.phase === 'DRAFT' ? online ? index===room.seat : index===state.currentPlayer : state.phase==='PLAY' && index===state.currentPlayer);
      const responding = pending && pending.player === index;
      const item = el('section', 'player-box' + (current ? ' current' : '') + (responding ? ' responding' : '') + (player.passed ? ' passed' : ''));
      item.dataset.playerIndex = String(index);
      add(item, add(el('div', 'player-heading'), playerLabel('strong',player.name,online&&index===room.seat?'你':''), el('b', 'score', player.score)));
      const status = el('div', 'player-status');
      if (online&&!room.players[index]?.online) add(status,el('span','badge disconnected','离线'));
      if (index === state.firstPlayer) add(status, el('span', 'badge first-player-badge', '⚑ 本轮先手'));
      if (responding) add(status, el('span', 'badge market-response-badge', pending.kind === 'shield' ? '等待护航响应' : pending.kind==='dualConvert'?'选择双轨转换':'等待领取奖励'));
      if(online&&state.phase==='DRAFT')add(status,el('span','badge '+(state.draftPicked[index]?'mint':'dim'),state.draftPicked[index]?'已锁定':'选牌中'));
      else if(online&&state.phase==='ROUND_END')add(status,el('span','badge '+(room.nextReady[index]?'mint':'dim'),room.nextReady[index]?'已就绪':'查看结算'));
      else if (player.passed) add(status, el('span', 'badge dim', '已退出本轮'));
      else if (current) add(status, el('span', 'badge mint', state.phase === 'DRAFT' ? '正在选牌' : '正在行动'));
      else if(!responding) add(status, el('span', 'badge dim', '等待'));
      add(item, status);
      const counters = el('div', 'counts-grid');
      comboKeys.forEach(key => {
        const counter = el('div', 'combo-count tag-' + key); counter.title = defName(SG.COMBOS, key, comboShort[key]);
        counter.dataset.comboKey = key;
        add(counter, el('span', '', comboIcons[key] + ' ' + comboShort[key]), el('b', '', player.combos[key])); add(counters, counter);
      });
      add(item, counters, add(el('div', 'player-foot'), el('span', '', '愿力 ' + player.wish + '/' + SG.WISH.ascension), el('span', '', '偷取 ' + player.steals + '次'), el('span', '', '手牌 ' + player.hand.length)));
      const bases = el('div', 'bases-strip');
      baseKeys.forEach(key => { const mark = el('span', 'base-mark' + (player.bases[key] ? ' on' : ''), baseShort[key]); mark.title = (player.bases[key] ? '永久已解锁：' : '尚未解锁：') + defName(SG.BASES, key, baseShort[key]); add(bases, mark); });
      add(item, bases);
      const holding = market.players[index];
      if (holding && (holding.items.length || holding.task || holding.swaps)) {
        const heldNames = holding.items.length>1?'物品 '+holding.items.length:holding.items[0]?.name;
        const summary = btn([heldNames,holding.swaps?'换牌 '+holding.swaps:'',holding.task?holding.task.name+' '+holding.task.progress:''].filter(Boolean).join(' · '), 'player-market-line', () => showMarket(index));
        summary.dataset.marketHoldingPlayer = String(index); add(item, summary);
      }
      add(list, item);
    });
    const log = el('section', 'log-panel');
    add(log,add(el('div','section-title'),el('strong','','对局记录'),btn('战报 ↗','quiet log-open',showReports)));
    const entries = el('div', 'log-list');
    (state.logs || []).slice(-25).reverse().forEach(entry => add(entries, add(el('div', 'log-entry'+(entry.report===true?' public-report':'')), el('span', 'log-round', 'R' + entry.round), el('span', '', entry.text))));
    return add(panel, list, add(log, entries));
  }
  function epochEffect() {
    const state = game.state; const drafting = state.phase === 'DRAFT';
    if (state.epoch === 'Discovery') return drafting ? '轮抽完成后，每人额外抽2张。额外牌不参与传包。' : '轮抽结束，额外补牌已结算。';
    if (state.epoch === 'Brilliance') return '正常建立组合、结算流星雨：额外2分。偷取、转换及星辰闪耀不触发。';
    if (state.epoch === 'Gemini') {
      const player = state.players[state.currentPlayer];
      return '首次行动前和每次行动结算后，手牌为正偶数可抽 1 张，每轮限 3 次。' +
        (state.phase === 'PLAY' ? ' ' + player.name + '已用 ' + player.geminiUses + '/' + SG.GEMINI_LIMIT + '次' + (state.geminiPending ? '，请先决定是否抽牌。' : '。') : '');
    }
    if (state.epoch === 'TimeFold') return '本轮每人轮抽6张。Pass时' + (state.epochRound === 1 ? '保留常规手牌至下轮' : '弃置常规手牌') + '，不获得弃牌分；临时牌始终归还。';
    if (state.epoch === 'Entropy') return '常规黑洞已移至场外。每轮开始获得临时黑洞，弃 X 张得 2X 分，抽 X+2 张。';
    return SG.EPOCHS[state.epoch].desc;
  }
  function epochBanner() {
    const state = game.state; const def = SG.EPOCHS[state.epoch];
    const banner = el('section', 'epoch-banner epoch-' + state.epoch);
    banner.setAttribute('aria-label', '当前纪元及本轮规则');
    add(banner, add(el('div', 'epoch-top'), el('h2', 'epoch-name', def.icon + ' ' + def.name), el('span', 'epoch-position', '纪元第 ' + state.epochRound + ' / 2 轮')),
      el('p', 'epoch-effect', epochEffect()), el('p', 'epoch-next', state.phase === 'GAME_OVER' ? '本局已结束，无需推进纪元。' : state.epochRound === 2 ? (state.phase === 'ROUND_END' ? '下轮更换纪元' : '本轮结束后更换纪元') : '下轮继续本纪元'));
    return banner;
  }
  function referencePlayerPicker(index, callback) {
    const picker = el('div', 'reference-player-picker');
    picker.setAttribute('aria-label', '选择要查看进度的玩家');
    game.state.players.forEach((player, id) => {
      const item = btn(player.name, id === index ? 'active' : '', () => callback(id));
      item.setAttribute('translate','no');item.dataset.referencePlayer = String(id); item.setAttribute('aria-pressed', String(id === index)); add(picker, item);
    });
    return picker;
  }
  function referenceContext() {
    const state = game.state;
    return el('p', 'reference-context', '第 ' + state.round + ' 轮 · ' + SG.EPOCHS[state.epoch].name + '（' + state.epochRound + '/2） · 仅查看公开信息，不消耗行动');
  }
  function contractProgress(key, player) {
    const score = ['score', '总分', player.score, {Starlight:250, Orbital:160, Fleet:180, Gravity:SG.CONTRACTS.Gravity.score, Dream:160, Reception:170}[key]];
    const rows = {
      Starlight: [], Orbital: [['bases', '永久解锁基地', baseKeys.filter(k => player.bases[k]).length, 5]],
      Fleet: [['Lunar', '当前登月计划', player.combos.Lunar, 13]], Gravity: [['steals', '累计成功偷取', player.steals, SG.CONTRACTS.Gravity.steals]],
      Dream: [['Meteor', '当前流星许愿', player.combos.Meteor, 8], ['Star', '当前星座组合', player.combos.Star, 4], ['Nebula', '当前星云成长', player.combos.Nebula, 3]],
      Reception: [['Star', '当前星座组合', player.combos.Star, 8], ['otherCombo', '其他同一类型组合（取最多者）', Math.max(...comboKeys.filter(k => k !== 'Star').map(k => player.combos[k])), 6]]
    };
    return (rows[key] || []).concat([score]);
  }
  function showContracts(index) {
    const state = game.state; const player = state.players[index === undefined ? focusSeat() : index];
    const body = el('div'); add(body, referenceContext(), referencePlayerPicker(player.id, showContracts));
    add(body, el('p', 'small muted', '本局选定以下4项契约。进度不锁定，轮末按当时的状态判胜。'));
    const gallery = el('div', 'contract-gallery');
    state.contracts.forEach(key => {
      const def = SG.CONTRACTS[key]; const card = el('section', 'contract-gallery-card'); card.dataset.contractKey = key;
      const art = el('img','contract-art');
      art.alt = def.en + ' 契约卡'; art.draggable = false; art.dataset.contractKey = key;
      let picture = art;
      if (key === 'Gravity') {
        picture = el('canvas','contract-art');
        picture.width = picture.height = 640;
        picture.style.height = 'auto';
        picture.setAttribute('role','img');
        picture.setAttribute('aria-label',contractDescriptions[key]);
        art.onload = () => {
          const ctx = picture.getContext('2d');
          ctx.translate(320,320);
          window.NovaAwards.drawContract(ctx,art,320);
        };
      }
      art.src = contractImages[key];
      const copy = el('div', 'contract-gallery-copy');
      add(copy, el('h3', '', def.name), el('p', 'contract-en', def.en), el('p', 'contract-req', contractDescriptions[key]));
      const progress = el('div', 'progress-list');
      contractProgress(key, player).forEach(([id, label, current, required]) => {
        const row = el('div', 'progress-row' + (current >= required ? ' met' : ''));
        Object.assign(row.dataset, {progressKey:id, current:String(current), required:String(required)});
        add(progress, add(row, el('span', '', label), el('strong', '', current + ' / ' + required + (current >= required ? ' ✓' : ''))));
      });
      const met = game.objectiveKeys(player).includes(key);
      const settled = ['ROUND_END', 'GAME_OVER'].includes(state.phase);
      add(copy, progress, el('p', 'contract-status' + (met ? ' met' : ''), player.name + (met ? (settled ? '：结算时满足' : '：当前满足，待轮末判定') : (settled ? '：结算时未满足' : '：当前未满足'))));
      add(gallery, add(card, picture, copy));
    });
    add(body, gallery, el('p', 'small muted', '愿力达到13及以上还可满足“愿力飞升”，独立算1个目标。轮末先比较目标数，再比较总分。'));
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
    const state = game.state; const player = state.players[index === undefined ? focusSeat() : index];
    const body = el('div');
    add(body, referenceContext(), referencePlayerPicker(player.id, showBases), el('p', 'small muted', '首次达到门槛，基地永久解锁。数量下降不会失去能力；本行动中新解锁的打出奖励从后续行动生效。'), baseList(player));
    openModal(player.name + ' · 星际基站', body, [btn('返回游戏', 'primary', closeModal)], true);
  }
  function marketOfferDetail(offer) {
    const card = el('article', 'market-detail-card' + (offer.kind === 'task' ? ' market-task-card' : '') + (offer.soldTo !== null ? ' sold' : ''));
    card.dataset.offerId = offer.id;
    add(card, add(el('div', 'market-detail-heading'), el('span', 'market-symbol', marketIcon(offer.key, offer.kind)), el('h3', '', offer.name), el('span', 'market-price', offer.price + '张资源')));
    add(card, el('span', 'market-kind', offer.kind === 'task' ? '流派任务 · 占本次购买机会' : '普通商品'));
    add(card, el('p', 'market-description', offer.desc));
    if (offer.reward) add(card, el('p', 'market-reward-text', '完成奖励：' + marketRewardText(offer.reward)));
    add(card, el('p', 'market-stock-state', offer.soldTo === null ? '在售 · 本张只有一份' : '已售给 ' + playerName(offer.soldTo)));
    return card;
  }
  function marketStrip() {
    if (typeof game.marketView !== 'function') return null;
    const market = marketSnapshot(); const strip = el('section', 'market-strip'); strip.setAttribute('aria-label', '本轮星港集市');
    const open = btn('集市详情', 'quiet', () => showMarket()); open.dataset.openMarket = 'true';
    add(strip, add(el('div', 'market-strip-heading'), el('strong', '', '✦ 星港集市'), el('span', 'market-strip-note', '退出本轮时限购 1 件'), open));
    const offers = el('div', 'market-offer-strip');
    market.offers.forEach(offer => {
      const sold = offer.soldTo !== null;
      const item = btn('', 'market-mini-offer' + (offer.kind === 'task' ? ' task' : '') + (sold ? ' sold' : ''), () => showMarket());
      Object.assign(item.dataset, {offerId:offer.id, offerKind:offer.kind, soldTo:sold ? String(offer.soldTo) : ''});
      add(item, el('span', 'market-mini-name', marketIcon(offer.key, offer.kind) + ' ' + offer.name), el('span', 'market-mini-price', offer.price + '张常规资源'), el('span', 'market-mini-stock', sold ? '已售 · ' + playerName(offer.soldTo) : offer.kind === 'task' ? '任务在售' : '商品在售'));
      add(offers, item);
    });
    if (!market.offers.length) add(offers, el('p', 'muted small', '当前没有可展示的市场牌。持有中的实体牌不会被抽回补货。'));
    return add(strip, offers);
  }
  function showMarket(index) {
    const market = marketSnapshot(); const state = game.state;
    const id = index === undefined ? focusSeat() : index; const player = state.players[id];
    const holding = market.players[id] || {items:[],task:null,swaps:0};
    const body = el('div', 'market-reference'); 
    add(body, referenceContext(), el('p', 'market-context', '3人每轮最多亮2件普通商品＋1任务；4人亮3件＋1任务。同款实体可以同时出现。买走的牌离开可抽库存，使用或到期后才归还。'));
    const offers = el('div', 'market-detail-grid'); market.offers.forEach(offer => add(offers, marketOfferDetail(offer)));
    add(body, el('h3', 'market-section-title', '本轮货位'), offers);
    if (!market.offers.length) add(body, el('p', 'muted small', '本轮暂无货位。'));
    add(body, el('h3', 'market-section-title', '公开持有与任务'), referencePlayerPicker(id, showMarket));
    const inventory = el('section', 'market-inventory');
    add(inventory, el('strong', '', player.name + ' 的物品区'));
    if (!holding.items.length) add(inventory, el('p', 'muted small', '目前没有持有的商品或一次性奖权。'));
    holding.items.forEach((item, i) => {
      const row = el('div', 'market-inventory-item'); row.dataset.heldItemKey = item.key; row.dataset.heldItemIndex = String(i);
      add(row, el('strong', '', marketIcon(item.key, 'good') + ' ' + item.name), el('span', 'market-expiry', marketExpiry(item.expires)), el('p', '', item.desc)); add(inventory, row);
    });
    if (holding.swaps) add(inventory, el('p', 'market-swap-note', '定向换牌还可使用 ' + holding.swaps + ' 次；轮到自己时，可用常规资源换临时星星、流星、火箭或太空人，不消耗行动。'));
    if (holding.task) {
      const task = holding.task; const box = el('div', 'market-held-task');
      add(box, el('h3', '', '⚑ ' + task.name), el('p', 'market-task-progress', '进度：' + task.progress), el('p', '', task.condition), el('p', 'market-expiry', '第 ' + task.starts + ' 轮生效 · 至第 ' + task.expires + ' 轮末'), el('p', '', '奖励：' + marketRewardText(task.reward || marketDef(task.key, 'task').reward || '以任务说明为准'))); add(inventory, box);
    } else add(inventory, el('p', 'muted small', '未持有进行中的流派任务。每人最多同时一张。'));
    add(body, inventory);
    const catalogue = el('details', 'rule-section market-catalogue'); add(catalogue, el('summary', '', '全部15张市场牌 · 商品与任务规则'));
    const list = el('div', 'rule-content');
    Object.entries(SG.MARKET_GOODS || {}).forEach(([key, def]) => add(list, el('p', '', def.name + ' ×' + def.count + ' · ' + def.price + '张常规资源。' + def.desc)));
    Object.entries(SG.MARKET_TASKS || {}).forEach(([key, def]) => add(list, el('p', '', '任务「' + def.name + '」 · ' + def.price + '张常规资源。' + def.condition + ' 奖励：' + marketRewardText(def.reward))));
    add(body, add(catalogue, list));
    openModal('星港集市 · 公开查看', body, [btn('返回游戏', 'primary', closeModal)], true);
  }
  function dualConversionView(view,choice) {
    const player=game.state.players[choice.player], count=player.combos;
    const options=choice.options.filter(o=>o.from), skip=choice.options.find(o=>o.id==='skip');
    const commit=id=>command(()=>game.resolveMarketChoice(id),{id});
    const panel=el('section','decision-row');
    const choose=(from=null)=>{
      const grid=el('div','choice-grid'), actions=el('div','market-choice-options');
      if(from){
        for(const {id,to} of options.filter(o=>o.from===from)){
          const {net}=SG.conversionPoints(player,from,to);
          add(grid,choiceButton(SG.COMBOS[to].name,count[to]+' → '+(count[to]+1)+' 组 · 转换净分 '+signed(net)+' 分',
            ()=>commit(id),{choiceTo:to,marketChoiceId:id}));
        }
        add(actions,btn('上一步','secondary',()=>choose()));
      }else{
        for(const key of new Set(options.map(o=>o.from))){
          add(grid,choiceButton(SG.COMBOS[key].name,count[key]+' → '+(count[key]-1)+' 组 · '+signed(-SG.COMBOS[key].control)+' 分',
            ()=>choose(key),{choiceFrom:key}));
        }
      }
      const skipButton=btn(skip.label,'secondary',()=>commit(skip.id));
      skipButton.dataset.marketChoiceId=skip.id;
      add(actions,skipButton);
      panel.replaceChildren(el('h3','decision-name',from?'将'+SG.COMBOS[from].name+'转换为…':'转换 · 选择旧组合'),grid,
        el('p','turn-note',from?'点选新类型立即转换。只结算控制值，不触发新组合效果。':'可转换刚建立的陨石打击，不额外消耗行动。'),actions);
    };
    choose();
    return add(view,panel);
  }
  function marketChoiceView(choice) {
    const token = marketChoiceKey(choice); const view = el('div', 'market-choice-view');
    const labels = {shield:'护航响应',event:'领取临时事件',reward:'领取任务奖励',dualConvert:'双轨打击'};
    if (marketChoiceAuthorized !== token) {
      const locked = el('div', 'handoff market-identity');
      add(locked, el('div', 'handoff-symbol', choice.kind === 'shield' ? '⛨' : '✦'), el('span', 'eyebrow', labels[choice.kind]), el('h2', '', '请交给 ' + playerName(choice.player)), el('p', '', choice.kind==='shield'?'你的组合正受到影响，请决定是否使用信标。':choice.kind==='dualConvert'?choice.desc:'只有你能查看备选奖励和自己的手牌。'));
      const reveal = btn(choice.kind==='shield'?'查看攻防选择':choice.kind==='dualConvert'?'选择双轨转换':'查看奖励', 'primary', () => { marketChoiceAuthorized = token; render(); });
      reveal.dataset.marketChoiceReveal = 'true'; add(view, add(locked, reveal)); return view;
    }
    add(view, add(el('div', 'stage-header'), el('h2', '', playerName(choice.player) + ' · ' + choice.title)), el('p', 'market-choice-description', choice.desc));
    if(choice.kind==='dualConvert')return dualConversionView(view,choice);
    const options = el('div', 'market-choice-options');
    const threatened = choice.kind === 'shield' ? game.state.pendingAction?.defense.target : null;
    choice.options.forEach(option => {
      const commit = () => command(() => game.resolveMarketChoice(option.id), {id:option.id});
      let item; const key = option.cardKey || (choice.kind === 'event' ? option.id : null);
      if (key && definition(SG.CARDS, key).name) {
        item = cardButton({id:'choice-' + option.id,key,temporary:choice.kind === 'event'}, false, commit, false);
        item.dataset.cardZone = 'market-choice';
      } else {
        item = btn('', 'market-decision', commit);
        let detail = option.desc;
        if(threatened){
          const n=game.state.players[choice.player].combos[threatened.type], def=SG.COMBOS[threatened.type];
          const protect=option.id==='use';
          detail=def.name+'  '+n+' → '+(protect?n:n-1)+' 组 · '+(protect?'保留分数，消耗 1 张信标':def.control?'扣 '+def.control+' 分，保留信标':'分数不变，保留信标');
        }
        add(item, el('span', 'choice-icon', choice.kind === 'shield' ? '⛨' : '✦'), el('strong', '', option.label), detail ? el('span', 'choice-desc', detail) : null);
      }
      item.dataset.marketChoiceId = String(option.id); add(options, item);
    });
    add(view, options, el('p', 'turn-note', choice.kind==='shield'?'选择后立即结算，不消耗行动。':'选 1 张加入手牌，不占用行动。')); return view;
  }
  function publicInformation() {
    const state = game.state; const stack = el('aside', 'info-stack panel');
    const player = state.players[focusSeat()];
    const contracts = el('section', 'info-panel contracts-panel');
    const entry = btn('', 'contract-open', () => showContracts()); entry.dataset.openContracts = 'true';
    add(entry, el('strong', 'entry-title', '胜利契约 · 4项  ↗'), el('span', 'entry-note', '点击查看卡图、条件与各玩家进度'));
    const names = el('div', 'contract-summary');
    state.contracts.forEach(key => {
      const satisfied = state.players.filter(p=>game.objectiveKeys(p).includes(key)).map(p => p.name);
      const name = el('span', 'contract-summary-chip' + (satisfied.length ? ' met' : ''), SG.CONTRACTS[key].name);
      name.title = satisfied.length ? '当前满足：' + satisfied.join('、') + '；待轮末判定' : contractDescriptions[key]; add(names, name);
    });
    add(contracts, entry, names);
    const bases = el('section', 'info-panel bases-panel');
    const baseEntry = btn(player.name + ' · 星际基站', 'base-heading', () => showBases());
    baseEntry.dataset.openBases = 'true';
    baseEntry.title = '点击查看全部基地效果';
    add(bases, add(el('h3', 'section-title'), baseEntry),
      add(el('div', 'base-slot'), add(el('div', 'base-full'), baseList(player))));
    const wish = el('section', 'wish-panel wish-section');
    add(wish, el('strong', 'wish-heading', '✨ ' + player.name + ' · 愿力 Lv.' + player.wish));
    const bar = el('div', 'wish-bar-bg'); const fill = el('div', 'wish-bar-fill'); fill.style.width = Math.min(100, player.wish / SG.WISH.ascension * 100) + '%';
    bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-label', '愿力'); bar.setAttribute('aria-valuenow', String(Math.min(player.wish, SG.WISH.ascension))); bar.setAttribute('aria-valuemax', String(SG.WISH.ascension));
    add(wish, add(bar, fill));
    const legend = el('div', 'wish-legend');
    [[SG.WISH.draw,'抽牌'],[SG.WISH.shower,'流星雨'],[SG.WISH.echo,'回响'],[SG.WISH.ascension,'飞升']].forEach(([level,label]) => add(legend, el('span', player.wish >= level ? 'active' : '', 'Lv.' + level + ' ' + label)));
    add(wish, legend);
    if (player.wish >= SG.WISH.echo) {
      add(wish,el('div','wish-progress'+(SG.echoDue(player)?' ready':''),
        SG.echoDue(player)?'回响 1/2 · 下次许愿可多选一个效果':'回响 0/2 · 再许愿两次触发'));
    }
    add(wish, el('p', 'wish-desc', 'Lv.2 每轮初抽 1 张。Lv.4 立即及后续轮初各得 1 张临时流星雨。Lv.5 后每许愿 2 次可再抽 2 张或加分，含流星雨，跨轮累计。Lv.13 轮末飞升。'), el('p', 'zone-warning', '事件区 ' + state.eventZone.length + ' · 资源弃牌 ' + state.discard.length + '。事件只在轮末洗回，临时牌离手归还。'));
    return add(stack, contracts, bases, wish);
  }
  function cardButton(card, chosen, callback, disabled) {
    const fallback = fallbackCards[card.key] || [card.key, card.key, '', ''];
    const def = definition(SG.CARDS, card.key);
    const cardNode = btn('', 'card' + (chosen ? ' selected' : '') + (card.temporary ? ' temporary' : ''), callback, disabled);
    cardNode.dataset.cardKey=card.key; cardNode.dataset.event=String(!!def.event);
    cardNode.dataset.cardId = String(card.id); cardNode.setAttribute('aria-pressed', String(!!chosen));
    cardNode.title = (card.temporary ? '临时 · ' : '') + (def.name || fallback[0]) + ' / ' + (def.en || fallback[1]) + '\n' + (def.desc || fallback[3]);
    cardNode.setAttribute('aria-label', (card.temporary ? '临时' : '') + (def.name || fallback[0]) + (chosen ? '，已选择' : ''));
    if(card.key==='Asteroid')cardNode.title='陨石 / Asteroid · 与星星组成陨石打击，可摧毁或转换组合。';
    const picture = el('img', 'card-art'); picture.src = def.img || fallback[2]; picture.alt = ''; picture.draggable = false;
    picture.addEventListener('error', () => { picture.removeAttribute('src'); picture.alt = def.name || fallback[0]; }, { once: true });
    const text = el('div', 'card-copy'); 
    add(text, el('span', 'card-name', def.name || fallback[0]), el('span', 'card-en', def.en || fallback[1]), el('span', 'card-desc', card.key==='Asteroid'?'陨石 + 星星 → 摧毁或转换组合':def.desc || fallback[3]));
    if (card.temporary) add(text, el('span', 'token-label', '临时 · 离手即归还'));
    return add(cardNode, picture, text);
  }
  function focusCard(id) {
    const target = Array.from(root.querySelectorAll('[data-card-id]')).find(item => item.dataset.cardId === String(id));
    if (target) target.focus({ preventScroll: true });
  }
  function rewardHand(choice){
    const p=game.state.players[choice.player],region=el('section','player-area reward-hand');region.id='player-area';
    add(region,add(el('div','hand-heading'),el('strong','','已有手牌 · '+p.hand.length+' 张'),el('span','small muted','仅供选择参考')));
    const list=el('div','card-container draft-owned-hand');list.id='hand-container';
    for(const card of p.hand){
      const tile=cardButton(card,false,null,true);tile.dataset.cardZone='hand';tile.classList.add('reference-card');add(list,tile);
    }
    return add(region,list);
  }
  function handoff() {
    const state = game.state; const wrapper = el('div', 'handoff');
    add(wrapper, el('div', 'handoff-symbol', '✦'), el('span', 'eyebrow', state.phase === 'DRAFT' ? 'PRIVATE DRAFT' : 'PRIVATE TURN'), el('h2', '', '请交给 ' + playerName(state.currentPlayer)));
    const phaseText = state.phase === 'DRAFT' ? playerName(state.currentPlayer) + ' 留下 1 张，其余传给 ' + playerName(SG.draftRecipient(state,state.currentPlayer)) + '。' : state.actionsUsed===2 ? '你已用完两次行动。请选择留牌或退出本轮。' :
      state.actionsUsed===1 ? '你还可以行动 1 次，也可以留牌或退出本轮。' : '你最多可以行动两次，退出本轮时可在星港交易。';
    add(wrapper, el('p', '', phaseText), el('p', 'small handoff-round', '第 ' + state.round + ' 轮 · ' + SG.EPOCHS[state.epoch].name + ' · 纪元第 ' + state.epochRound + '/2轮'), btn('查看'+(state.phase==='DRAFT'?'牌包':'手牌')+'  →', 'primary', () => { revealed = true; render(); }), el('div', 'privacy-note', '手牌已隐藏，接到设备后再查看。'));
    return wrapper;
  }
  function draftView() {
    const state = game.state; const player = state.players[focusSeat()]; const view = el('div', 'draft-view');
    const lockedPick=online&&room.pick;
    const locked=!!lockedPick;
    const heading = el('div', 'stage-header');
    const receiver = state.players[SG.draftRecipient(state,player.id)];
    const step = el('span','draft-step muted','第 ' + state.draftStep + ' / ' + (state.packetSize-1) + ' 次 · ' + player.name + ' 传给 ' + receiver.name);
    step.title = SG.draftRoute(state,state.firstPlayer);
    add(heading, el('h2', '', player.name + '的轮抽包'), step); add(view, heading);
    const grid = el('div', 'card-grid draft-packet'); const packet = state.draftPacks[focusSeat()] || [];
    packet.forEach(card => {
      const item = cardButton(card, draftChoice === card.id, () => { draftChoice = card.id; render(); focusCard(card.id); },locked);
      item.dataset.cardZone = 'packet'; add(grid, item);
    });
    add(view, grid);
    if (!packet.length) add(view, el('p', 'empty-hand', '当前轮抽包没有可选牌。'));
    const footer = el('div', 'draft-footer');
    const chosen=packet.find(c=>c.id===draftChoice);
    const action=locked
      ? btn('取消锁定', 'secondary', () => command(() => game.unpick(lockedPick)))
      : btn(online?'锁定这张牌':'确认选牌并交接', 'primary', () => command(() => game.pick(draftChoice)), !chosen);
    add(footer, el('span', 'small muted', '已锁定 ' + state.draftPicked.filter(Boolean).length + ' / ' + state.players.length + ' 位玩家'), action);
    const note=chosen ? cardName(chosen)+' · '+(chosen.key==='Asteroid'?'陨石 + 星星 → 摧毁或转换组合':SG.CARDS[chosen.key].desc) : '每人 '+state.packetSize+' 张，所有人选好后统一传包。最后一张自动保留。';
    add(view, footer, el('p', 'turn-note draft-note', locked?'等待 '+state.players.filter((_,i)=>!state.draftPicked[i]).map(p=>p.name).join('、')+' 选牌。全员锁定前可改选。':note));
    return view;
  }
  function actionDots() {
    const node = el('div', 'action-dots'); const used = game.state.actionsUsed;
    for (let i = 0; i < 2; i++) add(node, el('span', 'action-dot' + (i < used ? ' used' : '')));
    return add(node, el('span', '', used + ' / 2 行动已用'));
  }
  function choiceButton(label, detail, callback, data) {
    const item = btn('', 'choice-button choice-card', callback);
    const type = data.choiceFrom || data.choiceTo || data.choiceTargetType;
    if (type) {
      const picture = el('img'); picture.src = SG.CARDS[type === 'Lunar' ? 'Rocket' : type].img;
      picture.alt = ''; picture.draggable = false; add(item, picture);
    } else {
      const symbol = {draw:'↗',points:'✦',wish:'✧',one:'↗',fleet:'↑',gain:'✦',convert:'⇄',destroy:'◆',dual:'✧'};
      add(item, el('span', 'choice-icon', symbol[data.choiceEffect || data.choiceMode] || '✦'));
    }
    add(item, el('strong', '', label), el('span', 'choice-detail', detail));
    Object.entries(data).forEach(([key,value]) => { item.dataset[key] = String(value); });
    return item;
  }

  // A shortcut selects the named ingredients, never a discretionary payment.
  // The engine verifies a complete example before we offer the shortcut.
  function playableRecipes(player) {
    const plans = [];
    const rank = card => selected.has(card.id) ? 0 : card.temporary ? 1 : 2;
    const hand = player.hand.slice().sort((a, b) => rank(a) - rank(b));
    const prepare = (key, label, recipe, extra) => {
      const fixed = [];
      for (const [resource,count] of Object.entries(recipe)) {
        const available = hand.filter(card => card.key === resource);
        if (available.length < count) return;
        fixed.push(...available.slice(0,count));
      }
      const free = hand.filter(card => !fixed.includes(card));
      const chosen = free.filter(card => selected.has(card.id));
      if (chosen.length > (extra ? 1 : 0)) return;
      const any = extra === 'regular' ? card => regularResource(card) && card.key !== 'Nebula' : () => true;
      const spare = extra && (chosen[0] || free.find(any));
      if (extra && (!spare || !any(spare))) return;
      const example = (spare ? [...fixed,spare] : fixed).map(card => card.id);
      if (!game.options(example).some(item => item.payload.key === key)) return;
      plans.push({key, label, cards:[...fixed,...chosen], extra:!chosen.length && extra});
    };
    for (const [key,def] of Object.entries(SG.COMBOS)) prepare(key, def.name, def.recipe);
    prepare('Nebula', '星云取样器', {Nebula:1}, 'regular');
    for (const key of ['StarRain','Blackhole','CelestialHarvest']) prepare(key, SG.CARDS[key].name, {[key]:1});
    prepare('StarlightPower', '星辰闪耀', {StarlightPower:1,Star:1});
    prepare('MeteorShower', '流星雨', {MeteorShower:1,Meteor:1}, 'any');
    prepare('AsteroidBelt', '小行星带 · 抽牌', {AsteroidBelt:1});
    prepare('AsteroidBelt', '小行星带 · 偷取', {AsteroidBelt:1,Asteroid:1}, 'any');
    return plans;
  }
  function selectedOptions() {
    // Paying a second copy of the same event as a wildcard can duplicate the
    // listed effects. The paid IDs and both card destinations remain identical.
    const seen = new Set();
    return game.options([...selected]).filter(({payload}) => {
      if (payload.key === 'CelestialHarvest' && payload.choice === 'fleet' &&
          SG.harvestDraws(game.state.players[game.state.currentPlayer].combos.Lunar) === 1) return false;
      const {eventId,...action} = payload;
      const key = JSON.stringify(action);
      if (seen.has(key)) return false;
      seen.add(key); return true;
    });
  }
  function signed(n) { return (n > 0 ? '+' : '') + n; }
  function paymentText(player) {
    return player.hand.filter(card => selected.has(card.id)).map(cardName).join(' ＋ ');
  }
  function eventPaymentNote(player,options) {
    const active = options[0]?.payload;
    if (!active?.eventId) return '';
    const other = player.hand.find(card => selected.has(card.id) && card.id !== active.eventId && SG.CARDS[card.key].event);
    return other ? '仅发动' + SG.CARDS[active.key].name + ' · ' : '';
  }
  function playSummary(player, options) {
    const {key,boost,choice} = options[0].payload;
    const state = game.state;
    const n = player.combos[key === 'MeteorShower' ? 'Meteor' : key] || 0;
    const bonus = state.epoch === 'Brilliance' ? 2 : 0;
    const next = (name,count,points,add=1) => name + ' ' + count + ' → ' + (count + add) + ' 组 · ' + signed(points) + ' 分';
    switch (key) {
      case 'Star': return next('星座', n, SG.COMBOS.Star.base + bonus);
      case 'Nebula': return next('星云', n, SG.nebulaPoints(n+1)+bonus) + (boost ? ' · 消耗星云取样器' : '');
      case 'Lunar': {
        const doubled = marketSnapshot().players[player.id].items.some(item => item.key === 'LunarDock' && item.expires === state.round);
        const times = doubled ? 2 : 1;
        return (doubled ? '登月对接器 · ' : '') + next('登月', n, (SG.COMBOS.Lunar.base+bonus)*times, times) + ' · 抽 ' + times + ' 张';
      }
      case 'Meteor':
      case 'MeteorShower': return next('许愿', n, SG.COMBOS.Meteor.base+bonus+(player.bases.Wishing?6:0)) + ' · 再选愿望';
      case 'Asteroid': return next('打击', n, SG.COMBOS.Asteroid.base+bonus+(player.bases.Defense?4:0)) +
        (boost === 'DualStrike' ? ' · 将消耗双轨模组' : ' · 再选效果');
      case 'Blackhole': {
        const x = player.hand.length-1;
        return '弃其余 ' + x + ' 张 · +' + x*(state.epoch === 'Entropy'?2:1) + ' 分 · 抽 ' + (x+2) + ' 张';
      }
      case 'StarlightPower': return '星座 +1 且得 6 分，或抽 ' + SG.starlightDraws(player.combos.Star) + ' 张';
      case 'CelestialHarvest': return options.length === 1 ? '抽 1 张' : '抽 1 张，或按登月组数抽 ' + SG.harvestDraws(player.combos.Lunar) + ' 张（最多 4 张）';
      case 'AsteroidBelt': return choice === 'steal' ? '偷取对手 1 组，按控制价值转移分数' : '免费抽 1 张';
      default: return options[0].label;
    }
  }
  function selectionView(player) {
    const section = el('div', 'selection-box play-selection');
    const options = selected.size ? selectedOptions() : [];
    const plans = playableRecipes(player);
    const extra = plans.find(plan => plan.extra && plan.cards.length === selected.size);
    const suggestions = plans.filter(plan => plan.cards.length > selected.size);
    const head = el('div', 'selection-head');
    section.setAttribute('aria-live','polite');
    if (selected.size) {
      add(head, el('strong', '', paymentText(player)), btn('清空', 'quiet', () => { selected = new Set(); render(); }));
      add(section, head);
      if (options.length) add(section, el('p', 'play-summary', eventPaymentNote(player,options) + playSummary(player, options)));
      else if (extra) add(section, el('p', 'play-missing', extra.extra === 'regular' ?
        '星云取样器 · 再选 1 张其他常规资源' : extra.label + ' · 再选 1 张手牌作为费用'));
      else if (!suggestions.length) {
        const first = player.hand.find(card => selected.has(card.id));
        const hint = selected.size === 1 && first ? '暂不满足条件 · ' + (first.key==='Asteroid'?'需要陨石和星星各 1 张':SG.CARDS[first.key].desc) : '这些牌不能一起打出，点已选牌可撤回。';
        add(section,el('p','play-invalid',hint));
      }
    }
    if (suggestions.length) {
      const list = el('div','quick-play');
      add(list, el('span', 'quick-label', selected.size ? '可补选' : '快捷选牌'));
      suggestions.forEach(plan => {
        const item = btn('', 'quick-recipe', () => {
          selected = new Set(plan.cards.map(card => card.id)); render();
          const focus = plan.extra ? root.querySelector('.card.can-complete') : root.querySelector('[data-play-selected]');
          focus?.focus({preventScroll:true});
        });
        item.dataset.recipe = plan.key;
        const hint = plan.extra ? plan.extra === 'regular' ? '，另选 1 张其他常规资源' : '，另选 1 张手牌' : '';
        item.title = '预选 ' + plan.cards.map(cardName).join(' ＋ ') + hint;
        item.setAttribute('aria-label',plan.label + '，' + item.title);
        const picture = el('img'); picture.src = SG.CARDS[plan.key === 'Lunar' ? 'Rocket' : plan.key].img; picture.alt = '';
        add(item,picture,el('span','',plan.label),plan.extra ? el('small','','另选 1 张') : null); add(list,item);
      });
      add(section,list);
    }
    return section;
  }

  function commitPlay(option) {
    if (dialog.open) closeModal();
    command(() => game.play(option.payload), option.payload);
  }
  // Only the final button submits a complete option. The hand, market and
  // action counter remain untouched while the player compares the effects.
  function showWishPicker(options, player, fee) {
    // Each authorised wish can have two Echo variants. Present the base
    // choices only once, then submit the exact variant returned by the engine.
    const echoing = SG.echoDue(player);
    const rows = options.filter(o => !echoing || o.payload.echoChoice === 'draw');
    const regular = rows.filter(o => !o.payload.boost);
    const shower = regular[0].payload.key === 'MeteorShower';
    const pointsPerWish = SG.wishPoints(player.combos.Meteor+1);
    const actions = {draw:'抽 2 张牌',points:'额外 +'+pointsPerWish+' 分',wish:'愿力 +1'};
    const sources = {EarnedWish:'三愿合鸣',WishAmp:'许愿增幅器'};
    const badges = {
      draw:'M9 6.5h11v15H9z M6 17H3V2.5h11v1 M14.5 11v6m-3-3h6',
      points:'M10 3C11 10 12 11 19 12C12 13 11 14 10 21C9 14 8 13 1 12C8 11 9 10 10 3Z M19 2v6m-3-3h6 M19 17v5m-2.5-2.5h5',
      wish:'M19 13a8.6 8.6 0 1 1-9-10 8.5 8.5 0 0 0 9 10Z M18 2q0 4 4 4-4 0-4 4 0-4-4-4 4 0 4-4Z'
    };
    const icon = key => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
      const path = document.createElementNS(svg.namespaceURI,'path');
      svg.setAttribute('viewBox','0 0 24 24'); svg.setAttribute('aria-hidden','true');
      path.setAttribute('d',badges[key]); svg.appendChild(path);
      return svg;
    };
    const body = el('div','wish-picker');
    const header = (step,label,note) => add(el('h3','wish-step'),el('span','wish-number',step),el('strong','',label),note && el('small','',note));
    const mainGrid = el('div','wish-effects');
    const bonuses = el('div','wish-bonuses');
    const preview = el('div','wish-preview');
    preview.setAttribute('aria-live','polite');
    const extraKey = o => o.payload.boost === 'WishAmp' ? 'wish' : o.payload.extraChoice;
    const extras = rows.filter(o => o.payload.boost);
    let main = null, bonus = null, echo = null;
    function selectedWish() {
      const base = bonus || main;
      if (!base || !echoing) return base;
      const {choice,boost,extraChoice} = base.payload;
      return options.find(({payload:p}) => p.choice===choice && p.boost===boost &&
        p.extraChoice===extraChoice && p.echoChoice===echo);
    }
    const confirmButton = btn(shower?'打出流星雨':'打出组合','primary',() => {
      if (!main || confirmButton.disabled || !dialog.open) return;
      confirmButton.disabled = true;
      commitPlay(selectedWish());
    },true);
    confirmButton.dataset.wishConfirm = 'true';
    const choice = (key,source,select) => {
      const button = btn('', 'wish-effect',select);
      button.dataset.choiceEffect = key;
      button.dataset.choiceBoost = source || 'standard';
      button.dataset[source === 'echo' ? 'wishEcho' : source ? 'wishExtra' : 'wishMain'] = key;
      if (source==='echo') button.setAttribute('aria-label','愿力回响 · '+actions[key]);
      else if (source) button.setAttribute('aria-label',sources[source] + ' · ' + actions[key]);
      else add(button,icon(key));
      return add(button,el('strong','',actions[key]));
    };
    const primaries = regular.map(option => {
      const button = choice(option.payload.choice,null,() => {
        if (main === option) return;
        main = option; bonus = null; update();
      });
      add(mainGrid,button);
      return {button,option};
    });
    const extraButtons = [];
    for (const [source,name] of Object.entries(sources)) {
      const available = extras.filter(o => o.payload.boost === source);
      if (!available.length) continue;
      const group = add(el('section','wish-perk'),el('h4','',name));
      const grid = el('div','wish-options');
      for (const key of Object.keys(actions)) {
        const choices = available.filter(o => extraKey(o) === key);
        if (!choices.length) continue;
        const matching = () => choices.find(o => o.payload.choice === main?.payload.choice);
        const button = choice(key,source,() => {
          const next = matching();
          if (!next) return;
          bonus = bonus === next ? null : next; update();
        });
        extraButtons.push({button,matching});
        add(grid,button);
      }
      add(bonuses,add(group,grid));
    }
    const note = el('p','wish-hint');
    add(body,el('p','wish-fee',fee),header('1','常规效果','选一项'),mainGrid);
    if (extras.length) add(body,header('2','额外效果','可选，最多一项'),bonuses,note);
    const echoButtons = [];
    if (echoing) {
      const grid = el('div','wish-options');
      for (const key of SG.ECHO_CHOICES) {
        const button = choice(key,'echo',()=>{ echo=key; update(); });
        echoButtons.push({button,key});
        add(grid,button);
      }
      add(body,add(el('section','wish-echo'),header(extras.length?'3':'2','愿力回响','必选一项，可重复'),grid));
    }
    add(body,preview);
    function update() {
      for (const {button,option} of primaries) button.setAttribute('aria-pressed',String(main===option));
      for (const {button,matching} of extraButtons) {
        const match = matching();
        button.disabled = !match;
        button.setAttribute('aria-pressed',String(!!match && bonus===match));
      }
      for (const {button,key} of echoButtons) {
        button.disabled = !main;
        button.setAttribute('aria-pressed',String(echo===key));
      }
      confirmButton.disabled = !selectedWish();
      note.textContent = !main ? '先选常规效果，再选择是否使用强化。' :
        bonus ? '再次点击已选的额外效果可取消强化。' :
        extraButtons.every(row=>row.button.disabled) ? '已选愿力，增幅器将保留。' :
        '强化需与常规效果不同。不选则保留强化。';
      preview.replaceChildren();
      if (!main) {
        add(preview,el('span','','选择后可修改，确认打出才会结算。'));
        return;
      }
      const chosen = [main.payload.choice,bonus && extraKey(bonus),echo];
      const count = key => chosen.filter(k=>k===key).length;
      const points = SG.COMBOS.Meteor.base + (player.bases.Wishing ? 6 : 0) +
        (game.state.epoch === 'Brilliance' ? 2 : 0) + count('points') * pointsPerWish;
      add(preview,el('b','','本次许愿'),el('strong','','+'+points+' 分'));
      if (count('draw')) add(preview,el('strong','','抽 '+count('draw')*2+' 张牌'));
      if (count('wish')) {
        const level = player.wish + count('wish');
        add(preview,el('strong','','愿力 '+player.wish+' → '+level));
        if (player.wish<SG.WISH.shower && level>=SG.WISH.shower) add(preview,el('strong','','立即获得 1 张临时流星雨'));
        if (player.wish<SG.WISH.echo && level>=SG.WISH.echo) add(preview,el('strong','','下次许愿开始累计回响'));
      }
      if (echoing && !echo) add(preview,el('span','','请选择回响效果'));
      else if (player.wish>=SG.WISH.echo) add(preview,el('span','',echoing?'回响 2/2 · 本次触发':'回响 1/2 · 下次触发'));
    }
    update();
    openModal(shower?'流星雨':'流星许愿',body,[btn('返回手牌','secondary',closeModal),confirmButton]);
  }

  function showOptionWizard(options) {
    const player = game.state.players[game.state.currentPlayer];
    const fee = eventPaymentNote(player,options) + '支付 ' + paymentText(player);
    const groups = (items,key) => [...new Set(items.map(key))].map(value => [value,items.filter(item => key(item) === value)]);
    const section = (name,buttons) => add(el('section','decision-row'),
      name ? el('h3','decision-name',name) : null,add(el('div','choice-grid'),...buttons));
    const step = (title,copy,rows,back) => {
      const body = add(el('div','choice-steps action-choices'), el('p','decision-fee',fee), el('p','confirm-copy',copy), ...rows);
      const footer = [btn('返回手牌','secondary',closeModal)];
      if (back) footer.unshift(btn('上一步','secondary',back));
      openModal(title,body,footer);
    };
    const count = type => player.combos[type] + (type === 'Asteroid' ? 1 : 0);
    const name = type => SG.COMBOS[type].name;
    const dual = options.find(item=>item.payload.choice==='dual')?.payload.boost;
    const targets = (list,back) => {
      const action = list[0].payload.choice;
      const steal = action === 'steal';
      const market = marketSnapshot();
      const rows = groups(list,item => item.payload.target.player).map(([pid,subset]) => {
        const opponent = game.state.players[pid];
        const shield = market.players[pid].items.some(item => item.key === 'Shield');
        return section(opponent.name + (shield ? ' · 可用护航信标' : ''), groups(subset,item => item.payload.target.type).map(([type,matching]) => {
          const value = SG.COMBOS[type].control, n = opponent.combos[type];
          let detail = n + ' → ' + (n-1) + ' 组 · ' + signed(-value) + ' 分';
          if (steal) detail += ' / 你 ' + player.combos[type] + ' → ' + (player.combos[type]+1) + ' 组 · +' + value + ' 分';
          const item = choiceButton(name(type),detail,()=>commitPlay(matching[0]),{choiceTargetPlayer:pid,choiceTargetType:type});
          item.setAttribute('aria-label',opponent.name + '的' + name(type) + '，' + detail);
          return item;
        }));
      });
      step(dual ? '双轨 · 选择摧毁目标' : steal ? '偷取对手组合' : '摧毁对手组合',
        dual ? '点选目标立即打击。即使被护航挡下，仍可选择转换。' : '点选组合即出牌。对手可用护航信标抵消，受戴森球保护的星座已排除。',rows,back);
    };
    const sources = (list,back) => {
      const buttons = groups(list,item => item.payload.from).map(([from,subset]) =>
        choiceButton(name(from),count(from) + ' → ' + (count(from)-1) + ' 组 · ' + signed(-SG.COMBOS[from].control) + ' 分',
          () => destinations(subset,() => sources(list,back)), {choiceFrom:from}));
      step('转换 · 选择旧组合','打击先 +1 组，新建的打击也可用于转换。',[section('',buttons)],back);
    };
    const destinations = (list,back) => {
      const {from} = list[0].payload;
      const buttons = list.map(option => {
        const to = option.payload.to;
        const {gain,net} = SG.conversionPoints(player,from,to);
        const points = gain && net !== gain ? signed(gain) + ' 分 · ' : '';
        return choiceButton(name(to),count(to) + ' → ' + (count(to)+1) + ' 组 · ' + points + '转换净分 ' + signed(net) + ' 分',
          () => commitPlay(option),{choiceTo:to});
      });
      step('将' + name(from) + '转换为…',
        '点选新类型即出牌。扣除旧组合的控制值，获得新组合的控制值。转成星云固定得 3 分。新组合不触发额外效果。',[section('',buttons)],back);
    };
    const modes = () => {
      const actions = groups(options,item => item.payload.choice).filter(([mode])=>mode!=='dual');
      if (actions.length === 1 && actions[0][0] === 'convert') { sources(actions[0][1]); return; }
      const buttons = actions.map(([choice,subset]) => {
        if (choice === 'destroy') return choiceButton('摧毁对手组合',dual==='EarnedDual'?'打击后可用任务奖励转换 1 组':dual?'打击后可再转换 1 组':'移除 1 组，扣除控制价值',() => targets(subset,modes),{choiceMode:choice});
        return choiceButton(dual?'仅转换自己的组合':'转换自己的组合','先选旧组合，再选新类型',() => sources(subset,modes),{choiceMode:choice});
      });
      step('陨石打击', options[0].payload.boost === 'DualStrike' ? '本次打击将消耗双轨模组，任选一种方式。' : '选择此次打击的效果。',[section('',buttons)]);
    };
    if (options[0].payload.key === 'Asteroid') { modes(); return; }
    if (options[0].payload.target) { targets(options); return; }
    if (['Meteor','MeteorShower'].includes(options[0].payload.key)) {
      showWishPicker(options,player,fee); return;
    }
    const rows = [section('', options.map(option => choiceButton(
      option.label.split(' · ').pop(), option.desc, () => commitPlay(option),
      {choiceEffect:option.payload.choice,choiceBoost:'standard'}
    )))];
    step(SG.CARDS[options[0].payload.key].name + ' · 选择效果','点选效果即出牌，消耗 1 次行动。',rows);
  }
  function attemptPlay() {
    const options = selectedOptions();
    if (!options.length) { notify('请选择一组合法的配方或事件费用牌。'); return; }
    if (options.length > 1 || options[0].payload.target) { showOptionWizard(options); return; }
    const option = options[0], player = game.state.players[game.state.currentPlayer];
    if (option.payload.key === 'Blackhole' && player.hand.length > 1) {
      confirm('打出黑洞',playSummary(player,options),'弃置 ' +
        player.hand.filter(card => !selected.has(card.id)).map(cardName).join('、') + '。临时牌立即归还。', () => commitPlay(option),'弃牌并打出',true);
      return;
    }
    commitPlay(option);
  }
  function passDetail(player, excluded = []) {
    const remaining = player.hand.filter(card => !excluded.includes(card.id));
    const state = game.state, ordinary = remaining.filter(card => !card.temporary).length;
    const temporary = remaining.length - ordinary;
    const detail = state.epoch !== 'TimeFold' ? '弃 ' + ordinary + ' 张常规牌，得 ' + ordinary + ' 分' :
      state.epochRound === 1 ? '保留 ' + ordinary + ' 张常规牌至下轮，不计分' : '弃 ' + ordinary + ' 张常规牌，不计分';
    return detail + (temporary ? ' · 归还 ' + temporary + ' 张临时牌' : '');
  }
  function askPass() {
    const player = game.state.players[game.state.currentPlayer];
    const market = marketSnapshot(), holding = market.players[player.id];
    const count = player.hand.filter(regularResource).length;
    const body = el('div','market-pass-start');
    const offers = el('div','market-buy-grid');
    let available = 0;
    market.offers.forEach(offer => {
      let reason = '';
      if (offer.soldTo !== null) reason = '已售给 ' + playerName(offer.soldTo);
      else if (offer.kind === 'task' && holding.task) reason = '已有进行中的任务';
      else if (offer.key === 'Shield' && holding.items.some(item => item.key === 'Shield')) reason = '已持有护航信标';
      else if (count < offer.price + (offer.key === 'Locker' ? 1 : 0)) reason = offer.key === 'Locker' ? '付款后需另留 1 张常规资源' : '常规资源不足';
      if (!reason) available++;
      const item = btn('', 'market-buy-card' + (offer.kind === 'task' ? ' task' : ''), () => showMarketPayment(offer), !!reason);
      item.dataset.marketBuyOffer = offer.id;
      add(item,el('strong','',marketIcon(offer.key,offer.kind) + ' ' + offer.name),el('span','market-price',offer.price + ' 张资源'),el('span','market-description',offer.desc));
      if (offer.reward) add(item,el('span','market-reward-text','奖励 · ' + marketRewardText(offer.reward)));
      add(item,el('span',reason ? 'market-unavailable' : 'market-buy-hint',reason || (offer.kind === 'task' ? '接取任务 →' : '选择商品 →'))); add(offers,item);
    });
    add(body,el('p','confirm-copy','退出后本轮不能再行动，仍可受到攻击或使用护航信标。'),
      el('div','confirm-detail',(available ? '不购买 · ' : '') + passDetail(player)));
    if (available) {
      add(body,el('p','market-private-note','你有 ' + count + ' 张常规资源，可购买 1 件商品或接 1 项任务。付款和寄存的牌不计分。'),offers);
    } else {
      const reason = !market.offers.some(offer => offer.soldTo === null) ? '本轮货位已售罄。' :
        count === 0 ? '没有可付款的常规资源。事件和临时牌不能付款。' : '现有 ' + count + ' 张常规资源，暂无符合条件的商品或任务。';
      add(body,el('p','market-private-note',reason));
    }
    const skip = btn(available ? '不购买，确认 Pass' : '确认 Pass','danger',() => { closeModal(); command(() => game.pass()); });
    skip.dataset.passSkip = 'true';
    openModal(available ? 'Pass · 退出本轮前选购' : 'Pass · 确认退出本轮',body,[btn('取消','secondary',closeModal),skip],!!available);
  }
  function showMarketPayment(offer) {
    const player = game.state.players[game.state.currentPlayer], cards = player.hand.filter(regularResource);
    const locker = offer.key === 'Locker';
    const forced = cards.length === offer.price;
    const payment = new Set(forced ? cards.map(card => card.id) : []);
    let storedId = null;
    const draw = (scroll = 0) => {
      const body = el('div','market-payment');
      add(body,el('p','confirm-copy',offer.desc));
      if (offer.kind === 'task') add(body,el('p','market-reward-text','从下轮起计 3 轮。奖励 · ' + marketRewardText(offer.reward)));
      const grid = el('div','market-payment-grid');
      add(body,el('p','market-payment-label',forced ? '正好有 ' + offer.price + ' 张常规资源，已全部选作付款牌。' :
        '选择 ' + offer.price + ' 张常规资源付款 · 已选 ' + payment.size + '/' + offer.price));
      cards.forEach(card => {
        const chosen = payment.has(card.id);
        const item = cardButton(card,chosen,() => {
          if (chosen) payment.delete(card.id);
          else { payment.add(card.id); if (storedId === card.id) storedId = null; }
          draw(modalBody.scrollTop);
        },forced || (!chosen && payment.size >= offer.price));
        item.dataset.marketPaymentCard = String(card.id); item.dataset.cardZone = 'market-payment'; add(grid,item);
      }); add(body,grid);
      if (locker && payment.size === offer.price) {
        const spare = cards.filter(card => !payment.has(card.id));
        if (spare.length === 1) storedId = spare[0].id;
        if (spare.length > 1) {
          add(body,el('p','market-payment-label','另选 1 张常规资源寄存，下轮轮抽后取回'));
          const storage = el('div','market-payment-grid storage-grid');
          spare.forEach(card => {
            const item = cardButton(card,storedId === card.id,() => { storedId = card.id; draw(modalBody.scrollTop); },false);
            item.dataset.marketStorageCard = String(card.id); item.dataset.cardZone = 'market-storage'; add(storage,item);
          }); add(body,storage);
        }
      }
      const excluded = [...payment,...(storedId ? [storedId] : [])];
      const receipt = el('div','confirm-detail market-receipt');
      add(receipt,el('p','','付款 · ' + (cards.filter(card => payment.has(card.id)).map(cardName).join(' ＋ ') || '尚未选牌')));
      if (locker) add(receipt,el('p','','寄存 · ' + (storedId ? cardName(cards.find(card => card.id === storedId)) : '尚未指定')));
      const valid = payment.size === offer.price && (!locker || (storedId && !payment.has(storedId)));
      if (valid) add(receipt,el('p','','余牌 · ' + passDetail(player,excluded)));
      add(body,receipt);
      const buy = btn((offer.kind === 'task' ? '接取' : '购买') + '并确认 Pass','primary',() => {
        const order = {offerId:offer.id,payment:[...payment]}; if (storedId) order.storedId = storedId;
        closeModal(); command(() => game.pass(order));
      },!valid); buy.dataset.marketConfirmPurchase = 'true';
      openModal('星港集市 · ' + offer.name,body,[btn('重选','secondary',askPass),btn('取消 Pass','secondary',closeModal),buy],true);
      modalBody.scrollTop = scroll;
    }; draw();
  }
  function showMarketSwap() {
    const player = game.state.players[game.state.currentPlayer], holding = marketSnapshot().players[player.id];
    if (!revealed || currentMarketChoice() || game.state.geminiPending || !holding || !holding.swaps) return;
    const cards = player.hand.filter(regularResource), body = el('div','market-swap');
    add(body,el('p','confirm-copy','用 1 张常规资源换 1 张临时资源，不消耗行动。'));
    const grid = el('div','market-payment-grid');
    const target = card => {
      const content = el('div','market-swap');
      add(content,el('p','confirm-copy','点选临时资源即交出 1 张' + cardName(card) + '，消耗 1 次换牌机会。'));
      const choices = el('div','market-choice-options');
      ['Star','Meteor','Rocket','Astronaut'].forEach(key => {
        const item = cardButton({id:'swap-' + key,key,temporary:true},false,() => {
          closeModal(); command(() => game.marketSwap(card.id,key));
        },false);
        item.dataset.marketSwapTarget = key; item.dataset.cardZone = 'market-swap-target'; add(choices,item);
      });
      add(content,choices);
      const footer = [btn('取消','secondary',closeModal)];
      if (cards.length > 1) footer.unshift(btn('上一步','secondary',showMarketSwap));
      openModal('定向换牌 · 选择临时资源',content,footer);
    };
    if (cards.length === 1) { target(cards[0]); return; }
    cards.forEach(card => {
      const item = cardButton(card,false,() => target(card),false);
      item.dataset.marketSwapSource = String(card.id); item.dataset.cardZone = 'market-swap'; add(grid,item);
    }); add(body,grid);
    openModal('定向换牌 · 选择交出的资源',body,[btn('取消','secondary',closeModal)]);
  }
  function playView() {
    const state = game.state, player = state.players[state.currentPlayer], view = el('div','play-view');
    add(view,add(el('div','stage-header'),el('h2','',player.name + ' · 行动回合'),actionDots()));
    if (state.geminiPending) {
      const gemini = el('section','gemini-box');
      add(gemini,el('h3','','双子座相位 · 手牌 ' + player.hand.length + ' 张'),
        el('p','','手牌为正偶数，可额外抽 1 张。本轮已用 ' + player.geminiUses + ' / ' + SG.GEMINI_LIMIT + ' 次。'),
        el('p','',state.actionsUsed === 1 ? '抽到的牌可以直接用于第二次行动。' :
          state.actionsUsed === 2 ? '两次行动已用完，抽牌不会增加行动次数。' : '抽牌不消耗行动。'));
      add(gemini,add(el('div','button-row'),btn('抽 1 张','primary',() => command(() => game.resolveGemini(true))),
        btn('本次跳过','secondary',() => command(() => game.resolveGemini(false)))));
      return add(view,gemini);
    }
    if (game.hasLegalAction()) return add(view,selectionView(player));
    const complete = state.actionsUsed >= 2;
    const swap = marketSnapshot().players[player.id]?.swaps && player.hand.some(regularResource);
    const copy = !complete && swap ? '可先定向换牌，再尝试出牌。' :
      state.actionsUsed ? '留牌等待下次行动，或 Pass 选购并退出本轮。' : '请 Pass 退出本轮，可在退出前购买商品或接取任务。';
    return add(view,add(el('div','notice action-notice'),el('h3','',complete ? '两次行动已用完' : '当前没有可打出的组合或事件'),el('p','',copy)));
  }
  function handView() {
    const state = game.state; const region = el('section','player-area'); region.id = 'player-area';
    const pending = currentMarketChoice();
    if (pending && !['shield','dualConvert'].includes(pending.kind) && marketChoiceAuthorized === marketChoiceKey(pending)) return rewardHand(pending);
    if (pending&&!online) { add(region,el('p','hand-locked','手牌已隐藏 · 等待 ' + playerName(pending.player) + ' 处理' + (pending.kind === 'shield' ? '护航响应' : pending.kind==='dualConvert'?'双轨转换':'集市奖励'))); return region; }
    if (!revealed || !['DRAFT','PLAY'].includes(state.phase)) {
      add(region,el('p','hand-locked',['ROUND_END','GAME_OVER'].includes(state.phase) ? '本轮行动已结束。' : '交接中 · 手牌已隐藏')); return region;
    }
    const p = state.players[focusSeat()], drafting = state.phase === 'DRAFT';
    const waiting = online && (!!pending || state.currentPlayer!==room.seat&&!drafting);
    const enabled = !waiting && !drafting && game.hasLegalAction();
    const options = enabled && selected.size ? selectedOptions() : [];
    const hint = drafting ? '仅供参考，不参与传牌' : waiting?'仅你可见': !enabled ? '' : selected.size ? '已选 ' + selected.size + ' 张 · 再点可撤回' : '点击选牌 · 快捷选牌优先临时牌';
    add(region,add(el('div','hand-heading'),el('strong','',drafting ? '已有手牌 · ' + p.hand.length + ' 张' : '手牌 · ' + p.hand.length + ' 张'),el('span','muted small',hint)));
    const grid = el('div','card-container' + (drafting ? ' draft-owned-hand' : '')); grid.id = 'hand-container';
    p.hand.forEach(card => {
      const item = cardButton(card,!drafting && selected.has(card.id),() => {
        if (selected.has(card.id)) selected.delete(card.id); else selected.add(card.id);
        render(); focusCard(card.id);
      },!enabled);
      item.dataset.cardZone = 'hand';
      if (drafting||waiting) item.className += ' reference-card';
      if (enabled && selected.size && selected.size < 3 && !selected.has(card.id) && game.options([...selected,card.id]).length) {
        item.classList.add('can-complete');
        item.title += '\n选这张即可完成配方';
      }
      add(grid,item);
    });
    if (!p.hand.length) add(grid,el('p','empty-hand',drafting ? '从上方牌包选出你的第一张牌。' : '没有剩余手牌。'));
    add(region,grid);
    if (waiting || drafting || state.geminiPending) return region;
    const holding = marketSnapshot().players[p.id];
    if (holding && (holding.items.length || holding.task || holding.swaps)) {
      const tools = el('div','market-hand-tools');
      const detail = btn([...holding.items.map(i=>i.name),holding.task?holding.task.name+' '+holding.task.progress:''].filter(Boolean).join(' · ') || '任务奖励详情','quiet',() => showMarket(p.id));
      detail.dataset.marketHoldingPlayer = String(p.id); add(tools,detail);
      if (holding.swaps) {
        const swap = btn('定向换牌 · 余 ' + holding.swaps + ' 次','secondary',showMarketSwap,!p.hand.some(regularResource));
        swap.dataset.openMarketSwap = 'true'; add(tools,swap);
      }
      add(region,tools);
    }
    const bar = el('div','action-bar btn-group');
    if (enabled) {
      const payload = options[0]?.payload;
      const action = !payload ? '打出组合 / 事件' : payload.choice === 'steal' ? '选择偷取目标' :
        options.length > 1 ? '选择效果' : '打出' + defName(payload.kind === 'combo' ? SG.COMBOS : SG.CARDS,payload.key);
      const play = btn(action,'primary',attemptPlay,!payload); play.dataset.playSelected = 'true'; add(bar,play);
    }
    if (state.actionsUsed > 0) add(bar,btn('结束行动 · 留牌','secondary',() => command(() => game.endTurn())));
    add(bar,btn('Pass · 退出本轮','danger',askPass));
    return add(region,bar);
  }
  function resultRow(player, index, winner) {
    const row = el('div', 'result-row' + (winner ? ' winner' : ''));row.style.setProperty('--arrival',index*65+'ms');
    const detail = el('div'); const keys = objectiveKeys(player);
    add(detail, playerLabel('strong', (winner ? '✦ ' : '') + player.name), el('p', '', keys.length ? '达成：' + keys.map(objectiveName).join('、') : '本轮尚无达成目标'), el('p', '', '愿力 ' + player.wish + ' · 成功偷取 ' + player.steals + ' 次'));
    const dyson=game.state.roundSummary?.dyson?.find(entry=>entry.player===index);
    if(dyson)add(detail,el('small','result-dyson','戴森球 +'+dyson.points+' 分 · 已计入'));
    return add(row, detail, el('b', 'score', player.score + '分'));
  }
  function roundEndView() {
    const state = game.state; const summary = state.roundSummary || {}; const view = el('div');
    add(view, el('span', 'eyebrow', 'ROUND-END · 公共结算'), el('h2', '', '第 ' + state.round + ' 轮结束'), el('p', 'muted small', '全员已退出本轮。下轮由 '+playerName((state.firstPlayer+1)%state.players.length)+' 先手。'));

    if (state.epoch === 'TimeFold' && state.epochRound === 1) {
      add(view, el('p', 'summary-line', '时空折叠 · 保留常规手牌，临时牌已归还，本轮不计余牌分。'));
      (summary.retained || []).forEach((count, index) => add(view, el('p', 'small muted', playerName(index) + '：保留 ' + count + ' 张常规牌。')));
    }
    const list = el('div', 'round-results'); state.players.forEach((player, index) => add(list, resultRow(player, index, false))); add(view, list);
    if(online){
      const ready=room.nextReady[room.seat],n=room.nextReady.filter(Boolean).length;
      add(view,btn(ready?'已就绪 · 等待其他玩家':'准备进入第 '+(state.round+1)+' 轮','primary summary-cta',()=>command(()=>game.nextRound()),ready),
        el('p','turn-note',n+' / '+room.count+' 已就绪 · 全员确认后自动开始'+(state.epochRound===2?'，下轮更换纪元':'')));
      return view;
    }
    add(view, btn('开始第 '+(state.round+1)+' 轮  →', 'primary summary-cta', () => command(() => game.nextRound())), el('p', 'turn-note', state.epochRound===2?'下一轮更换纪元':'下一轮继续 '+SG.EPOCHS[state.epoch].name));
    return view;
  }
  function gameOverView() {
    const state = game.state; const view = el('div');
    const winners = state.winners || [];
    add(view, el('span', 'eyebrow', 'THE STARS REMEMBER'), el('h2', 'winner-heading', winners.map(playerName).join('、') + (winners.length > 1 ? ' · 并列获胜' : ' · 获胜')), el('p', 'muted small', '先比较达成的公开目标数量（含愿力飞升），再比较总分。两者相同，共享胜利。'));
    const ordered = state.players.map((player, index) => ({ player, index })).sort((a, b) => objectiveKeys(b.player).length - objectiveKeys(a.player).length || b.player.score - a.player.score);
    const list = el('div', 'final-results'); ordered.forEach(({ player, index }) => add(list, resultRow(player, index, winners.includes(index)))); add(view, list);
    if(online&&Number.isFinite(room?.resultMs)){
      const clock=el('strong','');clock.id='results-timer';
      add(view,add(el('p','results-deadline'),el('span','','房间关闭并返回大厅倒计时'),clock));
    }
    add(view, btn(online?'返回大厅':'回到开始页面', 'secondary summary-cta', () => { if(online)return link.leave();menuVisible = true; resetPrivate(); render(); })); return view;
  }
  function renderGame() {
    const state = game.state;
    if (seenHandoff !== state.handoffSeq) { resetPrivate(); seenHandoff = state.handoffSeq; }
    const layout = el('div', 'game-grid'); layout.id = 'main-layout';layout.dataset.phase=state.phase;
    const center = el('div', 'center-column');
    const phaseNames = {DRAFT:'轮抽阶段', PLAY:'出牌阶段', ROUND_END:'轮末结算', GAME_OVER:'最终结算'};
    const roundHeader = el('div', 'round-stage-header');
    const firstPlayerStand = el('div', 'first-player-stand');
    const flag = el('span', 'first-player-flag', '⚑');
    flag.setAttribute('aria-hidden', 'true');
    add(firstPlayerStand, flag, el('span', '', '本轮先手'), playerLabel('strong', playerName(state.firstPlayer)));
    add(roundHeader, el('div', 'round-stage-title', '第 ' + state.round + ' 轮 · ' + phaseNames[state.phase]), firstPlayerStand);
    add(center,roundHeader,epochBanner(),['PLAY','DRAFT'].includes(state.phase)?marketStrip():null);
    const stage = el('section', 'game-center'); stage.id = 'game-center';
    const pending = currentMarketChoice();
    if (online&&pending&&pending.player!==room.seat) add(stage,waitingView(pending));
    else if (pending) add(stage, marketChoiceView(pending));
    else if (state.phase === 'ROUND_END') add(stage, roundEndView());
    else if (state.phase === 'GAME_OVER') add(stage, gameOverView());
    else if (!revealed) add(stage, handoff());
    else if (state.phase === 'DRAFT') add(stage, draftView());
    else if(online&&state.currentPlayer!==room.seat)add(stage,waitingView());
    else add(stage, playView());
    add(center, stage, handView());
    add(layout, publicPlayers(), center, publicInformation()); return layout;
  }
  function render() {
    if(game)window.SGLang?.names(game.state.players.map(p=>p.name));
    if(online && !game){link.lobby(root);return}
    if(menuVisible) FX.stop();
    const viewKey=(!menuVisible&&game)?[game.state.round,game.state.handoffSeq,game.state.currentPlayer,revealed,marketChoiceAuthorized].join('/'):'';
    const keeps={};
    if(viewKey&&previousView===viewKey)for(const selector of ['.players-list','.center-column','.game-center','#hand-container','.info-stack','.base-slot','.draft-packet']){
      const node=root.querySelector(selector);if(node)keeps[selector]=[node.scrollLeft,node.scrollTop];
    }
    previousView=viewKey;
    const menuMode = menuVisible || !game; const header = document.getElementById('game-status');
    if (header) {
      header.replaceChildren(); header.hidden = menuMode;
      if (!menuMode) {
        const s = game.state; const epoch = SG.EPOCHS[s.epoch];
        const epochBadge = el('span', 'epoch-badge', epoch.name + ' · ' + s.epochRound + '/2'); epochBadge.title = epoch.desc;
        if(online)add(header,el('span','status-badge net-seat',room.players[room.seat].name+' · '+room.code));
        add(header, el('span', 'status-badge', '第 ' + s.round + ' 轮'), el('span', 'status-badge', '牌库 ' + s.deck.length), epochBadge);
      }
    }
    root.classList.add('app');
    root.classList.toggle('menu-mode', menuMode);
    root.classList.toggle('playing-mode', !menuMode);
    const hadGemini = !!root.querySelector('.gemini-box');
    root.replaceChildren(menuMode ? menu() : renderGame());
    for(const [selector,xy] of Object.entries(keeps)){const node=root.querySelector(selector);if(node){node.scrollLeft=xy[0];node.scrollTop=xy[1];}}
    if (!menuMode) {
      window.prepareStage?.();
      const prompt = !hadGemini && root.querySelector('.gemini-box');
      if (prompt) requestAnimationFrame(() => {
        if (prompt.isConnected) prompt.scrollIntoView({block:'nearest',inline:'nearest'});
      });
      if(soundEnabled)window.NovaLibrary?.prefetch?.();
    }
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
    add(body, el('p', 'small muted', '规则版 ' + RULE_VERSION + ' · 陨石现称 Asteroid，旧版实物印为 Meteorite。流星为 Meteor。'));
    add(body,btn('演出预览','secondary',()=>{libraryTab='features';showTheatre();}),btn('音效与音量','secondary',()=>{libraryTab='audio';showTheatre();}),btn('公开战报','quiet',showReports,!game||menuVisible));
    add(body, ruleSection(online?'联机轮抽与出牌':'轮抽、出牌与私密交接', [
      ...(online?['开局前，房主可在等候室切换三人局和四人局。每人用自己的设备轮抽。全员锁定前，点击「取消锁定」即可改选。打出组合时只有当前玩家可以操作，护航和领奖由对应玩家选择。轮末所有人点准备后进入下一轮。刷新或断线后用原浏览器返回房间。']:[]),
      '每轮先准备、轮抽，再轮流行动，直到所有人退出本轮。一个纪元持续两轮。先手每轮顺时针轮换。',
      '点击快捷配方或逐张选牌。许愿时先选常规效果。三张流星可以再用一项强化。回响只能选抽 2 张或额外得分，可以重复。确认打出后一起结算。',
      '页头可切换完整、简短和关闭。普通提示不锁定操作，点击或按 Esc 可跳过特写。战报保留结算数据。音效开关独立于画面，在「音效与音量」可试听、更换音色和单独调节每种音效的音量。',
      '新开三人局有 5 张火箭和 5 张太空人，四人局各 7 张。旧对局保留原有牌数。',
      '通常每人轮抽 7 张，时空折叠为 6 张。每次从牌包选 1 张，所有人锁定后统一传包。轮抽包上方显示谁传给谁，传牌顺序每轮反转。最后 1 张自动保留。下方显示自己的已有手牌，这些牌不参与传递。',
      '每回合最多执行 2 个行动，每个行动打出 1 个组合或 1 张事件牌。第一次行动及其奖励结算完毕后，刚抽到的牌就能用于第二次行动。',
      '完成至少 1 个行动后，可以选「结束行动」留牌，等本轮再次轮到你。选「Pass」则退出本轮，先决定是否购物，再结算余牌。用完 2 个行动后仍可二选一。全部即时效果结算后若手牌为空，则自动退出本轮。'
    ]));
    add(body, ruleSection('五种组合 · 配方、基础分与控制价值', ['付出材料后只记录组合数量。建立星云时，n 为建立后你持有的星云总组数，包含此前偷来或转换得到的星云。'], [
      ['星座', '3星星', '6', '6', '无额外效果'], ['流星许愿', '3流星', '3', '3', '抽2张、额外得分或愿力+1。额外得分为本次建立后持有的流星许愿组数＋2。'],
      ['登月', '1火箭＋1太空人', '3', '3', '抽1张'], ['星云', '2星云', '2n＋1', '3', '正常建立或使用星云取样器时按新组数计分。转换成星云只得 3 分'],
      ['陨石打击', '1陨石＋1星星', '0', '0', '摧毁对手，或转换自己一个组合；新记录的打击也可转换']
    ], ['组合', '配方', '基础分', '控制值', '效果']));
    add(body, ruleSection('偷取、摧毁与转换', [
      '选择对手已有的 1 组。摧毁时，对手减少 1 组并扣除固定控制值。偷取时，你还会增加同类组合 1 组，获得相同的控制值，并记 1 次成功偷取。',
      '自我转换时，移除自己的 1 组，扣除其控制值，再增加另一类型的 1 组，获得新组合的控制值。免付新配方，不触发新组合的效果或打出奖励，也不计偷取次数。',
      '例如，已有 2 组星云，把 1 组登月转为第 3 组星云，扣 3 分、得 3 分，总分不变。之后正常建立第 4 组星云，基础分为 9 分。星云被摧毁、被偷或转出都只扣 3 分，偷来星云也只得 3 分。',
      '以前获得的奖励与星云高额基础分不会被追回。偷来或转换的组合可解锁基地。戴森球只保护所属玩家的星座，其他组合仍可被攻击；可以转换自己的受保护星座。'
    ]));
    add(body, ruleSection('六种事件 · 选好费用后选择效果与目标', ['主牌库含 2 张星辰闪耀，其他事件各 1 张。临时牌另从供应区获得。'], [
      ['星雨', '无额外费', '抽2张。'], ['黑洞', '无额外费', '弃掉其余全部手牌，X含临时牌与事件但不含所打黑洞；得X分，抽X+2张。熵增时只把分数变为2X。'],
      ['流星雨', '1流星＋1其他任意牌', '计 1 组流星许愿，得 3 分并选择愿望。适用已解锁的许愿机与星光璀璨奖励。'],
      ['星辰闪耀', '两种效果都付1星星', '得1组星座与6分，或每2组现有星座抽1张，向上取整。获得星座不触发星光奖励。'],
      ['摘星揽月', '无额外费', '抽1张，或每4组现有登月计划抽1张，向上取整。每张摘星揽月最多抽4张，临时牌和所有纪元都适用。'], ['小行星带', '抽1张无额外费；偷取另付1陨石＋1其他任意牌', '选择抽牌，或偷取一个合法组合。']
    ], ['事件', '额外费用', '效果']));
    add(body, ruleSection('永久基地与愿力', ['基地首次达标立即、永久解锁，数量下降也不失去。解锁赠牌立即领取。打出奖励从后续行动开始生效。'], [
      ['防御网', '3打击', '后续轮初得临时陨石；已解锁后打出陨石打击额外4分。'], ['发射场', '5登月', '解锁立即得临时摘星揽月；以后每逢偶数轮开始再得 1 张。'],
      ['许愿机', '4许愿', '正常许愿或流星雨额外6分，基础与控制值仍3。'], ['戴森球', '5星座', '星座不能被对手摧毁/偷取；每轮结束时每组星座得 3 分，解锁当轮也结算。'],
      ['物质工厂', '5星云', '后续轮初每3组当前星云抽1张，向下取整。'], ['愿力', '2／4／5／13', '2 级起每轮初抽 1 张。4 级立即及后续每轮初各得 1 张临时流星雨。升至 5 级后的下一次许愿起，每 2 次流星许愿或流星雨触发 1 次回响，跨轮累计。回响只能选抽 2 张或额外得分，可与已选效果相同。回响不增加组数、基础分、打出奖励或许愿次数。13 级及以上轮末满足飞升。']
    ], ['能力', '门槛', '效果']));
    add(body, ruleSection('五种纪元 · 每个纪元持续两轮', [], [
      ['大发现', '轮抽完成后，每人按先手顺序额外抽2张。'], ['星光璀璨', '正常打出组合或结算流星雨许愿，额外2分；偷取、转换与星辰闪耀获得星座不触发。'],
      ['双子座相位', '每轮首次行动前和每次行动完整结算后，若手牌为正偶数（含临时牌），可免费抽 1 张。每人每轮最多抽 3 次。跳过不占次数，下次行动结算后再检查。'],
      ['时空折叠', '两轮都轮抽6张。第一轮Pass保留常规手牌、不计弃牌分；第二轮Pass弃掉常规牌、不计弃牌分。临时牌始终归还。'],
      ['熵增', '纪元持续的两轮，常规黑洞移至场外，纪元结束再洗回。每人每轮开始获得 1 张临时黑洞。黑洞弃牌得分翻倍，抽牌数量不变。']
    ], ['纪元', '效果']));
    add(body, ruleSection('牌区、牌库耗尽与轮末胜利', [
      '常规资源使用或弃置进入资源弃牌堆。常规事件只要离手，就进入本轮事件区，本轮结束清理时才回到牌库。临时牌使用或弃置立即归还，绝不进入上述牌区；普通Pass只为常规牌每张给1分。',
      '抽牌堆耗尽只重洗资源弃牌堆；两者都空就尽量抽到可用数量，不欠牌。轮抽不足时每人领相同的最大包，余牌留抽牌堆。',
      '所有人退出本轮后，先结算戴森球等轮末能力，再以当前计数和分数检查 4 张公开契约及愿力飞升。无人达标则清理牌区、按纪元处理保留手牌、轮换先手，进入下一轮。',
      '游戏只在轮末判胜。比较达成的4张选定契约数＋愿力飞升（算1项），再比总分，仍相同则并列获胜。偷取次数与已解锁基地永久记录，其余数量按轮末当前值检查。'
    ]));
    add(body, ruleSection('星港集市 · Pass 时购物', [
      '3人每轮展示2件普通商品＋1张任务；4人展示3件＋1张任务。轮抽前公开，全轮可查看。售出不补货，同款独立实体允许同时出现；持有中的商品不参加刷新。',
      '主动Pass时，可买本轮在售的一件商品或任务。只用手中非临时的6种常规资源支付，事件和临时牌不能付费。费用牌先离手，不计Pass分；再处理其余手牌。也可以不购买，直接确认Pass。选择「结束行动」留牌时不能购物。',
      '寄存除价格外，还需指定另一张未付费常规资源。封存牌下轮轮抽及补牌后取回；时空折叠首轮不展示寄存。商品与委托在独立物品区，不计手牌、不计入双子座相位的手牌数或黑洞的弃牌数。',
      '护航可跨轮持有，每人最多1张。被偷取或摧毁时，由防守玩家决定是否消耗；已Pass也能响应。'+(online?'护航请求会直接发到防守方的屏幕。':'此时先交接身份，所有人的私密手牌保持隐藏。'),
      '其他商品按卡面在下轮生效，用掉或到期归还市场弃堆。物品区显示有效轮次；临时事件领取后仍须支付事件原费用。'
    ], Object.entries(SG.MARKET_GOODS || {}).map(([key, def]) => [def.name + ' ×' + def.count, def.price + '张常规资源', def.desc]), ['普通商品', '价格', '效果']));
    add(body, ruleSection('流派任务 · 从下一轮开始计时', [
      '每人同时最多持有1张未完成任务。从接取后的下一轮开始计进度，限 3 个完整轮次。只统计接取后新完成的行为，条件与进度在集市详情中公开。',
      '完成任务后立即领取专属奖励，再从主牌库挑牌奖中选 1 张，然后才能继续出牌。未售及到期任务进入弃堆。任务牌库和弃堆都用完时，洗回已完成的任务。进行中的任务不会上架。任务不计入胜利契约。',
      '任务奖励的临时牌本轮使用或轮末归还。一次性奖励会显示有效期限。轮到你时，定向换牌可用 1 张常规资源换 1 张临时星星、流星、火箭或太空人，不消耗行动。'
    ], Object.entries(SG.MARKET_TASKS || {}).map(([key, def]) => [def.name, def.condition, marketRewardText(def.reward)]), ['任务', '条件', '奖励']));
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

  function waitingView(pending){
    const s=game.state,who=pending?.player??s.currentPlayer,actor=s.players[who],me=s.players[room.seat];
    const v=el('section','play-view net-wait');
    const head=el('div','stage-header');
    const action=pending?({shield:'决定是否护航',event:'挑选临时事件',reward:'挑选任务奖励',dualConvert:'选择双轨转换'}[pending.kind]||'处理奖励'):
      s.geminiPending?'决定是否抽牌':'行动';
    add(head,el('h2','',actor.name+(room.players[who].online?' 正在'+action:' 已离线')),pending?null:actionDots());
    const note=el('div','net-read');
    const reports=s.logs.filter(l=>l.report).slice(-1);
    const last=reports[0]?.round===s.round&&reports[0].text;
    const desc=!room.players[who].online?'等待原玩家重连，当前进度已保留。':
      pending?.kind==='shield'?'护航选择结束后，所有人一起查看攻防结果。':
      me.passed?'你已退出本轮，仍可以响应护航请求。':'轮到你时会自动切换到操作区。';
    add(note,el('p','',desc));
    if(last)add(note,el('p','net-last',last));
    if(!me.passed&&me.hand.length){
      const plans=Object.values(SG.COMBOS).filter(c=>Object.entries(c.recipe).every(([key,n])=>me.hand.filter(x=>x.key===key).length>=n));
      if(plans.length)add(note,el('p','net-recipe','手牌已凑齐  ·  '+plans.map(c=>c.name).join('  /  ')));
    }
    add(note,btn('查看战报','quiet',showReports));
    return add(v,head,note);
  }
  function leaveTable(){
    if(!room)return;
    if(!room.game||room.game.state.phase==='GAME_OVER')return link.leave();
    confirm('暂离对局','座位和对局进度会保留。用原浏览器在大厅点击「返回」即可继续。','轮到你时，其他玩家需要等你回来。',()=>link.leave(),'暂离并返回大厅');
  }
  const backButton=document.getElementById('net-return');
  backButton.addEventListener('click',()=>online?leaveTable():location.assign('./'));
  backButton.hidden=online||!hosted;
  const live=el('div','net-badge');live.setAttribute('role','status');document.body.append(live);
  function networkStatus(text){
    live.textContent=text;live.classList.toggle('lost',text.startsWith('断')||text.includes('重新'));
    saveStatus.textContent=text||(room?.game?.state.phase==='GAME_OVER'?'本局已结束':room?.game?'已同步 · '+room.players.filter(p=>p?.online).length+'/'+room.count+' 在线':'联机模式 · 3–4 人');
  }
  function acceptRoom(next,prev,action){
    room=next;
    window.SGLang?.names(next?.players.filter(Boolean).map(p=>p.name)||[]);
    backButton.hidden=!next?.game;
    if(!next?.game){
      if(game||action==='exit'){resetPrivate();lastStory=null;previousView='';FX.stop();closeModal()}
      menuVisible=true;game=null;
      root.className='app';document.getElementById('game-status').replaceChildren();
      document.title='仰望星空 · '+(room?'房间 '+room.code:'联机大厅');
      networkStatus('');link.lobby(root);return;
    }
    const old=prev?.game?.state;
    game=window.SGProjection.restore(next.game);
    const s=game.state;
    for(const method of ['pick','unpick','play','pass','endTurn','resolveMarketChoice','resolveGemini','marketSwap','nextRound']){
      game[method]=(...args)=>link.act(method,args);
    }
    const change=prev?.step!==next.step, choice=currentMarketChoice();
    if(change){
      selected=new Set();draftChoice=null;
      if(dialog.open&&(!dialog.classList.contains('reference-dialog')||choice?.player===next.seat))closeModal();
    }
    if(next.pick)draftChoice=next.pick;
    if(action==='pick'&&soundEnabled)window.NovaLibrary?.tap('Pick');
    seenHandoff=s.handoffSeq;revealed=true;menuVisible=false;
    marketChoiceAuthorized=choice?.player===next.seat?marketChoiceKey(choice):null;
    const turn=s.phase==='PLAY'&&(choice?.player??s.currentPlayer)===next.seat;
    const prompt=turn?(choice?'请响应':'轮到你'):s.phase==='DRAFT'&&!next.pick?'请选择':s.phase==='ROUND_END'&&!room.nextReady[next.seat]?'轮末结算':'仰望星空';
    document.title=prompt+' · '+room.code;
    render();
    if(change&&(!old||old.phase!==s.phase||turn&&old.currentPlayer!==s.currentPlayer))window.scrollTo({top:0,behavior:'auto'});
    if(change&&choice?.player===next.seat&&matchMedia('(max-width:760px)').matches){
      requestAnimationFrame(()=>root.querySelector('.market-choice-view')?.scrollIntoView({block:'start',behavior:'auto'}));
    }
    const entry=next.stories?.filter(e=>e.rev>(prev?.rev||0)).at(-1);
    if(entry){lastStory=entry.story;if(!dialog.open&&!document.hidden)present(lastStory)}
    else if(old&&s.phase!==old.phase)FX.stop();
    // A turn belongs to the actor, even when another seat is asked to defend.
    // Initial snapshots, polling, drafts and the second action must be quiet.
    if(change && prev?.code===next.code && old?.phase==='PLAY' && s.phase==='PLAY' &&
       old.round===s.round && old.currentPlayer!==s.currentPlayer && s.currentPlayer===next.seat) notifyTurn(!dialog.open && !document.hidden && entry?.story);
  }
  if(online){
    document.body.classList.add('online-mode');
    exportButton.hidden=true;document.getElementById('import-btn').hidden=true;
    const warm=()=>{if(soundEnabled){window.NovaSound?.warmup();window.SGAsteroidAudio?.warmup()}};
    window.addEventListener('pointerdown',warm,{once:true});
  }

  document.getElementById('modal-close').addEventListener('click', closeModal);
  dialog.addEventListener('cancel', clearModal);
  // closeModal already cleared the old UI synchronously. A queued close event
  // must not cancel the next player's handoff sound or a newly opened dialog.
  dialog.addEventListener('close', () => {
    if (!dialog.open && modalBody.hasChildNodes()) clearModal();
  });
  document.getElementById('help-btn').addEventListener('click', () => { if (SG) showHelp(); });
  FX.init();
  soundButton?.addEventListener('click', toggleSound);
  renderSoundPreference();
  document.getElementById('home-link').addEventListener('click', event => { event.preventDefault(); if(online)return leaveTable();menuVisible = true; resetPrivate(); render(); });
  document.getElementById('import-btn').addEventListener('click', () => importInput.click());
  exportButton.addEventListener('click', exportSave);
  importInput.addEventListener('change', importSave);
  if (!SG) {
    root.replaceChildren(add(el('section', 'panel setup'), el('h2', '', '游戏文件未完整加载'), el('p', 'muted', '请解压完整的游戏文件夹，保持脚本、样式表和 assets 文件夹的位置，再打开 index.html。')));
  } else if(online) link.bind({render:acceptRoom,status:networkStatus,hint:notify,
    theatre:()=>{libraryTab='features';showTheatre()},listen:()=>{libraryTab='audio';showTheatre()},local:()=>location.assign('?local=1')});
  else render();
}());
