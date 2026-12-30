const seasonIndex=[
 ['S41','天元','2025-09-25','2026-01-07','719665013786150083','无相祈愿 · 冰雪奇缘返场'],
 ['S42','神佑建木','2026-01-08','2026-03-31','758050357027802806','战令 · 马年限定 · 情人节返场'],
 ['S43','陌上相逢','2026-04-01','2026-06-24','788128512505544743','哪吒 2 联动 · 三丽鸥返场'],
 ['S44','不拘命格','2026-06-25','2026-09-22','818963376402072439','奥特曼联动 · 狼羊迷局'],
 ['S45','月照长安','2026-09-23','2026-12-28','https://www.taptap.cn/game-event/12795','秋季战令 · 周年票选返场'],
 ['S46','八方大吉','2026-12-29',null,officialNews,'喜灰联动战令']
]
let focusEvent=null,restoreJournal=()=>{},openActivity=()=>{},renderActivityNav=()=>{}
let activityPlace=()=>null,restoreActivityPlace=()=>{}
function mountHistory(){
 const section=$('forecast').parentNode,home=$('history'),back=$('historyBack'),choices=el('div','choices')
 let fromJournal=false,chosenMonth=1,origin=null
 const guide=mountQuickGuide();home.before(guide)
 const journal=el('div');journal.id='journal';home.after(journal)
 const nav=el('div');nav.id='activityNav';nav.hidden=true
 nav.setAttribute('role','group');nav.setAttribute('aria-label','活动切换');$('list').after(nav)
 function currentOrigin(e){
  if(!section.classList.contains('atHome'))return origin
  return {journal:fromJournal,month:chosenMonth,event:e?.id,y:scrollY,
   groups:[...home.querySelectorAll('details[open]')].map(node=>node.dataset.historyGroup)}
 }
 activityPlace=()=>focusEvent?{id:focusEvent,origin,tools:section.classList.contains('showScope')}:null
 restoreActivityPlace=place=>{
  const e=activityIndex.byId.get(place?.id)
  if(!e)return
  origin=place.origin||null;fromJournal=!!origin?.journal;chosenMonth=origin?.month||1
  section.classList.remove('atHome','inJournal')
  section.classList.toggle('showScope',!!place.tools)
  back.after(guide)
  focusEvent=e.id
  caption(e)
 }
 function caption(e){
  back.firstChild.textContent=fromJournal?'‹ 全年活动':'‹ 大事记'
  $('focusCaption').textContent=e?e.event+(e.continuation?' · 跨年延续，原始开场 '+e.start:' · '+e.start):''
 }
 function returnToHistory(){
  if(origin?.journal||fromJournal)openJournal(origin?.month||chosenMonth,false)
  else{
   show()
   if(origin?.groups)for(const group of home.querySelectorAll('details'))group.open=origin.groups.includes(group.dataset.historyGroup)
  }
  if(origin){
   const scope=origin.journal?journal:home
   const anchor=[...scope.querySelectorAll('[data-eid]')].find(node=>node.dataset.eid===origin.event)
   anchor?.focus({preventScroll:true})
   scrollTo(0,origin.y)
  }else (fromJournal?journal:home).scrollIntoView({block:'start'})
  origin=null
 }
 function destination(label,e){
  const button=btn(label,()=>enter(e,e.book?1:0,true))
  if(e)button.append(el('small','',e.day+' · '+e.event))
  else{
   button.disabled=true
   if(label.includes('上一场'))button.append(el('small','','本年度第一场'))
  }
  return button
 }
 renderActivityNav=()=>{
  const e=activityIndex.byId.get(focusEvent)
  nav.hidden=!e
  if(!e)return
  monthStyle(nav,e.month)
  const index=calendar.indexOf(e),after=calendar.slice(index+1)
  const pending=after.find(next=>next.ids.some(i=>!active(state(i))&&!state(i).skip&&matchesQuickFilters(i,next.event)))
  const prev=destination('‹ 上一场',calendar[index-1]),next=destination('下一场 ›',calendar[index+1])
  const shortcuts=el('div','activityTurns');shortcuts.append(prev,next)
  const skip=btn('下一个待填活动 ↗',()=>enter(pending,pending.book?1:0,true),'activityPending')
  if(pending)skip.append(el('small','',pending.day+' · '+pending.event))
  else skip.disabled=true
  nav.replaceChildren(shortcuts,skip)
  if(!calendar[index+1])nav.append(el('small','activityHint','本年度已到最后一场'))
  else if(!pending)nav.append(el('small','activityHint','后续活动中没有符合当前筛选的空白款'))
 }
 function show(){
 section.classList.remove('inJournal','oneEvent','showScope');fromJournal=false
 focusEvent=null;nav.hidden=true;home.before(guide);section.classList.add('atHome');marked.clear();meta()
 $('progressNote').textContent=$('meta').textContent
 for(let node of home.querySelectorAll('[data-eid]')){
 let e=activityIndex.byId.get(node.dataset.eid)
 node.lastChild.textContent=e.ids.filter(i=>active(state(i))&&!state(i).skip).length+' / '+e.ids.length
 }
 }
 function enter(e=null,k=0,keepFilters=false){
 if(!keepFilters){
  origin=currentOrigin(e);section.classList.remove('showScope')
  $('q').value='';$('channel').selectedIndex=0;filter='全部'
 }
 section.classList.remove('atHome','inJournal')
 deep=false;mode=k;focusEvent=e?.id||null;marked.clear();undoBatch=null;stateScopeScroll=null
 back.after(guide)
 $('series').value=e?.month||'0'
 caption(e);render()
 if(e)$('focusCaption').focus({preventScroll:true})
 back.scrollIntoView({block:'start'})
 }
 openActivity=e=>enter(e,e.book?1:0)
 back.append(btn('‹ 大事记',returnToHistory),el('b','',''))
 back.lastChild.id='focusCaption';back.lastChild.tabIndex=-1
 let title=el('div','historyTitle');title.append(el('h2','','王者大事记'),el('small','',year+' 年'))
 let progress=el('p');progress.id='progressNote'
 home.append(title,progress,choices)
 choices.append(btn('全年活动',()=>openJournal(chosenMonth)),btn('全部皮肤',() =>enter(null,4)),btn('深度盘点',()=>{enter();setFlow(true)}),btn('＋ 自填',()=>{enter(null,2);$('new').click()}))
 function openJournal(month,scroll=true){
 chosenMonth=month;fromJournal=true;focusEvent=null;nav.hidden=true;home.before(guide)
 section.classList.remove('oneEvent','showScope');section.classList.add('atHome','inJournal')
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
 b.dataset.eid=e.id
 let body=el('div'),num=e.ids.filter(i=>active(state(i))&&!state(i).skip).length
 let examples=e.ids.slice(0,2).map(i=>listNames()[i]).join('、')
 body.append(el('strong','',(e.book?'月度福利册 · ':'')+e.event+(e.continuation?' · 延续':'')),el('small','',examples+(e.ids.length>2?' 等 '+e.ids.length+' 款':'')))
 b.append(el('span','',e.day),body,el('small','',num+'/'+e.ids.length+' ›'));journal.append(b)
 }
 if(!events.length)journal.append(el('p','',year==='2027'&&month===1?'官宣内容见大事记顶部前瞻，开场后显示。':'本月暂无已收录活动。'))
 if(month<12)journal.append(btn('下一章　'+(month+1)+' 月 →',()=>openJournal(month+1),'journalNext'))
 if(scroll)journal.scrollIntoView({block:'start'})
 }
 restoreJournal=label=>{let month=parseInt(label,10);if(month>=1&&month<=12)openJournal(month)}
 const range=year==='2026'?seasonIndex:year==='2027'?[seasonIndex.at(-1)]:[]
 function period(name,label,subtitle,url,events){
 let d=el('details','era'),s=el('summary'),caption=el('div');monthStyle(d,events[0]?.month||1)
 d.dataset.historyGroup=name
 caption.append(el('b','',name),el('small','',label),el('span','',subtitle));s.append(caption);d.append(s);home.append(d)
 if(url){let a=el('a','','赛季来源 ↗');a.href=url.startsWith('http')?url:'https://www.taptap.cn/moment/'+url;a.target='_blank';a.rel='noopener noreferrer';d.append(a)}
 if(!events.length)d.append(el('p','',year==='2027'?'见上方官宣档期，开场后可填。':'皮肤明细待核，可从自填补录。'))
 for(let m of [...new Set(events.map(e=>e.month))]){
 let month=el('details','dateGroup'),list=events.filter(e=>e.month===m);monthStyle(month,m)
 month.dataset.historyGroup=name+'-'+m
 month.append(el('summary','',m+' 月 · '+list.length+' 场'))
 for(let e of list){
 let b=btn(e.day+'　'+e.event+(e.continuation?' · 延续':''),()=>enter(e,e.book?1:0));b.dataset.eid=e.id;b.append(el('small'));month.append(b)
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
