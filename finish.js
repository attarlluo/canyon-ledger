$('utility').append($('saved'),$('motionPref'))
mountSettings();$('quiet').title='动效设置'
let monthJump=$('series').cloneNode(true)
monthJump.id='monthJump';monthJump.setAttribute('aria-label','按月查看活动')
monthJump.value=$('series').value;monthJump.hidden=!deep&&mode===2
monthJump.onchange=()=>{$('series').value=monthJump.value;focusEvent=null;$('focusCaption').textContent='';render()}
$('mode').after(monthJump)
forecast();mountHistory()
if(sessionStorage.getItem(KEY+'paidYear')===year){sessionStorage.removeItem(KEY+'paidYear');jump(5)}else restorePlace()

$('guess').addEventListener('close',maybeStartGuide)
maybeStartGuide()
