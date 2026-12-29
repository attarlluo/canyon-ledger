// Append only. Never reorder the v12 snapshot or infer identity from a skin title alone.
const officialNews='https://www.taptap.cn/moment/886382893016811271?group_id=128'
const officialBrief='https://www.taptap.cn/moment/886683496091747740?group_id=128'
const additions=[
 ['k-zhaojun-mjn','王昭君 · 梦江南'],['k-yao-sdc','瑶 · 霜冬藏'],
 ['k-sunce-cwg','孙策 · 乘龙·淬吴钩'],['k-yunying-hgsq','云缨 · 鹤归松栖'],['k-lan-jzt','澜 · 愿照·九州拓']
].map(([id,name])=>({id,name,aliases:[],source:'official'}))
const chinaDay=()=>new Date(Date.now()+28800000).toISOString().slice(0,10)
const announcements=[
 ['s46-mjn','王昭君 · 梦江南','首发',['k-zhaojun-mjn']],
 ['s46-sdc','瑶 · 霜冬藏','首发',['k-yao-sdc'],officialBrief],
 ['s46-store','奇幻商店','返场',['k-sunce-cwg','k-yunying-hgsq','k-lan-jzt']],
 ['s46-ip','喜羊羊、美羊羊登场','联动预告',[],officialBrief],
 ['s46-pass','喜灰联动战令','战令',[],officialBrief,'2026-12-29']
].map(([id,event,kind,skins,url=officialNews,start='2027-01-01'])=>({id,event,kind,skins,start,end:null,url,announced:url===officialBrief?'2026-12-28':'2026-12-27',verified:true,price:'',channel:event,status:skins.length?'已定档':'预告'}))
const dictionary=V12.catalog.concat(additions)
function forecast(){
 let root=$('forecast')
 if(year==='2026'){
 root.append(btn('2027 前瞻 ↗',()=>{sessionStorage.removeItem(KEY+'2027place');sessionStorage.setItem('openNews','yes');goYear('2027')}))
 }
 if(year!=='2027')return
 let d=el('details'),future=chinaDay()<'2027-01-01'
 d.open=sessionStorage.getItem('openNews')==='yes';sessionStorage.removeItem('openNews');d.append(el('summary','',future?'已官宣 · 即将上线':'已官宣 · 元旦档期'))
 d.append(el('p','','仅供回顾和预览，未填不计入统计。价格与结束日待核实。'))
 for(let e of announcements){
 let a=el('a','','公告 ↗');a.href=e.url;a.target='_blank';a.rel='noopener noreferrer'
 let row=el('article'),continuing=e.start<'2027'
 row.append(el('small','',continuing?'跨年延续 · 2026.12.29 起':'01.01 起 · '+e.status+' · '+e.kind),el('b','',e.event))
 if(e.skins.length>1)row.append(el('p','',e.skins.map(id=>dictionary.find(s=>s.id===id).name).join('、')))
 row.append(el('small','',e.announced+' · '),a)
 d.append(row)
 }
 root.append(d)
}
