// Append only. Never reorder the v12 snapshot or infer identity from a skin title alone.
const officialNews='https://www.taptap.cn/moment/886382893016811271?group_id=128'
function forecast(){
 let root=$('forecast')
 if(year==='2026'){
 root.append(btn('2027 前瞻 ↗',()=>{sessionStorage.removeItem(KEY+'2027place');sessionStorage.setItem('openNews','yes');goYear('2027')}))
 }
 const today=chinaDay()
 const outlook=publicCatalog.announcements.filter(e=>intersectsYear(e,year)||String(e.previewYear)===year)
 for(const e of publicCatalog.updates){
   if(intersectsYear(e,year)&&e.start>today)outlook.push(e)
 }
 if(!outlook.length)return
 const css=el('style','',`
#forecast details.agenda{background:#fffdf8;border:0;padding:0;overflow:hidden;border-radius:22px 22px 12px 12px;box-shadow:0 5px 22px #54223f0d,inset 0 0 0 1px #eadfd7}
#forecast .agenda summary{position:relative;isolation:isolate;overflow:hidden;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:18px 20px;list-style:none;background:linear-gradient(118deg,#77273f,#873c59 52%,#59537c);color:#fff8eb;border:0}
#forecast .agenda summary::-webkit-details-marker{display:none}
#forecast .agenda summary:before{content:'';position:absolute;right:-30px;top:-40px;width:210px;height:190px;z-index:-1;transform:rotate(-28deg);background:repeating-radial-gradient(ellipse 52% 28% at center,transparent 0 7px,#ffe8ce40 8px,transparent 9px)}
#forecast .agenda summary:after{content:'＋';color:#fff9e4;font:22px system-ui;border:1px solid #fff5;border-radius:50%;width:34px;line-height:34px;text-align:center;flex:none;transform:none}
#forecast .agenda[open] summary:after{content:'−'}
#forecast .agenda summary b{font:700 1.45rem/1.5 var(--serif);color:inherit;letter-spacing:.05em}
#forecast .agenda summary small{color:#ffdfb6;letter-spacing:.12em;font-weight:500}
#forecast .agenda .dates{padding:14px 18px 0}
#forecast .agenda h3{display:flex;align-items:center;gap:10px;font:700 1.1rem var(--num);color:#873548;margin:0}
#forecast .agenda h3:before{content:'';width:10px;height:10px;transform:rotate(45deg);background:linear-gradient(120deg,#c36e5a,#edb967);border-radius:2px}
#forecast .agenda h3 small{color:#795e5c;font-weight:500}
#forecast .agenda article{border:0;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:4px 8px;padding:10px 0 10px 15px;margin-left:4px;border-left:2px solid #ebdad0}
#forecast .agenda article+article{background:linear-gradient(#ede5df,#ede5df) 16px 0/calc(100% - 16px) 1px no-repeat}
#forecast .agenda article b{color:#3e2736;font:700 1.04rem/1.45 system-ui,sans-serif}
#forecast .agenda article small{display:block;font-weight:600;color:#166753;margin-bottom:3px}
#forecast .agenda article.preview small{color:#854429}
#forecast .agenda article.carry small{color:#65528c}
#forecast .agenda article a{font-size:.79rem;margin:0;display:flex;align-items:center;min-height:44px;color:#814257;text-decoration:none}
#forecast .agenda article p{grid-column:1/-1;color:#655465;margin:0;line-height:1.7;text-wrap:pretty}
#forecast .agenda footer{margin-top:6px;padding:13px 18px;background:linear-gradient(105deg,#fbeadf,#f4ebf7,#e6f3ef);font-size:.82rem;line-height:1.65;color:#5d4051}
#forecast .agenda :focus-visible{outline:3px solid #dfaf53;outline-offset:-4px}
@media(min-width:760px){#forecast .agenda .dates{display:grid;grid-template-columns:170px 1fr;align-items:start}#forecast .agenda article{grid-column:2}#forecast .agenda h3{margin-top:12px}}
@media(prefers-reduced-motion:no-preference){html:not(.quiet) #forecast .agenda[open] .dates{animation:arriveAgenda .5s ease-out}}
@keyframes arriveAgenda{from{opacity:.35;transform:translateY(-5px)}}
`)
 const d=el('details','agenda'),head=el('summary'),title=el('div')
 d.open=true;sessionStorage.removeItem('openNews')
 title.append(el('small','',year+(year==='2027'?'   /   S46':'')),el('b','',year==='2027'?'元旦活动前瞻':'活动前瞻'))
 head.append(title);d.append(head)
 for(const start of [...new Set(outlook.map(e=>e.start||''))].sort().reverse()){
   const group=el('div','dates'),items=outlook.filter(e=>(e.start||'')===start)
   const earlier=start&&start.slice(0,4)<year
   const h=el('h3','',start?start.slice(5).replace('-','.'):'日期待定')
   if(earlier)h.append(el('small','',start.slice(0,4)+' 年起'))
   group.append(h)
   for(const e of items){
     const carry=earlier&&intersectsYear(e,year)
     const ready=e.verified&&e.start&&e.skins.length
     const row=el('article',carry?'carry':ready?'confirmed':'preview'),body=el('div')
     const tag=!e.verified?'待核实':carry?'跨年延续':!ready?'预告':e.start>today?'官宣定档 · 未开始':'已开始'
     body.append(el('small','',[tag,e.kind.replace('预告','')].filter(Boolean).join('  ·  ')),el('b','',e.event))
     const link=el('a','',e.announced.slice(5).replace('-','.')+' 公告 ↗')
     link.href=e.url;link.target='_blank';link.rel='noopener noreferrer'
     link.setAttribute('aria-label',e.event+' '+e.announced+' 官方公告')
     row.append(body,link)
     if(e.skins.length>1)row.append(el('p','',e.skins.map(id=>dictionary.find(s=>s.id===id).name).join('、')))
     group.append(row)
   }
   d.append(group)
 }
 const help=el('div','outlookHelp');help.append(uxHint('前瞻收录规则','已核实且开场的活动进入对应年度清单。消费按实际月份归档，未确认的价格与结束日暂留空。'));d.append(help)
 root.append(css,d)
}
