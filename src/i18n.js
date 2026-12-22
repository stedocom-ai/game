/* Language belongs to this device. Never rewrite a room, saved game, choice or player input.
   Keep the original copy on each live DOM node so switching does not interrupt a turn. */
(function(root) {
 'use strict';
 const pref='stargazing.lang.v1', valid=s=>s==='zh'||s==='en';
 let lang=new URLSearchParams(location.search).get('lang');
 try{if(!valid(lang))lang=localStorage.getItem(pref)}catch{}
 if(!valid(lang))lang=/^zh\b/i.test(navigator.language)?'zh':'en';
 const dict=new Map(), rules=[], terms=new Map(), saved=new WeakMap(), cache=new Map();
 let matcher=null,people=[];
 const hasHan=/[\u3400-\u9fff]/, escape=s=>s.replace(/[.*+?^$()|[\]\\]/g,'\\$&');
 function names(values){
  const list=[...new Set(values.filter(s=>s&&hasHan.test(s)))].sort((a,b)=>b.length-a.length);
  if(list.length===people.length&&list.every((v,i)=>people[i]===v))return;
  people=list;cache.clear();
 }
 function add(table,patterns,words){
  for(const [a,b] of Object.entries(table||{}))dict.set(a,b);
  if(patterns)rules.push(patterns);
  for(const [a,b] of Object.entries(words||{}))terms.set(a,b);
  matcher=null;cache.clear();
 }
 function translate(input){
  if(typeof input!=='string'||!hasHan.test(input))return input;
  if(cache.has(input))return cache.get(input);
  const source=input.trim();
  let text=source;
  // Prefer known labels to avoid treating e.g. a player called 星星 as a card or vice versa.
  if(dict.has(source))text=dict.get(source);
  else{
   const masked=[];
   for(let i=0;i<people.length;i++){
    const name=people[i];
    if(!text.includes(name))continue;
    const key='\uE000'+i+'\uE001';
    if(!terms.has(name)&&!dict.has(name)&&name.length>1&&!/^玩家\s*\d+$/.test(name))text=text.replaceAll(name,key);
    else text=text.replace(new RegExp('(^|[「（【、\\s·])'+escape(name)+'(?=$|[」】）\\s·，、。的已正]|获得|抽取|打出|建立|选择|支付|失去|完成|使用|解锁|触发|购买|摧毁|放弃|本轮|退出|偷取|确认|弃置|没有|保留|赢得|成功|执行|进入|从|将|需|为|有|未|在)','gu'),(_,p)=>p+key);
    masked[i]=name;
   }
   if(dict.has(text))text=dict.get(text);
   else{
    for(const rule of rules){
     if(!hasHan.test(text))break;
     if(typeof rule==='function')text=rule(text);
     else for(const [a,b] of rule)text=text.replace(a,b);
    }
    if(hasHan.test(text)&&terms.size){
     if(!matcher)matcher=new RegExp([...terms.keys()].sort((a,b)=>b.length-a.length).map(escape).join('|'),'g');
     text=text.replace(matcher,word=>terms.get(word));
    }
    text=text.replace(/([，。；：、！？])/g,c=>({'，':', ','。':'. ','；':'; ','：':': ','、':', ','！':'! ','？':'? '})[c])
      .replace(/[「」]/g,'"').replace(/（/g,' (').replace(/）/g,')').replace(/ +([,.!?])/g,'$1').replace(/ +/g,' ').trim();
   }
   text=text.replace(/\uE000(\d+)\uE001/g,(v,i)=>masked[i]??v);
  }
  const result=input.replace(source,()=>text);
  if(cache.size>2500)cache.clear();
  cache.set(input,result);return result;
 }
 const t=s=>lang==='en'?translate(s):s;
 const attributes=['title','placeholder','aria-label','aria-valuetext','alt','data-tip','data-tooltip'];
 const ignore='script,style,noscript,textarea,[translate="no"],[data-language]';
 function refresh(node,field=''){
  const value=field?node.getAttribute(field):node.data;
  const ledger=saved.get(node),previous=ledger?.[field];
  if(value==null||(!previous&&(lang==='zh'||!hasHan.test(value))))return;
  if(previous&&previous.output===value&&previous.lang===lang)return;
  const source=previous&&previous.output===value?previous.source:value;
  if(!hasHan.test(source)){if(ledger)delete ledger[field];return}
  const output=t(source);
  const map=ledger||Object.create(null);map[field]={source,output,lang};saved.set(node,map);
  if(output!==value){if(field)node.setAttribute(field,output);else node.data=output}
 }
 function walk(node){
  if(node.nodeType===3)return refresh(node);
  if(node.nodeType!==1||node.matches(ignore))return;
  for(const k of attributes)if(node.hasAttribute(k))refresh(node,k);
  for(let child=node.firstChild;child;child=child.nextSibling)walk(child);
 }
 function controls(){
  document.documentElement.lang=lang==='en'?'en':'zh-CN';
  for(const b of document.querySelectorAll('[data-language]')){
   b.title=lang==='en'?'切换到中文':'Switch to English';
   b.setAttribute('aria-label',b.title);
   b.querySelector('span').textContent=lang==='en'?'中文':'English';
  }
 }
 function set(language,persist=true){
  if(!valid(language))return;
  lang=language;
  if(persist)try{localStorage.setItem(pref,lang)}catch{}
  controls();walk(document.documentElement);
  for(const f of document.querySelectorAll('iframe'))try{f.contentWindow.SGLang?.set(lang,false)}catch{}
  root.dispatchEvent(new CustomEvent('stargazing-language',{detail:lang}));
 }
 root.SGLang={add,names,t,translate,set,get lang(){return lang}};
 function begin(){
  controls();walk(document.documentElement);
  document.addEventListener('click',e=>{if(e.target.closest('[data-language]'))set(lang==='en'?'zh':'en')});
  new MutationObserver(records=>{
   for(const r of records){
    const el=r.target.nodeType===3?r.target.parentElement:r.target;
    if(!el?.isConnected||el.closest?.(ignore))continue;
    if(r.type==='childList'){for(const child of r.addedNodes)if(child.isConnected)walk(child)}
    else refresh(r.target,r.attributeName||'');
   }
  }).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributeFilter:attributes});
 }
 document.documentElement.lang=lang==='en'?'en':'zh-CN';
 if(document.readyState==='complete')begin();else document.addEventListener('DOMContentLoaded',begin,{once:true});
})(window);
