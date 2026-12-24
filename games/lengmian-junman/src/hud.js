const keys={ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right',Space:'jump',KeyW:'jump',ArrowUp:'jump',KeyJ:'attack',KeyU:'punch',KeyI:'kick',KeyO:'step',KeyK:'field',KeyF:'back',Escape:'pause',KeyP:'pause',Enter:'accept'}
keys.KeyM='mute'
const touch=navigator.maxTouchPoints>0
const pointers=new Map(),down=new Map()
let buttons=[]
function hit(x,y,w,h,key){
  buttons.push({x,y,w,h,key})
}
function ribbon(x,y,w,h,bg,edge=ink){
  poly([x+10,y,x+w,y,x+w-10,y+h,x,y+h],bg,edge,4)
}
function status(){
  const p=hero
  move(25,22)
  ribbon(45,4,298,84,ink)
  ribbon(61,39,267,22,'#4e3253')
  if(p.hp)ribbon(61,39,267*p.hp/100,22,p.hp<30?red:mint,null)
  ribbon(62,67,242,12,'#4b3852')
  if(field||p.energy)ribbon(62,67,242*(field?field/6:p.energy/100),12,field?'#73eaff':yellow,null)
  text('冷面俊男',116,21,24,white,0,139,'left')
  text(p.hp+' / 100',309,21,18,white,0,98,'right')
  star(56,47,66,13,yellow,ink,4)
  oval(56,47,50,50,'#ff9a33',ink,5);c.clip()
  c.drawImage(art.hero,100,12,151,144,4,0,105,102);end()
  if(field||p.haste)text(field?'力场  '+field.toFixed(1)+'s':'加速  '+hero.haste.toFixed(1)+'s',234,127,22,field?mint:yellow,6)
  if(boss)bossStatus()
  else{
    move(928,24)
    ribbon(0,0,244,61,ink,white)
    text(String(chapter).padStart(2,'0'),38,25,32,yellow)
    text(chapter===1?'倒悬街区':'小怪试炼',145,23,25,white)
    for(let i=0;i<4;i++)ribbon(19+i*52,44,50,9,i<stage||i===stage&&cleared?mint:i===stage?yellow:'#685672',null)
    end()
  }
  oval(416,55,28,28,ink,white,3)
  poly([398,49,405,49,414,41,414,69,405,61,398,61],white)
  if(muted){
    line([421,49,432,61],red,4);line([432,49,421,61],red,4)
  }else{
    line([421,49,424,55,421,61],mint,3)
    line([427,44,433,55,427,66],mint,3)
  }
  hit(377,16,78,78,'mute')
  oval(1220,55,30,30,ink,white,3)
  for(const x of [1209,1223])rect(x,44,7,22,white)
  hit(1179,16,82,82,'pause')
  if(started&&!boss){
    const msg=cleared?(stage===3?'挑战首领  ›':'跳过断桥  ›'):enemies.some(e=>e.buff)?'摇旗鼓舞  伤害 +50%':'清除小怪  '+(roads[stage][4].length-enemies.length)+' / '+roads[stage][4].length
    text(msg,1045,111,20,cleared?mint:yellow,6)
  }
}
function skill(key,x,y,w,binding,name,col){
  const pressed=held.has(key),cd=hero.cd[key]
  const off=key==='step'?!hero.steps:cd>0||key==='back'&&!teeth||key==='field'&&(field||hero.energy<100)
  hit(x-w/2,y-(touch?64:46),w,touch?128:92,key)
  move(x,y+(pressed?4:0),0,1,touch?1.32:1)
  ribbon(-w/2+3,-29,w-7,70,ink)
  ribbon(-w/2+3,-36,w-7,70,off?'#5b536c':col)
  const t=key==='field'?field:cd
  if(key==='field')name=hero.energy===100?'力场就绪':'力场 '+hero.energy+'%'
  const desc=off&&t?t.toFixed(1):name
  text(desc,0,touch?0:8,touch?23:21,off?white:ink,0,w-26)
  if(!touch){
    ribbon(-26,-46,52,26,ink)
    text(binding,0,-33,16,white)
  }
  if(key==='step')for(let i=0;i<2;i++)oval(28+i*13,-25,5,5,i<hero.steps?mint:'#5b536c',ink,2)
  end()
}
function controls(){
  const g=c.createLinearGradient(0,575,0,720)
  g.addColorStop(0,'#0b092000');g.addColorStop(1,'#100822ef')
  rect(0,575,1280,145,g)
  if(touch){
    for(const [x,key,dir] of [[86,'left',-1],[222,'right',1]]){
      move(x,626,0,dir,1)
      oval(0,0,58,58,held.has(key)?mint:'#171329db',white,4)
      chevron(0,0,white,1.45);end();hit(x-68,538,136,182,key)
    }
    skill('jump',1197,638,127,'','跳跃',mint)
    skill('attack',1059,638,147,'','普攻',yellow)
    skill('step',920,638,127,'','顺身','#79e9ff')
    skill('kick',790,638,127,'','蓄踢','#ffc06a')
    skill('punch',660,638,127,'','冲拳','#ffe191')
    skill('field',530,638,127,'','力场','#ff86b4')
    if(teeth)skill('back',400,638,127,'','回牙',mint)
  }else{
    const opts=[['left','A','←',white],['right','D','→',white],['jump','空格','跳跃',white],['attack','J','普攻',yellow],['punch','U','冲拳','#ffdd90'],['kick','I','蓄踢','#ffbf69'],['step','O','顺身','#85edff'],['back','F','回牙',mint],['field','K','力场','#ff89ad']]
    opts.forEach(([key,binding,name,col],i)=>skill(key,144+i*124,657,123,binding,name,col))
  }
  if(boss)return
  if(!started){
    move(454,424,-.06)
    ribbon(-127,-25,241,48,white)
    text(touch?'向右走，按住普攻':'D 前进  ·  按住 J 连击',-9,0,21,ink,197)
    for(let i=0;i<2;i++)chevron(134+22*i+sin(clock*6)*4,0,yellow)
    end()
  }else if(cleared&&stage<3&&hero.x>roads[stage][1]-355&&hero.ground){
    text(touch?'跳过断桥  ›':'空格跳过断桥  ›',roads[stage][1]-cam+80,roads[stage][2]-105,22,mint,6)
  }else if(!cleared&&hero.x>roads[stage][1]-125){
    text('消灭剩余小怪',1050,160,23,white,6)
  }
}
function modal(){
  const pause=mode==='pause',won=mode==='won'
  rect(0,0,1280,720,'#150c2dae')
  ribbon(293,115,694,474,white)
  move(640,126,-.03)
  ribbon(-242,-38,484,86,yellow)
  text(pause?'战斗暂停':won?'街区突破！':'这次没笑到最后',0,4,45,ink)
  end()
  if(pause){
    const lines=[
      touch?'左侧移动，点两次跳跃可二段跳，按住普攻连击':'A / D 移动　空格二段跳　按住 J 连击　F 回牙',
      touch?'被击退时点回牙，瞬移回原地打出上勾拳':'U 冲拳　I 蓄踢　O 顺身两段　K 动漫力场',
      '冲拳起跳 → 接蓄踢，打出凌空飞踢',
      '按住蓄踢加速 → 按冲拳，打出范围冲击波',
      '命中攒能，轻击 +5，重击 +10，满 100 可开力场',
      boss?'躲过俯冲，落地反击。跳过激光或绕到背后。':'优先打倒摇旗手，可以解除敌人的攻击加成'
    ]
    lines.forEach((s,i)=>text(s,640,223+i*43,23,ink,0,621))
  }else{
    boy(640,373,won?15:2)
    text('倒悬街区　 /　击败 '+kills+' 个敌人　 /　用时 '+Math.floor(elapsed)+' 秒',640,422,24,ink)
  }
  function choice(x,key,title,color){
    ribbon(x-120,493,240,65,color)
    text(title,x,526,26,ink)
    hit(x-120,491,240,70,key)
  }
  const retry=boss&&!won
  if(pause||retry)choice(496,'reset','从头开始','#ddd5f0')
  choice(pause||retry?775:640,'accept',pause?'继续战斗':retry?'重战凶鸡':'再来一局',mint)
}
function frame(){
  c.setTransform(canvas.width/1280,0,0,canvas.height/720,0,0)
  c.lineJoin=c.lineCap='round'
  buttons=[]
  scene();status()
  if(mode==='play')controls()
  else {buttons=[];modal()}
}
function clearInput(){
  pointers.clear();down.clear();held.clear()
}
function activate(k){
  if(!k)return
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
  if(k){pointers.delete(e.pointerId);release(k)}
}
onkeydown=e=>{
  const k=keys[e.code]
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
const practice=new URL(document.URL).searchParams.get('practice')
const chapter=Number.isInteger(+practice)&&+practice>=1&&+practice<=healthPercent.length?+practice:1
reset(practice==='boss')
Promise.all(assets).then(()=>{
  onresize=resize;resize();frame();requestAnimationFrame(loop)
})
