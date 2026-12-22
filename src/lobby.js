/* Online entrance. Only the display name is remembered here. The network client owns seats. */
(function (root) {
  'use strict';
  const displayKey = 'stargazing.lobby.name';
  const paths = {
    local: 'M2 17h20M4 17V5h16v12M9 21h6',
    listen: 'M3 14v-2a9 9 0 0 1 18 0v2M3 13h4v8H5a2 2 0 0 1-2-2zM21 13h-4v8h2a2 2 0 0 0 2-2z',
    theatre: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM10 8l6 4-6 4Z',
    person: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-1a8 6 0 1 1 16 0v1',
    hash: 'M9 3 5 21M18 3l-4 18M3 9h18M2 15h18',
    lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
    plus: 'M4 12H20M12 4V20',
    arrow: 'M3 12h17M14 5l7 7-7 7',
    enter: 'M14 3h6v18h-6M2 12h13M10 7l5 5-5 5',
    copy: 'M8 8h13v13H8zM4 16H3V3h13v1',
    link: 'M10 14l4-4M8 11l-4 4a4 4 0 0 0 5 5l4-4M16 13l4-4a4 4 0 0 0-5-5l-4 4',
    share: 'M4 10v11h16V10M12 15V3M7 8l5-5 5 5',
    check: 'M4 12l5 5L20 6',
    crown: 'M4 16 2 6l6 4 4-7 4 7 6-4-2 10ZM5 20h14',
    star: 'M12 2Q13 11 22 12 13 13 12 22 11 13 2 12 11 11 12 2Z',
    moon: 'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12ZM17 4v5M14.5 6.5h5',
    planet: 'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM5 13C-3 19 3 20 13 15S25 5 18 8',
    comet: 'M19 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM9 10l-6 6M11 13l-8 8M14 15l-5 5'
  };
  function node(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }
  function symbol(key) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg'), path = document.createElementNS(ns, 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('class','lb-icon');
    path.setAttribute('d', paths[key]); svg.append(path);
    return svg;
  }
  function button(label, id, cls, fn, icon) {
    const b = node('button', cls);
    b.type = 'button';
    if (id) b.id = 'lobby-' + id;
    if (icon) b.append(symbol(icon));
    b.append(node('span', '', label));
    if (fn) b.onclick = ()=>fn();
    return b;
  }
  function message(error) {
    const output = node('p', 'lb-error', error);
    output.setAttribute('role', 'alert');
    return output;
  }
  function install(host, page) {
    const focus = host.contains(document.activeElement) ? document.activeElement.id : '';
    host.replaceChildren(page);
    if (focus) document.getElementById(focus)?.focus({preventScroll:true});
  }
  function clean(code) {
    return String(code || '').normalize('NFKC').replace(/[\s-]/g,'').toUpperCase();
  }
  function inputField(id, title, text, placeholder) {
    const label = node('label','lb-field',title);
    const box = node('span','lb-entry'), input = node('input');
    input.type='text';input.id='lobby-'+id;input.value=text;
    input.autocomplete='off';input.spellcheck=false;input.placeholder=placeholder;
    box.append(symbol(id==='name'?'person':id==='pin'?'lock':'hash'),input);
    label.append(box);
    return [label,input];
  }

  let nickname='', packet='', mode='create', count=3, priorInvite=null, privateRoom=false;
  try{ nickname=localStorage.getItem(displayKey)||''; }catch(_){}
  function home(host, a) {
    const invite=clean(a.invite), saved=a.saved||[], busy=!!a.busy;
    if(invite && priorInvite!==invite){ packet=invite;mode='join'; }
    priorInvite=invite;
    const page=node('section','lb-screen lb-home menu-mode');
    const copy=node('div','lb-intro menu-copy');
    const intro=node('p','','轮抽手牌，建造星际基站。');
    intro.append(node('br'),'与好友一同探索星空，抢先完成胜利契约。');
    copy.append(node('span','eyebrow','STARGAZING'),node('h1','','仰望星空'),intro);
    const extras=node('div','lb-extras');
    extras.append(button('同屏游玩','local','',a.local,'local'),
      button('演出预览','theatre','theatre-open',a.theatre,'theatre'),
      button('音效与音量','listen','nova-listen',a.listen,'listen'));
    for(const b of extras.children)b.disabled=busy;

    const card=node('form','lb-panel');
    card.setAttribute('aria-label','联机大厅');
    card.setAttribute('aria-busy',String(busy));
    const tabs=node('div','lb-tabs');
    const create=button('创建房间','create','',()=>switchMode('create'),'plus');
    const join=button('加入房间','join','',()=>switchMode('join'),'enter');
    tabs.append(create,join);
    const [person,name]=inputField('name','你的昵称',nickname,'输入昵称');
    name.maxLength=12;
    name.autocomplete='nickname';
    const [roomLabel,code]=inputField('code','房间号',packet,'6 位房间号');
    code.autocapitalize='characters';code.maxLength=12;
    const seats=node('fieldset','lb-seats');
    seats.append(node('legend','','对局人数'));
    const sizes=node('div','lb-size');
    function setSeats(n){
      count=n;
      for(const b of sizes.children)b.setAttribute('aria-pressed',String(+b.dataset.count===n));
    }
    for(const n of [3,4]){
      const b=button(n+' 人','','',()=>setSeats(n));
      const group=node('span','lb-small-stars');
      for(let i=0;i<n;i++)group.append(symbol('star'));
      b.prepend(group);b.dataset.count=n;sizes.append(b);
    }
    setSeats(count);seats.append(sizes);
    const privacy=node('label','lb-privacy'),toggle=node('input');
    toggle.id='lobby-private';toggle.type='checkbox';toggle.checked=privateRoom;
    toggle.autocomplete='off';toggle.setAttribute('role','switch');toggle.setAttribute('aria-controls','lobby-pin');
    privacy.append(symbol('lock'),node('span','','私人房间'),toggle);
    const [pinLabel,pin]=inputField('pin','房间口令','','4 至 8 位数字');
    pin.type='password';pin.inputMode='numeric';
    const status=message(a.error);
    const submit=button('','submit','primary');
    submit.type='submit';submit.append(symbol('arrow'));
    const hint=node('p','lb-note');
    card.append(tabs,person,seats,privacy,roomLabel,pinLabel,status,submit,hint);
    function matching(){
      return mode==='join'&&saved.find(s=>clean(s.code)===clean(code.value));
    }
    function sync(){
      const making=mode==='create',old=matching();
      person.hidden=!!old;roomLabel.hidden=making;seats.hidden=!making;
      privacy.hidden=!making;
      pinLabel.hidden=making?!privateRoom:!!old;
      pin.disabled=busy||pinLabel.hidden;
      pinLabel.firstChild.data=making?'房间口令':'房间口令（选填）';
      pin.setAttribute('aria-required',String(making&&privateRoom));
      create.setAttribute('aria-pressed',String(making));join.setAttribute('aria-pressed',String(!making));
      submit.firstElementChild.textContent=busy?'正在连接…':old?'返回房间':making?'创建房间':'加入房间';
      hint.textContent=old?'以「'+old.name+'」的身份重新连接。':
        making?(privateRoom?'请记住口令，稍后私下告诉好友。':'创建后，分享邀请链接或房间号给好友。'):
        '仅私人房间需要口令。';
    }
    function switchMode(next){
      if(mode===next)return;
      mode=next;pin.value='';status.textContent='';sync();
    }
    name.oninput=()=>{nickname=name.value;status.textContent=''};
    toggle.onchange=()=>{privateRoom=toggle.checked;pin.value='';status.textContent='';sync()};
    pin.oninput=()=>{status.textContent=''};
    code.oninput=()=>{packet=clean(code.value);pin.value='';status.textContent='';sync()};
    code.onblur=()=>{code.value=clean(code.value)};
    function fail(el, msg){status.textContent=msg;el.focus()}
    card.onsubmit=e=>{
      e.preventDefault();
      if(busy)return;
      const old=matching();
      if(old)return a.resume(old.code);
      nickname=name.value.trim();packet=clean(code.value);
      if(!nickname)return fail(name,'请先输入你的昵称。');
      if(mode==='join'&&!/^[A-Z0-9]{6}$/.test(packet))return fail(code,'请输入 6 位房间号。');
      const value=pin.disabled?'':pin.value;
      if((value||(mode==='create'&&privateRoom))&&!/^[0-9]{4,8}$/.test(value))return fail(pin,'口令请填 4 至 8 位数字。');
      try{localStorage.setItem(displayKey,nickname)}catch(_){}
      pin.value='';
      if(mode==='create')a.create(nickname,count,value);else a.join(nickname,packet,value);
    };
    sync();
    if(saved.length){
      const recent=node('section','lb-recent');
      recent.append(node('h3','','返回最近的房间'));
      const list=node('div','lb-history');
      for(const s of saved){
        const resume=button('返回','','',()=>a.resume(s.code));
        resume.dataset.resume=s.code;
        resume.setAttribute("data-recent","");
        resume.prepend(node('b','',s.code),node('span','lb-truncate',s.name));resume.append(symbol('arrow'));
        resume.querySelector('.lb-truncate').setAttribute('translate','no');list.append(resume);
      }
      recent.append(list);card.append(recent);
    }
    if(busy)for(const el of card.querySelectorAll('button,input'))el.disabled=true;
    page.append(copy,card,extras);install(host,page);
  }

  // On devices without Clipboard API permission the address remains selectable.
  function invitation(v,a){
    const panel=node('section','lb-invite');
    const row=node('div','lb-invite-row');
    const code=button(v.code,'code-copy','lb-key',()=>copy(v.code,'房间号'));
    code.append(symbol('copy'));code.title='复制房间号';
    code.setAttribute('aria-label','复制房间号 '+v.code);
    const link=button('复制邀请链接','copy','secondary',()=>copy(a.invite,'邀请链接'),'link');
    const note=node('p','lb-copy-status');note.setAttribute('role','status');
    const url=node('input','lb-address');url.type='text';url.readOnly=true;url.hidden=true;
    url.setAttribute('aria-label','手动复制');url.onclick=()=>url.select();
    async function copy(value, label){
      try{
        await navigator.clipboard.writeText(value);
        note.textContent=label+'已复制';url.hidden=true;
      }catch(_){
        url.hidden=false;url.value=value;url.focus();url.select();
        note.textContent='请手动复制'+label+'。';
      }
    }
    row.append(link);
    if(navigator.share){
      row.append(button('分享','share','secondary',async()=>{
        try{await navigator.share({title:root.SGLang.t('仰望星空'),text:root.SGLang.t('一起来玩《仰望星空》，房间号 '+v.code),url:a.invite})}
        catch(e){if(e.name!=='AbortError')await copy(a.invite,'邀请链接')}
      },'share'));
    }
    const instructions=node('p','lb-explanation');
    if(v.privateRoom){
      instructions.classList.add('lb-pin-note');
      instructions.append(symbol('lock'),v.host===v.seat?
        '请私下把口令告诉好友。邀请链接不含口令。':'这是私人房间。邀请链接不含口令。');
    }else instructions.textContent='好友可以打开邀请链接，或在「加入房间」输入上方房间号。';
    panel.append(node('h1','','房间号'),code,instructions,row,note,url);
    return panel;
  }

  function room(host,v,a){
    privateRoom=false;
    const page=node('section','lb-screen lb-room');
    const group=node('section','lb-panel'),head=node('div','lb-room-head');
    const seats=Array.from({length:v.count},(_,i)=>v.players[i]||null);
    const joined=seats.filter(Boolean).length, missing=v.count-joined;
    const owner=v.host===v.seat, mine=seats[v.seat];
    const canStart=seats.every((p,i)=>p&&p.online&&(i===v.host||p.ready));
    const disconnected=seats.some(p=>p&&!p.online);
    head.append(node('h2','','等候室'),node('span','',joined+' / '+v.count+' 人已加入'));
    group.append(head);
    if(owner){
      const capacity=node('div','lb-capacity'),label=node('span','','对局人数');
      const sizes=node('div','lb-size');
      label.id='lobby-size-label';
      sizes.setAttribute('role','group');
      sizes.setAttribute('aria-labelledby',label.id);
      for(const n of [3,4]){
        const b=button(n+' 人','size-'+n,'',()=>{if(n!==v.count)a.resize(n)});
        b.setAttribute('aria-pressed',String(n===v.count));
        b.disabled=!!a.busy||n<joined;
        sizes.append(b);
      }
      capacity.append(label,sizes);
      if(joined===4)capacity.append(node('small','','已有 4 人入座，需先有 1 人退出才能切换为 3 人局。'));
      group.append(capacity);
    }
    const rows=node('ol','lb-players');
    seats.forEach((p,i)=>{
      const self=i===v.seat, hostSeat=i===v.host;
      const item=node('li',p?(self?'lb-self':''):'lb-empty');
      const avatar=node('span','lb-avatar');avatar.append(symbol(p?['star','moon','planet','comet'][i]:'plus'));
      const name=node('b','lb-truncate',p?p.name:'等待好友加入');
      if(p){name.title=p.name;name.setAttribute('translate','no')}
      const label=node('div','lb-player');label.append(name);
      if(self)label.append(node('span','lb-you','你'));
      if(p&&hostSeat){
        const badge=node('span','lb-host','房主');badge.prepend(symbol('crown'));label.append(badge);
      }
      item.append(avatar,label);
      if(p){
        const ready=p.online&&(hostSeat||p.ready);
        const state=node('span','lb-seat-state '+(!p.online?'lb-off':ready?'lb-on':''),
          !p.online?'已离线':hostSeat?'在线':p.ready?'已准备':'未准备');
        item.append(state);
      }
      rows.append(item);
    });
    const controls=node('div','lb-controls');
    const leave=button('退出房间','leave','quiet',a.leave);
    const act=owner?button('开始对局','start','primary',a.start,'arrow'):
      button(mine?.ready?'取消准备':'准备','ready',mine?.ready?'secondary':'primary',()=>a.ready(!mine?.ready),mine?.ready?null:'check');
    act.disabled=!!a.busy||(owner?!canStart:!mine?.online);leave.disabled=!!a.busy;
    controls.append(leave,act);
    const note=node('p','lb-wait');note.setAttribute('role','status');
    note.textContent=canStart?(owner?'全员就绪，可以开始对局。':'全员就绪，等待房主开始对局。'):
      disconnected?'等待离线的探索者重新连接。':
      missing?'还差 '+missing+' 人，邀请好友加入吧。':
      !owner&&!mine?.ready?'准备好后，点击下方的「准备」。':'等待其他探索者准备。';
    group.append(rows,a.error?message(a.error):note,controls);
    page.append(invitation(v,a),group);install(host,page);
  }

  root.StarLobby=Object.freeze({home,room});
})(window);
