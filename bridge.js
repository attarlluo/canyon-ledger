let snapshot=localStorage.getItem(KEY),book=snapshot?validate(JSON.parse(snapshot)):fresh()
const year=Object.hasOwn(book.years,location.hash.slice(1))?location.hash.slice(1):'2026'
const catalog=dictionary.concat(book.skins),names=catalog.map(s=>s.name),pos=new Map(catalog.map((s,i)=>[s.id,i]))
const calendar=eventsFor(book,year).concat(announcements.filter(e=>e.start.startsWith(year)&&e.start<=chinaDay()&&e.skins.length).map(e=>({...e,event:e.kind==='返场'?'元旦限定返场':e.event,date:'0101'}))).sort((a,b)=>a.date.localeCompare(b.date))
const owned=holdings(book),annualData=book.years[year]
function project(a){
 const convert=l=>l?.map(id=>pos.get(id))
 return {...a,items:Object.fromEntries(Object.entries(a.items).map(([id,x])=>[pos.get(id),{...x}])),boards:a.boards?.map(convert),pinned:convert(a.pinned),custom:[],cash:a.cash??''}
}
function commitBook(next){
 validate(next)
 check(localStorage.getItem(KEY)===snapshot)
 let data=JSON.stringify(next)
 localStorage.setItem(KEY,data);snapshot=data;book=next
}
function persist(){
 let b=structuredClone(book)
 for(let name of db.custom.slice(b.skins.length- (catalog.length-dictionary.length)))b.skins.push({id:'u-'+crypto.randomUUID(),name,aliases:[],source:'manual'})
 const all=dictionary.concat(b.skins),sid=i=>all[i].id,convert=l=>l?.map(sid)
 let {custom,...a}=db
 b.years[year]={...a,items:structuredClone(Object.fromEntries(Object.entries(a.items).map(([i,x])=>[sid(i),x]))),pinned:convert(a.pinned),boards:a.boards?.map(convert)}
 commitBook(b)
}
function prior(i){let y=owned.get(catalog[i]?.id);return y&&y<year?y+' 年已持有':''}
function goYear(y){location.hash=y;location.reload()}
document.title='皮肤年鉴 · '+year+' / P1'
for(let node of document.querySelectorAll('header strong,header p,#cover span,#estimate b,main>section p'))if(!node.children.length)node.textContent=node.textContent.replaceAll('2026',year)

function linked(i){return book.years[year].transactions.some(t=>['直接支付','点券消费'].includes(t.type)&&t.skins.includes(dictionary.concat(book.skins)[i]?.id))}
for(let n of document.querySelectorAll('#cover span, header p'))for(let child of n.childNodes)if(child.nodeType===3)child.data=child.data.replaceAll('2026',year)
