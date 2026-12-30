const KEY='skinYearbook.p0.1', mapObj=(o,f)=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,f(v,k)]))
const blank=()=>({items:{},cash:'',note:'',transactions:[],pending:[]})
const fresh=()=>({version:1,format:'yearbook',years:{2026:blank(),2027:blank()},skins:[],events:[],archives:[]})
function check(v){if(!v)throw Error('格式、版本或关联不匹配')}
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v),str=v=>typeof v==='string',known=v=>v!=null&&v!==''
const cents=v=>known(v)?Math.round(Number(v)*100):null
function amount(v,signed=false){if(known(v))check((str(v)||typeof v==='number')&&/^-?\d+(\.\d+)?$/.test(v)&&Math.abs(+v)<1e9&&(signed||+v>=0))}
const types=['充值','直接支付','点券消费','赠送','返还','调整']
const pendingOwnership='已持有（待分类）'
const held=x=>['付费持有','免费持有',pendingOwnership].includes(x.own)
function ownershipCounts(items){
 let paid=0,free=0,pending=0
 for(const x of items){
  if(x.skip)continue
  if(x.own==='付费持有')paid++
  if(x.own==='免费持有')free++
  if(x.own===pendingOwnership)pending++
 }
 return {paid,free,pending,total:paid+free+pending}
}
const ownershipLine=({paid,free,pending})=>'付费 '+paid+' 款 · 免费 '+free+' 款 · 待分类 '+pending+' 款'
function validate(b){
 check(b.version===1&&b.format==='yearbook'&&obj(b.years)&&b.years[2026]&&b.years[2027]&&Array.isArray(b.skins)&&Array.isArray(b.events)&&Array.isArray(b.archives)&&b.archives.every(str))
 const ids=new Set(dictionary.map(s=>s.id)),seen=new Set()
 function unique(id){check(str(id)&&/^[a-zA-Z0-9-]+$/.test(id)&&!seen.has(id));seen.add(id)}
 for(let s of b.skins){check(str(s.name)&&s.name.trim()&&/^u-/.test(s.id)&&!ids.has(s.id)&&s.source==='manual'&&Array.isArray(s.aliases)&&s.aliases.every(str));ids.add(s.id)}
 function links(a){check(Array.isArray(a)&&a.every(i=>ids.has(i))&&new Set(a).size===a.length)}
 for(let e of b.events){unique(e.id);links(e.skins);check(e.skins.length&&/^e-/.test(e.id)&&str(e.event)&&str(e.price)&&str(e.channel)&&str(e.kind)&&str(e.url)&&(!e.url||/^https?:\/\//.test(e.url))&&[e.start,e.end].every(d=>str(d)&&new Date(d).toISOString().slice(0,10)===d)&&e.end>=e.start)}
 for(let [y,a] of Object.entries(b.years)){
 check(/^20\d\d$/.test(y)&&obj(a.items)&&str(a.note)&&Array.isArray(a.transactions)&&Array.isArray(a.pending))
 for(let k of ['cash','estimate','opening','closing','credit'])amount(a[k])
 if(a.legacyLinks)for(let ids of Object.values(a.legacyLinks))check(Array.isArray(ids)&&ids.every(str))
 links(a.pinned||[]);check(!a.boards||Array.isArray(a.boards));for(let l of a.boards||[])if(l)links(l)
 for(let [id,x] of Object.entries(a.items)){
 check(ids.has(id)&&obj(x)&&Object.values(x).every(v=>v==null||['string','number','boolean'].includes(typeof v)))
 amount(x.m);amount(x.p)
 for(let k of ['month','originMonth'])if(known(x[k]))check(Number.isInteger(+x[k])&&+x[k]>=0&&+x[k]<=12)
 for(let k of ['own','want','feel','how','pick','regret'])if(known(x[k]))check(str(x[k]))
 }
 for(let t of a.transactions){
 unique(t.id);links(t.skins);if(['直接支付','点券消费'].includes(t.type))for(let id of t.skins){
 let x=a.items[id]
 if(x?.own==='付费持有'&&!x.skip)check(!known(x.m)&&!known(x.p))
 }
 check(types.includes(t.type)&&t.date?.slice(0,4)===y&&validPeriod(t.date))
 if(t.calc)verifyCharge(t);amount(t.cash);amount(t.points,t.type==='调整')
 check(t.type==='充值'?(!known(a.cash)&&!known(a.credit)&&(known(t.cash)||known(t.points))):t.type==='直接支付'?known(t.cash)&&!known(t.points):known(t.points)&&!known(t.cash))
 check(obj(t.split));for(let [id,m] of Object.entries(t.split)){check(t.skins.includes(id)&&known(m));amount(m)}
 check(!Object.keys(t.split).length||['直接支付','点券消费'].includes(t.type))
 if(t.type==='直接支付')check(Object.values(t.split).reduce((s,m)=>s+cents(m),0)<=cents(t.cash))
 }
 }
 return b
}
function migrate(v,b){
 check(obj(v)&&!('transactions'in v)&&!('years'in v)&&!('version'in v)&&!('format'in v)&&Array.isArray(v.custom)&&v.custom.every(str)&&obj(v.items)&&str(v.note))
 let a={...blank(),...v,items:{},pending:[],transactions:[]};delete a.custom
 const ref=V12.catalog.slice(0,V12.base).map(s=>s.id),used=new Set(ref)
 for(let name of v.custom){
 let matches=V12.catalog.filter(s=>s.name===name||s.aliases.includes(name))
 let id=matches[0]?.id
 if(!id&&name.trim()&&!V12.catalog.some(s=>s.name.replace(/[·\s]/g,'')===name.replace(/[·\s]/g,''))){
 id=b.skins.find(s=>s.name===name)?.id
 if(!id){id='u-'+crypto.randomUUID();b.skins.push({id,name,source:'manual',aliases:[]})}
 }
 if(!id||used.has(id)||matches.length>1){a.pending.push({name,index:ref.length});id=null}
 ref.push(id);used.add(id)
 }
 function resolve(i,path){let id=/^(0|[1-9]\d*)$/.test(i)?ref[i]:null;if(!id)a.pending.push({path,index:i,raw:v.items[i]});return id}
 for(let [i,x] of Object.entries(v.items)){check(obj(x));let id=resolve(i,'items');if(id)a.items[id]=x}
 a.legacyLinks=Object.fromEntries(Object.entries(a.items).map(([id,x])=>[id,V12.events.filter(e=>e.skins.includes(id)&&(!+x.originMonth||+e.date.slice(0,2)===+x.originMonth)).map(e=>e.id)]))
 let convert=l=>l?.map(i=>resolve(i,'排序')).filter(Boolean)
 a.pinned=convert(v.pinned);a.boards=v.boards?.map(convert)
 b.years[2026]=a
}
function importing(current,raw){
 let v=JSON.parse(raw),b=structuredClone(current)
 if(b.archives.includes(raw)||(!v.format&&b.archives.some(r=>{try{return JSON.stringify(JSON.parse(r))===JSON.stringify(v)}catch{return false}})))return current
 if(v.format==='yearbook'){
 validate(v)
 for(let [y,a] of Object.entries(v.years))if(JSON.stringify(a)!==JSON.stringify(blank()))b.years[y]=a
 for(let k of ['skins','events'])for(let s of v[k]){
 let old=b[k].find(i=>i.id===s.id);if(old)check(JSON.stringify(old)===JSON.stringify(s));else b[k].push(s)}
 b.archives=[...new Set([...b.archives,...v.archives])]
 }else{migrate(v,b);b.archives.push(raw)}
 return validate(b)
}
function holdings(b){
 let h=new Map()
 for(let [y,a] of Object.entries(b.years))for(let [id,x] of Object.entries(a.items))if(held(x)&&!h.has(id))h.set(id,y)
 return h
}
function ledger(a,y){
 let tx=a.transactions.slice()
 const covered=new Set(tx.filter(t=>['直接支付','点券消费'].includes(t.type)).flatMap(t=>t.skins))
 if(known(a.cash)||known(a.credit))tx.push({id:'summary-'+y,type:'充值',cash:a.cash,points:a.credit,skins:[],split:{}})
 for(let [id,x] of Object.entries(a.items))if(!covered.has(id)&&!x.skip&&x.own==='付费持有')tx.push({id:'item-'+y+'-'+id,type:'单款',month:x.month,points:x.p,skins:[id],split:known(x.m)?{[id]:x.m}:{}})
 return tx
}
function summary(b,y){
 let a=b.years[y],tx=ledger(a,y),prev=b.years[y-1],carry=!known(a.opening)&&prev&&known(prev.closing)
 let opening=cents(carry?prev.closing:a.opening),balance=opening
 let result={opening,carry:!!carry,recharge:null,direct:null,spent:null,allocated:null,credit:null,adjust:null,missing:0}
 function add(k,v){if(known(v))result[k]=(result[k]||0)+cents(v)}
 for(let t of tx){
 let charge=t.type==='充值',direct=t.type==='直接支付',spend=['单款','点券消费'].includes(t.type)
 if(charge||direct)add(charge?'recharge':'direct',t.cash)
 if(!direct){
 add(charge?'credit':spend?'spent':'adjust',t.points)
 if(!known(t.points))balance=null
 else if(balance!=null)balance+=(spend?-1:1)*cents(t.points)}
 Object.values(t.split).forEach(v=>add('allocated',v))
 if((spend||direct)&&(!t.skins.length||t.skins.some(id=>!known(t.split[id]))))result.missing++
 }
 return {...result,balance,closing:cents(a.closing)}
}
const activityIndexCache = new WeakMap()
function activityIndexFor(b,y,today=chinaDay()){
 y=String(y)
 const cached=activityIndexCache.get(b)
 if(cached?.year===y&&cached.today===today)return cached.index
 const index=buildActivityIndex(b,y,today)
 activityIndexCache.set(b,{year:y,today,index})
 return index
}
function provenance(id,x,y,b){
 const events=activityIndexFor(b,y).bySkin.get(id)||[]
 const month=+x.originMonth
 return events.filter(e=>!month||+e.date.slice(0,2)===month).map(e=>e.id)
}

