const keys={ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right',Space:'jump',KeyW:'jump',ArrowUp:'jump',KeyJ:'attack',KeyU:'punch',KeyI:'kick',KeyO:'step',KeyK:'field',KeyF:'back',Escape:'pause',KeyP:'pause',Enter:'accept'}
keys.KeyM='mute'
const touch=navigator.maxTouchPoints>0
const pointers=new Map(),down=new Map()
let buttons=[]
function clearInput(){
  if(sword())cancelCharge()
  pointers.clear();down.clear();held.clear()
}
function activate(k){
  if(!k)return
  if(k==='levels'&&mode!=='play'&&!practice){
    clearInput();send('exit');return
  }
  if(k==='mute'){
    muted=!muted
    if(!muted&&mode==='play')unlockSound()
  }else if(k==='reset'||k==='accept'&&(mode==='won'||mode==='lost')){
    clearInput();reset(k==='accept'&&mode==='lost'&&!!boss)
  }else if(mode==='pause'&&(k==='pause'||k==='accept')){
    mode='play';clearInput()
  }else if(k==='pause'&&mode==='play'){
    mode='pause';clearInput()
  }else if(mode==='play'&&k!=='accept'&&!held.has(k)){
    held.add(k);press(k)
  }
  syncSound();frame()
}
function release(k){
  if([...pointers.values(),...down.values()].includes(k))return
  held.delete(k)
  if(k==='kick'&&hero.charge&&mode==='play')finishCharge(false)
}
function target(e){
  const r=canvas.getBoundingClientRect()
  const u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height
  const rotated=r.height>r.width
  const x=1280*(rotated?v:u),y=720*(rotated?1-u:v)
  return buttons.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)?.key
}
canvas.onpointerdown=e=>{
  const k=target(e)
  if(!k||e.button!==0)return
  unlockSound()
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,k);activate(k)
}
canvas.onpointermove=e=>{
  const k=target(e),old=pointers.get(e.pointerId)
  canvas.style.cursor=k?'pointer':'default'
  if(['left','right'].includes(old)&&['left','right'].includes(k)&&old!==k){
    pointers.set(e.pointerId,k);release(old);activate(k)
  }
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  const k=pointers.get(e.pointerId)
  if(sword()&&k==='kick'&&e.type!=='pointerup')cancelCharge()
  if(k){pointers.delete(e.pointerId);release(k)}
}
onkeydown=e=>{
  const k=e.code==='KeyL'&&mode!=='play'&&!practice?'levels':keys[e.code]
  if(!k||e.metaKey||e.ctrlKey||e.altKey)return
  e.preventDefault()
  if(e.repeat)return
  unlockSound()
  down.set(e.code,k);activate(k)
}
onkeyup=e=>{const k=down.get(e.code);down.delete(e.code);release(k)}
onblur=()=>{if(started&&mode==='play')activate('pause');clearInput()}
document.onvisibilitychange=()=>{if(document.hidden)onblur()}
function resize(){
  const z=clamp(max(innerWidth,innerHeight)*devicePixelRatio/1280,1,2)
  canvas.width=Math.round(1280*z);canvas.height=Math.round(720*z)
}
let previous
function loop(now){
  const dt=min(.067,(now-(previous||now))/1000);previous=now
  const count=Math.ceil(dt*120)
  for(let i=0;i<count;i++)step(dt/count)
  frame()
  requestAnimationFrame(loop)
}
