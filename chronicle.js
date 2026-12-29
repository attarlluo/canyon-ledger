const seasonIndex=[
 ['S41','天元','2025-09-25','2026-01-07','719665013786150083','无相祈愿 · 冰雪奇缘返场'],
 ['S42','神佑建木','2026-01-08','2026-03-31','758050357027802806','战令 · 马年限定 · 情人节返场'],
 ['S43','陌上相逢','2026-04-01','2026-06-24','788128512505544743','哪吒 2 联动 · 三丽鸥返场'],
 ['S44','不拘命格','2026-06-25','2026-09-22','818963376402072439','奥特曼联动 · 狼羊迷局'],
 ['S45','月照长安','2026-09-23','2026-12-28','https://www.taptap.cn/game-event/12795','秋季战令 · 周年票选返场'],
 ['S46','八方大吉','2026-12-29',null,officialNews,'喜灰联动战令']
]
let focusEvent=null,restoreJournal=()=>{}
function mountHistory(){
 const section=$('forecast').parentNode,home=$('history'),back=$('historyBack'),choices=el('div','choices')
 let fromJournal=false,chosenMonth=1
 const journal=el('div');journal.id='journal';home.after(journal)
 function show(){
 section.classList.remove('inJournal');fromJournal=false
 focusEvent=null;section.classList.add('atHome');marked.clear();meta()
 $('progressNote').textContent=$('meta').textContent
 for(let node of home.querySelectorAll('[data-eid]')){
 let e=calendar.find(c=>c.id===node.dataset.eid)
 node.lastChild.textContent=e.ids.filter(i=>active(state(i))&&!state(i).skip).length+' / '+e.ids.length
 }
 }
 function enter(e=null,k=0){
 section.classList.remove('atHome','inJournal');back.firstChild.textContent=fromJournal?'‹ 全年活动':'‹ 大事记';deep=false;focusEvent=null;marked.clear();undoBatch=null;switchMode(k)
 if(e){section.classList.remove('showScope');focusEvent=e.id;$('series').value=e.month;render()}
 $('focusCaption').textContent=e?e.start+' · '+e.event:''
 back.scrollIntoView({block:'start'})
 }
 back.append(btn('‹ 大事记',()=>{if(fromJournal){openJournal(chosenMonth);return}show();home.scrollIntoView({block:'start'})}),el('b','',''))
 back.lastChild.id='focusCaption'
 let title=el('div','historyTitle');title.append(el('h2','','王者大事记'),el('small','',year+' 年'))
 let progress=el('p');progress.id='progressNote'
 home.append(title,progress,choices)
 choices.append(btn('全年活动',()=>openJournal(chosenMonth)),btn('全部皮肤',() =>enter(null,4)),btn('深度盘点',()=>{enter();setFlow(true)}),btn('＋ 自填',()=>{enter(null,2);$('new').click()}))
 function openJournal(month){
 chosenMonth=month;fromJournal=true;section.classList.add('atHome','inJournal')
 journal.replaceChildren();monthStyle(journal,month)
 let head=el('div','journalHead')
 head.append(btn('‹ 大事记',()=>{show();home.scrollIntoView({block:'start'})}),btn('全年快选 →',()=>enter()))
 let title=el('div','journalTitle'),subtitle=el('small','',year+'   /   活动年历')
 title.append(subtitle,el('h2','','全年活动'))
 let months=el('div','journalMonths')
 for(let i=1;i<=12;i++){
 let b=btn(i+'月',()=>openJournal(i))
 monthStyle(b,i);b.setAttribute('aria-pressed',String(i===month));months.append(b)
 }
 let events=calendar.filter(e=>e.month===month),ids=[...new Set(events.flatMap(e=>e.ids))]
 let heading=el('div','journalDate')
 heading.append(el('b','',String(month).padStart(2,'0')+' 月'),el('small','',events.length+' 场　·　已填 '+ids.filter(i=>active(state(i))&&!state(i).skip).length+' / '+ids.length+' 款'))
 journal.append(head,title,months,heading)
 let primary=events.find(e=>/限定|联动|无双|周年|战令|上新/.test(e.event))||events[0],currentSeason=null
 for(let e of events){
 let season=seasonIndex.find(([, ,start,end])=>e.start>=start&&e.start<=(end||'2027-01-01'))
 let label=season?season[0]+'　'+season[1]:'赛季待核'
 if(label!==currentSeason){journal.append(el('div','seasonLabel',label));currentSeason=label}
 let b=btn('',()=>enter(e,e.book?1:0),e===primary?'moment featured':'moment')
 let body=el('div'),num=e.ids.filter(i=>active(state(i))&&!state(i).skip).length
 let examples=e.ids.slice(0,2).map(i=>listNames()[i]).join('、')
 body.append(el('strong','',e.book?'月度福利册 · '+e.event:e.event),el('small','',examples+(e.ids.length>2?' 等 '+e.ids.length+' 款':'')))
 b.append(el('span','',e.day),body,el('small','',num+'/'+e.ids.length+' ›'));journal.append(b)
 }
 if(!events.length)journal.append(el('p','',year==='2027'&&month===1?'官宣内容见大事记顶部前瞻，开场后显示。':'本月暂无已收录活动。'))
 if(month<12)journal.append(btn('下一章　'+(month+1)+' 月 →',()=>openJournal(month+1),'journalNext'))
 journal.scrollIntoView({block:'start'})
 }
 restoreJournal=label=>{let month=parseInt(label,10);if(month>=1&&month<=12)openJournal(month)}
 const range=year==='2026'?seasonIndex:year==='2027'?[seasonIndex.at(-1)]:[]
 function period(name,label,subtitle,url,events){
 let d=el('details','era'),s=el('summary'),caption=el('div');monthStyle(d,events[0]?.month||1)
 caption.append(el('b','',name),el('small','',label),el('span','',subtitle));s.append(caption);d.append(s);home.append(d)
 if(url){let a=el('a','','赛季来源 ↗');a.href=url.startsWith('http')?url:'https://www.taptap.cn/moment/'+url;a.target='_blank';a.rel='noopener noreferrer';d.append(a)}
 if(!events.length)d.append(el('p','',year==='2027'?'见上方官宣档期，开场后可填。':'皮肤明细待核，可从自填补录。'))
 for(let m of [...new Set(events.map(e=>e.month))]){
 let month=el('details','dateGroup'),list=events.filter(e=>e.month===m);monthStyle(month,m)
 month.append(el('summary','',m+' 月 · '+list.length+' 场'))
 for(let e of list){
 let b=btn(e.day+'　'+e.event,()=>enter(e,e.book?1:0));b.dataset.eid=e.id;b.append(el('small'));month.append(b)
 }
 d.append(month)
 }
 }
 for(let [n,title,start,end,url,summary] of range){
 let fmt=d=>d.replaceAll('-','.')
 period(n+'　'+title,fmt(start)+' — '+(end?fmt(end):'结束待核')+(start.slice(0,4)<year?' · 延续':''),year==='2027'?'元旦上新 · 奇幻商店返场':summary,url,calendar.filter(e=>e.start>=start&&(end?e.start<=end:e.start<='2027-01-01')))
 }
 let rest=calendar.filter(e=>!range.some(([, ,start,end])=>e.start>=start&&(end?e.start<=end:e.start<='2027-01-01')))
 if(rest.length||!range.length)period('月份资料','赛季日期待核','按活动开场月查找','',rest)
 home.append(el('p','','按赛季更新日分段，前段止于下次更新前一天。旧档活动日期沿用原资料，详情见各款来源。'))
 show()
}
