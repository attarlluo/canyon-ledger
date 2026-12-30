const seasonIndex=[
 ['S41','天元','2025-09-25','2026-01-07','719665013786150083','无相祈愿 · 冰雪奇缘返场'],
 ['S42','神佑建木','2026-01-08','2026-03-31','758050357027802806','战令 · 马年限定 · 情人节返场'],
 ['S43','陌上相逢','2026-04-01','2026-06-24','788128512505544743','哪吒 2 联动 · 三丽鸥返场'],
 ['S44','不拘命格','2026-06-25','2026-09-22','818963376402072439','奥特曼联动 · 狼羊迷局'],
 ['S45','月照长安','2026-09-23','2026-12-28','https://www.taptap.cn/game-event/12795','秋季战令 · 周年票选返场'],
 ['S46','八方大吉','2026-12-29',null,officialNews,'喜灰联动战令']
]
let focusEvent=null,restoreJournal=()=>{},openActivity=()=>{},renderActivityNav=()=>{}
let activityPlace=()=>null,restoreActivityPlace=()=>{},historyRoute=()=>null,restoreHistoryRoute=()=>{}
function mountHistory(){
 const section=$('forecast').parentNode,home=$('history'),back=$('historyBack')
 let fromJournal=false,chosenMonth=1,origin=null
 const cover=el('div','historyCover');cover.id='historyCover';$('forecast').before(cover)
 const journal=el('div');journal.id='journal';home.after(journal)
 const sub=el('div','ledger-subnav');sub.id='ledgerSubnav';sub.setAttribute('role','group');sub.setAttribute('aria-label','清单入口');section.prepend(sub)
 const map=el('div','route-map');map.id='routeMap';$('forecast').after(map)
 const seasonHead=el('div','season-page-head');seasonHead.append(btn('‹ 清单',()=>{show();scrollTo(0,0)}),el('h2','','王者大事记'));home.prepend(seasonHead)
 const nav=el('div');nav.id='activityNav';nav.hidden=true
 nav.setAttribute('role','group');nav.setAttribute('aria-label','活动切换');$('list').after(nav)
 function currentOrigin(e){
  if(!section.classList.contains('atHome'))return origin
  return {journal:fromJournal,seasonPage:section.classList.contains('inSeasons'),month:chosenMonth,event:e?.id,y:scrollY,
   groups:[...home.querySelectorAll('details.era[open]')].map(node=>node.dataset.historyGroup),days:[...home.querySelectorAll('details[open][data-selected-month]')].map(node=>[node.dataset.historyGroup,node.dataset.selectedMonth,node.dataset.selectedDay])}
 }
 activityPlace=()=>focusEvent?{id:focusEvent,origin,tools:section.classList.contains('showScope')}:null
 restoreActivityPlace=place=>{
  const e=activityIndex.byId.get(place?.id)
  if(!e)return
  origin=place.origin||null;fromJournal=!!origin?.journal;chosenMonth=origin?.month||1
  section.classList.remove('atHome','inJournal','inSeasons')
  section.classList.toggle('showScope',!!place.tools)
  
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
   origin?.seasonPage?showSeasons():show()
   if(origin?.groups)for(const group of home.querySelectorAll('details.era')){group.open=origin.groups.includes(group.dataset.historyGroup);const day=origin.days?.find(x=>x[0]===group.dataset.historyGroup);if(day)group.restoreCalendar?.(day[1],day[2])}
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
 section.classList.remove('inJournal','inSeasons','oneEvent','showScope');fromJournal=false
 focusEvent=null;nav.hidden=true;section.classList.add('atHome');marked.clear();meta();routeHighlight('home')
 const all=[...new Set(calendar.flatMap(e=>e.ids))],done=all.filter(i=>active(state(i))&&!state(i).skip).length;const old=ownershipCounts(rows());$('progressNote').replaceChildren(el('b','',done+' / '+all.length),el('span','','已盘点 · 已有 '+old.total+' 款'));$('historyMeter').max=all.length||1;$('historyMeter').value=done
 for(let node of home.querySelectorAll('[data-eid]')){
 let e=activityIndex.byId.get(node.dataset.eid)
 node.lastChild.textContent=e.ids.filter(i=>active(state(i))&&!state(i).skip).length+' / '+e.ids.length
 }
 for(const node of home.querySelectorAll('[data-month-ids]')){const ids=node.dataset.monthIds.split(',').filter(Boolean).map(Number);node.querySelector('.month-count').textContent=ids.filter(i=>active(state(i))&&!state(i).skip).length+'/'+ids.length}
 }
 function enter(e=null,k=0,keepFilters=false){
 if(!keepFilters){
  origin=currentOrigin(e);section.classList.remove('showScope')
  $('q').value='';$('channel').selectedIndex=0;filter='全部'
 }
 section.classList.remove('atHome','inJournal','inSeasons')
 deep=false;mode=k;focusEvent=e?.id||null;marked.clear();undoBatch=null;stateScopeScroll=null;routeHighlight(e?'calendar':k===1?'book':k===3?'shop':k===4?'all':k===2?'custom':'quick')
 
 $('series').value=e?.month||'0'
 caption(e);render()
 if(e)$('focusCaption').focus({preventScroll:true})
 back.scrollIntoView({block:'start'})
 }
 openActivity=e=>enter(e,e.book?1:0)
 back.append(btn('‹ 大事记',returnToHistory),el('b','',''))
 back.lastChild.id='focusCaption';back.lastChild.tabIndex=-1
 let title=el('div','historyTitle');title.append(el('h2','','王者大事记'),el('span','coverYear',year))
 let progress=el('div');progress.id='progressNote';let meter=el('progress');meter.id='historyMeter';meter.setAttribute('aria-label','年度盘点进度');let start=btn('查看赛季 →',()=>showSeasons(),'primary');start.setAttribute('aria-label','查看全年赛季');cover.append(title,progress,meter,start)
 const routeChoices=[
  ['home','首页',()=>{show();scrollTo(0,0)}],['calendar','按赛季',()=>showSeasons()],['quick','全年快填',()=>enter()],['book','福利册',()=>enter(null,1)],['shop','奇幻商店',()=>enter(null,3)],['all','全部皮肤',()=>enter(null,4)],['deep','精细填写',()=>{enter();setFlow(true);routeHighlight('deep')}],['custom','自填',()=>{enter(null,2);$('new').click()}]]
 function routeHighlight(value){for(const b of sub.querySelectorAll('button')){b.setAttribute('aria-pressed',String(b.dataset.route===value));if(b.dataset.route===value)wheelRouteName(b.textContent)}}
 for(const [key,label,fn] of routeChoices){const b=btn(label,fn);b.dataset.route=key;sub.append(b)}
 mountWheelSub(sub)
 const mapHead=el('div','route-map-title');mapHead.append(el('h2','','填写路线图'),el('span','','选择你的路线'));map.append(mapHead)
 const mapGrid=el('div','route-map-grid');const glyphs={calendar:'◫',quick:'↗',book:'◇',shop:'✦',all:'▤',deep:'✎',custom:'＋'}
 for(const [key,label,fn] of routeChoices.slice(1)){const b=btn('',fn,'route-node route-'+key);b.append(el('span','route-glyph',glyphs[key]),el('b','',label));mapGrid.append(b)}
 map.append(mapGrid)
 function showSeasons(scroll=true){show();section.classList.add('inSeasons');routeHighlight('calendar');if(scroll)home.scrollIntoView({block:'start'})}
 historyRoute=()=>section.classList.contains('inSeasons')?'seasons':section.classList.contains('inJournal')?'journal':section.classList.contains('atHome')?'home':'entry'
 restoreHistoryRoute=value=>{if(value==='seasons')showSeasons(false)}
 function openJournal(month,scroll=true){
 chosenMonth=month;fromJournal=true;focusEvent=null;nav.hidden=true;
 section.classList.remove('oneEvent','showScope','inSeasons');section.classList.add('atHome','inJournal');routeHighlight('calendar')
 journal.replaceChildren();monthStyle(journal,month)
 let head=el('div','journalHead')
 head.append(btn('‹ 大事记',()=>showSeasons()),btn('全年快选 →',()=>enter()))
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
 let preview=btn('显示皮肤预览',()=>{let show=journal.classList.toggle('ux-show-preview');preview.textContent=show?'收起皮肤预览':'显示皮肤预览';preview.setAttribute('aria-expanded',String(show))},'moment-preview-button');preview.setAttribute('aria-expanded','false');journal.classList.remove('ux-show-preview');journal.append(head,title,months,heading,preview)
 let primary=events.find(e=>/限定|联动|无双|周年|战令|上新/.test(e.event))||events[0],currentSeason=null
 for(let e of events){
 let season=seasonIndex.find(([, ,start,end])=>e.start>=start&&e.start<=(end||'2027-01-01'))
 let label=season?season[0]+'　'+season[1]:'赛季待核'
 if(label!==currentSeason){journal.append(el('div','seasonLabel',label));currentSeason=label}
 let b=btn('',()=>enter(e,e.book?1:0),e===primary?'moment featured':'moment')
 b.dataset.eid=e.id
 let body=el('div'),num=e.ids.filter(i=>active(state(i))&&!state(i).skip).length
 let examples=e.ids.slice(0,2).map(i=>listNames()[i]).join('、')
 body.append(el('strong','',(e.book?'月度福利册 · ':'')+e.event+(e.continuation?' · 延续':'')),el('small','ux-moment-preview',examples+(e.ids.length>2?' 等 '+e.ids.length+' 款':'')))
 b.append(el('span','',e.day),body,el('small','',num+'/'+e.ids.length+' ›'));journal.append(b)
 }
 if(!events.length)journal.append(el('p','',year==='2027'&&month===1?'官宣内容见大事记顶部前瞻，开场后显示。':'本月暂无已收录活动。'))
 if(month<12)journal.append(btn('下一章　'+(month+1)+' 月 →',()=>openJournal(month+1),'journalNext'))
 if(scroll)journal.scrollIntoView({block:'start'})
 }
 restoreJournal=label=>{let month=parseInt(label,10);if(month>=1&&month<=12)openJournal(month)}
 const categories=[
  ['抽奖','#dc3970',/祈愿|无双|荣耀典藏|抽奖|珍宝|夺宝/],
  ['福利册','#e5a71e',/福利册|礼册/],
  ['奇幻商店','#13a59b',/奇幻商店|神秘商店/],
  ['战令','#7861cf',/战令/],
  ['返场','#ec7840',/返场|复刻/],
  ['上新','#4a9d43',/新皮|上新|首发|秒杀|上线|联动|礼包|限定|FMVP/],
 ]
 const kind=e=>e.book?categories[1]:(categories.find(c=>c[2].test(e.event+' '+(e.kind||'')))||['其他','#8f899c'])
 const major=e=>{const label=e.event+' '+(e.kind||'');return {draw:/无双|祈愿|荣耀典藏|夺宝|抽奖/.test(label),collab:/联动|三丽鸥|线条小狗|奥特曼|喜灰|喜羊羊|哪吒\s*2|小马宝莉|蜡笔小新|名侦探柯南|宝可梦/.test(label)}}
 const marksInfo=el('div','calendar-mark-legend');for(const [label,color] of [...categories,['其他','#8f899c']]){const l=el('span','legend-chip');const dot=el('i');dot.style.background=color;l.append(dot,el('span','',label));marksInfo.append(l)}
 const symbols=el('div','calendar-symbol-legend');symbols.append(el('span','','✧ 重点联动'),el('span','','▱ 大型抽奖'),el('span','','彩色日期 · 赛季始末'))
 const legend=el('details','calendar-legend'),summary=el('summary','','标记');legend.append(summary,marksInfo,symbols);seasonHead.append(legend)

 const range=year==='2026'?seasonIndex:year==='2027'?[seasonIndex.at(-1)]:[]
 function period(name,label,subtitle,url,events,seasonStart=null,seasonEnd=null){
 let d=el('details','era'),s=el('summary'),caption=el('div');monthStyle(d,events[0]?.month||1)
 d.dataset.historyGroup=name
 caption.append(el('b','',name),el('small','',label),el('span','ux-era-summary',subtitle));s.append(caption);d.append(s);home.append(d)
 if(url){let a=el('a','','赛季来源 ↗');a.href=url.startsWith('http')?url:'https://www.taptap.cn/moment/'+url;a.target='_blank';a.rel='noopener noreferrer';d.append(a)}
 if(!events.length)d.append(el('p','',year==='2027'?'见上方官宣档期，开场后可填。':'皮肤明细待核，可从自填补录。'))
 const calendarBox=el('div','season-calendar')
 const monthRow=el('div','season-month-row'),monthBar=el('div','season-calendar-months');monthBar.setAttribute('role','group');monthBar.setAttribute('aria-label','月份');monthRow.append(monthBar)
 const dayGrid=el('div','season-day-grid'),dayResults=el('div','season-day-results'),weekday=el('div','season-weekdays')
 const yearMonth=date=>date&&date.slice(0,4)===year?Number(date.slice(5,7)):null;const monthList=[...new Set([...events.map(e=>e.month),yearMonth(seasonStart),yearMonth(seasonEnd)].filter(Boolean))].sort((a,b)=>a-b)
 function ring(){const n=document.createElementNS('http://www.w3.org/2000/svg','svg');n.setAttribute('viewBox','0 0 40 40');n.setAttribute('class','hand-ring');n.setAttribute('aria-hidden','true');const p=document.createElementNS(n.namespaceURI,'path');p.setAttribute('d','M31 6 C20 0 5 5 3 18 C0 32 15 38 27 34 C39 30 39 17 34 10 M32 8 Q35 4 38 6');p.setAttribute('fill','none');p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width','1.6');p.setAttribute('stroke-linecap','round');n.append(p);return n}

 const week=['一','二','三','四','五','六','日'];for(const w of week)weekday.append(el('span','',w))
 let chosen=null
 const makeEvent=e=>{
  const b=btn('',()=>enter(e,e.book?1:0),'season-day-event');b.dataset.eid=e.id;b.style.setProperty('--eventColor',kind(e)[1])
  const body=el('div');body.append(el('b','',(e.book?'月度福利册 · ':'')+e.event),el('small','',kind(e)[0]))
  b.append(el('span','event-dot'),body,el('small','',e.ids.filter(i=>active(state(i))&&!state(i).skip).length+' / '+e.ids.length+' ›'));return b
 }
 function monthView(m,day=null){
  chosen=m;monthStyle(calendarBox,m);for(const b of monthBar.children)b.setAttribute('aria-pressed',String(+b.dataset.month===m))
  dayGrid.replaceChildren();dayResults.replaceChildren();d.dataset.selectedMonth=m;delete d.dataset.selectedDay
  const first=new Date(Number(year),m-1,1),offset=(first.getDay()+6)%7,count=new Date(Number(year),m,0).getDate()
  const list=events.filter(e=>e.month===m),byDay=new Map()
  for(const e of list){let n=Number(e.date?.slice(2));if(Number.isInteger(n)&&n>=1&&n<=count){if(!byDay.has(n))byDay.set(n,[]);byDay.get(n).push(e)}}
  for(let i=0;i<offset;i++)dayGrid.append(el('div','calendar-pad'))
  for(let i=1;i<=count;i++){
   const items=byDay.get(i)||[],iso=year+'-'+String(m).padStart(2,'0')+'-'+String(i).padStart(2,'0')
   const isStart=iso===seasonStart,isEnd=iso===seasonEnd,draw=items.some(e=>major(e).draw),collab=items.some(e=>major(e).collab),boundary=[isStart?'赛季开始':'',isEnd?'赛季结束':''].filter(Boolean).join('、')
   const b=btn('',()=>selectDay(i,b,items,boundary),'season-day');b.type='button';b.dataset.day=i;b.setAttribute('aria-pressed','false')
   b.setAttribute('aria-label',m+'月'+i+'日'+(items.length?'，'+items.length+'场活动':'')+(boundary?'，'+boundary:'')+(collab?'，重点联动':'')+(draw?'，大型抽奖':''))
   b.disabled=!items.length&&!boundary;b.classList.toggle('has-events',!!items.length);if(boundary)b.classList.add('season-boundary');if(isStart)b.dataset.boundary='start';if(isEnd)b.dataset.boundary='end'
   const number=el('span','date-number',String(i)),dots=el('span','date-dots')
   if(draw||collab){number.classList.add('marked-date');number.classList.toggle('draw-mark',draw);number.classList.toggle('collab-mark',collab);number.append(ring());const symbols=el('span','date-major-icons');symbols.setAttribute('aria-hidden','true');if(collab)symbols.append(el('i','major-collab','✧'));if(draw)symbols.append(el('i','major-draw','▱'));number.append(symbols)}
   for(const color of [...new Set(items.map(e=>kind(e)[1]))]){const dot=el('i');dot.style.background=color;dots.append(dot)}
   b.append(number,dots);dayGrid.append(b);if(day===i&&(items.length||boundary))selectDay(i,b,items,boundary)
  }
 }
 function selectDay(i,b,items,boundary=""){for(const btn of dayGrid.querySelectorAll('button'))btn.setAttribute('aria-pressed',String(btn===b));d.dataset.selectedDay=i
  const header=el('div','calendar-selection');header.append(el('b','',chosen+'月'+i+'日'),el('span','',[boundary,items.length?items.length+' 场活动':''].filter(Boolean).join(' · ')));dayResults.replaceChildren(header,...items.map(makeEvent))
 }
 // Swipe the calendar surface horizontally without taking over vertical page scrolling.
 let swipe=null,swipeClickUntil=0
 dayGrid.addEventListener('pointerdown',e=>{if(e.isPrimary===false||e.button!==0)return;swipe={id:e.pointerId,x:e.clientX,y:e.clientY}})
 dayGrid.addEventListener('pointercancel',()=>{swipe=null})
 dayGrid.addEventListener('pointerup',e=>{
  if(!swipe||swipe.id!==e.pointerId)return
  const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null
  if(Math.abs(dx)<40||Math.abs(dx)<1.4*Math.abs(dy))return
  swipeClickUntil=performance.now()+300
  const next=monthList[monthList.indexOf(chosen)+(dx<0?1:-1)]
  if(next)monthView(next)
 })
 dayGrid.addEventListener('click',e=>{if(performance.now()<swipeClickUntil){e.preventDefault();e.stopImmediatePropagation()}},true)
 for(const m of monthList){const b=btn(m+'月',()=>monthView(m),'season-month-tab');b.dataset.month=m;monthStyle(b,m);monthBar.append(b)}
 if(monthList.length){calendarBox.append(monthRow,weekday,dayGrid,dayResults);d.append(calendarBox);monthView(monthList[0]);d.restoreCalendar=(m,i)=>monthView(Number(m)||monthList[0],Number(i)||null)}

 }
 for(let [n,title,start,end,url,summary] of range){
 let fmt=d=>d.replaceAll('-','.')
 period(n+'　'+title,fmt(start)+' — '+(end?fmt(end):'结束待核'),year==='2027'?'元旦上新 · 奇幻商店返场':summary,url,calendar.filter(e=>e.start>=start&&(end?e.start<=end:e.start<='2027-01-01')),start,end)
 }
 let rest=calendar.filter(e=>!range.some(([, ,start,end])=>e.start>=start&&(end?e.start<=end:e.start<='2027-01-01')))
 if(rest.length||!range.length)period('月份资料','赛季日期待核','按活动开场月查找','',rest)
 home.append(uxHint('赛季与活动','按赛季更新日分段，前段止于下次更新前一天。旧档活动日期沿用原资料，详情见各款来源。'))
 show()
}
