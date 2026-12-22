/* English display copy for the game engine, market, match checks and public reports.
   These strings never replace identifiers in the shared game state. */
(function () {
  'use strict';
  const terms = {
    "星星": "Star",
    "流星": "Meteor",
    "火箭": "Rocket",
    "太空人": "Astronaut",
    "星云": "Nebula",
    "陨石": "Asteroid",
    "星雨": "Star Rain",
    "黑洞": "Black Hole",
    "流星雨": "Meteor Shower",
    "星辰闪耀": "Starlight Power",
    "摘星揽月": "Celestial Harvest",
    "小行星带": "Asteroid Belt",
    "星座组合": "Constellation Assembly",
    "流星许愿": "Meteor Wish",
    "登月计划": "Lunar Mission",
    "星云成长": "Nebula Growth",
    "陨石打击": "Asteroid Strike",
    "防御网": "Defense Network",
    "发射场": "Launch Pad",
    "许愿机": "Wishing Machine",
    "戴森球": "Dyson Sphere",
    "物质工厂": "Matter Factory",
    "大发现时代": "Age of Discovery",
    "星光璀璨": "Starlight Brilliance",
    "双子座相位": "Gemini Phase",
    "时空折叠": "Time Fold",
    "熵增纪元": "Entropy Epoch",
    "星光飞升": "Starlight Ascension",
    "寰宇架构": "Orbital Archipelago",
    "无尽舰队": "Endless Fleet",
    "引力奇点": "Gravitational Singularity",
    "织梦者": "Dreamweaver",
    "群星接引": "Star Reception",
    "护航信标": "Escort Beacon",
    "星港寄存": "Starport Locker",
    "事件委托": "Event Order",
    "星云取样器": "Nebula Sampler",
    "双轨打击模组": "Dual Strike Module",
    "许愿增幅器": "Wish Amplifier",
    "登月对接器": "Lunar Dock",
    "深空测绘": "Deep Space Survey",
    "三愿合鸣": "Wish Chorus",
    "月面补给线": "Lunar Supply Line",
    "星云稳定网": "Nebula Stabilizer",
    "外环制衡": "Outer Rim Balance",
    "星港集市": "Starport Market",
    "愿力飞升": "Wish Ascension",
    "愿力": "Wish Power",
    "星座": "Constellation",
    "临时事件": "Temporary Event",
    "定向换牌": "Targeted Swap",
    "双轨打击": "Dual Strike",
    "控制价值": "Control Value",
    "Blackhole": "Black Hole"
  };

  const descriptions = {
    "3张星星 → 星座组合，基础6分": "3 Stars → Constellation Assembly. 6 pts.",
    "3张流星 → 流星许愿，基础3分并三选一": "3 Meteors → Meteor Wish. 3 pts and 1 of 3 effects.",
    "火箭 + 太空人 → 登月计划，基础3分、抽1张": "Rocket + Astronaut → Lunar Mission. 3 pts, draw 1.",
    "与1张火箭建立登月计划": "Pair with a Rocket for a Lunar Mission.",
    "2张星云 → 星云成长，按新计数获得2n+1分": "2 Nebulas → Nebula Growth. Score 2n + 1 pts at new count n.",
    "英文现名Asteroid；与星星组成陨石打击，基础0分": "Asteroid + Star → Asteroid Strike. 0 base pts.",
    "无额外费用，抽2张": "Draw 2 cards at no extra cost.",
    "弃掉其余手牌X张，得X分并抽X+2张；熵增时得2X分": "Discard your other X cards. Score X pts (2X in Entropy) and draw X + 2.",
    "支付1流星 + 1其他牌，结算一次流星许愿": "Pay 1 Meteor and 1 other card to make a Meteor Wish.",
    "支付1星星，获得1星座及6分，或每2组现有星座抽1张，向上取整": "Pay 1 Star. Gain 1 Constellation and 6 points, or draw 1 card per 2 Constellations you control, rounded up.",
    "抽1张，或每4组登月抽1张，向上取整，最多4张": "Draw 1 card or 1 per 4 Lunar Missions, rounded up (max 4).",
    "免费抽1张，或支付1陨石 + 1其他牌偷取1个合法组合": "Draw 1 for free, or pay 1 Asteroid and 1 other card to steal an eligible combo.",
    "3星星；基础6分": "3 Stars · 6 base pts.",
    "3流星，基础3分。选抽2张、额外获得新组数＋2分或愿力+1": "3 Meteors, 3 base points. Draw 2 cards, score your new Meteor Wish count + 2, or gain 1 Wish Power.",
    "1火箭 + 1太空人；基础3分，抽1张": "1 Rocket + 1 Astronaut · 3 base pts and draw 1.",
    "2星云。建立第n组得2n+1分，转换成星云只得控制值3分": "2 Nebulas · Build for 2n + 1 pts at new count n. Converting into Nebula Growth grants only its Control Value of 3 pts.",
    "1陨石 + 1星星；摧毁对手组合或转换自己的组合": "1 Asteroid + 1 Star · Destroy a rival’s combo or convert one of yours.",
    "后续轮初获得临时陨石；已解锁时打出陨石打击额外4分": "Gain a temporary Asteroid at the start of each later round. Future Asteroid Strikes score +4 pts.",
    "解锁立即获得临时摘星揽月；后续全局偶数轮初再获得1张": "Gain a temporary Celestial Harvest now and at the start of each later even-numbered round.",
    "已解锁时打出流星许愿或流星雨额外6分": "Future Meteor Wishes and Meteor Showers score +6 pts each.",
    "只保护你的星座不被毁/偷；每轮末每个现有星座得3分": "Only your Constellations are safe from theft and destruction. Score 3 pts per Constellation at round end.",
    "后续轮初每3个现有星云成长抽1张（向下取整）": "At the start of each later round, draw 1 card per 3 Nebula Growth combos you control.",
    "轮抽结束后，按先手顺序各抽2张，不参与轮抽": "After the draft, each player draws 2 cards in turn order, starting with the first player.",
    "正常建立组合及流星雨额外2分；偷取/转换/星辰闪耀不触发": "+2 pts per normal combo built or Meteor Shower played. Excludes theft, conversion and Starlight Power.",
    "首次行动前和每次行动结算后，手牌为正偶数可抽1张，每人每轮最多3次": "Before your first action each round and after each action resolves, you may draw 1 with an even hand of at least 2 cards. Limit 3 draws per player per round.",
    "首次行动前和每次行动后，手牌为正偶数可抽 1 张，每轮限 3 次": "Before your first action and after each action, you may draw 1 with an even hand of 2 or more. Limit 3 per round.",
    "常规黑洞移出主牌库；每轮轮初获得临时黑洞，弃牌分翻倍，抽牌数仍X+2": "Set the regular Black Hole aside. Each round, gain a temporary Black Hole. Score double for discards and still draw X + 2.",
    "常规黑洞移至场外 · 每轮获临时黑洞 · 弃牌得分翻倍": "Regular Black Hole set aside · Temporary Black Hole each round · Double discard points",
    "黑洞未移出牌库": "Black Hole was not set aside",
    "纪元场外牌": "invalid card set aside for this epoch",
    "立即获得1张临时流星雨": "Gain a temporary Meteor Shower immediately",
    "首次行动前和每次行动结算后，手牌为正偶数可抽1张，每人每轮最多5次": "Before your first action each round and after each action resolves, you may draw 1 with an even hand of at least 2 cards. Limit 5 draws per player per round.",
    "首次行动前和每次行动后，手牌为正偶数可抽 1 张，每轮限 5 次": "Before your first action and after each action, you may draw 1 with an even hand of 2 or more. Limit 5 per round.",
    "每Turn开始可选：正偶数手牌抽1张；每人每Round最多5次": "At turn start, if your hand size is positive and even, you may draw 1 card. Limit 5 per player per round.",
    "两轮各轮抽6张；首轮保留常规手牌，次轮弃置；均无Pass分": "Draft 6 each round. Keep non-temporary cards after round one and discard after round two. No points for passing.",
    "轮初获得临时黑洞；黑洞弃牌分翻倍，抽牌数仍X+2": "Gain a temporary Black Hole at round start. Black Hole scores 2X pts and still draws X + 2 cards.",
    "总分至少250": "Score at least 250 pts.",
    "5个基地全部解锁 + 总分至少160": "Unlock all 5 bases and score at least 160 pts.",
    "至少13个登月计划 + 总分至少180": "Control 13+ Lunar Missions and score at least 180 pts.",
    "累计成功偷取至少6次 + 总分至少80": "Steal successfully 6+ times and score at least 80 pts.",
    "8流星许愿 + 4星座 + 3星云成长 + 总分至少160": "Control 8+ Meteor Wishes, 4+ Constellations and 3+ Nebula Growth combos. Score at least 160 pts.",
    "8星座 + 任一种其他组合至少6个 + 总分至少170": "Control 8+ Constellations and 6+ combos of any one other type. Score at least 170 pts.",
    "可跨轮持有。抵消对自己的组合的一次偷取或摧毁，已Pass也能用。每人最多持有1张。": "Keep across rounds. Block one theft or destruction targeting your combo, even after passing. Limit 1 per player.",
    "另外封存手中1张常规资源，不计余牌分；下轮轮抽后取回。": "Set aside 1 additional standard resource. It earns no points on passing. Retrieve it after the next draft.",
    "下轮轮抽和纪元补牌结算后，任选1张临时事件牌（含黑洞）。使用时照常支付费用。": "After the next draft and Epoch draws, choose 1 temporary event, including Black Hole. Pay its usual cost to play it.",
    "下轮一次，用1星云＋1其他常规资源建立1组星云成长，按正常公式计分。": "Once next round, build Nebula Growth with 1 Nebula and 1 other standard resource. Score it normally.",
    "下轮首次陨石打击可先摧毁对手1组，再转换自己1组，仍只建立1组陨石打击。": "On your first Asteroid Strike next round, you may destroy a rival’s combo and then convert one of yours. Count only 1 Strike.",
    "下轮一次正常流星许愿，选择抽牌或额外得分时，可再获得愿力＋1。": "Once next round, gain 1 Wish Power in addition to drawing cards or scoring bonus points on a normal Meteor Wish.",
    "下轮首次登月付一份配方、用一个行动，建立2组并各自计分、抽牌；星光璀璨时共10分、抽2张。": "Next round, your first Lunar Mission builds 2 for 1 recipe and 1 action. Score and draw for each. In Starlight Brilliance, score 10 pts and draw 2 in total.",
    "正常建立3组星座。": "Build 3 Constellations normally.",
    "临时星辰闪耀1张、临时星星2张。": "Gain 1 temporary Starlight Power and 2 temporary Stars.",
    "完成3次许愿，选择不限；流星雨算一次。": "Make 3 wishes with any effects. Each Meteor Shower counts as 1 wish.",
    "临时流星雨1张、一次正常许愿可选两个不同效果。": "Gain 1 temporary Meteor Shower and choose 2 different effects on one normal wish.",
    "建立4组登月，其中同一Round至少建立2组。登月对接可计2组。": "Build 4 Lunar Missions, including 2 in a single round. Lunar Dock counts as 2.",
    "临时火箭、临时太空人、临时摘星揽月各1张。": "Gain 1 temporary Rocket, 1 temporary Astronaut and 1 temporary Celestial Harvest.",
    "正常建立3组星云，达成时至少持有3组。": "Build 3 Nebula Growth combos normally and control at least 3 when you finish.",
    "任选1张临时事件，并获得两次定向换牌。": "Choose 1 temporary event and gain 2 Targeted Swaps.",
    "成功摧毁或自我转换合计3次。双轨可在一次行动中计两次。": "Destroy or convert combos 3 times in total. A successful Dual Strike can count twice.",
    "临时小行星带1张、一次双轨打击。": "Gain 1 temporary Asteroid Belt and 1 use of Dual Strike.",
    "一次陨石打击可同时摧毁和转换。": "Destroy and convert with a single Asteroid Strike.",
    "一次正常许愿可选择两项不同效果。": "Choose 2 different effects on one normal wish.",
    "用1张常规资源换1张临时星星、流星、火箭或太空人。": "Trade 1 standard resource for a temporary Star, Meteor, Rocket or Astronaut.",
    "陨石 + 星星 → 摧毁或转换组合": "Asteroid + Star → Destroy or convert a combo."
  };

  const messages = {
    "旧版存档含有不兼容的市场状态。": "This save uses an incompatible version of the market.",
    "新版仅支持3或4名玩家。": "This version supports 3 or 4 players.",
    "资源弃牌堆重洗；本轮事件区不参与。": "The resource discards were reshuffled. This round’s events stayed out.",
    "当前不是轮抽阶段。": "The draft is not active.",
    "请从当前牌包选择1张牌。": "Choose 1 card from the current pack.",
    "轮抽结束，进入出牌阶段。": "Draft complete. The play phase begins.",
    "当前没有待处理的双子座能力。": "There is no Gemini decision pending.",
    "请选择使用或跳过双子座能力。": "Use or skip the Gemini ability.",
    "当前不是出牌阶段。": "The play phase is not active.",
    "请先处理市场或护航选择。": "Resolve the market or Escort Beacon choice first.",
    "请先决定是否使用双子座能力。": "Decide whether to use Gemini first.",
    "此玩家已经退出本轮。": "This player has already passed.",
    "许愿效果无效。": "Invalid wish effect.",
    "已经完成2个行动，请结束Turn或Pass。": "You have used both actions. End your turn or pass.",
    "此出牌、费用或目标不合法；没有支付任何牌。": "Invalid play, payment or target. No cards were spent.",
    "自我转换的来源或目标无效。": "Choose a valid source and destination for the conversion.",
    "不能完成另一名玩家的行动。": "You cannot finish another player’s action.",
    "互动目标已经失效。": "That target is no longer available.",
    "至少执行1个行动才可结束Turn；否则请Pass。": "Take at least 1 action before ending your turn, or pass instead.",
    "请选择使用护航或保留信标。": "Choose whether to use or keep your Escort Beacon.",
    "共享胜利": "Share the win",
    "获胜": "Win",
    "本轮结束，尚无人满足胜利条件。": "Round over. No player met a victory condition.",
    "只有轮末结算完成且游戏未结束时，才能开始下一轮。": "Start the next round only after scoring, while the game is still in progress.",
    "已完成": "Complete",
    "尚未完成": "Incomplete",
    "这张商品或任务已经售出。": "That item or mission has already been taken.",
    "只能使用手中的常规资源支付。": "Pay with standard resources from your hand only.",
    "每人最多同时持有一张未完成任务。": "Finish your current mission before accepting another.",
    "你已经持有护航信标。": "You already have an Escort Beacon.",
    "请另选一张未用于付款的常规资源寄存。": "Store a different standard resource from those used for payment.",
    "接下任务": "Accept mission",
    "购入": "Buy",
    "没有可使用的集市效果。": "No market effect is available.",
    "请选择常规资源与合法的临时资源。": "Choose a standard resource and an eligible temporary resource.",
    "这个集市选项已失效。": "That market choice is no longer available.",
    "操作参数无效，请重新选择。": "Invalid action details. Choose again.",
    "请核对购买费用与寄存的牌。": "Check the payment and the card to store.",
    "房间的轮抽或结算进度无效。": "The room’s draft or scoring progress is invalid.",
    "需要三或四名玩家。": "You need 3 or 4 players.",
    "座位无效。": "Invalid seat.",
    "请先完成轮抽。": "Finish the draft first.",
    "本次选牌已锁定。": "This pick is already locked in.",
    "请从自己的牌包中选一张。": "Choose 1 card from your own pack.",
    "本轮已经结束，请确认下一轮。": "The round is over. Confirm that you are ready for the next one.",
    "你已确认下一轮。": "You are already ready for the next round.",
    "本局已经结束。": "The game is over.",
    "请等待当前玩家完成操作。": "Wait for the current player to finish.",
    "请选择当前待处理的选项。": "Choose one of the available options.",
    "当前不能这样操作。": "You cannot do that right now.",
    "出牌、费用或目标已失效，请重新选择。": "Your play, payment or target is no longer valid. Choose again.",
    "未知操作。": "Unknown action.",
    "退出本轮": "Pass for the round",
    "使用护航信标": "Use Escort Beacon",
    "消耗一张信标，抵消这次偷取或摧毁。": "Spend 1 Beacon to block this theft or destruction.",
    "保留信标，不抵消": "Keep Beacon",
    "这次互动照常结算。": "Let this action take effect.",
    "任选一张临时事件牌。它会进入你的手牌，使用时支付原费用。": "Add any temporary event to your hand. Pay the usual cost when you play it.",
    "从主牌库抽出的牌中选一张，其余置于主牌库底。": "Keep 1 drawn card. Place the others on the bottom of the main deck."
  };

  const phrases = {
    "抽2张牌": "Draw 2 cards",
    "额外获得4分": "Gain 4 extra pts",
    "愿力+1": "+1 Wish Power",
    "基础分、已解锁奖励只结算一次；不使用许愿强化。": "Score base points and unlocked bonuses once. No wish boost.",
    "消耗许愿增幅器，正常三流星配方；只记录一次许愿。": "Use the Wish Amplifier with 3 Meteors. This counts as 1 wish.",
    "消耗一次任务双选权，选择两个不同效果；组数、基础分与打出奖励不重复。": "Use a mission reward to choose 2 different effects. Count the combo, base points and bonuses only once.",
    "；消耗首次打击的双轨模组": " · Uses the Dual Strike Module on your first Strike",
    "先摧毁后自转换；仅建立一组打击，护航只抵消摧毁，不会取消自转换。": "Destroy first, then convert. Only 1 Strike is built. An Escort Beacon blocks only the destruction.",
    "登月对接器 · 建立2组登月计划": "Lunar Dock · Build 2 Lunar Missions",
    " · 星云取样配方": " · Nebula Sampler recipe",
    "；消耗1份星云取样器": " · Uses 1 Nebula Sampler",
    "星辰闪耀 · 获得1星座及6分": "Starlight Power · Gain 1 Constellation and 6 pts",
    "可解锁戴森球，但不是正常建立组合，不触发星光璀璨": "Can unlock Dyson Sphere. Does not count as a normal build or trigger Starlight Brilliance.",
    "每2组现有星座抽1张，向上取整": "Draw 1 card per 2 Constellations you control, rounded up.",
    "星雨 · 抽2张牌": "Star Rain · Draw 2 cards",
    "小行星带 · 免费抽1张牌": "Asteroid Belt · Draw 1 card for free",
    "不偷取，也不增加任何组合计数": "No theft or combo gain.",
    "摘星揽月 · 抽1张牌": "Celestial Harvest · Draw 1 card",
    "无额外费用": "No extra cost",
    "每4组现有登月计划抽1张，向上取整，最多4张": "Draw 1 card per 4 Lunar Missions you control, rounded up, to a maximum of 4.",
    "任务奖 · 双轨打击": "Mission reward · Dual Strike",
    "任务奖 · 许愿双选": "Mission reward · Double Wish",
    "任务奖 · 定向换牌": "Mission reward · Targeted Swap",
    "护航信标 · 防守选择": "Escort Beacon · Defend?",
    "领取临时事件": "Claim a temporary event",
    "领取任务挑牌奖": "Choose a mission reward card",
    "每人获得临时黑洞 · 弃牌得分翻倍": "Each player gains a temporary Black Hole · Double discard points",
    "轮抽完成后，每人额外抽 2 张": "Everyone draws 2 extra cards after the draft.",
    "每次行动回合开始，手牌为正偶数时可抽 1 张，每轮限 5 次": "At turn start, draw 1 if you have an even, nonzero hand. Optional, up to 5 times per round.",
    "正常建立组合和流星雨每组额外得 2 分": "+2 pts for each normal build and each Meteor Shower",
    "常规余牌带到下轮，本轮无余牌分": "Keep remaining non-temporary cards · No pass points",
    "本轮结束清空余牌，无余牌分": "Discard at round end · No pass points",
    "轮抽完成": "Draft complete",
    "护航挡下偷取": "Theft blocked",
    "护航拦截": "Beacon Intercept",
    "偷取成功": "Theft successful",
    "陨石命中": "Asteroid Impact",
    "组合转换": "Combo conversion",
    "临时事件已领取": "Temporary event claimed",
    "任务奖励已领取": "Mission reward claimed",
    "手牌用尽，自动退出本轮": "Hand empty · Passed automatically",
    "本次偷取已取消": "Theft canceled",
    "戴森球得分另见轮末结算": "See round scoring for Dyson Sphere points."
  };

  const checks = {
    "规则版本不兼容": "incompatible rules version",
    "玩家人数": "player count",
    "阶段": "phase",
    "轮次或行动数据": "round or action data",
    "纪元": "Epoch",
    "纪元牌库": "Epoch deck",
    "五张纪元牌未守恒": "missing or duplicate Epoch cards",
    "公开契约": "public contracts",
    "记录": "game log",
    "胜者": "winner",
    "卡牌区域": "card zone",
    "卡牌格式": "card format",
    "临时牌位置或编号": "temporary card location or ID",
    "主牌重复、遗失或未知编号": "duplicate, missing or unknown card",
    "事件进入资源弃牌堆": "event in resource discard pile",
    "资源进入事件区": "resource in event zone",
    "轮抽区域": "draft area",
    "玩家数据": "player data",
    "计数类型": "counter type",
    "组合计数": "combo count",
    "永久基地": "permanent base",
    "Pass后持有不应保留的手牌": "unexpected cards held after passing",
    "主牌数量不守恒": "main deck card count",
    "待续行动": "pending action",
    "待续任务记录": "pending mission progress",
    "护航互动目标": "Escort Beacon target",
    "护航互动状态": "Escort Beacon status",
    "待续转换": "pending conversion",
    "Pass后仍待领取奖励": "unclaimed rewards after passing",
    "轮初市场选择": "round-start market choice",
    "领取轮初事件前未暂停双子座检查": "Gemini checked before collecting the event",
    "纪元轮次不一致": "inconsistent Epoch round",
    "轮抽进度": "draft progress",
    "轮抽玩家不一致": "wrong drafting player",
    "锁定轮抽不是先手顺序": "picks locked out of order",
    "轮抽包长度不一致": "incorrect pack size",
    "出牌阶段仍有轮抽牌": "draft cards left in the play phase",
    "已Pass玩家仍行动": "player acting after passing",
    "双子座待处理状态": "pending Gemini choice",
    "行动后空手未Pass": "empty hand after action without passing",
    "未全员Pass就结算": "scoring before everyone passed",
    "轮末摘要": "round summary",
    "轮末胜利状态": "round victory status",
    "并列胜者": "tied winners",
    "未结算的摘要或胜者": "premature summary or winner",
    "市场结构": "market structure",
    "市场库存": "market inventory",
    "市场牌库": "market deck",
    "市场货位": "market slot",
    "市场货位数量": "market slot count",
    "市场持有区": "market holdings",
    "商品生效轮次": "item activation round",
    "重复护航信标": "duplicate Escort Beacon",
    "寄存牌": "stored card",
    "额外寄存牌": "extra stored card",
    "任务期限或进度": "mission duration or progress",
    "登月任务进度": "Lunar Mission progress",
    "市场领奖队列": "market reward queue",
    "任务挑牌": "mission card selection",
    "任务奖权": "mission reward",
    "市场牌张不守恒": "market card count"
  };
  // Long card text can also occur in tooltips, reward notices and the reference sheet.
  const copy = {...descriptions, ...phrases};
  for (const [source, target] of Object.entries(descriptions)) {
    if (/^(临时|任选1张临时事件)/.test(source)) copy[source.slice(0,-1) + '；另有一次主牌3选1。'] =
      target + ' Also choose 1 of 3 cards from the main deck.';
  }
  const pattern = new RegExp(Object.keys(copy).sort((a,b)=>b.length-a.length)
    .map(key=>key.replace(/[.*+?^$()|[\]\\]/g, '\\$&')).join('|'), 'g');
  const cards = n => n + (Number(n) === 1 ? ' card' : ' cards');
  const resources = n => n + (Number(n) === 1 ? ' standard resource' : ' standard resources');
  function translate(s) {
    if (s.includes('存档/状态无效：')) return s.replace('存档未能通过验证：','').replace('没有导入：','Import failed. ')
      .replace(/存档\/状态无效：(.+)$/,(_,reason)=>'Invalid save or state — ' + (checks[reason] || 'invalid data'));
    s = s.replace(pattern, key => copy[key]);
    // Resolve action labels even inside a log message. The outer player name may be masked.
    s = s
      .replace(/(.+?) 行动(\d)\/2：(.+)。$/,'$1 · Action $2/2 · $3')
      .replace(/双轨：摧毁(.+?)的(.+?)，再转换(.+?)→(.+)$/,'Dual Strike · Destroy $1’s $2, then convert $3 → $4')
      .replace(/(摧毁|偷取) (.+?) 的(.+)$/,(_,verb,player,combo)=>(verb==='摧毁'?'Destroy ':'Steal ')+player+'’s '+combo)
      .replace(/转换 (?=\S+ → )/g,'Convert ')
      .replace(/建立(星座组合|流星许愿|登月计划|星云成长|陨石打击)(?= · |$)/g,'Build $1')
      .replace(/额外获得(\d+)分/g,'Gain $1 extra pts')
      .replace(/ · 回响 /g,' · Echo · ')
      .replace(/ 触发愿力回响，进度归零。/,' triggered Wish Echo. Progress reset to 0/2.')
      .replace(/ 愿力回响进度 1\/2。/,' · Wish Echo progress 1/2.')
      .replace(/许愿增幅 · /g,'Boosted wish · ').replace(/任务双愿 · /g,'Double wish · ')
      .replace(/(Draw 2 cards|Gain \d+ extra pts|\+1 Wish Power)＋/g,'$1 & ')
      .replace(/对手计数−1，扣(\d+)分；你的打击计数先\+1/,'Gain 1 Strike first. Your rival loses 1 combo and $1 pts.')
      .replace(/旧计数−1扣(\d+)分，新计数\+1得(\d+)分；不触发新组合效果/,'Lose 1 old combo (−$1 pts), gain 1 new combo (+$2 pts). No new combo effect.')
      .replace(/消耗登月对接器。用一份配方和一个行动，获得(\d+)分并抽2张。/,'Spend Lunar Dock, 1 recipe and 1 action to score $1 pts and draw 2 cards.')
      .replace(/新计数(\d+)，基础(\d+)分（控制价值3）/,'New count $1 · $2 base pts · Control Value 3')
      .replace(/双方计数转移1，双方分数按控制价值(\d+)转移，不触发组合效果/,'Transfer 1 combo and $1 pts. No combo effects.')
      .replace(/弃(\d+)张并抽(\d+)张/,'Discard $1 and draw $2')
      .replace(/登月供给抽(\d+)张/,'Lunar supply · Draw $1')
      .replace(/免费抽1张牌/,'Draw 1 card for free')
      .replace(/获得1星座及6分/,'Gain 1 Constellation and 6 pts')
      .replace(/抽(\d+)张牌/g,(_,n)=>'Draw '+cards(n));
    s = s
      .replace(/ 抽取(\d+)张牌(?:（原需(\d+)张，牌已不足）)?。$/,(_,n,wanted)=>' drew '+cards(n)+(wanted?' of '+wanted+' requested (deck empty)':'')+'.')
      .replace(/^第(\d+) Round：(.+?)（第(\d)\/2轮）。先手：(.+)。$/,'Round $1 · $2 ($3/2) · First player $4')
      .replace(/ 的(愿力|防御网|发射场)(?:获得临时|Gained temporary )(.+)。$/,' gained a temporary $2 from $1.')
      .replace(/每人(\d+)张独立牌包。传牌顺序 (.+?)。最后1张自动保留。/,'$1 cards per pack. Passing order $2. Keep the last card automatically.')
      .replace(/每人(\d+)张独立牌包；向(左|右)传递。最后1张自动保留。/,(_,n,dir)=>n+' cards per pack. Pass '+(dir==='左'?'left':'right')+'. Keep the last card automatically.')
      .replace(/ 已锁定第(\d+)次轮抽。/,' locked in pick $1.')
      .replace(/ 的 Turn 开始，可执行最多2个行动。/,' starts a turn with up to 2 actions.')
      .replace(/ 使用双子座能力（(\d)\/([35])）。/,' used Gemini ($1/$2).')
      .replace(/ 跳过本次双子座抽牌。/,' skipped this Gemini draw.')
      .replace(/ 跳过本Turn的双子座能力。/,' skipped Gemini this turn.')
      .replace(/ 永久解锁(.+)。$/,' permanently unlocked $1.')
      .replace(/ 立即获得1张临时流星雨。/,' immediately gained a temporary Meteor Shower.')
      .replace(/ 立即获得1张临时摘星揽月。/,' immediately gained a temporary Celestial Harvest.')
      .replace(/ 建立(.+?)：基础(\d+)分(?:，额外(\d+)分)?。$/,(_,combo,n,extra)=>' built '+combo+' for '+n+' base pts'+(extra?' and '+extra+' bonus pts':'')+'.')
      .replace(/ 许愿获得额外(\d+)分。/,' gained $1 extra pts from a wish.')
      .replace(/ 愿力升至(\d+)；胜利资格仅在Round末检查。/,' reached Wish Power $1. Victory is checked at round end.')
      .replace(/ 登月对接器以一份配方建立两组；本次仍只用一个Action。/,' used Lunar Dock to build 2 Lunar Missions with 1 recipe and 1 action.')
      .replace(/ 黑洞弃置(\d+)张其余手牌，获得(\d+)分。/,(_,n,p)=>' discarded '+cards(n)+' to Black Hole for '+p+' pts.')
      .replace(/^请(.+?) 决定是否使用护航信标。/,'$1, decide whether to use your Escort Beacon.')
      .replace(/ 转换组合，扣(\d+)分，得(\d+)分，分数净变化(-?\d+)。/,' converted a combo (−$1 pts, +$2 pts). Net change $3 pts.')
      .replace(/ 转换组合，分数净变化(-?\d+)。/,' converted a combo. Net change $1 pts.')
      .replace(/（扣(\d+)分，得(\d+)分）/g,' (−$1 pts, +$2 pts)')
      .replace(/ 全部效果与奖励结算后手牌为空，自动Pass。/,' had no cards left after all effects and rewards and passed automatically.')
      .replace(/ 的(.+?)计数−1，扣(\d+)分(?:；(.+?) 对应计数\+1并得(\d+)分)?。以前的额外分保留。$/,(_,combo,n,who,pts)=>' lost 1 '+combo+' and '+n+' pts.'+(who?' '+who+' gained that combo and '+pts+' pts.':'')+' Earlier bonuses are kept.')
      .replace(/ 结束Turn，保留手牌并继续留在本轮。/,' ended the turn, keeping all cards and staying in the round.')
      .replace(/ 将(偷取|摧毁)你的(.+?)。使用信标只抵消这次对手互动，双轨的自转换仍会结算。/,(_,what,combo)=>' will '+(what==='偷取'?'steal':'destroy')+' your '+combo+'. The Beacon blocks only that effect. A Dual Strike conversion still happens.')
      .replace(/ 使用护航信标，抵消本次互动。/,' blocked the action with an Escort Beacon.')
      .replace(/ Pass退出本轮：(保留|弃置)(\d+)张常规牌，得(\d+)分；临时牌归还供应区。/,(_,verb,n,pts)=>' passed, '+(verb==='保留'?'kept ':'discarded ')+cards(n)+' and scored '+pts+' pts. Temporary cards returned to supply.')
      .replace(/ 戴森球轮末结算一次：\+(\d+)分。/,' scored $1 pts from Dyson Sphere at round end.')
      .replace(/^游戏结束。(.+?)(共享胜利|获胜)。$/,(_,who,result)=>'Game over. '+who.replace(/、/g,', ')+(result==='获胜'?' wins!':' share the win!'));
    s = s
      .replace(/ 的委托「(.+?)」到期。/,'’s mission expired · $1')
      .replace(/同轮两组已完成/g,'2 in one round ✓').replace(/同轮两组尚未完成/g,'Still need 2 in one round')
      .replace(/当前星云 /g,'Nebula combos held ')
      .replace(/^请选 (\d+) 张不同的常规资源。$/,(_,n)=>'Select '+resources(n)+' from your hand.')
      .replace(/ 付(\d+)张常规资源(接下任务|购入)「(.+?)」。/,(_,n,action,name)=>' paid '+resources(n)+(action==='接下任务'?' to accept ':' for ')+name+'.')
      .replace(/ 取回1张星港寄存牌。/,' retrieved 1 card from Starport Locker.')
      .replace(/ 使用1次任务换牌。/,' used 1 Targeted Swap.')
      .replace(/ 完成任务「(.+?)」。/,' completed the mission “$1”.')
      .replace(/ 领取1张临时事件。/,' claimed a temporary event.')
      .replace(/ 领取1张任务挑牌奖。/,' took 1 card as a mission reward.');
    // Public reports may join several highlights, including multiple unlocks.
    return s
      .replace(/第 (\d+) 轮 · 新纪元/g,'Round $1 · New Epoch')
      .replace(/第 (\d+) 轮 · 纪元第 2 轮/g,'Round $1 · Epoch 2/2')
      .replace(/^第 (\d+) 轮$/,'Round $1')
      .replace(/轮抽 (\d+) 张 · /g,'Draft $1 cards · ')
      .replace(/ 先手 · 传牌顺序 /g,' goes first · Passing order ')
      .replace(/ 先手$/,' goes first')
      .replace(/ 先手 · 向(左|右)传牌/,(_,dir)=>' goes first · Pass '+(dir==='左'?'left':'right'))
      .replace(/ 先行动( · 大发现补牌已结算)?$/,(_,bonus)=>' goes first'+(bonus?' · Discovery cards drawn':''))
      .replace(/ 取回寄存牌$/,' retrieved stored cards').replace(/ 可在行动前领取事件$/,' can claim an event before acting')
      .replace(/ · 接取任务/g,' · Mission accepted').replace(/ · 购入商品/g,' · Item purchased')
      .replace(/支付 (\d+) 张常规资源 · /g,(_,n)=>'Paid '+resources(n)+' · ')
      .replace(/下轮开始，限 3 轮/g,'Starts next round for 3 rounds').replace(/立即生效/g,'Active immediately')
      .replace(/下轮轮抽后取回/g,'Retrieve after the next draft').replace(/下轮生效/g,'Active next round')
      .replace(/余牌结算\s+|余牌 (?=\+)/g,'Cards left ')
      .replace(/保留 (\d+) 张(?:常规牌)?/g,(_,n)=>'Kept '+cards(n))
      .replace(/(\d+) 组(?= · 已保留|\s+[−+-]\d+ (?:分|pts?)|$)/g,'$1').replace(/ · 已保留/g,' · Protected')
      .replace(/手牌 (\d+) → (\d+) 张/g,'Hand $1 → $2')
      .replace(/本轮已用 (\d+) \/ ([35]) 次 · 抽取 (\d+) 张/g,'Used $1/$2 this round · Drew $3')
      .replace(/剩余 (\d+) 次 · 不消耗行动/g,'$1 left · No action spent')
      .replace(/弃 (\d+) 张/g,'Discarded $1').replace(/抽 (\d+) 张/g,'Drew $1')
      .replace(/([+−-]?\d+) 分(?= · |$)/g,'$1 pts')
      .replace(/(护航信标|星港寄存|事件委托|星云取样器|双轨打击模组|许愿增幅器|登月对接器|Dual Strike|Double Wish)生效/g,'$1 activated')
      .replace(/完成任务 · /g,'Mission complete · ')
      .replace(/立即获得1张临时流星雨/g,'Gained a temporary Meteor Shower immediately')
      .replace(/永久解锁 /g,'Permanently unlocked ').replace(/ · 获得临时摘星揽月/g,' · Gained temporary Celestial Harvest')
      .replace(/ 并列获胜/g,' share the win').replace(/ 获胜(?=　|$)/g,' wins')
      .replace(/ 达标 · 轮末判定/g,' met · Checked at round end')
      .replace(/玩家(\d+)/g,'Player $1')
      .replace(/\b1 pts\b/g,'1 pt')
      .replace(/\. · Uses /g,' · Uses ');
  }
  window.SGLang.add({...messages, ...copy, ...terms}, translate, terms);
})();
