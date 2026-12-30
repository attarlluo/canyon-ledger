// Compact rotary-inspired navigation; the current page never leaves the first slot.
let wheelNav,wheelCurrent,wheelTrack,wheelItems=[],wheelPage=0,wheelTimer=0,wheelOpenState=false,wheelHold=false,wheelKeyboard=false,wheelGuide=false,wheelSub=null,wheelSubButton=null,wheelSubOpen=false
function wheelSchedule(){clearTimeout(wheelTimer);if((!wheelOpenState&&!wheelSubOpen)||wheelGuide||wheelHold||wheelKeyboard)return;wheelTimer=setTimeout(()=>wheelClose(),5000)}
function wheelClose(focus=false){if(!wheelNav)return;clearTimeout(wheelTimer);wheelCloseSub();wheelOpenState=false;wheelNav.classList.remove('wheel-open');wheelCurrent.setAttribute('aria-expanded','false');wheelTrack.hidden=true;wheelNav.classList.remove('wheel-dragging');if(focus)wheelCurrent.focus({preventScroll:true})}
function wheelOpen(){if(!wheelNav)return;wheelCloseSub();wheelOpenState=true;wheelTrack.hidden=false;wheelNav.classList.add('wheel-open');wheelCurrent.setAttribute('aria-expanded','true');wheelSchedule()}
function wheelState(i){
 wheelPage=i;if(!wheelNav)return;const restore=wheelKeyboard&&wheelNav.contains(document.activeElement)
 const active=wheelItems.find(b=>Number(b.dataset.page)===i)
 wheelCurrent.replaceChildren(...[...active.childNodes].map(n=>n.cloneNode(true)),uxNode('span','wheel-chevron','⌄'))
 wheelCurrent.setAttribute('aria-label',active.textContent+' · 切换页面');wheelCurrent.setAttribute('aria-current','page')
 const pos=wheelItems.indexOf(active),order=wheelItems.slice(pos+1).concat(wheelItems.slice(0,pos))
 wheelTrack.replaceChildren(...order);for(const b of order){b.classList.remove('on');b.removeAttribute('aria-current')}
 if(wheelSubButton)wheelSubButton.hidden=i!==0;wheelClose(restore)
}
function mountWheel(nav,items){
 wheelNav=nav;wheelItems=items;wheelNav.classList.add('wheel-nav');nav.setAttribute('aria-label','页面导航')
 wheelCurrent=uxNode('button','wheel-current');wheelCurrent.type='button';wheelCurrent.setAttribute('aria-controls','wheelTrack');wheelCurrent.setAttribute('aria-expanded','false')
 wheelTrack=uxNode('div','wheel-track');wheelTrack.id='wheelTrack';wheelTrack.hidden=true
 nav.replaceChildren(wheelCurrent,wheelTrack)
 wheelCurrent.onclick=()=>wheelOpenState?wheelClose():wheelOpen()
 let x0=0,y0=0,moved=false,pointer=null,picked=null
 const selectAt=x=>{
   const options=[...wheelTrack.children],r=wheelTrack.getBoundingClientRect();if(!options.length)return
   const near=options.filter(b=>{const q=b.getBoundingClientRect();return q.right>r.left&&q.left<r.right});const pos=Math.max(r.left,Math.min(r.right-1,x));const next=(near.length?near:options).reduce((a,b)=>Math.abs((a.getBoundingClientRect().left+a.getBoundingClientRect().right)/2-pos)<Math.abs((b.getBoundingClientRect().left+b.getBoundingClientRect().right)/2-pos)?a:b)
   if(next!==picked){picked?.classList.remove('dial-picked');picked=next;next.classList.add('dial-picked')
     if(x>r.right-18)wheelTrack.scrollLeft+=24;else if(x<r.left+18)wheelTrack.scrollLeft-=24;wheelNav.dataset.preview=next.textContent.trim()}
 }
 nav.addEventListener('pointerdown',e=>{if(e.button!==0||wheelGuide||e.target.closest('#ledgerSubnav,#wheelSubButton'))return;pointer=e.pointerId;wheelHold=true;x0=e.clientX;y0=e.clientY;moved=false;picked=null;wheelKeyboard=false;clearTimeout(wheelTimer)})
 nav.addEventListener('pointermove',e=>{
   if(!wheelHold||e.pointerId!==pointer)return;let dx=e.clientX-x0,dy=e.clientY-y0
   if(!moved&&Math.abs(dx)>15&&Math.abs(dx)>Math.abs(dy)*1.3){moved=true;wheelOpen();nav.classList.add('wheel-dragging');nav.setPointerCapture(e.pointerId)}
   if(moved){e.preventDefault();selectAt(e.clientX)}
 },{passive:false})
 const release=e=>{if(e.pointerId!==pointer)return;wheelHold=false;pointer=null
   if(moved&&picked&&e.type==='pointerup'){const page=+picked.dataset.page;picked.classList.remove('dial-picked');picked=null;delete wheelNav.dataset.preview;wheelNav.classList.remove('wheel-dragging');jump(page)}
   else{picked?.classList.remove('dial-picked');picked=null;delete wheelNav.dataset.preview;wheelNav.classList.remove('wheel-dragging');wheelSchedule()}
 }
 window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release)
 nav.addEventListener('click',e=>{if(moved){e.stopImmediatePropagation();e.preventDefault();moved=false;wheelSchedule()}},true)
 nav.addEventListener('keydown',e=>{wheelKeyboard=true;clearTimeout(wheelTimer);if(e.key==='Escape'){e.preventDefault();wheelClose(true);return}
 if(!e.target.closest('#ledgerSubnav,#wheelSubButton')&&['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();wheelOpen();const options=[wheelCurrent,...wheelTrack.children],pos=options.indexOf(document.activeElement),dir=['ArrowRight','ArrowDown'].includes(e.key)?1:-1;options[(Math.max(0,pos)+dir+options.length)%options.length].focus()}})
 nav.addEventListener('focusout',e=>{if(!nav.contains(e.relatedTarget)){wheelKeyboard=false;wheelSchedule()}})
 nav.addEventListener('scroll',wheelSchedule,{capture:true,passive:true})
 document.addEventListener('click',e=>{if((wheelOpenState||wheelSubOpen)&&!wheelGuide&&!nav.contains(e.target))wheelClose()})
}
// Settings disclosure preserves the original motion setting.
let settingsButton,settingsPanel
function closeSettings(){if(settingsPanel){settingsPanel.hidden=true;settingsButton.setAttribute('aria-expanded','false')}}
function mountSettings(){
 const holder=$('motionPref'),motion=$('quiet');settingsButton=uxNode('button','settings-toggle','⚙');settingsButton.id='settingsToggle';settingsButton.type='button';settingsButton.setAttribute('aria-label','设置');settingsButton.setAttribute('aria-expanded','false');settingsButton.setAttribute('aria-controls','settingsPanel')
 settingsPanel=uxNode('div','settings-panel');settingsPanel.id='settingsPanel';settingsPanel.hidden=true
 const guide=uxNode('button','','新手引导');guide.type='button';guide.onclick=()=>{closeSettings();startSpotlight(true)}
 motion.type='button';settingsPanel.append(guide,motion);holder.replaceChildren(settingsButton,settingsPanel)
 settingsButton.onclick=()=>{if(settingsPanel.hidden){settingsPanel.hidden=false;settingsButton.setAttribute('aria-expanded','true')}else closeSettings()}
 document.addEventListener('click',e=>{if(!holder.contains(e.target))closeSettings()})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!settingsPanel.hidden){closeSettings();settingsButton.focus()}})
}

