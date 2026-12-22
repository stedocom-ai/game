/* English UI strings and complete rules reference. Dynamic labels retain player names and numbers. */
(function () {
  "use strict";
  const copy = {
    "回响": "Echo",
    "回响 1/2 · 下次许愿可多选一个效果": "Echo 1/2 · Next wish adds an effect",
    "回响 0/2 · 再许愿两次触发": "Echo 0/2 · Two wishes to go",
    "回响 2/2 · 本次触发": "Echo 2/2 · Active now",
    "回响 1/2 · 下次触发": "Echo 1/2 · Ready next time",
    "请选择回响效果": "Choose an Echo effect",
    "下次许愿开始累计回响": "Echo starts with your next wish",
    "愿力回响": "Wish Echo",
    "愿力回响 · 抽 2 张牌": "Wish Echo · Draw 2 cards",
    "必选一项，可重复": "Choose one, repeats allowed",
    "抽 4 张牌": "Draw 4 cards",
    "星座": "Constellation",
    "许愿": "Wish",
    "登月": "Lunar",
    "星云": "Nebula",
    "打击": "Strike",
    "防御网": "Defense Network",
    "发射场": "Launch Pad",
    "许愿机": "Wishing Machine",
    "戴森球": "Dyson Sphere",
    "物质工厂": "Matter Factory",
    "星星": "Star",
    "3张 → 星座组合": "3 cards → Constellation Assembly",
    "流星": "Meteor",
    "3张 → 流星许愿": "3 cards → Meteor Wish",
    "火箭": "Rocket",
    "火箭＋太空人 → 登月": "Rocket + Astronaut → Lunar Mission",
    "太空人": "Astronaut",
    "太空人＋火箭 → 登月": "Astronaut + Rocket → Lunar Mission",
    "2张 → 星云成长": "2 cards → Nebula Growth",
    "陨石": "Asteroid",
    "陨石＋星星 → 陨石打击": "Asteroid + Star → Asteroid Strike",
    "星雨": "Star Rain",
    "抽2张牌": "Draw 2 cards",
    "黑洞": "Black Hole",
    "弃其余手牌，得分并抽牌": "Discard your other cards, score, then draw",
    "流星雨": "Meteor Shower",
    "配1流星＋1其他牌 → 许愿": "Add 1 Meteor + 1 other card → Wish",
    "星辰闪耀": "Starlight Power",
    "配1星星 → 星座或抽牌": "Add 1 Star → Gain a Constellation or draw",
    "摘星揽月": "Celestial Harvest",
    "小行星带": "Asteroid Belt",
    "抽1张，或付费偷取组合": "Draw 1 card or pay to steal a combo",
    "总分至少250分。": "Score at least 250 points.",
    "解锁全部5座基地，并达到160分。": "Unlock all 5 bases and score at least 160 points.",
    "拥有至少13组登月计划，并达到180分。": "Have at least 13 Lunar Missions and score at least 180 points.",
    "累计成功偷取至少6次，并达到80分。": "Steal successfully at least 6 times and score at least 80 points.",
    "至少8组许愿、4组星座、3组星云，并达到160分。": "Have at least 8 Meteor Wishes, 4 Constellations and 3 Nebula Growths. Score at least 160 points.",
    "至少8组星座、另一同种组合至少6组，并达到170分。": "Have at least 8 Constellations and 6 combos of any one other type. Score at least 170 points.",
    "玩家1": "Player 1",
    "玩家2": "Player 2",
    "玩家3": "Player 3",
    "玩家4": "Player 4",
    "愿力飞升": "Wish Ascension",
    "临时": "Temporary",
    "可跨轮持有": "Carries over between rounds",
    "开": "On",
    "关": "Off",
    "演出已跳过": "Animation skipped",
    "本局的组合、事件和交易结果会记录在这里。": "This log records combos, events and trades during the game.",
    "回到对局": "Back to game",
    "重播最近一次": "Replay latest",
    "公开战报": "Public Reports",
    "高光特写": "Highlights",
    "组合与事件": "Combos & Events",
    "五大纪元": "Five Epochs",
    "音效与音量": "Sound & Volume",
    "演出预览": "FX Preview",
    "试播不影响对局和存档，按 Esc 可跳过。": "Previews leave your game and save untouched. Press Esc to skip.",
    "返回": "Return",
    "已自动保存 · 本机浏览器": "Autosaved in this browser",
    "自动保存不可用 · 可手动导出": "Autosave unavailable · Export manually",
    "当前浏览器不能保存本地存档，对局仍可继续；可使用“导出存档”。": "This browser can’t save locally. You can keep playing and use Export to keep a copy.",
    "这个操作目前不可用。": "This action is unavailable right now.",
    "跳过本次战报": "Report skipped",
    "取消": "Cancel",
    "确认": "Confirm",
    "无法开始对局。": "Couldn’t start the game.",
    "没有找到可继续的本地存档。": "No local save found.",
    "已读取本地存档": "Local save loaded",
    "数据格式不正确": "Invalid data format",
    "仰望星空": "Stargazing",
    "轮抽手牌，建造星际基站。在星港抢先交易，或把最后一次行动留给愿望。": "Draft your hand and build bases among the stars. Trade early at the starport or save your last action for a wish.",
    "3–4 人": "3–4 players",
    "完全离线": "Fully offline",
    "私密交接": "Private handoff",
    "星港集市": "Starport Market",
    "召集探索者": "Gather your crew",
    "共用一台设备，轮到自己再查看手牌。": "Share one device. Wait for your turn to look at your hand.",
    "开始新对局  →": "Start new game  →",
    "玩家": "Player",
    "开始新对局": "Start new game",
    "新对局会替换浏览器中的自动存档。": "Starting a new game replaces this browser’s autosave.",
    "如果要保留旧对局，可以先继续并导出存档。": "To keep the previous game, resume it first and export your save.",
    "开始新局": "Start game",
    "这台浏览器保存着一场对局。": "This browser has a saved game.",
    "找到本地存档；继续时将检查其完整性。": "Local save found. It will be checked when you resume.",
    "继续本地存档": "Resume saved game",
    "玩家战况": "Players",
    "分数 / 组合": "Score / Combos",
    "离线": "Offline",
    "⚑ 本轮先手": "⚑ Goes first",
    "等待护航响应": "Awaiting defense",
    "等待领取奖励": "Claiming reward",
    "已锁定": "Locked in",
    "选牌中": "Picking",
    "已就绪": "Ready",
    "查看结算": "Reviewing results",
    "已退出本轮": "Passed",
    "正在选牌": "Drafting",
    "正在行动": "Taking a turn",
    "等待": "Waiting",
    "对局记录": "Game Log",
    "战报 ↗": "Reports ↗",
    "轮抽完成后，每人额外抽2张。额外牌不参与传包。": "After the draft, everyone draws 2 extra cards. Keep these cards out of the packs.",
    "轮抽结束，额外补牌已结算。": "Draft complete. Everyone has drawn their extra cards.",
    "正常建立组合、结算流星雨：额外2分。偷取、转换及星辰闪耀不触发。": "Get +2 points for each regular combo play or Meteor Shower. Steals, conversions and Starlight Power give no bonus.",
    "首次行动前和每次行动结算后，手牌为正偶数可抽 1 张，每轮限 3 次。": "Before your first action each round and after each action, you may draw 1 if you hold an even number of cards (2 or more). Limit 3 draws per round.",
    "常规黑洞已移至场外。每轮开始获得临时黑洞，弃 X 张得 2X 分，抽 X+2 张。": "The regular Black Hole is set aside. Gain a temporary Black Hole each round. Discard X cards to score 2X points and draw X + 2 cards.",
    "当前纪元及本轮规则": "Current epoch and round rules",
    "本局已结束，无需推进纪元。": "Game over. The epoch ends here.",
    "下轮更换纪元": "New epoch next round",
    "本轮结束后更换纪元": "Epoch changes after this round",
    "下轮继续本纪元": "Same epoch next round",
    "选择要查看进度的玩家": "Choose a player to view their progress",
    "总分": "Total score",
    "永久解锁基地": "Bases unlocked",
    "当前登月计划": "Current Lunar Missions",
    "累计成功偷取": "Successful steals",
    "当前流星许愿": "Current Meteor Wishes",
    "当前星座组合": "Current Constellations",
    "当前星云成长": "Current Nebula Growths",
    "其他同一类型组合（取最多者）": "Largest count of one other combo type",
    "本局选定以下4项契约。进度不锁定，轮末按当时的状态判胜。": "These 4 contracts are in play. Progress can change until the victory check at the end of each round.",
    "愿力达到13及以上还可满足“愿力飞升”，独立算1个目标。轮末先比较目标数，再比较总分。": "At 13 or more Wish Power, Wish Ascension counts as a separate objective. At round end, compare objectives met, then total scores.",
    "本局胜利契约 · 4项": "Victory Contracts · 4 in play",
    "返回游戏": "Back to game",
    "已永久解锁": "Permanently unlocked",
    "首次达到门槛，基地永久解锁。数量下降不会失去能力；本行动中新解锁的打出奖励从后续行动生效。": "A base stays unlocked once you meet its threshold, even if your combo count drops. Play bonuses apply from your next action.",
    "流派任务 · 占本次购买机会": "Mission · Counts as your purchase",
    "普通商品": "Item",
    "在售 · 本张只有一份": "Available · One copy in this slot",
    "本轮星港集市": "This round’s Starport Market",
    "集市详情": "Market details",
    "✦ 星港集市": "✦ Starport Market",
    "退出本轮时限购 1 件": "Buy 1 when you pass",
    "任务在售": "Mission available",
    "商品在售": "For sale",
    "当前没有可展示的市场牌。持有中的实体牌不会被抽回补货。": "No offers right now. Cards held by players stay out of the market.",
    "3人每轮最多亮2件普通商品＋1任务；4人亮3件＋1任务。同款实体可以同时出现。买走的牌离开可抽库存，使用或到期后才归还。": "Each round offers up to 2 items and 1 mission with 3 players, or 3 items and 1 mission with 4 players. Multiple copies may appear. Purchased cards stay out of stock until used or expired.",
    "本轮货位": "This round’s offers",
    "本轮暂无货位。": "No offers this round.",
    "公开持有与任务": "Public inventory & missions",
    "目前没有持有的商品或一次性奖权。": "No items or one-use rewards.",
    "以任务说明为准": "See the mission details",
    "未持有进行中的流派任务。每人最多同时一张。": "No active mission. Each player may hold one at a time.",
    "全部15张市场牌 · 商品与任务规则": "All 15 market cards · Items and missions",
    "星港集市 · 公开查看": "Starport Market · Public view",
    "护航响应": "Escort response",
    "领取临时事件": "Claim a temporary event",
    "领取任务奖励": "Claim mission reward",
    "你的组合正受到影响，请决定是否使用信标。": "A combo of yours is under attack. Decide whether to use your Escort Beacon.",
    "只有你能查看备选奖励和自己的手牌。": "Only you can see your reward options and your hand.",
    "查看攻防选择": "View defense options",
    "查看奖励": "View rewards",
    "选择后立即结算，不消耗行动。": "Your choice takes effect immediately and costs no action.",
    "选 1 张加入手牌，不占用行动。": "Add 1 card to your hand at no action cost.",
    "胜利契约 · 4项  ↗": "Victory Contracts · 4  ↗",
    "点击查看卡图、条件与各玩家进度": "View cards, goals and player progress",
    "点击查看全部基地效果": "View all base abilities",
    "愿力": "Wish Power",
    "抽牌": "Draw",
    "主牌库含 2 张星辰闪耀，其他事件各 1 张。临时牌另从供应区获得。": "The main deck contains 2 Starlight Power cards and 1 of each other event. Temporary cards come from a separate supply.",
    "事件": "Event",
    "飞升": "Ascension",
    "Lv.2 每轮初抽 1 张。Lv.4 立即及后续轮初各得 1 张临时流星雨。Lv.5 后每许愿 2 次可再抽 2 张或加分，含流星雨，跨轮累计。Lv.13 轮末飞升。": "Lv. 2 draws 1 each round. Lv. 4 grants a temporary Meteor Shower now and each round. After reaching Lv. 5, every 2 wishes grant a choice of drawing 2 or scoring bonus points. Showers count and progress carries over. Lv. 13 grants Ascension at round end.",
    "陨石 / Asteroid · 与星星组成陨石打击，可摧毁或转换组合。": "Asteroid · Pair with a Star for an Asteroid Strike to destroy or convert a combo.",
    "陨石 + 星星 → 摧毁或转换组合": "Asteroid + Star → Destroy or convert a combo",
    "临时 · 离手即归还": "Temporary · Return when played or discarded",
    "仅供选择参考": "For reference only",
    "你已用完两次行动。请选择留牌或退出本轮。": "Both actions used. Keep your hand or pass for the round.",
    "你还可以行动 1 次，也可以留牌或退出本轮。": "You have 1 action left. You can also keep your hand or pass for the round.",
    "你最多可以行动两次，退出本轮时可在星港交易。": "Take up to 2 actions. You can shop at the starport when you pass.",
    "查看": "View",
    "牌包": "Pack",
    "手牌": "Hand",
    "手牌已隐藏，接到设备后再查看。": "Your hand is hidden. Wait for the device before revealing it.",
    "当前轮抽包没有可选牌。": "No cards to choose from in this pack.",
    "取消锁定": "Unlock pick",
    "锁定这张牌": "Lock in pick",
    "确认选牌并交接": "Confirm and hand over",
    "星云取样器": "Nebula Sampler",
    "小行星带 · 抽牌": "Asteroid Belt · Draw",
    "小行星带 · 偷取": "Asteroid Belt · Steal",
    "抽牌不消耗行动。": "Drawing costs no action.",
    "抽到的牌可以直接用于第二次行动。": "You can use the card you draw for your second action.",
    "两次行动已用完，抽牌不会增加行动次数。": "Both actions are spent. Drawing does not grant another action.",
    "抽 1 张": "Draw 1 card",
    "偷取对手 1 组，按控制价值转移分数": "Steal 1 opposing combo and transfer its Control Value in points",
    "免费抽 1 张": "Draw 1 card for free",
    "清空": "Clear",
    "星云取样器 · 再选 1 张其他常规资源": "Nebula Sampler · Choose 1 other standard resource",
    "需要陨石和星星各 1 张": "You need 1 Asteroid and 1 Star",
    "这些牌不能一起打出，点已选牌可撤回。": "You can’t play these cards together. Tap a selected card to undo it.",
    "可补选": "Complete with",
    "快捷选牌": "Quick pick",
    "另选 1 张": "Pick 1 more",
    "返回手牌": "Back to hand",
    "上一步": "Back",
    "双轨 · 选择摧毁目标": "Dual Strike · Choose a target to destroy",
    "双轨打击 · 转换自己的组合": "Dual Strike · Convert your own combo",
    "选择双轨转换": "Choose a Dual Strike conversion",
    "跳过并保留任务奖励": "Skip and keep the mission reward",
    "跳过转换": "Skip conversion",
    "摧毁成功，可继续转换 1 组。": "Target destroyed. You may now convert 1 combo.",
    "护航挡下了摧毁，你仍可转换 1 组。": "An Escort Beacon blocked the hit. You may still convert 1 combo.",
    "请选择可转换的组合或跳过。": "Choose a valid conversion or skip.",
    "点选新类型立即转换。只结算控制值，不触发新组合效果。": "Choose a new type to convert immediately. Only Control Values apply. The new combo’s effects do not trigger.",
    "可转换刚建立的陨石打击，不额外消耗行动。": "You can convert the Strike you just built. This costs no extra action.",
    "点选目标立即打击。即使被护航挡下，仍可选择转换。": "Choose a target to strike immediately. You can still convert if an Escort Beacon blocks the hit.",
    "打击后可用任务奖励转换 1 组": "After the strike, you may spend your mission reward to convert 1 combo",
    "打击后可再转换 1 组": "After the strike, you may convert 1 combo",
    "仅转换自己的组合": "Convert only",
    "偷取对手组合": "Steal an opponent’s combo",
    "摧毁对手组合": "Destroy an opponent’s combo",
    "选择目标后，继续选择自己的转换组合。": "Pick a target, then choose one of your own combos to convert.",
    "点选组合即出牌。对手可用护航信标抵消，受戴森球保护的星座已排除。": "Choose a combo to play immediately. An Escort Beacon can block the attack. Constellations protected by a Dyson Sphere are excluded.",
    "转换 · 选择旧组合": "Convert · Choose a combo",
    "打击先 +1 组，新建的打击也可用于转换。": "Gain 1 Strike first. You can convert the Strike you just gained.",
    "点选新类型即出牌。扣除旧组合的控制值，获得新组合的控制值。转成星云固定得 3 分。新组合不触发额外效果。": "Select a type to play. Lose the old combo’s Control Value and gain the new one’s. Nebula Growth always grants 3 points on conversion. No new combo effects trigger.",
    "移除 1 组，扣除控制价值": "Remove 1 combo and deduct its Control Value",
    "转换自己的组合": "Convert your own combo",
    "先选旧组合，再选新类型": "Choose a combo, then a new type",
    "摧毁并转换": "Destroy and convert",
    "使用任务奖励，依次执行两个效果": "Use your mission reward to apply both effects in order",
    "依次执行两个效果，只用 1 次行动": "Apply both effects in order for 1 action",
    "陨石打击": "Asteroid Strike",
    "本次打击将消耗双轨模组，任选一种方式。": "This Strike uses your Dual Strike Module. Choose a mode.",
    "选择此次打击的效果。": "Choose the effect of this Strike.",
    "常规许愿": "Standard wish",
    "消耗许愿增幅器": "Use Wish Amplifier",
    "消耗任务双选权": "Use double-wish reward",
    "抽 2 张牌": "Draw 2 cards",
    "愿力 +1": "+1 Wish Power",
    "不消耗额外物品": "No extra item needed",
    "点选效果即出牌，消耗 1 次行动。": "Choose an effect to play immediately for 1 action.",
    "请选择一组合法的配方或事件费用牌。": "Select a valid combo recipe or the cards required for an event.",
    "打出黑洞": "Play Black Hole",
    "弃牌并打出": "Discard and play",
    "已有进行中的任务": "You already have an active mission",
    "已持有护航信标": "You already have an Escort Beacon",
    "付款后需另留 1 张常规资源": "Keep 1 extra standard resource to store",
    "常规资源不足": "Too few standard resources",
    "接取任务 →": "Accept mission →",
    "选择商品 →": "Choose item →",
    "退出后本轮不能再行动，仍可受到攻击或使用护航信标。": "Once you pass, you can take no more actions this round. Opponents can still attack you, and you can still use an Escort Beacon.",
    "本轮货位已售罄。": "Sold out for this round.",
    "没有可付款的常规资源。事件和临时牌不能付款。": "No standard resources to spend. Events and temporary cards can’t pay for purchases.",
    "不购买，确认 Pass": "Pass without buying",
    "确认 Pass": "Confirm pass",
    "Pass · 退出本轮前选购": "Pass · Shop before leaving the round",
    "Pass · 确认退出本轮": "Pass · Leave this round?",
    "另选 1 张常规资源寄存，下轮轮抽后取回": "Choose 1 more standard resource to store. Get it back after the next draft.",
    "尚未选牌": "No cards selected",
    "尚未指定": "No card chosen",
    "接取": "Accept",
    "购买": "Buy",
    "重选": "Choose again",
    "取消 Pass": "Cancel pass",
    "用 1 张常规资源换 1 张临时资源，不消耗行动。": "Trade 1 standard resource for 1 temporary resource at no action cost.",
    "定向换牌 · 选择临时资源": "Targeted Swap · Choose a temporary resource",
    "定向换牌 · 选择交出的资源": "Targeted Swap · Choose a resource to give up",
    "本次跳过": "Skip this time",
    "可先定向换牌，再尝试出牌。": "Try a Targeted Swap before playing.",
    "留牌等待下次行动，或 Pass 选购并退出本轮。": "Keep your cards for your next turn, or pass to shop and leave this round.",
    "请 Pass 退出本轮，可在退出前购买商品或接取任务。": "Pass to leave this round. You may buy an item or accept a mission first.",
    "两次行动已用完": "Both actions used",
    "当前没有可打出的组合或事件": "No playable combos or events",
    "集市奖励": "Market reward",
    "本轮行动已结束。": "Play has ended for this round.",
    "交接中 · 手牌已隐藏": "Passing the device · Hand hidden",
    "仅供参考，不参与传牌": "For reference · These cards stay with you",
    "仅你可见": "Only you can see these cards",
    "点击选牌 · 快捷选牌优先临时牌": "Tap to select · Quick pick uses temporary cards first",
    "从上方牌包选出你的第一张牌。": "Choose your first card from the pack above.",
    "没有剩余手牌。": "No cards left in hand.",
    "任务奖励详情": "Mission reward details",
    "打出组合 / 事件": "Play combo / event",
    "选择偷取目标": "Choose a target to steal from",
    "选择效果": "Choose an effect",
    "打出": "Play",
    "结束行动 · 留牌": "End turn · Keep hand",
    "Pass · 退出本轮": "Pass · Leave round",
    "本轮尚无达成目标": "No objectives met this round",
    "ROUND-END · 公共结算": "ROUND END · RESULTS",
    "时空折叠 · 保留常规手牌，临时牌已归还，本轮不计余牌分。": "Time Fold · Standard cards carry over. Temporary cards returned. No points for cards in hand.",
    "已就绪 · 等待其他玩家": "Ready · Waiting for others",
    "下一轮更换纪元": "New epoch next round",
    "先比较达成的公开目标数量（含愿力飞升），再比较总分。两者相同，共享胜利。": "Whoever meets the most public objectives wins, including Wish Ascension. Total score breaks ties. If scores also match, share the victory.",
    "返回大厅": "Back to lobby",
    "回到开始页面": "Back to start",
    "轮抽阶段": "Draft phase",
    "出牌阶段": "Play phase",
    "轮末结算": "Round results",
    "最终结算": "Final results",
    "本轮先手": "First player",
    "联机轮抽与出牌": "Online drafting and play",
    "轮抽、出牌与私密交接": "Drafting, playing and private handoffs",
    "开局前，房主可在等候室切换三人局和四人局。每人用自己的设备轮抽。全员锁定前，点击「取消锁定」即可改选。打出组合时只有当前玩家可以操作，护航和领奖由对应玩家选择。轮末所有人点准备后进入下一轮。刷新或断线后用原浏览器返回房间。": "Before the game starts, the host can switch between 3 and 4 players in the waiting room. Everyone drafts on their own device. Select “Unlock pick” to change your choice before everyone locks in. During play, only the active player takes actions. Defenders and reward recipients make their own choices. The next round starts when everyone is ready. After a refresh or disconnect, rejoin in the same browser.",
    "每轮先准备、轮抽，再轮流行动，直到所有人退出本轮。一个纪元持续两轮。先手每轮顺时针轮换。": "Each round starts with setup and drafting. Then take turns until everyone has passed. Each epoch lasts two rounds. The first player rotates clockwise every round.",
    "新开三人局有 5 张火箭和 5 张太空人，四人局各 7 张。旧对局保留原有牌数。": "New games start with 5 Rockets and 5 Astronauts for 3 players, or 7 of each for 4 players. Games in progress keep their original decks.",
    "常规效果": "Standard effect",
    "额外效果": "Extra effect",
    "本次许愿": "This wish",
    "选一项": "Choose one",
    "可选，最多一项": "Optional · Max 1",
    "打出流星雨": "Play Meteor Shower",
    "打出组合": "Play combo",
    "先选常规效果，再选择是否使用强化。": "Choose your standard effect first. You can then add one extra effect.",
    "再次点击已选的额外效果可取消强化。": "Tap the selected extra effect again to remove it.",
    "已选愿力，增幅器将保留。": "Wish Power selected. You’ll keep the Amplifier.",
    "强化需与常规效果不同。不选则保留强化。": "A boost must differ from your main choice. Skip it to keep the boost.",
    "选择后可修改，确认打出才会结算。": "You can change your choices until you play.",
    "立即获得 1 张临时流星雨": "Gain a temporary Meteor Shower now",
    "点击快捷配方或逐张选牌。许愿时先选常规效果。三张流星可以再用一项强化。回响只能选抽 2 张或额外得分，可以重复。确认打出后一起结算。": "Use a shortcut or select cards individually. Choose the main wish first. Only a three-Meteor recipe can use a boost. For Echo, choose draw 2 or bonus points only. You may repeat a choice. Confirm to resolve everything together.",
    "三愿合鸣 · 抽 2 张牌": "Wish Chorus · Draw 2 cards",
    "三愿合鸣 · 愿力 +1": "Wish Chorus · +1 Wish Power",
    "许愿增幅器 · 抽 2 张牌": "Wish Amplifier · Draw 2 cards",
    "许愿增幅器 · 愿力 +1": "Wish Amplifier · +1 Wish Power",
    "页头可切换完整、简短和关闭。普通提示不锁定操作，点击或按 Esc 可跳过特写。战报保留结算数据。音效开关独立于画面，在「音效与音量」可试听、更换音色和单独调节每种音效的音量。": "Use the header to choose full, brief or no animations. You can keep playing during ordinary notices. Tap or press Esc to skip a highlight. Reports preserve the results. Sound works independently. Open Sound & Volume to preview sounds, switch tones and adjust each effect separately.",
    "通常每人轮抽 7 张，时空折叠为 6 张。每次从牌包选 1 张，所有人锁定后统一传包。轮抽包上方显示谁传给谁，传牌顺序每轮反转。最后 1 张自动保留。下方显示自己的已有手牌，这些牌不参与传递。": "Draft 7 cards each, or 6 during Time Fold. Pick 1 card per pack. Once everyone locks in, pass the packs as shown above your cards. The order reverses each round. Keep the last card automatically. The hand below the pack stays with you.",
    "每回合最多执行 2 个行动，每个行动打出 1 个组合或 1 张事件牌。第一次行动及其奖励结算完毕后，刚抽到的牌就能用于第二次行动。": "Take up to 2 actions per turn. Play 1 combo or 1 event per action. Once your first action and its rewards resolve, you can use any cards you drew for your second action.",
    "完成至少 1 个行动后，可以选「结束行动」留牌，等本轮再次轮到你。选「Pass」则退出本轮，先决定是否购物，再结算余牌。用完 2 个行动后仍可二选一。全部即时效果结算后若手牌为空，则自动退出本轮。": "After 1 or 2 actions, choose End turn to keep your hand until your next turn this round. Choose Pass to leave the round. Shop first if you wish, then resolve the cards left in your hand. If your hand is empty after all immediate effects resolve, you pass automatically.",
    "五种组合 · 配方、基础分与控制价值": "Five combos · Recipes, base points and Control Value",
    "付出材料后只记录组合数量。建立星云时，n 为建立后你持有的星云总组数，包含此前偷来或转换得到的星云。": "After you spend the cards, only the combo count remains. When you build Nebula Growth, n is the new total you control, including combos gained through earlier steals and conversions.",
    "3星星": "3 Stars",
    "无额外效果": "No extra effect",
    "流星许愿": "Meteor Wish",
    "3流星": "3 Meteors",
    "抽2张、额外得分或愿力+1。额外得分为本次建立后持有的流星许愿组数＋2。": "Draw 2 cards, score bonus points or gain 1 Wish Power. The bonus equals your Meteor Wish count after this play + 2.",
    "1火箭＋1太空人": "1 Rocket + 1 Astronaut",
    "抽1张": "Draw 1 card",
    "2星云": "2 Nebulas",
    "2n＋1": "2n + 1",
    "正常建立或使用星云取样器时按新组数计分。转换成星云只得 3 分": "Use the new count for regular builds and Nebula Sampler builds. Converting into Nebula Growth grants only 3 points.",
    "1陨石＋1星星": "1 Asteroid + 1 Star",
    "摧毁对手，或转换自己一个组合；新记录的打击也可转换": "Destroy an opponent’s combo or convert one of your own, including the Strike you just gained.",
    "组合": "Combo",
    "配方": "Recipe",
    "基础分": "Base points",
    "控制值": "Control Value",
    "效果": "Effect",
    "偷取、摧毁与转换": "Stealing, destroying and converting",
    "选择对手已有的 1 组。摧毁时，对手减少 1 组并扣除固定控制值。偷取时，你还会增加同类组合 1 组，获得相同的控制值，并记 1 次成功偷取。": "Choose 1 combo an opponent controls. Destroying it removes that combo and deducts its fixed Control Value from their score. When you steal it, you also gain 1 combo of that type, the same number of points and 1 successful steal.",
    "自我转换时，移除自己的 1 组，扣除其控制值，再增加另一类型的 1 组，获得新组合的控制值。免付新配方，不触发新组合的效果或打出奖励，也不计偷取次数。": "Remove 1 of your combos and deduct its Control Value. Add 1 combo of a different type and gain its Control Value. Skip the new recipe. The new combo grants no extra effects or play bonuses. Conversions do not count as steals.",
    "例如，已有 2 组星云，把 1 组登月转为第 3 组星云，扣 3 分、得 3 分，总分不变。之后正常建立第 4 组星云，基础分为 9 分。星云被摧毁、被偷或转出都只扣 3 分，偷来星云也只得 3 分。": "Converting a Lunar Mission into your third Nebula Growth costs 3 points and earns 3. Your score stays the same. Building your fourth normally earns 9 base points. Losing or stealing a Nebula Growth changes your score by 3 points.",
    "以前获得的奖励与星云高额基础分不会被追回。偷来或转换的组合可解锁基地。戴森球只保护所属玩家的星座，其他组合仍可被攻击；可以转换自己的受保护星座。": "Earlier bonuses and extra Nebula Growth points stay with you. Stolen and converted combos can unlock bases. A Dyson Sphere shields only its owner’s Constellations. Other combos remain vulnerable, and you may convert your own protected Constellations.",
    "六种事件 · 选好费用后选择效果与目标": "Six events · Choose payment, then effects and targets",
    "无额外费": "None",
    "抽2张。": "Draw 2 cards.",
    "弃掉其余全部手牌，X含临时牌与事件但不含所打黑洞；得X分，抽X+2张。熵增时只把分数变为2X。": "Discard all other cards in your hand. X counts temporary cards and events, excluding the Black Hole you played. Score X points and draw X + 2 cards. During Entropy Epoch, score 2X instead. The draw stays the same.",
    "1流星＋1其他任意牌": "1 Meteor + any other card",
    "计 1 组流星许愿，得 3 分并选择愿望。适用已解锁的许愿机与星光璀璨奖励。": "Gain 1 Meteor Wish, score 3 points and choose a wish. Wishing Machine and Starlight Brilliance bonuses apply when active.",
    "两种效果都付1星星": "1 Star for either effect",
    "得1组星座与6分，或每2组现有星座抽1张，向上取整。获得星座不触发星光奖励。": "Gain 1 Constellation and 6 points, or draw 1 card per 2 Constellations you control, rounded up. The free Constellation does not trigger Starlight Brilliance.",
    "抽1张，或每4组现有登月计划抽1张，向上取整。每张摘星揽月最多抽4张，临时牌和所有纪元都适用。": "Draw 1 card or 1 per 4 Lunar Missions you control, rounded up. The 4-card limit applies to each Celestial Harvest in every epoch, including temporary copies.",
    "抽1张无额外费；偷取另付1陨石＋1其他任意牌": "Draw 1 for free. To steal, pay 1 Asteroid + any other card.",
    "选择抽牌，或偷取一个合法组合。": "Draw a card or steal an eligible combo.",
    "额外费用": "Extra cost",
    "永久基地与愿力": "Permanent bases and Wish Power",
    "基地首次达标立即、永久解锁，数量下降也不失去。解锁赠牌立即领取。打出奖励从后续行动开始生效。": "A base unlocks immediately and stays unlocked even if your count drops. Take any unlock cards right away. Play bonuses start on your next action.",
    "3打击": "3 Strikes",
    "后续轮初得临时陨石；已解锁后打出陨石打击额外4分。": "Gain a temporary Asteroid at the start of each later round. Future Asteroid Strikes score 4 extra points.",
    "5登月": "5 Lunar Missions",
    "解锁立即得临时摘星揽月；以后每逢偶数轮开始再得 1 张。": "Gain a temporary Celestial Harvest immediately and another at the start of each later even round.",
    "4许愿": "4 Wishes",
    "正常许愿或流星雨额外6分，基础与控制值仍3。": "Get 6 extra points for a regular Meteor Wish or Meteor Shower. Base points and Control Value stay at 3 each.",
    "5星座": "5 Constellations",
    "星座不能被对手摧毁/偷取；每轮结束时每组星座得 3 分，解锁当轮也结算。": "Opponents can’t destroy or steal your Constellations. Score 3 points per Constellation at the end of every round, including the round you unlock this base.",
    "5星云": "5 Nebula Growths",
    "后续轮初每3组当前星云抽1张，向下取整。": "At the start of each later round, draw 1 card per 3 Nebula Growths you control, rounded down.",
    "2 级起每轮初抽 1 张。4 级立即及后续每轮初各得 1 张临时流星雨。升至 5 级后的下一次许愿起，每 2 次流星许愿或流星雨触发 1 次回响，跨轮累计。回响只能选抽 2 张或额外得分，可与已选效果相同。回响不增加组数、基础分、打出奖励或许愿次数。13 级及以上轮末满足飞升。": "At level 2, draw 1 each round. At level 4, gain a temporary Meteor Shower immediately and at the start of each later round. Starting with your next wish after reaching level 5, every 2 Meteor Wishes or Meteor Showers grant an Echo. Progress carries over. Echo lets you draw 2 cards or score bonus points. You may repeat a choice. It adds no combo, base points, play bonuses or wish progress. Level 13 grants Ascension at round end.",
    "能力": "Ability",
    "门槛": "Threshold",
    "五种纪元 · 每个纪元持续两轮": "Five epochs · Two rounds each",
    "大发现": "Age of Discovery",
    "轮抽完成后，每人按先手顺序额外抽2张。": "After drafting, each player draws 2 extra cards in turn order, starting with the first player.",
    "星光璀璨": "Starlight Brilliance",
    "正常打出组合或结算流星雨许愿，额外2分；偷取、转换与星辰闪耀获得星座不触发。": "Get 2 extra points for a regular combo play or a Meteor Shower wish. Steals, conversions and Constellations gained through Starlight Power do not trigger the bonus.",
    "双子相位": "Gemini Phase",
    "每轮首次行动前和每次行动完整结算后，若手牌为正偶数（含临时牌），可免费抽 1 张。每人每轮最多抽 3 次。跳过不占次数，下次行动结算后再检查。": "Before your first action each round and after each action fully resolves, you may draw 1 free card if your hand size is even and at least 2. Include temporary cards. Each player gets up to 3 draws per round. Skipping costs nothing. Check again after your next action.",
    "时空折叠": "Time Fold",
    "两轮都轮抽6张。第一轮Pass保留常规手牌、不计弃牌分；第二轮Pass弃掉常规牌、不计弃牌分。临时牌始终归还。": "Draft 6 cards in both rounds. When you pass, keep standard cards in the first round and discard them in the second. Neither round gives discard points. Always return temporary cards.",
    "熵增": "Entropy Epoch",
    "纪元持续的两轮，常规黑洞移至场外，纪元结束再洗回。每人每轮开始获得 1 张临时黑洞。黑洞弃牌得分翻倍，抽牌数量不变。": "Set the regular Black Hole aside for both rounds of this epoch, then shuffle it back. Everyone gains a temporary Black Hole at the start of each round. Double discard points, with the usual draw.",
    "纪元": "Epoch",
    "牌区、牌库耗尽与轮末胜利": "Card zones, empty decks and winning at round end",
    "常规资源使用或弃置进入资源弃牌堆。常规事件只要离手，就进入本轮事件区，本轮结束清理时才回到牌库。临时牌使用或弃置立即归还，绝不进入上述牌区；普通Pass只为常规牌每张给1分。": "Used or discarded standard resources go to the resource discard pile. Standard events enter the event zone whenever they leave your hand and return to the deck during round-end cleanup. Return temporary cards immediately when used or discarded, outside both zones. A normal pass awards 1 point per standard card only.",
    "抽牌堆耗尽只重洗资源弃牌堆；两者都空就尽量抽到可用数量，不欠牌。轮抽不足时每人领相同的最大包，余牌留抽牌堆。": "If the draw pile runs out, shuffle only the resource discard pile back in. If both run out, draw as many as possible with no cards owed. For a short draft, deal the largest equal packs possible and leave extras in the draw pile.",
    "所有人退出本轮后，先结算戴森球等轮末能力，再以当前计数和分数检查 4 张公开契约及愿力飞升。无人达标则清理牌区、按纪元处理保留手牌、轮换先手，进入下一轮。": "After everyone passes, resolve round-end abilities such as Dyson Sphere. Use current counts and scores to check the 4 public contracts and Wish Ascension. If no one qualifies, clear the card zones, carry over cards as the epoch allows, rotate the first player and begin the next round.",
    "游戏只在轮末判胜。比较达成的4张选定契约数＋愿力飞升（算1项），再比总分，仍相同则并列获胜。偷取次数与已解锁基地永久记录，其余数量按轮末当前值检查。": "Victory is checked only at round end. Compare completed contracts out of the 4 in play, adding 1 objective for Wish Ascension. Total score breaks ties. If still tied, share the win. Steals and unlocked bases are permanent records. All other counts use their values at round end.",
    "星港集市 · Pass 时购物": "Starport Market · Shop when you pass",
    "3人每轮展示2件普通商品＋1张任务；4人展示3件＋1张任务。轮抽前公开，全轮可查看。售出不补货，同款独立实体允许同时出现；持有中的商品不参加刷新。": "Each round, 3 players see 2 items and 1 mission. With 4 players, the market shows 3 items and 1 mission. Offers appear before drafting and stay visible all round. Sold slots stay empty. Multiple copies can appear at once. Cards held by players stay out of the draw.",
    "主动Pass时，可买本轮在售的一件商品或任务。只用手中非临时的6种常规资源支付，事件和临时牌不能付费。费用牌先离手，不计Pass分；再处理其余手牌。也可以不购买，直接确认Pass。选择「结束行动」留牌时不能购物。": "When you choose Pass, you may buy 1 available item or mission, or skip the market. Only the 6 standard resource types in your hand can pay. Events and temporary cards are ineligible. Spend payment cards first, scoring no pass points for them. Then resolve your remaining hand. Choosing End turn to keep your hand skips shopping.",
    "寄存除价格外，还需指定另一张未付费常规资源。封存牌下轮轮抽及补牌后取回；时空折叠首轮不展示寄存。商品与委托在独立物品区，不计手牌、不计入双子座相位的手牌数或黑洞的弃牌数。": "The Starport Locker needs 1 extra standard resource to store in addition to its price. Retrieve it after the next draft and bonus draws. The Locker is unavailable in the first round of Time Fold. Items and orders stay in a separate inventory. They do not count towards your hand size for Gemini Phase or discards for Black Hole.",
    "护航可跨轮持有，每人最多1张。被偷取或摧毁时，由防守玩家决定是否消耗；已Pass也能响应。": "Keep up to 1 Escort Beacon across rounds. If someone tries to steal or destroy your combo, you decide whether to spend it, even after you pass.",
    "护航请求会直接发到防守方的屏幕。": "Defense prompts appear directly on the defender’s screen.",
    "此时先交接身份，所有人的私密手牌保持隐藏。": "Pass the device to the defender first. All private hands stay hidden.",
    "其他商品按卡面在下轮生效，用掉或到期归还市场弃堆。物品区显示有效轮次；临时事件领取后仍须支付事件原费用。": "Other items take effect next round as shown on the card. Return used or expired items to the market discard pile. Check your inventory for expiry rounds. Temporary events still require their usual play costs.",
    "价格": "Price",
    "流派任务 · 从下一轮开始计时": "Missions · Start next round",
    "每人同时最多持有1张未完成任务。从接取后的下一轮开始计进度，限 3 个完整轮次。只统计接取后新完成的行为，条件与进度在集市详情中公开。": "You may hold 1 unfinished mission. You have 3 full rounds starting next round. Only new qualifying actions count. Everyone can see conditions and progress in Market details.",
    "完成任务后立即领取专属奖励，再从主牌库挑牌奖中选 1 张，然后才能继续出牌。未售及到期任务进入弃堆。任务牌库和弃堆都用完时，洗回已完成的任务。进行中的任务不会上架。任务不计入胜利契约。": "Claim the mission reward and choose 1 card from the bonus draw before playing again. Unsold and expired missions go to the discard pile. When the mission deck and discard pile are both empty, shuffle completed missions back in. Active missions stay with their owners. Missions do not count as Victory Contracts.",
    "任务奖励的临时牌本轮使用或轮末归还。一次性奖励会显示有效期限。轮到你时，定向换牌可用 1 张常规资源换 1 张临时星星、流星、火箭或太空人，不消耗行动。": "Play temporary mission rewards this round or return them at round end. One-use rewards show an expiry round. On your turn, Targeted Swap trades 1 standard resource for a temporary Star, Meteor, Rocket or Astronaut at no action cost.",
    "任务": "Mission",
    "条件": "Condition",
    "奖励": "Reward",
    "六项契约（每局随机公开四项）": "Six contracts · Four revealed at random each game",
    "契约": "Contract",
    "达标条件": "Requirements",
    "规则速查": "Quick Rules",
    "知道了": "Got it",
    "没有导入：存档超过2MB，请选择这份游戏导出的JSON文件。": "Import failed. The save exceeds 2 MB. Choose a JSON file exported by this game.",
    "存档已验证并导入，请按私密交接继续。": "Save verified and imported. Resume with a private handoff.",
    "导入已验证的存档": "Import verified save",
    "导入后会切换至这场对局并替换本地自动存档。": "This switches to the imported game and replaces your local autosave.",
    "导入并继续": "Import and resume",
    "存档无法通过验证": "Save validation failed",
    "决定是否护航": "Choose whether to defend",
    "挑选临时事件": "Choose a temporary event",
    "挑选任务奖励": "Choose a mission reward",
    "处理奖励": "Claim a reward",
    "决定是否抽牌": "Choose whether to draw",
    "行动": "Action",
    "等待原玩家重连，当前进度已保留。": "Waiting for the player to reconnect. Progress is saved.",
    "护航选择结束后，所有人一起查看攻防结果。": "Everyone will see the result once the defender decides.",
    "你已退出本轮，仍可以响应护航请求。": "You’ve passed this round. You can still respond to an attack with an Escort Beacon.",
    "轮到你时会自动切换到操作区。": "Your controls will appear when it’s your turn.",
    "查看战报": "View reports",
    "暂离对局": "Leave game temporarily",
    "座位和对局进度会保留。用原浏览器在大厅点击「返回」即可继续。": "Your seat and game progress will be saved. Select Return in the lobby using this browser to resume.",
    "轮到你时，其他玩家需要等你回来。": "Other players will have to wait if your turn comes up while you’re away.",
    "暂离并返回大厅": "Leave for lobby",
    "联机模式 · 3–4 人": "Online · 3–4 players",
    "联机大厅": "Online lobby",
    "请响应": "Action needed",
    "轮到你": "Your turn",
    "请选择": "Choose a card",
    "游戏文件未完整加载": "Some game files failed to load",
    "请解压完整的游戏文件夹，保持脚本、样式表和 assets 文件夹的位置，再打开 index.html。": "Extract the entire game folder, keeping the scripts, stylesheets and assets folder in place. Then open index.html.",
    "音效：开": "Sound on",
    "音效：关": "Sound off",
    "查看牌包  →": "Reveal pack →",
    "查看手牌  →": "Reveal hand →",
    "购买并确认 Pass": "Buy and pass",
    "接取并确认 Pass": "Accept and pass",
    "2／4／5／13": "2 / 4 / 5 / 13"
  };
  const count = (n, noun) => n + ' ' + noun + (+n === 1 ? '' : 's');
  const standard = n => count(n, 'standard resource');
  const combos = '星座组合|流星许愿|登月计划|星云成长|陨石打击';
  const turnLabels = {
    '决定是否护航':'deciding whether to defend',
    '选择双轨转换':'choosing a Dual Strike conversion',
    '挑选临时事件':'choosing a temporary event',
    '挑选任务奖励':'choosing a mission reward',
    '处理奖励':'claiming a reward',
    '决定是否抽牌':'deciding whether to draw',
    '行动':'taking a turn'
  };
  const possessive = new RegExp('^(.+?)的(' + combos + ')(?=，\\d+ → )');
  const baseRequirement = new RegExp('^(\\d+)组(' + combos + ')$');
  const thresholds = {
    '星座组合':'Constellations', '流星许愿':'Meteor Wishes', '登月计划':'Lunar Missions',
    '星云成长':'Nebula Growths', '陨石打击':'Asteroid Strikes'
  };
  const shortNames = {
    '星座':'Stars', '许愿':'Wishes', '登月':'Lunar', '星云':'Nebula', '打击':'Strikes'
  };
  const countLabel = (s,n) => n + (Math.abs(+n) === 1 ? ' pt' : ' pts');
  function app(s) {
    // Handle embedded errors with the same translations as standalone notices.
    for (const [intro,en] of [['存档未能通过验证：','Invalid save. '], ['没有导入：','Import failed. ']]) {
      if (s.startsWith(intro)) return en + window.SGLang.translate(s.slice(intro.length));
    }
    // Captions containing full rule sentences.
    if (s.startsWith('护航可跨轮持有，每人最多1张。')) {
      const split = s.indexOf('已Pass也能响应。') + '已Pass也能响应。'.length;
      return copy[s.slice(0,split)] + ' ' + copy[s.slice(split)];
    }
    if (s.startsWith('本轮每人轮抽6张。Pass时')) {
      return 'Draft 6 cards each. When you pass, ' +
        (s.includes('保留') ? 'keep your standard cards for next round' : 'discard your standard cards') +
        '. No discard points. Always return temporary cards.';
    }
    if (s.startsWith('首次行动前和每次行动结算后，手牌为正偶数可抽 1 张，每轮限 3 次。 ')) {
      return s.replace(/^(.+?。) (.+?)已用 (\d+)\/3次(，请先决定是否抽牌)?。$/,(_,rule,name,n,choose) =>
        copy[rule] + ' ' + name + ' · ' + n + '/3 used.' + (choose ? ' Decide whether to draw first.' : ''));
    }
    if (s.startsWith('规则版 ')) return 'Rules ' + s.split(' ')[1] + ' · Older printed cards call Asteroid “Meteorite”. Meteor is a separate card.';
    if (s.startsWith('定向换牌还可使用 ')) return 'Targeted Swap · ' + s.match(/\d+/)[0] + ' left. On your turn, trade a standard resource for a temporary Star, Meteor, Rocket or Astronaut at no action cost.';
    if (s.startsWith('事件区 ')) return s.replace(/^事件区 (\d+) · 资源弃牌 (\d+)。.+$/,'Event zone $1 · Discarded resources $2. Shuffle events back at round end. Return temporary cards as they leave your hand.');
    if (s.startsWith('已选摧毁')) return s.replace(/^已选摧毁(.+?)的(.+?)。(.+)$/,(_,p,c,tip)=>'Destroy '+p+'’s '+c+'. '+copy[tip]);
    if (s.startsWith('先摧毁')) return s.replace(/^先摧毁(.+?)的(.+?)，即使被挡下仍转换。(.+)$/,(_,p,c,tip)=>'Destroy '+p+'’s '+c+' first. Convert even if blocked. '+copy[tip]);
    if (s.startsWith('手牌已隐藏 · 等待 ')) return s.replace(/^手牌已隐藏 · 等待 (.+?) 处理(.+)$/,(_,p,what)=>'Hand hidden · Waiting for '+p+(what==='护航响应'?' to defend':what==='双轨转换'?' to choose a Dual Strike conversion':' to claim a reward'));
    if (s.startsWith('你有 ') && s.includes('张常规资源，可购买')) return s.replace(/^你有 (\d+) 张常规资源，.+$/,(_,n)=>'You have '+standard(n)+'. Buy 1 item or accept 1 mission. Cards spent or stored score no points.');
    if (s.startsWith('现有 ') && s.includes('张常规资源，暂无')) return s.replace(/^现有 (\d+) 张常规资源，.+$/,(_,n)=>'You have '+standard(n)+'. No eligible items or missions.');
    // Menu, status and round headers.
    s = s
      .replace(/^音效：(开|关)$/,(_,k)=>'Sound '+(k==='开'?'on':'off'))
      .replace(/^([34]) 人对局$/,'$1 players')
      .replace(/^探索者 (\d+)$/,'Explorer $1')
      .replace(/^上次对局 · (\d+) 人 · 第 (\d+) 轮$/,'Last game · $1 players · Round $2')
      .replace(/^(\d+)人 · Round /,'$1 players · Round ')
      .replace(/ · 你$/,' · You')
      .replace(/^([✦☄↑❋◆]) (星座|许愿|登月|星云|打击)$/,(_,icon,k)=>icon+' '+shortNames[k])
      .replace(/^偷取 (\d+)次$/,'Steals $1')
      .replace(/^手牌 (\d+)$/,'Hand $1')
      .replace(/^永久已解锁：/,'Permanently unlocked · ')
      .replace(/^尚未解锁：/,'Locked · ')
      .replace(/^物品 (\d+)/,'Items $1')
      .replace(/(^| · )换牌 (\d+)/,'$1Swaps $2')
      .replace(/^牌库 (\d+)$/,'Deck $1')
      .replace(/^纪元第 (\d+) \/ 2 轮$/,'Epoch round $1/2')
      .replace(/^第 (\d+) 轮 · (.+?) · 纪元第 (\d+)\/2轮$/,'Round $1 · $2 · Epoch round $3/2')
      .replace(/^第 (\d+) 轮 · (.+?)（(\d+)\/2） · 仅查看公开信息，不消耗行动$/,'Round $1 · $2 ($3/2) · Public view · No action cost')
      .replace(/^第 (\d+) 轮 · (轮抽阶段|出牌阶段|轮末结算|最终结算)$/,(_,r,phase)=>'Round '+r+' · '+copy[phase])
      .replace(/^第 (\d+) 轮结束$/,'Round $1 complete')
      .replace(/^第 (\d+) 轮(?= · 轮抽完成|$)/,'Round $1')
      .replace(/ · 退出本轮(?= · |$)/,' · Passed')
      .replace(/ 契约卡$/,' contract card')
      .replace(/：结算时满足$/,' · Met at round end')
      .replace(/：当前满足，待轮末判定$/,' · Met for now, checked at round end')
      .replace(/：结算时未满足$/,' · Unmet at round end')
      .replace(/：当前未满足$/,' · Currently unmet')
      .replace(/^当前满足：(.+?)；待轮末判定$/,'Currently met by $1. Checked at round end.')
      .replace(/ · 星际基站$/,' · Starbases')
      .replace(baseRequirement,(_,n,k)=>n+' '+thresholds[k])
      .replace(/^已解锁 (\d+) \/ 5\s+↗$/,'Unlocked $1 / 5 ↗')
      .replace(/^Lv\.(\d+) (抽牌|流星雨|回响|飞升)$/,(_,n,k)=>'Lv. '+n+' '+copy[k]);
    // Market and payment details. Leave the rules text intact for the rules dictionary.
    s = s
      .replace(/^有效至第 (\d+) 轮末$/,'Expires at the end of round $1')
      .replace(/^第 (\d+) 轮生效 · 至第 (\d+) 轮末$/,'Active from round $1 through round $2')
      .replace(/^已售给 /,'Sold to ').replace(/^已售 · /,'Sold · ')
      .replace(/ 的物品区$/,'’s inventory')
      .replace(/^进度：/,'Progress · ')
      .replace(/^完成奖励：/,'Reward on completion · ')
      .replace(/^从下轮起计 3 轮。奖励 · /,'3 rounds starting next round. Reward · ')
      .replace(/(^| )奖励：/,'$1Reward · ')
      .replace(/^奖励 · /,'Reward · ')
      .replace(/以任务说明为准；另有一次主牌3选1。$/,'See the mission details. Also choose 1 of 3 cards from the main deck.')
      .replace(/^任务「(.+?)」 · /,'Mission “$1” · ')
      .replace(/(^| · )(\d+)张常规资源(。|$)/,(_,pre,n,stop)=>pre+standard(n)+(stop?'. ':''))
      .replace(/^(\d+) ?张资源$/,(_,n)=>count(n,'resource'))
      .replace(/^正好有 (\d+) 张常规资源，已全部选作付款牌。$/,(_,n)=>'You have exactly '+standard(n)+'. All selected for payment.')
      .replace(/^选择 (\d+) 张常规资源付款 · 已选 /,(_,n)=>'Pay '+standard(n)+' · Selected ')
      .replace(/^付款 · (.*)$/,(_,v)=>'Payment · '+(copy[v]||v))
      .replace(/^寄存 · (.*)$/,(_,v)=>'Store · '+(copy[v]||v))
      .replace(/^余牌 · /,'Cards left · ')
      .replace(/^不购买 · /,'Skip shopping · ')
      .replace(/^接取并确认 Pass$/,'Accept and pass')
      .replace(/^购买并确认 Pass$/,'Buy and pass')
      .replace(/^点选临时资源即交出 1 张(.+?)，消耗 1 次换牌机会。$/,'Choose a temporary resource to spend 1 $1 and 1 swap.')
      .replace(/^定向换牌 · 余 (\d+) 次$/,'Targeted Swap · $1 left')
      .replace(/(^| · )弃 (\d+) 张常规牌，得 (\d+) 分/,(_,pre,n,p)=>pre+'Discard '+count(n,'standard card')+' for '+count(p,'point'))
      .replace(/(^| · )弃 (\d+) 张常规牌，不计分/,(_,pre,n)=>pre+'Discard '+count(n,'standard card')+' for no points')
      .replace(/(^| · )保留 (\d+) 张常规牌至下轮，不计分/,(_,pre,n)=>pre+'Keep '+count(n,'standard card')+' until next round for no points')
      .replace(/ · 归还 (\d+) 张临时牌$/,(_,n)=>' · Return '+count(n,'temporary card'));
    // Handoffs, draft packets and card tooltips.
    s = s
      .replace(/^请交给 /,'Pass the device to ')
      .replace(/^查看牌包\s+→$/,'Reveal pack →')
      .replace(/^查看手牌\s+→$/,'Reveal hand →')
      .replace(/的轮抽包$/,'’s pack')
      .replace(/^第 (\d+) \/ (\d+) 次 · (.+?) 传给 (.+)$/,'Pick $1/$2 · $3 passes to $4')
      .replace(/^(.+?) 留下 1 张，其余传给 (.+)。$/,'$1 keeps 1 card and passes the rest to $2.')
      .replace(/^已锁定 (\d+) \/ (\d+) 位玩家$/,'$1 / $2 locked in')
      .replace(/^每人 (\d+) 张，所有人选好后统一传包。最后一张自动保留。$/,(_,n)=>count(n,'card')+' each. Packs pass once everyone picks. Keep the last card automatically.')
      .replace(/^等待 (.+?) 选牌。全员锁定前可改选。$/,'Waiting for $1. You can change your pick until everyone locks in.')
      .replace(/^已有手牌 · (\d+) 张$/,'Current hand · $1')
      .replace(/^手牌 · (\d+) 张$/,'Hand · $1')
      .replace(/^已选 (\d+) 张 · 再点可撤回$/,'$1 selected · Tap again to undo')
      .replace(/选这张即可完成配方$/,'Select this card to complete the recipe')
      .replace(/^(临时 · )?[\u3400-\u9fff]+ \/ ([A-Za-z ]+)\n/,(_,temp,name)=>(temp?'Temporary · ':'')+name.replace('Blackhole','Black Hole')+'\n')
      .replace(/，已选择$/,', selected')
      .replace(/(^| · )陨石 \+ 星星 → 摧毁或转换组合$/,'$1Asteroid + Star → Destroy or convert a combo')
      .replace(/^(\d+) \/ 2 行动已用$/,'$1 / 2 actions used')
      .replace(/ · 行动回合$/,' · Turn')
      .replace(/^双子座相位 · 手牌 (\d+) 张$/,(_,n)=>'Gemini Phase · '+count(n,'card')+' in hand')
      .replace(/^手牌为正偶数，可额外抽 1 张。本轮已用 (\d+) \/ 3 次。$/,'You have an even number of cards. Draw 1 extra? $1/3 used this round.');
    // Combo previews, targets, effects, accessible button names.
    s = s
      .replace(/^暂不满足条件 · /,'Requirements unmet · ')
      .replace(/需要陨石和星星各 1 张$/,'You need 1 Asteroid and 1 Star')
      .replace(/^仅发动(.+?) · /,'Only $1 activates · ')
      .replace(/(^| · )支付 (?=临时|星星|流星|火箭|太空人|星云|陨石|星雨|黑洞|星辰闪耀|摘星揽月|小行星带)/,'$1Pay ')
      .replace(/ · 偷取对手 1 组，按控制价值转移分数$/,' · Steal 1 opposing combo and transfer its Control Value in points')
      .replace(/(^|，)预选 /,'$1Preselect ')
      .replace(/，另选 1 张其他常规资源$/,', then choose 1 other standard resource')
      .replace(/，另选 1 张手牌$/,', then choose 1 card from your hand')
      .replace(/ · 再选 1 张手牌作为费用$/,' · Choose 1 more card to pay')
      .replace(/ · 再选 1 张其他常规资源$/,' · Choose 1 other standard resource')
      .replace(/小行星带 · 抽牌/g,'Asteroid Belt · Draw')
      .replace(/小行星带 · 偷取/g,'Asteroid Belt · Steal')
      .replace(/^打出(星座组合|流星许愿|登月计划|星云成长|陨石打击|黑洞|流星雨|星辰闪耀|摘星揽月|星雨|小行星带)$/,'Play $1')
      .replace(/^弃置 (.+?)。临时牌立即归还。$/,'Discard $1. Return temporary cards immediately.')
      .replace(/(^| · )弃其余 (\d+) 张 · \+(\d+) 分 · 抽 (\d+) 张$/,'$1Discard remaining $2 · +$3 pts · Draw $4')
      .replace(/星座 \+1 且得 6 分，或抽 (\d+) 张$/,'Gain 1 Constellation and 6 pts or draw $1')
      .replace(/抽 1 张，或按登月组数抽 (\d+) 张（最多 4 张）$/,'Draw 1 or draw $1 for your Lunar Missions (max 4)')
      .replace(/ · 可用护航信标$/,' · Escort Beacon available')
      .replace(/ · 双轨打击 · 转换自己的组合$/,' · Dual Strike · Convert your own combo')
      .replace(/下次许愿开始累计回响/g,'Echo starts with your next wish')
      .replace(/回响 1\/2 · 下次触发/g,'Echo 1/2 · Ready next time')
      .replace(/回响 2\/2 · 本次触发/g,'Echo 2/2 · Active now')
      .replace(/ 跳过双轨转换。$/,' skipped the Dual Strike conversion.')
      .replace(possessive,'$1’s $2')
      .replace(/^将(.+?)转换为…$/,'Convert $1 to…')
      .replace(/ · 选择效果$/,' · Choose an effect')
      .replace(/^愿力 (\d+) → (\d+)$/,'Wish Power $1 → $2')
      .replace(/^\+(\d+) 分$/,'+$1 pts')
      .replace(/^(?:(三愿合鸣|许愿增幅器|愿力回响) · )?额外 \+(\d+) 分$/,(_,k,n)=>(k?window.SGLang.translate(k)+' · ':'')+'+'+n+' bonus pts')
      .replace(/^同时抽 2 张牌$/,'Also draw 2 cards')
      .replace(/^同时额外 \+(\d+) 分$/,'Also gain $1 extra points')
      .replace(/ · 立即获得1张临时流星雨$/, ' · Gain a temporary Meteor Shower now')
      .replace(/^同时愿力 \+1$/,'Also gain 1 Wish Power')
      .replace(/ · 消耗星云取样器$/,' · Spend Nebula Sampler')
      .replace(/ · 再选愿望$/,' · Choose a wish next')
      .replace(/ · 将消耗双轨模组$/,' · Uses Dual Strike Module')
      .replace(/ · 再选效果$/,' · Choose an effect next')
      .replace(/ · 保留分数，消耗 1 张信标$/,' · Keep your score, spend 1 Beacon')
      .replace(/ · 扣 (\d+) 分，保留信标$/,' · Lose $1 pts, keep Beacon')
      .replace(/ · 分数不变，保留信标$/,' · Score unchanged, keep Beacon');
    if (s.includes(' → ') && s.includes(' 组 · ')) {
      s = s.replace(/(^| · )(星座|许愿|登月|星云|打击) (?=\d+ → )/,(_,pre,key)=>pre+copy[key]+' ')
        .replace(/ 组 · /g,' · ').replace(/ \/ 你 /,' / You ')
        .replace(/转换净分 /,'Net ').replace(/([+-]?\d+) 分/g,countLabel)
        .replace(/ · 抽 (\d+) 张$/,' · Draw $1');
    }
    // Only card names in UI lists use these separators.
    if (/^(Pay |Preselect |Payment · |Store · |Discard |Only |临时)| ＋ |，Preselect /.test(s)) {
      s = s.replace(/临时(?=星星|流星|火箭|太空人|星云|陨石|星雨|黑洞|星辰闪耀|摘星揽月|小行星带)/g,'Temporary ').replace(/ ＋ /g,' + ');
    }
    // End of round, results, online waiting.
    return s
      .replace(/^达成：/,'Objectives met · ')
      .replace(/^愿力 (\d+) · 成功偷取 (\d+) 次$/,'Wish Power $1 · Steals $2')
      .replace(/^戴森球 \+(\d+) 分 · 已计入$/,'Dyson Sphere +$1 pts · Included')
      .replace(/^(-?\d+)分$/,countLabel)
      .replace(/^全员已退出本轮。下轮由 (.+?) 先手。$/,'Everyone has passed. $1 goes first next round.')
      .replace(/：保留 (\d+) 张常规牌。$/,(_,n)=>' · Kept '+count(n,'standard card')+'.')
      .replace(/^准备进入第 (\d+) 轮$/,'Ready for round $1')
      .replace(/ 已就绪 · 全员确认后自动开始(，下轮更换纪元)?$/,(_,epoch)=>' ready · Starts when everyone is ready'+(epoch?' · New epoch next round':''))
      .replace(/^开始第 (\d+) 轮\s+→$/,'Start round $1 →')
      .replace(/^下一轮继续 /,'Next round · ')
      .replace(/ · 并列获胜$/,' · Shared victory')
      .replace(/ · 获胜$/,' · Winner')
      .replace(/ 正在(决定是否护航|挑选临时事件|挑选任务奖励|处理奖励|选择双轨转换|决定是否抽牌|行动)$/,(_,k)=>' is '+turnLabels[k])
      .replace(/ 已离线$/,' is offline')
      .replace(/^手牌已凑齐\s+·\s+/,'Ready combos · ');
  }
  window.SGLang.add(copy, app);
})();
