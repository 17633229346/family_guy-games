const keys={ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right',Space:'jump',KeyW:'jump',ArrowUp:'jump',KeyJ:'attack',KeyU:'punch',KeyI:'kick',KeyO:'step',KeyK:'field',KeyF:'back',Escape:'pause',KeyP:'pause',Enter:'accept',Digit1:'pick0',Digit2:'pick1',Digit3:'pick2',Digit4:'pick3'}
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
  const who=roster[pick][1]
  text(who,116,21,24,white,0,139,'left')
  text(p.hp+' / 100',309,21,18,white,0,98,'right')
  star(56,47,66,13,yellow,ink,4)
  oval(56,47,50,50,'#ff9a33',ink,5);c.clip()
  if(cast==='junman')c.drawImage(art.hero,100,12,151,144,4,0,105,102)
  else if(cast==='maigei')c.drawImage(art.faces,1002,152,208,208,4,-2,100,100)
  else c.drawImage(art.faces,48+pick*312,168,230,230,4,-2,100,100)
  end()
  if(field||p.haste)text(field?'力场  '+field.toFixed(1)+'s':'加速  '+hero.haste.toFixed(1)+'s',234,127,22,field?mint:yellow,6)
  if(boss)bossStatus()
  else if(feed&&!feed.done){
    move(860,24)
    ribbon(0,0,300,78,ink,white)
    text('投喂 '+Math.ceil(feed.time)+'s',150,22,22,yellow)
    text('胡萝卜 '+carrots+'   饱食 '+feed.full+'/'+feed.need,150,52,20,white)
    end()
  }else{
    move(928,24)
    ribbon(0,0,244,61,ink,white)
    text(quest?'02':'0'+chapter,38,25,32,yellow)
    text(quest?'胡萝卜营救':chapter===1?'倒悬街区':'小怪试炼',145,23,22,white)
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
  if(started&&!boss&&!(feed&&!feed.done)){
    const team=path[stage][4].length
    const msg=cleared?(stage===3?'挑战首领  ›':'继续前进  ›'):enemies.some(e=>e.buff)?'摇旗鼓舞  伤害 +50%':'清除小怪  '+(team-enemies.length)+' / '+team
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
    skill('step',920,638,127,'',sword()?'闪避':'顺身','#79e9ff')
    skill('kick',790,638,127,'',sword()?'重斩':'蓄踢','#ffc06a')
    skill('punch',660,638,127,'',sword()?'突刺':'冲拳','#ffe191')
    skill('field',530,638,127,'','力场','#ff86b4')
    if(teeth)skill('back',400,638,127,'','回牙',mint)
  }else{
    const opts=[['left','A','←',white],['right','D','→',white],['jump','空格','跳跃',white],['attack','J','普攻',yellow],['punch','U',sword()?'突刺':'冲拳','#ffdd90'],['kick','I',sword()?'重斩':'蓄踢','#ffbf69'],['step','O',sword()?'闪避':'顺身','#85edff']]
    if(!sword())opts.push(['back','F','回牙',mint])
    opts.push(['field','K','力场','#ff89ad'])
    const gap=sword()?140:124,start=sword()?160:144
    opts.forEach(([key,binding,name,col],i)=>skill(key,start+i*gap,657,123,binding,name,col))
  }
  if(boss)return
  if(!started){
    move(454,424,-.06)
    ribbon(-127,-25,241,48,white)
    text(touch?'向右走，按住普攻':'D 前进  ·  按住 J 连击',-9,0,21,ink,197)
    for(let i=0;i<2;i++)chevron(134+22*i+sin(clock*6)*4,0,yellow)
    end()
  }else if(feed&&!feed.done){
    text(touch?'拖动瞄准，松手扔出胡萝卜':'左右调整角度，空格加力，按住 J 蓄力松手投掷',640,150,22,white,6)
  }else if(cleared&&stage<3&&hero.x>path[stage][1]-355&&hero.ground){
    text(touch?'继续前进  ›':'空格跳过缺口  ›',path[stage][1]-cam+80,path[stage][2]-105,22,mint,6)
  }else if(!cleared&&hero.x>path[stage][1]-125){
    text('消灭剩余小怪',1050,160,23,white,6)
  }
}
function modal(){
  const pause=mode==='pause',won=mode==='won'
  rect(0,0,1280,720,'#150c2dae')
  ribbon(293,115,694,474,white)
  move(640,126,-.03)
  ribbon(-242,-38,484,86,yellow)
  text(pause?'战斗暂停':won?(quest?'营救结束！':'街区突破！'):feed&&feed.phase==='fail'?'兔子还没吃饱':'这次没笑到最后',0,4,40,ink)
  end()
  if(pause){
    const lines=[
      sword()?(touch?'左侧移动，点两次跳跃可二段跳，按住普攻连斩':'A / D 移动　空格二段跳　按住 J 三段剑斩'):(touch?'左侧移动，点两次跳跃可二段跳，按住普攻连击':'A / D 移动　空格二段跳　按住 J 连击　F 回牙'),
      sword()?(touch?'闪避后的下一次剑击触发剑心，额外造成 6 点伤害':'U 突刺　I 蓄力重斩　O 持剑闪避　K 动漫力场'):(touch?'被击退时点回牙，瞬移回原地打出上勾拳':'U 冲拳　I 蓄踢　O 顺身两段　K 动漫力场'),
      sword()?'突刺向前刺出，重斩按住后可以蓄力':'冲拳起跳 → 接蓄踢，打出凌空飞踢',
      sword()?'闪避后的下一次剑击触发剑心，额外 +6 伤害':'按住蓄踢加速 → 按冲拳，打出范围冲击波',
      '命中攒能，轻击 +5，重击 +10，满 100 可开力场',
      boss?'躲过俯冲，落地反击。跳过激光或绕到背后。':'优先打倒摇旗手，可以解除敌人的攻击加成'
    ]
    lines.forEach((s,i)=>text(s,640,223+i*43,23,ink,0,621))
  }else{
    drawHero(640,373,won?15:2)
    text((quest?'胡萝卜营救':'倒悬街区')+'　 /　击败 '+kills+' 个敌人　 /　用时 '+Math.floor(elapsed)+' 秒',640,422,24,ink)
  }
  function choice(x,key,title,color){
    ribbon(x-120,493,240,65,color)
    text(title,x,526,26,ink)
    hit(x-120,491,240,70,key)
  }
  const retry=boss&&!won
  if(pause||retry)choice(496,'reset','从头开始','#ddd5f0')
  const next=won&&!quest
  choice(pause||retry?775:640,'accept',pause?'继续战斗':retry?(quest?'重战兔老大':'重战凶鸡'):feed&&feed.phase==='fail'?'再喂一次':next?'胡萝卜营救':'再来一局',mint)
}
function drawSelect(){
  rect(0,0,1280,720,'#f3e2c4')
  text('选择冒险角色',640,70,42,ink)
  text('本轮不能换人',640,118,22,'#6a5340')
  roster.forEach((row,i)=>{
    const x=150+i*270
    ribbon(x,170,230,360,i===pick?yellow:white)
    if(i===3)c.drawImage(art.faces,978,128,290,340,x+10,190,210,250)
    else c.drawImage(art.faces,20+i*315,[120,113,124][i],290,360,x+10,190,210,250)
    text(row[1],x+115,470,26,ink)
    hit(x,170,230,360,'pick'+i)
  })
  ribbon(500,560,280,70,mint)
  text('出发',640,595,28,ink)
  hit(500,560,280,70,'accept')
}
function frame(){
  c.setTransform(canvas.width/1280,0,0,canvas.height/720,0,0)
  c.lineJoin=c.lineCap='round'
  buttons=[]
  if(mode==='select'){buttons=[];drawSelect();return}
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
  }else if(mode==='select'&&k.startsWith('pick')){
    choose(+k.slice(4))
  }else if(mode==='select'&&(k==='accept'||k==='left'||k==='right')){
    if(k==='left')choose(pick-1)
    else if(k==='right')choose(pick+1)
    else {clearInput();reset();mode='play'}
  }else if(k==='reset'||k==='accept'&&(mode==='won'||mode==='lost')){
    clearInput()
    if(mode==='lost'&&feed&&feed.phase==='fail')retryFeed()
    else if(mode==='lost'&&quest&&boss){
      if(k==='reset')startCarrot()
      else startRabbit(true)
    }
    else if(mode==='lost'&&quest)startCarrot()
    else if(mode==='won'&&!quest&&k==='accept')startCarrot()
    else reset(k==='accept'&&mode==='lost'&&!!boss)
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
  if(k==='attack')feedRelease(k)
}
function point(e){
  const r=canvas.getBoundingClientRect()
  const u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height
  const rotated=r.height>r.width
  return [1280*(rotated?v:u),720*(rotated?1-u:v)]
}
function target(e){
  const [x,y]=point(e)
  return buttons.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)?.key
}
canvas.onpointerdown=e=>{
  const k=target(e)
  if(e.button!==0)return
  if(!k&&feed&&!feed.done&&mode==='play'){
    const [x,y]=point(e)
    unlockSound()
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,'aim')
    feedPointer('down',x+cam,y)
    return
  }
  if(!k)return
  unlockSound()
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,k);activate(k)
}
canvas.onpointermove=e=>{
  if(pointers.get(e.pointerId)==='aim'){
    const [x,y]=point(e)
    feedPointer('move',x+cam,y)
    return
  }
  const k=target(e),old=pointers.get(e.pointerId)
  canvas.style.cursor=k?'pointer':'default'
  if(['left','right'].includes(old)&&['left','right'].includes(k)&&old!==k){
    pointers.set(e.pointerId,k);release(old);activate(k)
  }
}
function endPointer(e){
  const k=pointers.get(e.pointerId)
  if(k==='aim'){
    const [x,y]=point(e)
    feedPointer(e.type==='pointerup'?'up':'cancel',x+cam,y)
    pointers.delete(e.pointerId)
    return
  }
  if(k){pointers.delete(e.pointerId);release(k)}
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=endPointer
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
if(!practice)mode='select'
Promise.all(assets).then(()=>{
  onresize=resize;resize();frame();requestAnimationFrame(loop)
})
