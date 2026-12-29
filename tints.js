// Six banknote-inspired anchor colours, with a bridge hue between each pair.
const yearInk=['#197654','#47abc4','#8163a6','#656bb5','#357cbe','#5495ad','#b3864c','#a38f46','#89b949','#009d98','#bc7062','#b32c46']
function monthStyle(node,m){
 if(!yearInk[m-1])return
 let v=yearInk[m-1]
 node.style.setProperty('--month',v);node.style.setProperty('--last',yearInk[Math.max(0,m-2)])
 node.style.setProperty('--wash',v+'18');node.style.setProperty('--veil',v+'08')
 node.dataset.month=m
}
function bankScale(k,n){
 // Sample both ends, so a two-category chart never uses neighbouring swatches.
 let ramp=k==='how'?['#ffd45c','#ffad48','#f48750','#df6961','#c54f75','#a94487','#8a3f98','#713798','#562d89','#39206c']:
 ['#ffd45c','#f6b844','#c5b95a','#83b881','#41aba1','#1695bb','#167cc5','#175eae','#23418d','#16275e']
 return Array.from({length:n},(_,i)=>ramp[n===1?7:Math.round(i*9/(n-1))])
}
function navState(i){
 let list=[...document.querySelectorAll('nav button')]
 list.forEach(b=>{let active=+b.dataset.page===i;b.classList.toggle('on',active);b.setAttribute('aria-current',active?'page':'false')})
 document.querySelector('nav').style.setProperty('--step',list.findIndex(b=>+b.dataset.page===i))
}
function buildNav(){
 const icons=['M5 5h14v16H5z M9 3v4h6V3z M9 12h6 M9 16h4','M4 20V10h3v10z M11 20V4h3v16z M18 20v-7h3v7z','M12 3v12 M7 8l5-5 5 5 M5 12H3v9h18v-9h-2','M4 4h16v5H4z M6 9v11h12V9 M10 13h4','M6 3h12v5a6 6 0 0 1-12 0z M6 5H2q0 7 6 7 M18 5h4q0 7-6 7 M12 14v6 M7 21h10']
 let nav=document.querySelector('nav'),nodes=[...nav.querySelectorAll('button')]
 icons.push('M4 4h16v16H4z M8 9h8 M12 6v6 M8 16h8')
 for(let k of [0,1,4,2,5,3]){
 let b=nodes[k],svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS(svg.namespaceURI,'path')
 path.setAttribute('d',icons[k]);svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.append(path);b.prepend(svg);b.dataset.page=k;nav.append(b);b.onclick=()=>jump(k)}
 document.querySelector('header .line').append(document.getElementById('saved'))
 navState(0)
}
function yearThread(g,y){
 let ramp=g.createLinearGradient(48,y,1032,y)
 yearInk.forEach((v,k)=>ramp.addColorStop(k/11,v))
 g.save();g.fillStyle=ramp;g.fillRect(48,y,984,9);g.restore()
}
function awardFoil(ctx,time){
 const progress=Math.min(1,Math.max(0,(time-330)/870))
 if(!progress||progress===1)return
 ctx.save();ctx.translate(540,545);ctx.globalAlpha=Math.sin(progress*Math.PI)
 ctx.beginPath();ctx.arc(0,0,160,0,7);ctx.clip();ctx.rotate(.34)
 let x=500*progress-250,shine=ctx.createLinearGradient(x-86,0,x+86,0)
 shine.addColorStop(0,'#ffedbd00');shine.addColorStop(.5,'#fff1c550');shine.addColorStop(.6,'#ffe5b43d');shine.addColorStop(1,'#ffedbd00')
 ctx.fillStyle=shine;ctx.fillRect(-230,-230,460,460);ctx.restore()
}
function tintOptions(s){
 for(const o of s.options)if(+o.value){o.style.backgroundColor=yearInk[o.value-1]+'55';o.style.color='#231827'}
}
function sentiment(s){
 return ({买了超爱:0,超爱:0,买得值:1,还不错:1,喜欢但买贵了:2,买了还行:3,很少用:3,后悔买了:4,不合心意:4})[s]
}
function partColors(k,parts){
 return k==='feel'?parts.map(({label})=>tierColors[sentiment(label)]??(label==='还没试够'?'#a79c94':'#d3ccc2')):bankScale(k,parts.length)
}
function toneButton(b,k,v){
 let i=typeof v==='number'?5-v:k==='feel'?sentiment(v):undefined
 if(i==null)return
 b.style.setProperty('--tone',tierColors[i]);b.style.setProperty('--type',i<3?'#231826':'white');b.classList.add('toned')
}