function wheelCloseSub(){if(!wheelSub)return;wheelSubOpen=false;wheelSub.hidden=true;wheelSubButton.setAttribute('aria-expanded','false');wheelNav.classList.remove('wheel-sub-open')}
function mountWheelSub(sub){
 wheelSub=sub;sub.hidden=true;wheelSubButton=uxNode('button','wheel-sub-button','首页');wheelSubButton.id='wheelSubButton';wheelSubButton.type='button';wheelSubButton.setAttribute('aria-label','清单入口：首页');wheelSubButton.setAttribute('aria-expanded','false');wheelSubButton.setAttribute('aria-controls','ledgerSubnav');wheelSubButton.hidden=wheelPage!==0
 wheelCurrent.after(wheelSubButton);wheelNav.append(sub)
 wheelSubButton.onclick=()=>{if(wheelSubOpen){wheelCloseSub();return}wheelClose();wheelSubOpen=true;sub.hidden=false;wheelSubButton.setAttribute('aria-expanded','true');wheelNav.classList.add('wheel-sub-open');wheelSchedule()}
 sub.addEventListener('click',e=>{if(e.target.closest('button[data-route]'))wheelCloseSub()})
}
function wheelRouteName(label){if(!wheelSubButton)return;wheelSubButton.textContent=label;wheelSubButton.setAttribute('aria-label','清单入口：'+label)}
