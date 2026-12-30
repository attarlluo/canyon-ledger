let deep=false,marked=new Set(),undoBatch=null,view='全部',stateScopeScroll=null
const stateFilters=['已有','心动','无感','略过']
const stateFilterOf=x=>x.skip?'略过':stateFilters[statusQ(x)]
function chooseStateFilter(label){
 const next=filter===label?'全部':label
 if(!stateFilters.includes(filter))stateScopeScroll=scrollY
 filter=next;render()
 if(next==='全部'&&stateScopeScroll!==null){scrollTo(0,stateScopeScroll);stateScopeScroll=null}
 const control=[...document.querySelectorAll('#eventStateFilters button')].find(b=>b.dataset.status===label)
 control?.focus({preventScroll:true})
}
const statusQ=x=>held(x)?0:x.feel==='无感'?2:x.want==='想买'||['后悔没买','还在心动'].includes(x.feel)?1:-1
function setFlow(d){focusEvent=null;if($('focusCaption'))$('focusCaption').textContent='';
deep=d;marked.clear();view='全部';$('q').value='';$('series').value='0';$('channel').selectedIndex=0;filter='全部';render()
}
function flipQ(i,k){
let x=state(i),same=statusQ(x)===k
if(x.skip||Object.keys(x).some(f=>!['own','want','feel','skip','originMonth'].includes(f)&&x[f])||x.own&&x.own!==pendingOwnership||x.feel&&x.feel!=='无感'||x.want&&x.want!=='想买'||[x.own,x.feel,x.want].filter(Boolean).length>1){openRow(i);return}
const original={...x}
if(k===0&&same){openRow(i);return}
undoBatch=[[i,original]];stamp=i
db.items[i]=same?{}:quickVal(k,i)
if(!save()){db.items[i]=original;undoBatch=null;return}
render()
if(k===0){openRow(i);undoBatch=[[i,original]]}
}
function quickVal(k,i){let m=state(i).originMonth||entryMonths.get(i);return {originMonth:m||0,...(k===0?{own:pendingOwnership}:k===1?{want:'想买'}:{feel:'无感'})}}
function matchesQuickFilters(i,event='',name=listNames()[i]){
 const x=state(i)
 if(!norm(name+event).includes(norm($('q').value))||$('channel').selectedIndex&&x.how!==$('channel').value)return false
 if(stateFilters.includes(filter))return stateFilterOf(x)===filter
 return !x.skip&&
  (filter!=='已填'||active(x))&&
  (filter!=='想买'||[wants[0],wants[3],wants[4]].includes(x.want))&&
  (filter!=='观望'||x.want===wants[1])
}
function eventScope(){
 const section=$('history').parentNode,e=activityIndex.byId.get(focusEvent)
 section.classList.toggle('oneEvent',!!e)
 let bar=$('eventScope')
 if(!e){bar?.remove();return}
 if(!bar){
  bar=el('div');bar.id='eventScope'
  let progress=el('strong'),toggle=btn('',()=>{section.classList.toggle('showScope');eventScope()})
  progress.setAttribute('aria-live','polite')
  toggle.setAttribute('aria-controls','flows mode tools')
  const states=el('div');states.id='eventStateFilters';states.setAttribute('role','group');states.setAttribute('aria-label','查看本场各状态')
  for(const label of stateFilters){
   const button=btn(label,()=>chooseStateFilter(label))
   button.dataset.status=label;states.append(button)
  }
  bar.append(progress,toggle,el('small','ux-state-filter'),states);$('historyBack').after(bar)
 }
 let skipped=e.ids.filter(i=>state(i).skip).length,done=e.ids.filter(i=>!state(i).skip&&active(state(i))).length
 let expanded=section.classList.contains('showScope'),toggle=bar.children[1]
 bar.firstChild.replaceChildren(document.createTextNode('本场已填 '+done+' / '+e.ids.length+(skipped?' · 略过 '+skipped:'')),uxHint('本场盘点','点状态数字查看名单；再次点击返回全部。搜索和筛选会保留到下一场。切换模式或月份可离开本场。'))
 toggle.textContent=expanded?'收起工具 －':'盘点工具 ＋'
 toggle.setAttribute('aria-expanded',String(expanded))
 bar.children[2].textContent=stateFilters.includes(filter)?'当前名单 · '+filter:filter!=='全部'?'当前筛选 · '+filter:''
 for(const button of bar.lastChild.children){
  const label=button.dataset.status,count=e.ids.filter(i=>stateFilterOf(state(i))===label).length
  button.textContent=label+' '+count
  button.setAttribute('aria-pressed',String(filter===label))
 }
}
function flow(){entryMonths.clear();eventScope();
$('flows').replaceChildren(...['快速盘点','深度盘点'].map((s,j)=>btn(s,()=>setFlow(!!j),deep===!!j?'primary':'')))
$('mode').hidden=deep;$('mode').style.display=deep?'none':''
$('intro').replaceChildren(uxHint('盘点',deep?'只看有记录的款式。点名称逐项补填；勾选多款可统一设置。未填项保持空白。':'点已有会打开精填，可保存待补充。点心动进愿望单；已精填的记录受保护。'))
for(let id of ['q','new','filters','channel'])$(id).style.display=!deep&&mode===3?'none':''
$('series').disabled=!deep&&[2,4].includes(mode)
$('tools').classList.toggle('marketOnly',!deep&&mode===3)
let all=listNames(),month=+$('series').value,q=norm($('q').value),L=$('list')
if($('monthJump')){$('monthJump').value=month;$('monthJump').hidden=!deep&&[2,4].includes(mode)}
let buckets=new Map(),seen=new Set()
function include(i,label,event='',m=0){
let x=state(i)
if(seen.has(i)||!matchesQuickFilters(i,event,all[i]))return
if(deep&&(!active(x)&&!x.skip||view==='已有'&&!held(x)||view==='付费'&&!paid(x)||view==='待分类'&&x.own!==pendingOwnership||view==='想买'&&statusQ(x)!==1||view==='免费'&&x.own!==owns[1]||view==='无感'&&statusQ(x)!==2))return
seen.add(i);entryMonths.set(i,m);if(!buckets.has(label))buckets.set(label,[]);buckets.get(label).push(i)
}
if(deep){
for(let m=1;m<=13;m++)if(!month||month===m)all.forEach((n,i)=>{let x=state(i);if((+x.month||(!paid(x)&&+x.originMonth)||13)===m)include(i,m===13?'月份待补':m+' 月','',m===13?0:m)})
}else if(focusEvent){
 let e=activityIndex.byId.get(focusEvent)
 if(e)for(let i of e.ids)include(i,e.month+' 月',e.event,e.month)
}else if(mode===4){
 all.forEach((n,i)=>{if(canListSkin(i))include(i,n.split(/[ ·]/)[0]||'自填')})
}else if(mode<2)for(let e of calendar)if(!legacyMarket(e)&&Number(!!e.book)===mode&&(!month||month===e.month))for(let i of e.ids)include(i,e.month+' 月',e.label+e.day,e.month)
if(!deep&&[2,4].includes(mode))all.forEach((n,i)=>{if(!official.has(i)&&(db.pinned?.includes(i)||i>=names.length||active(state(i))||state(i).skip))include(i,'自填')})
marked=new Set([...marked].filter(i=>seen.has(i)&&!state(i).skip))
let bar=$('bulk');bar.replaceChildren()
let actions=el('div','wrap')
function update(){
bar.replaceChildren()
if(deep){let pick=el('select');for(let s of ['全部','已有','付费','免费','待分类','想买','无感'])pick.add(new Option('已选 · '+s,s));pick.value=view;pick.onchange=()=>{view=pick.value;render()};bar.append(pick)}
let n=marked.size
const filterIntro=$('intro')
let selectAll=filterIntro.querySelector('.select-all-context')
if(!selectAll){selectAll=btn('勾选全部匹配项',()=>{for(let i of seen)if(!state(i).skip&&(deep||!active(state(i))))marked.add(i);render()},'select-all-context');filterIntro.append(selectAll)}
actions.replaceChildren()
if(n)actions.append(btn('取消勾选 '+n,()=>{marked.clear();render()}))
if(n){
if(!deep)['已有','心动','无感'].forEach((s,k)=>actions.append(btn(s,()=>apply('quick',k))))
else for(let [key,title,opts] of [['how','统一渠道',channels],['feel','统一感受',[...new Set([...yes,...free,...no])]]]){
let sel=el('select');sel.add(new Option(title,''));for(let s of opts)if(key!=='feel'||[...marked].every(i=>allowed(state(i)).includes(s)))sel.add(new Option(s,s))
sel.onchange=()=>{if(sel.value)apply(key,sel.value);sel.selectedIndex=0};actions.append(sel)
if(key==='feel'&&sel.length===1)actions.append(el('small','','请勾选相同持有状态的款式设置感受。'))
}
}
let detailButton=btn(uxShowRows?'收起记录详情':'记录详情',()=>uxSetRows(!uxShowRows));detailButton.id='uxRowDetails';detailButton.setAttribute('aria-controls','list');detailButton.setAttribute('aria-expanded',String(uxShowRows));actions.append(detailButton);if(undoBatch)actions.append(btn('撤销',()=>{notice('已撤销 '+undoBatch.length+' 项');for(let [i,x] of undoBatch)db.items[i]=x;undoBatch=null;save();render()}))
bar.append(actions)
}
function allowed(x){return paid(x)?yes:held(x)?free:x.own===owns[2]?no:[]}
function apply(key,val){
let ids=[...marked].filter(i=>key!=='quick'||!state(i).skip&&!active(state(i)))
if(key!=='quick'&&ids.some(i=>state(i)[key]&&state(i)[key]!==val)&&!confirm('将覆盖所选款式已有的'+(key==='feel'?'感受':'渠道')+'，继续吗？'))return
undoBatch=ids.map(i=>[i,{...state(i)}])
for(let i of ids)db.items[i]=key==='quick'?quickVal(val,i):{...state(i),[key]:val}
if(key==='quick')marked.clear()
const original=undoBatch
if(!save()){for(const [i,x] of original)db.items[i]=x;undoBatch=null;render();return}
render()
if(key==='quick'&&val===0&&ids.length===1){openRow(ids[0]);undoBatch=original}
else notice('已更新 '+ids.length+' 款，可撤销')
}
update();L.replaceChildren();uxSetRows(uxShowRows)
let expanded=new Set(db.openQ||[]),firstGroup=true
for(let [label,ids] of buckets){
let d=el('details'),s=el('summary'),g=el('div'),eligible=ids.filter(i=>!state(i).skip&&(deep||!active(state(i))))
s.append(el('span','',label),el('small','',ids.filter(i=>active(state(i))).length+' / '+ids.length+' 已填'));d.append(s,g);L.append(d)
let id=(deep?'D':mode)+label
monthStyle(d,parseInt(label,10))
d.open=!!q||!!month||buckets.size===1||expanded.has(id)||(firstGroup&&!Array.from(expanded).some(k=>k.startsWith(deep?'D':String(mode)))&&!db.closedModes?.includes(deep?'D':String(mode)));firstGroup=false
if(d.open&&!q&&!month){expanded.add(id);db.openQ=[...expanded]}d.ontoggle=()=>{if(!d.isConnected||q||month)return;let a=new Set(db.openQ||[]);if(!d.open)db.closedModes=[...new Set([...(db.closedModes||[]),deep?'D':String(mode)])];if(d.open)a.add(id);else a.delete(id);db.openQ=[...a]}
expandMonth(d,s,g)
function fillWall(){if(g.childElementCount)return
if(eligible.length)g.append(btn((eligible.every(i=>marked.has(i))?'取消勾选':'勾选')+'本组'+(deep?'':'空白')+' · '+eligible.length,()=>{let on=eligible.every(i=>marked.has(i));eligible.forEach(i=>on?marked.delete(i):marked.add(i));render()},'groupQ'))
for(let i of ids){
let x=state(i),r=el('div','quickRow'),check=el('input'),name=btn(all[i],()=>openRow(i),'nameQ')
r.dataset.track=i;check.type='checkbox';check.checked=marked.has(i);check.disabled=x.skip||!deep&&active(x);check.setAttribute('aria-label','勾选 '+all[i]);check.onchange=()=>{check.checked?marked.add(i):marked.delete(i);update()}
if(!deep){g.classList.add('wall');r.classList.toggle('chosen',active(x));if(stamp===i){r.classList.add('stamped');stamp=-1}}
let sub=[prior(i),x.skip?'已略过':'',x.own===pendingOwnership?'已有 · 待分类':x.own,x.want,x.feel,x.how,x.pick,has(x,'m')?'¥'+x.m:''].filter(Boolean)
if(sub.length){let status=x.skip?'已略过':prior(i)|| (x.own===pendingOwnership?'待分类':paid(x)?'付费':x.own===owns[1]?'免费':deep?x.own||x.want||x.feel:'');if(status)name.append(el('span','ux-row-status',status));name.append(el('small','ux-row-meta',sub.join(' · ')))}
r.append(check,name)
if(!deep&&!x.skip){
let buttons=el('div','chipsQ')

;['已有','心动','无感'].forEach((s,k)=>{let b=btn(s,()=>flipQ(i,k),statusQ(x)===k?'primary':'');b.setAttribute('aria-label',s);b.setAttribute('aria-pressed',String(statusQ(x)===k));buttons.append(b)})
if(paid(x)&&!nIsHero(all[i]))for(let s of ['红榜','黑榜'])buttons.append(btn(s,()=>{
let j=s==='红榜'?0:1
if(x.pick!==s&&rows().filter(y=>y.pick===s).length>=5)return alert('快选最多五款，请先取消一款。')
undoBatch=[[i,{...x}]];stamp=i;x.pick=x.pick===s?'':s;save();render()
},x.pick===s?'primary':''))
const skip=btn('略过',()=>{undoBatch=[[i,{...x}]];db.items[i]={...x,skip:true};save();render()},'skipG')
if(!focusEvent)buttons.append(skip)
for(let b of buttons.children)if(b.textContent==='黑榜')b.classList.add('blackPick')
for(let b of buttons.children)if(b!==skip)b.setAttribute('aria-pressed',String(b.classList.contains('primary')))
r.append(buttons)
if(focusEvent)r.append(skip)
}else r.append(btn('精填 ›',()=>openRow(i)))
g.append(r)}
}
if(d.open)fillWall()
s.addEventListener('click',fillWall,{capture:true})
d.addEventListener('toggle',()=>{if(d.open)fillWall()})
}
let total=new Set([...official,...rows().map(x=>x.i),...all.map((n,i)=>i).filter(i=>state(i).skip)]),done=[...total].filter(i=>active(state(i))||state(i).skip).length
let pr=el('progress');pr.max=total.size||1;pr.value=done
let stat=el('div','','已看 '+done+' / '+total.size);stat.append(pr)
$('dock').replaceChildren(stat,btn('从夯到拉',()=>{panel26=1;jump(2)}),btn('揭晓年报 ✦',()=>{scene=0;jump(4)},'primary'))
if(!deep&&mode===3){shops(L);renderActivityNav();return}
if(!L.children.length)L.append(el('p','',focusEvent&&stateFilters.includes(filter)?'本场「'+filter+'」名单没有匹配款式。':deep?'没有匹配的已选款式。先去快速盘点勾几款吧。':'当前筛选没有匹配款式。'))
renderActivityNav()
}
