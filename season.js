const seasons=year==='2026'?[
[1,'01.01 — 01.18','元旦','https://bbs.4399.cn/thread-view-tid-51619892'],
[2,'02.15 — 03.08','春节','https://www.gaoshouyou.com/zhuanqu/939653.html'],
[4,'04.30 — 05.17','五一','https://www.taptap.cn/moment/798356648551776276'],
[9,'09.10 — 09.27','九月','https://www.sina.cn/news/detail/5341031433505372.html']]:[]
let entryMonths=new Map(),editingMonth=0,storeMonth=0,shopEdit=false
function shops(L){
$('intro').replaceChildren(uxHint('奇幻商店',year+' 年已核实档期，按开场月归档，跨月只计一次。选中已购款后可改月。'))
$('bulk').replaceChildren()
for(let [month,date,name,url] of seasons){
if(+$('series').value&&+$('series').value!==month)continue
let d=el('article','breakdown market'),a=el('a','','公告 ↗')
monthStyle(d,month);a.href=url;a.target='_blank';a.rel='noopener noreferrer'
d.append(el('small','',name+'场　/　归入 '+month+' 月'),el('h2','',date),btn('＋ 记为已有',()=>{$('new').click();storeMonth=month},'primary'),a)
L.append(d)}
for(const e of calendar){
 if(legacyMarket(e)||!e.event.includes('奇幻商店')||+$('series').value&&+$('series').value!==e.month)continue
 let d=el('article','breakdown market'),a=el('a','','公告 ↗')
 monthStyle(d,e.month);a.href=e.url;a.target='_blank';a.rel='noopener noreferrer'
 d.append(el('small','',e.day+(e.continuation?' · 延续，原始开场 '+e.start:' · 开场')),
   el('h2','',e.event),btn('盘点本场 →',()=>openActivity(e),'primary'),a)
 L.append(d)
}
if(!L.children.length)L.append(el('p','','本月没有已核实的开场记录。'))
}
function autoMonth(x,m){
if(m&&paid(x)&&x.month==null){x.month=String(m);x.autoMonth=true}
return x
}
