/* Sound settings, the listening room and the captions unique to scene previews.
   Sound IDs, take numbers and serialized selections are language-independent. */
(function(root){
  'use strict';
  const text={
    '演出 · 完整':'FX · Full','演出 · 简短':'FX · Brief','演出 · 关闭':'FX · Off',
    '切换完整演出、简短战报或关闭演出。系统减少动态效果时使用静态战报。':
      'Cycle through full animations, brief reports and off. Reduced motion uses static reports.',
    '返回预览  ×':'Back to previews  ×','跳过演出  ›':'Skip  ›',
    '返回预览 ×':'Back to previews ×','跳过演出 ›':'Skip ›',
    '陨 石 打 击':'Asteroid Strike','观测员':'Observer','领航员':'Navigator',
    '观测员 → 领航员':'Observer → Navigator','护航拦截':'Beacon Intercept','陨石命中':'Asteroid Impact',
    '偷取成功':'Steal Successful','护航挡下偷取':'Beacon Blocked the Steal','星港寄存':'Starport Locker',
    '恒星加冕':'Stellar Coronation','月面启航':'Moonbound','愿望共鸣':'Wishes in Harmony',
    '天幕展开':'Sky Shield','星云绽放':'Nebula in Bloom','任务完成':'Mission Complete',
    '星港凯旋':'Triumph at Starport','星港委托':'Starport Mission','达成飞升条件':'Ascension Unlocked',
    '本局获胜':'Winner','并列获胜':'Joint Winners','永久解锁基站':'Base Unlocked Permanently',
    '愿力达到 13 级':'Wish Power Reached Level 13','飞升条件已满足':'Ascension Unlocked',
    '计作 1 项胜利目标，轮末统一判定':'Counts as one victory objective. Victory is checked at the end of the round.',
    '愿力飞升 · 轮末判定':'Wish Ascension · Checked at round end',
    '轮末判定':'Round-end Check','建立组合':'Build a Combo',
    '组合与操作':'Combos & Actions','事件与攻防':'Events & Defense','集市与高光':'Market & Highlights',
    '陨石特写':'Asteroid Strike','集市与事件':'Market & Events','高光时刻':'Highlights','基站':'Starbases','组合':'Combos',
    '获得临时摘星揽月':'Gained temporary Celestial Harvest',
    '轮抽 6 张 · 常规余牌带到下轮':'Draft 6 cards · Keep remaining non-temporary cards',
    '本轮无余牌分':'No pass points this round','新纪元':'New Epoch',
    '恢复到 100%':'Reset to 100%','总音量':'Master volume','重置总音量':'Reset master volume',
    '逐项定制':'Custom','水晶琴':'Crystal','木质拨弦':'Plucked Wood','仅陨石':'Asteroids Only',
    '音效已开':'Sound On','开启音效':'Enable Sound',
    '浏览器未允许本地保存，调整仅在本次打开时有效。':'Your browser blocked local storage. Changes last only for this session.',
    '已静音。调整仍会保存，开启音效后可试听。':'Muted. Changes are saved. Turn on sound to listen.',
    '分开调整飞行、命中与拦截。下方可连听完整过程。':'Adjust approach, impact and interception separately. Play a full sequence below.',
    '当前使用统一乐器。点击 A、B 或 C 可切回逐项定制。':'All cues use one instrument. Pick A, B or C to return to Custom.',
    '当前只播放陨石特写。点击音色即可切回逐项定制。':'Only asteroid sounds are on. Pick a sound to return to Custom.',
    '点选即试听并保存。每种音色独立记忆音量，0% 为静音。':'Pick a sound to preview and save it. Each sound has its own volume. Set it to 0% to mute.',
    '由远及近 · 气流':'Air rush · Approaching','A4 压碎 → A3 碎裂':'A4 Crush → A3 Shatter','B3 金属格挡':'B3 Metal Block',
    '初版':'Orig.','上版 A':'Old A','上版 B':'Old B','上版 C':'Old C','推荐音色':'Recommended sound',
    '▶  飞近 → 命中':'▶  Approach → Impact','▶  飞近 → 拦截':'▶  Approach → Intercept',
    '▶ 飞近 → 命中':'▶ Approach → Impact','▶ 飞近 → 拦截':'▶ Approach → Intercept',
    '还原全部音量':'Reset All Volumes','恢复推荐音色':'Restore Recommended Sounds',
    '对比试听':'Compare Sounds','正在打开试听室…':'Opening the listening room…','应用到游戏':'Apply to Game',
    '音色试听室':'Listening Room','试听音量独立调节。应用后保留对局音量。':'Preview volume is separate. Applying sounds keeps your game volume.',
    '未能应用，请重新选择音色。':'Could not apply these sounds. Please select them again.',
    '请确认 listen.html 与游戏在同一目录。':'Check that listen.html is in the game folder.',
    '导入音色':'Import Sounds','导出音色':'Export Sounds',
    '已导出 25 项定制音色。文件不包含音量和对局存档。':'Exported 25 sound choices. Volume settings and game saves are excluded.',
    '未更改音色。请选择试听页或游戏导出的音色 JSON 文件。':'Sounds unchanged. Choose a JSON file exported from the listening room or the game.',

    '仰望星空 · 音色选择':'Stargazing · Listening Room','仰望星空':'Stargazing',
    '静音':'Mute','取消静音':'Unmute','试听音量':'Preview volume','音效目录':'Sounds',
    '本版音色':'Current Sounds','重做音色':'New Sounds','历史版本':'Earlier Sounds','可选用旧音色':'You can still use these.',
    '点击波形试听，选用后再导出。':'Click a waveform to listen. Pick a sound, then export.',
    '点击波形试听，选好后应用到游戏。':'Click a waveform to listen. Apply your picks to the game.',
    '上一组':'Previous','下一组':'Next','在游戏的':'In the game, go to',
    '音效与音量 → 导入音色':'Sound & Volume → Import Sounds',
    '中载入导出的文件。保留对局和音量。':'to load your file. Your game and volume stay the same.',
    '点击「选用」后，在下方应用到游戏。取消会保留原设置。':'Choose a sound, then select “Apply to Game” below. Cancel keeps your original settings.',
    '重做':'New','推荐':'Top pick','对比':'Compare','已选':'Picked','选用':'Choose',
    '25 组 · 1 组新增':'25 cues · 1 new','新增':'New','新增音色':'New Sounds','恢复推荐':'Restore Defaults','撤销恢复':'Undo Reset',
    '已撤销。':'Reset undone.','已恢复 25 组推荐音色。':'Restored all 25 recommended sounds.',
    '已请求下载 25 组音色设置。':'Download requested for all 25 sound choices.',
    '连听 A / B / C':'Play A / B / C','连听历史版本':'Play Earlier Sounds','连听交接提示':'Play Turn Alerts',
    '连听我的选择':'Play My Picks','停止连听':'Stop Playback',
    '浏览器未能播放这段声音。请用 Chrome 或 Edge 重试。':'Your browser could not play this sound. Try Chrome or Edge.',
    '两枚火箭共用一次点火，向月面飞去。':'Two rockets ignite together and soar toward the Moon.',
    '六个方向依次亮起，护盾在头顶闭合。':'Six lights flare in turn as the shield closes overhead.',
    '一颗愿望点亮核心，余音飘入夜空。':'A wish lights up the core. Its echo drifts into the night.',
    '光环沿恒星轨道缓缓展开。':'A halo slowly unfurls around the star.',
    '各处的粒子聚拢，凝成一块晶体。':'Scattered particles gather into a single crystal.',
    '星光连成星座，和弦轻轻响起。':'A soft chord sounds as the stars form a constellation.',
    '流星划过夜空，留下一缕回声。':'A meteor streaks across the sky, leaving a faint echo.',
    '星云缓缓舒展，光点向四周散开。':'The nebula opens, scattering points of light.',
    '从点火到升空，听一次轻快的起飞。':'Hear a quick, graceful launch from ignition to liftoff.',
    '印章落下，星港的一笔交易就此完成。':'A stamp seals the deal at Starport.',
    '完成最后一步，领取任务奖励。':'Finish the last step and claim your mission reward.',
    '空间向内坍缩，声音消失在引力深处。':'Space folds inward. Sound fades into the gravity well.',
    '时间翻开新的一页，下一纪元降临。':'Time turns a page and a new epoch begins.',
    '愿力达到 13 级，远处传来合唱。':'A distant choir sings as Wish Power reaches level 13.',
    '胜利的号角为这场旅程画上句号。':'A victory fanfare brings the voyage to a close.'
  };

  // Keep the same order as NovaSound.labels. The listening room can also
  // run by itself, without the game engine, sound synthesizer or game UI.
  function cue(name,en,takes=[]){
    text[name]=en;
    text['试听'+name]='Preview '+en;
    text[name+'音量']=en+' volume';
    text['重置'+name+'音量']='Reset '+en+' volume';
    takes.forEach(([title,translation],i)=>{
      const tag=i===6?'初版':(i>2?'上版 ':'')+'ABC'[i%3];
      const label=tag+' '+title, value=(text[tag]||tag)+' '+translation;
      text[title]=translation;
      text[name+' '+label]=en+' · '+value;
      text['先播放已选音色，再播放'+label]='Play your pick, then '+value;
      text['试听'+label]='Preview '+value;
      text['停止'+label]='Stop '+value;
      text['已选'+label]='Selected '+value;
      text['选用'+label]='Choose '+value;
      text['已选用'+name+' · '+tag+'。']='Selected '+en+' · '+(text[tag]||tag)+'.';
    });
  }
  cue('星座组合','Constellation Assembly',[
    ['星光三和弦','Starlight Triad'],['枫木音阶','Maple Scale'],['银色泛音','Silver Overtones']
  ]);
  cue('登月计划','Lunar Mission',[
    ['逐月轻航','Moonflight'],['静海着陆','Tranquility Landing'],['银轨泛音','Orbital Overtones'],
    ['点火升空','Ignition'],['气阀与引擎','Valve & Engine'],['深空推进','Deep Space Thrust']
  ]);
  cue('流星许愿','Meteor Wish',[
    ['星铃寄愿','Wishing Bells'],['流萤落雨','Firefly Rain'],['月纱微光','Veil of Moonlight'],
    ['流光寄愿','Wishing Streak'],['月弧回音','Crescent Echo'],['星芒掠影','Star Trails'],['风铃许愿','Wind Chimes']
  ]);
  cue('星云成长','Nebula Growth',[
    ['云海初绽','Cloud Bloom'],['浮光织梦','Dreamlight'],['玫瑰星尘','Rose Stardust']
  ]);
  cue('组合转换','Combo Conversion',[
    ['磁轨换向','Rail Switch'],['棘轮咬合','Ratchet Click'],['相位折返','Phase Reversal']
  ]);
  cue('轮抽锁定','Draft Locked In',[
    ['抽出卡片','Card Pull'],['软木轻触','Cork Tap'],['指尖拨音','Finger Pluck']
  ]);
  cue('抽牌','Draw Cards',[
    ['纸牌滑入','Card Slide'],['木桌落牌','Card on Wood'],['翻页轻响','Page Turn']
  ]);
  cue('黑洞','Black Hole',[
    ['引力坍塌','Gravity Collapse'],['时间断层','Time Rift'],['深空挽歌','Space Elegy'],
    ['视界坠落','Horizon Fall'],['引力深井','Gravity Well'],['逆时回声','Reverse Echo']
  ]);
  cue('星雨','Star Rain',[
    ['星砂入盏','Stardust in Glass'],['水镜涟漪','Mirror Ripples'],['银河流萤','Milky Way Fireflies']
  ]);
  cue('流星雨','Meteor Shower',[
    ['穿云寄愿','Wish in Flight'],['极光回信','Aurora Echo'],['星际脉冲','Pulsar Trails']
  ]);
  cue('星辰闪耀','Starlight Power',[
    ['朝阳圆号','Sunrise Horn'],['光圈快门','Shutter Click'],['日珥绽放','Solar Flare']
  ]);
  cue('摘星揽月','Celestial Harvest',[
    ['弦月归航','Moonbound'],['引力回环','Gravity Loop'],['月海拾光','Moonlit Tide']
  ]);
  cue('小行星带偷取','Asteroid Belt Theft',[
    ['砾岩滚动','Rolling Gravel'],['岩块碰撞','Rock Collision'],['牵引绞盘','Winch Pull']
  ]);
  cue('拦下偷取','Theft Blocked',[
    ['合金卸力','Alloy Deflection'],['铜板回弹','Copper Rebound'],['护盾反射','Shield Reflection']
  ]);
  cue('防御网','Defense Network',[
    ['棱镜穹顶','Prism Dome'],['月华镜面','Lunar Mirror'],['相位护盾','Phase Shield']
  ]);
  cue('发射场','Launch Pad',[
    ['极光引擎','Aurora Engine'],['逐月长风','Lunar Wind'],['跃迁点火','Warp Ignition']
  ]);
  cue('许愿机','Wishing Machine',[
    ['月光心愿','Moonlit Wish'],['梦中絮语','Dream Whispers'],['织星之弦','Star Strings']
  ]);
  cue('戴森球','Dyson Sphere',[
    ['日冕交响','Solar Symphony'],['红巨星','Red Giant'],['万丈晨曦','First Light']
  ]);
  cue('物质工厂','Matter Factory',[
    ['粒子熔炉','Particle Forge'],['磁轨阵列','Magnetic Rails'],['折光重构','Refraction'],
    ['棱晶凝聚','Prism Formation'],['镜像重构','Mirror Shift'],['量子花园','Quantum Garden']
  ]);
  cue('星港交易','Starport Trade',[
    ['橡皮印章','Rubber Stamp'],['按压回弹','Spring Return'],['木柄重印','Wooden Stamp'],
    ['星印成交','Star Seal'],['全息签收','Holo Receipt'],['月银入账','Lunar Silver']
  ]);
  cue('完成任务','Mission Complete',[
    ['远航勋章','Voyager Medal'],['苍穹合唱','Sky Choir'],['金色终章','Golden Finale'],
    ['星徽授勋','Star Medal'],['远征归航','Homecoming'],['琥珀之誓','Amber Oath']
  ]);
  cue('纪元更替','Epoch Change',[
    ['星盘回转','Turning Sky'],['跃迁之门','Warp Gate'],['时光涟漪','Time Ripples'],,,,['天穹展开','Open Skies']
  ]);
  cue('行动交接','Turn Alert',[
    ['星轨交接','Orbit Chime'],['木铃轻叩','Wooden Bell'],['月台回声','Lunar Echo']
  ]);
  text['换人时轻响一声。联机时只有接手的玩家会听到。']='A soft cue when turns change. Online, only the next player hears it.';
  cue('愿力飞升','Wish Ascension',[
    ['无词合唱','Wordless Choir'],['低声祈愿','Soft Prayer'],['穹顶颂唱','Cathedral Hymn']
  ]);
  cue('胜利结算','Victory',[
    ['远航号角','Voyager Horn'],['弦乐凯旋','Victory Strings'],['加冕礼鼓','Coronation Drums']
  ]);
  cue('陨石飞近','Asteroid Approach');
  cue('陨石命中','Asteroid Impact');
  cue('护航拦截','Beacon Intercept');

  Object.assign(text,{
    '操作':'Actions',
    'A 版只响一次叮咚，余音随星光渐渐散去。':'In A, a single chime fades gently with the starlight.',
    '轻柔的音符从两侧掠过，最后汇成一颗心愿。':'Soft notes cross the sky and settle into a single wish.',
    '弧线绕过月面，收束成一次轻柔的对接。':'A loop around the moon ends in a soft docking sound.',
    '星光向外舒展，照亮新的星座。':'Starlight unfolds to reveal a constellation.',
    '岩块擦身而过，一个组合易主。':'Rocks skim past as a combo changes hands.',
    '护航信标弹开牵引，组合留在原处。':'The beacon breaks the pull and the combo stays put.',
    '转动轨道，将自己的一个组合换成另一种。':'Two orbits shift as one of your combos changes type.',
    '短促轻响，手中的选择已锁定。':'A light tap confirms your draft pick.',
    '纸牌轻轻掠过桌面。':'A card glides across the table.'
  });
  const blocked='请及时导出，浏览器无法保存选择。';
  text[blocked]='Your browser could not save your choices. Export them now.';
  for(const [key,value] of Object.entries(text)){
    if(/^(已选用|已撤销。|已恢复 25 组)/.test(key))text[key+blocked]=value+' '+text[blocked];
  }
  root.SGLang.add(text,s=>s
    .replace(/^已调整 (\d+) \/ 25 组$/,'$1 / 25 edited')
    .replace(/^已(应用|导入) (\d+) 项音色。音量和对局进度保持不变。$/,(_,verb,n)=>
      (verb==='应用'?'Applied ':'Imported ')+n+(n==='1'?' sound.':' sounds.')+' Game progress and volume are unchanged.')
    .replace(/^组合数量\s+(\d+(?:\s*→\s*\d+)+) 组$/,'Combo count  $1')
    .replace(/(→\s*\d+) 组(?=\s+·\s+|　)/g,'$1')
    .replace(/(^|\s+·\s+)解锁 (?=防御网|发射场|许愿机|戴森球|物质工厂)/g,'$1Unlocked ')
    .replace(/愿力飞升 · 轮末判定/g,'Wish Ascension · Checked at round end')
    .replace(/获得临时摘星揽月/g,'Gained temporary Celestial Harvest')
    .replace(/^(.*?\s+·\s+)(永久解锁基站|愿力达到 13 级|完成任务)$/,(_,prefix,key)=>prefix+text[key]),
    {'观测员':'Observer','领航员':'Navigator','组合数量':'Combo count'});
})(window);
