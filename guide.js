// Actual spotlight tutorial; no demo records and no persisted changes except seen flag.
let spotlight=null,spotlightSavedFocus=null,spotlightSavedY=0,spotlightIndex=0,spotlightSteps=[],spotlightResize=null,spotlightObserver=null,spotlightFrame=0
function maybeStartGuide(){if(!uxGuideSeen()&&!$('guess').open&&!$('edit').open&&$('historyCover'))setTimeout(()=>{if(!uxGuideSeen()&&!$('guess').open&&!$('edit').open)startSpotlight(false)},200)}
function startSpotlight(replay){
 if(spotlight)return;closeSettings();uxCloseHint();spotlightSavedFocus=document.activeElement;spotlightSavedY=scrollY;spotlightIndex=0;uxMarkGuide()
 const visible=(sel)=>{const n=document.querySelector(sel);if(!n||!n.getClientRects().length)return null;const r=n.getBoundingClientRect();return r.width&&r.height?n:null}
 spotlightSteps=[
 {target:()=>wheelNav,title:'转动页面',text:'点或横滑页面转盘，选择清单、分析、年报、分享、充值或备份。'},
 {target:()=>visible('#historyCover')||visible('#journal')||visible('#list')||visible('main>section:not([hidden]) h2'),title:'从活动开始',text:'按月份和活动回忆皮肤。点「已有」会唤起精填；免费持有也可以记。'},
 {target:()=>visible('#history .era>summary')||visible('#eventScope')||visible('#charts .breakdown')||visible('main>section:not([hidden]) button'),title:'需要时再展开',text:'点小问号查看解释。细节可以随时展开，不必一次读完。'},
 {target:()=>visible('#settingsToggle')||wheelNav,title:'随时回来',text:'设置中可以重新查看此引导，也可以减少动效。'}
 ]
 const layer=uxNode('div','spotlight-layer');layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');layer.setAttribute('aria-labelledby','spotTitle');layer.tabIndex=-1
 const ring=uxNode('div','spotlight-ring'),card=uxNode('div','spotlight-card'),title=uxNode('h2','',''),text=uxNode('p','',''),skip=uxNode('button','spotlight-skip','跳过'),next=uxNode('button','primary spotlight-next','下一步'),count=uxNode('span','spotlight-count')
 title.id='spotTitle';text.id='spotText';card.append(title,text,count,next);layer.setAttribute('aria-describedby','spotText');layer.append(ring,card,skip)
 document.body.append(layer);spotlight={layer,ring,card,title,text,skip,next,count}
 skip.onclick=e=>{e.stopPropagation();endSpotlight()};next.onclick=e=>{e.stopPropagation();advanceSpotlight()}
 layer.onclick=e=>{if(!card.contains(e.target))advanceSpotlight()}
 layer.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();endSpotlight()}else if(e.key==='Tab'){e.preventDefault();(document.activeElement===next?skip:next).focus()}})
 document.querySelector('main').inert=true
 spotlightResize=()=>{cancelAnimationFrame(spotlightFrame);spotlightFrame=requestAnimationFrame(()=>positionSpotlight(false))};window.addEventListener('resize',spotlightResize);window.addEventListener('scroll',spotlightResize,{passive:true});window.visualViewport?.addEventListener('resize',spotlightResize);window.visualViewport?.addEventListener('scroll',spotlightResize);spotlightObserver=new ResizeObserver(spotlightResize);spotlightObserver.observe(document.querySelector('main'));if($('settingsToggle'))spotlightObserver.observe($('settingsToggle'))
 showSpotlight();next.focus({preventScroll:true})
}
function showSpotlight(){if(!spotlight)return;wheelGuide=spotlightIndex===0;if(wheelGuide)wheelOpen();else wheelClose()
 const step=spotlightSteps[spotlightIndex];spotlight.title.textContent=step.title;spotlight.text.textContent=step.text;spotlight.count.textContent=(spotlightIndex+1)+' / '+spotlightSteps.length;spotlight.next.textContent=spotlightIndex===spotlightSteps.length-1?'完成':'下一步'
 positionSpotlight(true);spotlightResize()
}
function positionSpotlight(scroll){
 if(!spotlight)return;const target=spotlightSteps[spotlightIndex].target();if(!target)return
 if(scroll){const r=target.getBoundingClientRect();if(r.top<75||r.bottom>innerHeight-180)target.scrollIntoView({block:'center',behavior:'instant'})}
 const r=target.getBoundingClientRect(),gap=6,l=Math.max(5,r.left-gap),t=Math.max(5,r.top-gap),right=Math.min(innerWidth-5,r.right+gap),bottom=Math.min(innerHeight-5,r.bottom+gap)
 Object.assign(spotlight.ring.style,{left:l+'px',top:t+'px',width:Math.max(0,right-l)+'px',height:Math.max(0,bottom-t)+'px'})
 const margin=14,w=Math.min(330,innerWidth-2*margin);spotlight.card.style.width=w+'px'
 const ch=spotlight.card.offsetHeight;let top=bottom+12;if(top+ch>innerHeight-margin)top=t-ch-12;if(top<65)top=Math.max(65,Math.min(innerHeight-ch-margin,innerHeight*.52))
 Object.assign(spotlight.card.style,{left:Math.max(margin,Math.min((l+right-w)/2,innerWidth-w-margin))+'px',top:top+'px'})
}
function advanceSpotlight(){if(!spotlight)return;if(++spotlightIndex===spotlightSteps.length)endSpotlight();else showSpotlight()}
function endSpotlight(){if(!spotlight)return;uxMarkGuide();window.removeEventListener('resize',spotlightResize);window.removeEventListener('scroll',spotlightResize);window.visualViewport?.removeEventListener('resize',spotlightResize);window.visualViewport?.removeEventListener('scroll',spotlightResize);spotlightObserver?.disconnect();cancelAnimationFrame(spotlightFrame);spotlight.layer.remove();spotlight=null;document.querySelector('main').inert=false;wheelGuide=false;wheelClose();scrollTo(0,spotlightSavedY);if(spotlightSavedFocus?.isConnected)spotlightSavedFocus.focus({preventScroll:true})}
