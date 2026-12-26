// 彩虹桥：蛋白粉、锻炼值、腹肌弱点和红桥联姻。数值按第三章与公共首领接口。
const canvas=document.createElement('canvas')
canvas.width=1280;canvas.height=720
const canvasStyle=document.createElement('style')
canvasStyle.textContent='canvas{display:block;position:absolute;left:50%;top:50%;width:min(100vw,177.7778dvh);aspect-ratio:16/9;transform:translate(-50%,-50%);outline:none}@media(orientation:portrait){canvas{width:min(100dvh,177.7778vw);transform:translate(-50%,-50%) rotate(90deg)}}'
document.head.append(canvasStyle)
document.body.style.cssText='margin:0;overflow:hidden;background:#17112a;touch-action:none;user-select:none'
document.body.append(canvas)
const ctx=canvas.getContext('2d')

const {abs,min,max,cos,sin,PI,hypot,round}=Math
const clamp=(x,a,b)=>max(a,min(x,b))
const sign=x=>x<0?-1:1
const W=1280,H=720,FLOOR=560
const CHAPTER=3
const HP_SCALE=1.45
const ATK_BONUS=CHAPTER-1
const MINION_HP=round(54*HP_SCALE)
const MINION_ATK=9+ATK_BONUS
const MINION_SPEED=116
const HEAVY_ATK=18+ATK_BONUS
const DASH_ATK=16+ATK_BONUS
const SHOT_ATK=8+ATK_BONUS
const PROTEIN_HEAL=25
const MARRY_HEAL=5
const BARS=[480,600,600]
const FORM_NAME=['蓝桥','红桥','紫桥']
const FORM_COLOR=['#3d7dff','#e23b4a','#9b4dff']
const FORM_DARK=['#1d3f99','#8d1d2c','#5a2499']

const art={}
const assets=Object.entries({...Object.fromEntries(Object.entries(level.assets).map(([name,src])=>[name.replace(/\.(png|webp|jpg)$/,''),src])),portrait:fighter.image}).map(async([name,src])=>{
  const im=art[name]=new Image()
  im.src=src
  await im.decode()
})
const heroFrames=[
  [94,7,155,306],[370,20,205,293],[667,80,226,233],[988,6,212,300],
  [21,325,270,290],[378,330,196,285],[652,332,261,283],[1016,329,189,286],
  [43,639,256,291],[370,642,224,288],[647,636,269,294],[997,622,185,308],
  [34,946,263,249],[318,955,305,243],[650,950,273,295],[987,941,218,304]
]
const touch=navigator.maxTouchPoints>0
const keys={ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right',Space:'jump',KeyW:'jump',ArrowUp:'jump',KeyJ:'jab',KeyU:'punch',KeyI:'kick',KeyO:'step',KeyK:'field',KeyF:kit.counter==='lasso'?'lasso':'tooth',Escape:'pause',KeyP:'pause',Enter:'accept'}
const heldKeys=new Set(),pointers=new Map(),down=new Map()
let buttons=[]

let me,boss,foes,cans,shots,waves,bits,fx,labels
let mode,paused,clock,shake,banner,bannerT,intro
let skills,marriage,train,strong,poseT,openT,spawned,bride

function solid(x){
  if(x<70||x>1210)return false
  const cracks=boss?boss.bar-1:0
  if(cracks>=1&&x>430&&x<530)return false
  if(cracks>=2&&x>760&&x<870)return false
  return true
}
function nearestSolid(x){
  if(solid(x))return x
  for(let d=8;d<700;d+=8){
    if(solid(x-d))return x-d
    if(solid(x+d))return x+d
  }
  return 200
}
function say(who,text,life=1.6){
  who.line=text;who.lineT=life
}
function pop(x,y,text,color='#fff9e8'){
  labels.push({x,y,text,color,life:.8})
}
function burst(x,y,color,n=18){
  for(let i=0;i<n;i++)fx.push({x,y,vx:(Math.random()-.5)*280,vy:-Math.random()*220,life:.35+Math.random()*.25,color})
}
function note(text,life=2.2){
  banner=text;bannerT=life
}

function makeMinion(x,female){
  return {kind:'minion',x,z:0,h:103,hp:MINION_HP,max:MINION_HP,dir:-1,stun:0,flash:0,female:!!female,carry:true,cool:.4,line:'',lineT:0,elite:false}
}
function makeCan(x,z=0,fall=false){
  return {kind:'can',x,z,h:36,hp:1,vy:fall?-40:0,fall,held:false}
}
function resetFight(){
  me={x:180,z:0,dir:1,vz:0,dx:0,jumps:0,immune:0,stun:0}
  boss=level.boss(...BARS)
  Object.assign(boss,{kind:'boss',x:980,z:0,h:220,max:BARS[0],dir:-1,stun:0,flash:0,phase:'intro',t:0,speed:72,rate:1,elite:true,line:'protein',lineT:2,pose:false,open:false,drink:0,scale:1.08,combo:0,cycle:0})
  foes=[]
  cans=[]
  shots=[]
  waves=[]
  bits=[]
  fx=[]
  labels=[]
  marriage=null
  bride=null
  train=0
  strong=false
  poseT=3.2
  openT=0
  spawned=0
  clock=0
  shake=0
  intro=2.4
  paused=false
  mode='play'
  banner='彩虹桥 · 蓝桥'
  bannerT=2.4
  spawnOpening()
  bindSkills()
}
function spawnOpening(){
  foes.push(makeMinion(420,false),makeMinion(560,true),makeMinion(700,false))
  spawned=3
  cans.push(makeCan(500),makeCan(640))
}
function spawnHelpers(){
  if(spawned>=8)return
  const female=boss.bar===2||spawned%2===1
  foes.push(makeMinion(boss.x-140,female))
  spawned++
  if(spawned<8&&boss.bar>=2){
    foes.push(makeMinion(boss.x-220,boss.bar===2))
    spawned++
  }
}
function bindSkills(){
  skills=level.skills.realtime({
    level,me,
    axis:()=>+heldKeys.has('right')-+heldKeys.has('left'),
    held:key=>heldKeys.has(key),
    lift,hit:onHit,stagger:(e,t)=>{e.stun=max(e.stun||0,t)},
    alive:()=>living(),
    floor:FLOOR,width:W,
    get foes(){return living()},
    get boss(){return boss},
    eligible:e=>e.hp>0,
    events:{
      pop,burst,effect(){},sound(){},ripple(){},quake:n=>{shake=max(shake,n)},
      field(){note('动漫力场')},
      phase(){}
    },
    colors:{mint:'#63ffcb',gold:'#ffe047',cream:'#fff9e8'}
  })
}
function living(){
  const list=foes.filter(e=>e.hp>0)
  if(boss&&boss.hp>0&&boss.phase!=='intro'&&boss.phase!=='defeated'&&boss.phase!=='transform')list.push(boss)
  if(bride&&bride.hp>0)list.push(bride)
  for(const can of cans)if(can.hp>0&&!can.held)list.push(can)
  return list
}
function lift(body,dt){
  body.vz=(body.vz||0)-2200*dt
  body.z=(body.z||0)+body.vz*dt
  if(body.z<=0&&solid(body.x)){
    body.z=0;body.vz=0;body.jumps=0
  }
  if(body.z<-220){
    body.x=nearestSolid(body.x)
    body.z=0;body.vz=0;body.jumps=0
    if(body===me)hurt(MINION_ATK,1,null)
  }
  body.x=clamp(body.x,80,1200)
}
function onHit(enemy,move){
  if(!enemy||enemy.hp<=0)return
  if(enemy.kind==='can'){
    smashCan(enemy)
    return
  }
  if(enemy===boss){
    hitBoss(move)
    return
  }
  if(!skills.connect(move,enemy))return
  enemy.flash=.12
  if(enemy.hp<=0){
    burst(enemy.x,FLOOR-40,'#f2c14e',22)
    if(enemy===bride)endMarriage(false)
    foes=foes.filter(e=>e.hp>0)
  }
}
function hitBoss(move){
  if(marriage&&bride&&bride.hp>0){
    if(!skills.connect(move,bride))return
    bride.flash=.12
    pop(bride.x,FLOOR-150,'挡住了','#ffd0dc')
    if(bride.hp<=0)endMarriage(false)
    return
  }
  const nearAbs=me.z<150&&abs(me.x-boss.x)<150
  const weak=(boss.pose||boss.open)&&nearAbs
  if(!weak){
    if(move.attack.hit.has(boss))return
    move.attack.hit.add(boss)
    train=min(100,train+12)
    boss.flash=.1
    say(boss,'yeah',1.1)
    pop(boss.x,FLOOR-boss.h-20,'锻炼 +12','#ffd36a')
    if(train>=100)earlyForm()
    return
  }
  if(!skills.connect(move,boss))return
  boss.flash=.12
  say(boss,'yeah',1.2)
  shake=max(shake,move.heavy?7:3)
  if(boss.hp<=0){
    boss.phase='defeated';boss.t=0;boss.pose=false
    note('紫桥崩解')
    return
  }
  if(boss.bar>1&&boss.hp===BARS[boss.bar-1]&&boss.phase!=='transform')beginForm(false)
}
function earlyForm(){
  train=0
  strong=true
  if(boss.bar>=BARS.length){
    boss.rate=1.35;boss.speed=150
    note('锻炼值涨满 · 紫桥狂暴')
    say(boss,'yeah',1.6)
    return
  }
  boss.hp=0
  const bars=BARS
  boss.hp=bars[boss.bar]
  boss.bar++
  beginForm(true)
}
function beginForm(early){
  const i=boss.bar-1
  boss.max=BARS[i]
  boss.phase='transform';boss.t=0
  boss.pose=false;boss.open=false
  boss.scale=i===0?1.08:i===1?1.12:1.28
  boss.h=i===2?250:220
  boss.cycle=0
  boss.speed=(i===0?72:i===1?148:120)*(strong?1.2:1)
  boss.rate=(i===0?1:i===1?1.25:1.15)*(strong?1.2:1)
  train=0
  marriage=null
  if(bride){bride.hp=0;bride=null}
  note((early?'锻炼值涨满 · ':'')+FORM_NAME[i]+(strong?' · 强化':''))
  say(boss,'yeah',1.5)
  burst(boss.x,FLOOR-80,FORM_COLOR[i],40)
  spawnHelpers()
  if(i===1){
    if(!foes.some(e=>e.hp>0&&e.female)){
      foes.push(makeMinion(boss.x-160,true))
      spawned=min(8,spawned+1)
    }
    marriage={wait:2.4,active:false,tried:false}
  }
}
function smashCan(can){
  if(can.hp<=0)return
  can.hp=0
  burst(can.x,FLOOR-can.z-20,FORM_COLOR[0],16)
  pop(can.x,FLOOR-70,'打碎','#9ad0ff')
  missProtein()
}
function stealCan(can){
  if(can.hp<=0||can.held)return
  can.hp=0;can.held=true
  pop(me.x,FLOOR-150,'抢走蛋白粉','#9ad0ff')
  missProtein()
}
function missProtein(){
  if(!boss||boss.phase==='defeated')return
  boss.open=true
  openT=2.4
  boss.speed=max(40,boss.speed*.55)
  say(boss,'protein',1.4)
  note('没喝到蛋白粉 · 破绽')
}
function drinkCan(can){
  can.hp=0
  boss.hp=min(boss.max,boss.hp+PROTEIN_HEAL)
  boss.drink=4
  boss.speed=(boss.bar===1?72:boss.bar===2?148:120)*(strong?1.2:1)
  say(boss,'protein',1.3)
  pop(boss.x,FLOOR-boss.h-10,'+'+PROTEIN_HEAL,'#63ffcb')
}
function hurt(amount,dir,source){
  if(mode!=='play'||me.immune>0||debug?.invincible)return
  const dealt=skills.defend(amount)
  level.player.hp=max(0,level.player.hp-dealt)
  me.stun=.28;me.immune=.7
  me.x=clamp(me.x-dir*36,80,1200)
  skills.remember(dir)
  if(source)skills.provoke(source)
  pop(me.x,FLOOR-160,'-'+dealt,'#ff4265')
  if(level.player.hp<=0){
    mode='lost'
    level.lose()
  }
}
function startMarriage(){
  if(!marriage||marriage.tried)return
  marriage.tried=true
  const girl=foes.find(e=>e.hp>0&&e.female)
  if(!girl){
    boss.open=true;openT=2.2
    note('联姻失败 · 破绽')
    say(boss,'protein',1.2)
    return
  }
  bride=girl
  foes=foes.filter(e=>e!==girl)
  bride.kind='bride'
  bride.carry=false
  marriage.active=true
  marriage.heal=1.2
  say(bride,'夫君，身体要紧',4.2)
  note('联姻 · 先打倒挡在前面的小兵')
}
function endMarriage(silent){
  if(bride)bride=null
  if(marriage)marriage.active=false
  if(!silent)note('婚约解除')
}

function tickMinion(e,dt){
  e.stun=max(0,e.stun-dt)
  e.flash=max(0,e.flash-dt)
  e.lineT=max(0,e.lineT-dt)
  if(e.stun>0||e.hp<=0)return
  const slow=skills.field>0?.2:1
  if(e.carry&&boss&&boss.phase!=='defeated'){
    e.dir=sign(boss.x-e.x)
    e.x+=e.dir*MINION_SPEED*dt*slow
    if(abs(e.x-boss.x)<70){
      e.carry=false
      cans.push(makeCan(e.x))
    }
  }else{
    e.dir=sign(me.x-e.x)
    e.x+=e.dir*MINION_SPEED*dt*slow
    e.cool-=dt
    if(e.cool<=0&&abs(e.x-me.x)<48&&abs(me.z-e.z)<50){
      hurt(MINION_ATK,e.dir,e)
      e.cool=1.1
    }
  }
  e.x=clamp(e.x,90,1190)
}
function tickBride(dt){
  if(!bride||bride.hp<=0)return
  bride.flash=max(0,bride.flash-dt)
  bride.lineT=max(0,bride.lineT-dt)
  const stand=boss.x+boss.dir*110
  bride.dir=sign(me.x-boss.x)||boss.dir
  bride.x+=(stand-bride.x)*min(1,dt*6)
  if(marriage){
    marriage.heal-=dt
    if(marriage.heal<=0){
      boss.hp=min(boss.max,boss.hp+MARRY_HEAL)
      marriage.heal=2.4
      pop(boss.x,FLOOR-boss.h,'+'+MARRY_HEAL,'#ffd0dc')
    }
  }
}
function tickBoss(dt){
  const b=boss
  if(!b||b.phase==='defeated'){
    if(b&&b.phase==='defeated'){
      b.t+=dt
      if(b.t>.9&&mode==='play'){
        mode='won'
        level.win()
      }
    }
    return
  }
  b.flash=max(0,b.flash-dt)
  b.lineT=max(0,b.lineT-dt)
  b.stun=max(0,b.stun-dt)
  if(b.lineT<=0&&b.phase!=='pose')say(b,'protein',1.5)
  if(b.phase==='intro'){
    b.t+=dt
    if(b.t>1.1){b.phase='stalk';b.t=0}
    return
  }
  if(b.phase==='transform'){
    b.t+=dt
    if(b.t>1){b.phase='stalk';b.t=0;poseT=2.6}
    return
  }
  if(b.stun>0)return
  const slow=skills.field>0?.2:1
  const step=dt*slow
  b.t+=step*b.rate
  if(openT>0){
    openT-=step
    if(openT<=0){
      b.open=false
      b.speed=(b.bar===1?72:b.bar===2?148:120)*(strong?1.2:1)
    }
  }
  poseT-=step
  if(marriage&&!marriage.tried){
    marriage.wait-=step
    if(marriage.wait<=0)startMarriage()
  }
  if(b.phase==='pose'){
    b.pose=true
    if(b.t>2.1){b.pose=false;b.phase='stalk';b.t=0;poseT=3.2}
    return
  }
  if(poseT<=0&&b.phase==='stalk'){
    b.phase='pose';b.t=0;b.pose=true
    say(b,'yeah',1.7)
    return
  }
  const can=cans.find(c=>c.hp>0&&!c.held)
  if(can&&b.phase==='stalk'&&b.drink<=0){
    b.dir=sign(can.x-b.x)
    b.x+=b.dir*b.speed*step
    if(abs(b.x-can.x)<46)drinkCan(can)
    b.x=clamp(b.x,140,1140)
    return
  }
  b.drink=max(0,b.drink-step)
  if(b.phase==='stalk'){
    b.dir=sign(me.x-b.x)||-1
    b.x+=b.dir*b.speed*step
    b.x=clamp(b.x,140,1140)
    if(b.t>1.15/b.rate){
      b.t=0
      chooseAttack()
    }
    return
  }
  if(b.phase==='punch'){
    if(b.t>.45&&!b.struck){
      b.struck=true
      if(abs(me.x-b.x)<130&&me.z<90)hurt(HEAVY_ATK,b.dir,b)
      shake=8
    }
    if(b.t>.85){b.phase='stalk';b.t=0;b.struck=false}
    return
  }
  if(b.phase==='slam'){
    if(b.t>.5&&!b.struck){
      b.struck=true
      waves.push({x:b.x,dir:1,life:.7,hit:false},{x:b.x,dir:-1,life:.7,hit:false})
      shake=10
    }
    if(b.t>1){b.phase='stalk';b.t=0;b.struck=false}
    return
  }
  if(b.phase==='dash'){
    b.x+=b.dir*(b.bar===3?420:380)*step
    b.x=clamp(b.x,140,1140)
    if(!b.struck&&abs(me.x-b.x)<70&&me.z<80){
      b.struck=true
      hurt(DASH_ATK,b.dir,b)
    }
    if(b.t>.42){b.phase=b.bar>=2&&b.combo<2?'combo':'stalk';b.t=0;b.struck=false}
    return
  }
  if(b.phase==='combo'){
    if(b.t>.18&&!b.struck){
      b.struck=true
      b.combo++
      if(abs(me.x-b.x)<110&&me.z<80)hurt(DASH_ATK,b.dir,b)
    }
    if(b.t>.32){
      b.struck=false;b.t=0
      b.phase=b.combo>=3?'stalk':'combo'
      if(b.phase==='stalk')b.combo=0
    }
    return
  }
  if(b.phase==='throw'){
    if(b.t>.35&&!b.struck){
      b.struck=true
      shots.push({x:b.x,z:90,vx:b.dir*340,vz:80,life:2})
    }
    if(b.t>.7){b.phase='stalk';b.t=0;b.struck=false}
    return
  }
}
function chooseAttack(){
  const b=boss
  b.struck=false
  b.combo=0
  b.cycle=(b.cycle||0)+1
  if(b.bar===1)b.phase=b.cycle%2?'slam':'punch'
  else if(b.bar===2)b.phase=['dash','combo','throw'][b.cycle%3]
  else b.phase=['slam','dash','slam'][b.cycle%3]
  if(b.bar===3&&Math.random()<.55)cans.push(makeCan(160+Math.random()*960,280,true))
  b.dir=sign(me.x-b.x)||-1
}
function tickWorld(dt){
  if(mode!=='play'||paused)return
  clock+=dt
  intro=max(0,intro-dt)
  bannerT=max(0,bannerT-dt)
  shake=max(0,shake-dt*18)
  skills.tick(dt)
  if(!solid(me.x)&&me.z<=0)me.vz=min(me.vz,-40)
  for(const can of cans){
    if(can.hp<=0)continue
    if(can.fall){
      can.vy-=900*dt
      can.z+=can.vy*dt
      if(can.z<=0){
        can.z=0;can.fall=false
        if(abs(can.x-me.x)<40&&me.z<40)hurt(SHOT_ATK,sign(me.x-can.x)||1,boss)
      }
    }
    if(!can.fall&&abs(can.x-me.x)<34&&me.z<30)stealCan(can)
  }
  cans=cans.filter(c=>c.hp>0)
  for(const e of foes)tickMinion(e,dt)
  foes=foes.filter(e=>e.hp>0)
  tickBride(dt)
  tickBoss(dt)
  for(const s of shots){
    s.life-=dt
    s.vy=(s.vz||0)-600*dt
    s.x+=s.vx*dt
    s.z+=s.vy*dt
    if(s.z<20&&abs(s.x-me.x)<36&&me.z<50){
      hurt(SHOT_ATK,sign(s.vx),boss)
      s.life=0
    }
  }
  shots=shots.filter(s=>s.life>0&&s.z>-20)
  for(const w of waves){
    w.life-=dt
    w.x+=w.dir*420*dt
    if(!w.hit&&abs(w.x-me.x)<40&&me.z<36){
      w.hit=true
      hurt(HEAVY_ATK,w.dir,boss)
    }
  }
  waves=waves.filter(w=>w.life>0)
  for(const p of fx){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=500*dt}
  fx=fx.filter(p=>p.life>0)
  for(const p of labels){p.life-=dt;p.y-=28*dt}
  labels=labels.filter(p=>p.life>0)
}

function paint(fill,stroke,w=3){
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}
}
function oval(x,y,a,b,f,s,w){ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,PI*2);paint(f,s,w)}
function rect(x,y,w,h,f){ctx.fillStyle=f;ctx.fillRect(x,y,w,h)}
function text(v,x,y,size,f='#fff9e8',align='center'){
  ctx.font='700 '+size+'px "WenQuanYi Micro Hei","PingFang SC","Microsoft YaHei",sans-serif'
  ctx.textAlign=align;ctx.textBaseline='middle'
  ctx.lineWidth=3;ctx.strokeStyle='#18132b';ctx.strokeText(v,x,y)
  ctx.fillStyle=f;ctx.fillText(v,x,y)
}
function bubble(who,x,y){
  if(!who||!who.line||who.lineT<=0)return
  ctx.save()
  ctx.font='700 22px "WenQuanYi Micro Hei","PingFang SC","Microsoft YaHei",sans-serif'
  const w=max(78,ctx.measureText(who.line).width+28)
  const h=38
  const bx=clamp(x,w/2+10,W-w/2-10)
  const by=clamp(y,h/2+118,H-h/2-8)
  ctx.fillStyle='#fff9e8'
  ctx.strokeStyle='#18132b'
  ctx.lineWidth=3
  ctx.beginPath()
  ctx.roundRect(bx-w/2,by-h/2,w,h,10)
  ctx.fill();ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(bx-8,by+h/2-1);ctx.lineTo(bx,by+h/2+10);ctx.lineTo(bx+8,by+h/2-1)
  ctx.closePath();ctx.fill();ctx.stroke()
  ctx.fillStyle='#18132b'
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillText(who.line,bx,by)
  ctx.restore()
}
function drawSprite(img,x,y,h,dir=1,flip=false){
  if(!img||!img.width)return
  const w=img.width*h/img.height
  ctx.save()
  ctx.translate(x,y)
  ctx.scale((flip?-dir:dir),1)
  ctx.drawImage(img,-w/2,-h,w,h)
  ctx.restore()
}
function strokeLine(points,color,width){
  ctx.beginPath();ctx.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1])
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.stroke()
}
function drawBoss(){
  const b=boss
  if(!b)return
  const img=art[['boss-blue','boss-red','boss-purple'][b.bar-1]]
  const x=b.x,y=FLOOR-b.z
  const h=(b.bar===3?392:348)*b.scale*(b.phase==='transform'?1.04:1)
  ctx.save()
  if(b.flash>0)ctx.globalAlpha=.72
  drawSprite(img,x,y,h,b.dir)
  ctx.restore()
  if(b.pose){
    const top=y-h*0.72
    ctx.strokeStyle='#ffe047';ctx.lineWidth=4
    ctx.strokeRect(x-46,top,92,h*0.22)
    text('腹肌弱点',x,top-16,16,'#ffe047')
  }
}
function drawHero(){
  const x=me.x,y=FLOOR-me.z
  const moving=skills&&skills.running
  const n=moving?4:0
  if(run.hero==='maigei'&&art.maigei){
    const s=.68
    ctx.save();ctx.translate(x,y);ctx.scale(-me.dir*s,s)
    ctx.drawImage(art.maigei,(n%4)*256,Math.floor(n/4)*256,256,256,-128,-250,256,256)
    ctx.restore()
  }else if(run.hero==='lengmian-junman'&&art.hero){
    const [u,v,w,h]=heroFrames[n]
    const s=.546
    ctx.save();ctx.translate(x,y);ctx.scale(me.dir*s,s)
    ctx.drawImage(art.hero,u,v,w,h,-w/2,-h+7,w,h)
    ctx.restore()
  }else{
    const flower=run.hero==='qiao-bu-re',coat=flower?'#30283b':'#576fdc'
    const stride=moving?28:12
    const s=.546
    ctx.save();ctx.translate(x,y);ctx.scale(me.dir*s,s)
    for(const side of [-1,1]){
      const foot=side*(stride+18)
      strokeLine([side*18,-106,foot,-12],'#18132b',39)
      strokeLine([side*18,-106,foot,-12],flower?'#657991':'#38304b',31)
      oval(foot+6,-10,26,12,'#fff9e8','#18132b',4)
    }
    oval(0,-139,51,61,coat,'#18132b',5)
    for(const side of [-1,1]){
      const dx=side>0?58:-48,dy=-128
      strokeLine([side*34,-164,dx,dy],'#18132b',34)
      strokeLine([side*34,-164,dx,dy],coat,25)
      oval(dx,dy,18,18,'#ffdaa6','#18132b',4)
    }
    const [cx,cy,size]=fighter.crop
    ctx.save();oval(0,-229,62,62,'#fff9e8','#18132b',7);ctx.clip()
    if(art.portrait)ctx.drawImage(art.portrait,cx,cy,size,size,-62,-291,124,124)
    ctx.restore();ctx.restore()
  }
  if(skills.tooth){
    oval(skills.tooth.x,FLOOR-skills.tooth.z-40,16,10,'#fff','#18132b',2)
  }
}
function drawMinion(e){
  const y=FLOOR-e.z
  const sheet=art.minions
  if(sheet&&sheet.width){
    const half=sheet.width/2
    const sx=e.female?half:0
    const h=e.kind==='bride'?132:118
    const w=half*h/sheet.height
    ctx.save()
    ctx.translate(e.x,y)
    ctx.scale(e.dir,1)
    if(e.flash>0)ctx.globalAlpha=.65
    ctx.drawImage(sheet,sx,0,half,sheet.height,-w/2,-h,w,h)
    ctx.restore()
  }
  text(e.kind==='bride'?'联姻小兵':e.female?'异性跟班':'跟班',e.x,y-(e.kind==='bride'?142:128),13,'#fff9e8')
}
function drawCan(can){
  const y=FLOOR-can.z
  if(art['protein-can'])drawSprite(art['protein-can'],can.x,y+4,58,1)
  else{
    ctx.fillStyle=FORM_COLOR[boss?boss.bar-1:0]
    ctx.fillRect(can.x-18,y-52,36,52)
  }
  text(can.fall?'落下的蛋白粉':'蛋白粉',can.x,y-68,14,'#fff4c8')
}
function drawBubbles(){
  if(boss)bubble(boss,boss.x,FLOOR-boss.z-(boss.bar===3?418:372)*boss.scale)
  for(const e of foes)bubble(e,e.x,FLOOR-e.z-168)
  if(bride&&bride.hp>0)bubble(bride,bride.x,FLOOR-bride.z-188)
}
function drawBridge(){
  const i=(boss?.bar||1)-1
  rect(0,0,W,H,'#87c6ff')
  rect(0,300,W,420,'#6aa8e8')
  for(let n=0;n<18;n++){
    ctx.fillStyle=n%2?'#ffffff33':'#ffffff18'
    ctx.beginPath();ctx.arc(80+n*70,90+(n%3)*18,28,0,PI*2);ctx.fill()
  }
  const color=FORM_COLOR[i]
  for(let x=70;x<1210;x+=20){
    if(!solid(x+10))continue
    ctx.fillStyle=color
    ctx.fillRect(x,FLOOR,20,28)
    ctx.fillStyle=FORM_DARK[i]
    ctx.fillRect(x,FLOOR+28,20,10)
  }
  ctx.fillStyle='#d9b06a'
  ctx.fillRect(40,FLOOR-8,40,80)
  ctx.fillRect(1200,FLOOR-8,40,80)
  if(boss&&boss.bar>1){
    text(FORM_NAME[i]+' · 桥面开裂',640,500,18,'#fff9e8')
  }
}
function drawHud(){
  const p=level.player
  rect(20,16,360,78,'#18132bcc')
  text(level.character.name+' Lv.'+p.level,36,36,18,'#fff9e8','left')
  text(p.hp+' / '+p.maxHp,360,36,16,'#fff9e8','right')
  rect(36,50,320,14,'#4e3253')
  rect(36,50,320*p.hp/p.maxHp,14,p.hp<30?'#ff4265':'#63ffcb')
  rect(36,68,240,8,'#4b3852')
  rect(36,68,240*p.energy/100,8,'#ffe047')
  if(boss){
    rect(820,16,360,92,'#18132bcc')
    text(FORM_NAME[boss.bar-1]+' · 第'+boss.bar+'形态',880,36,18,FORM_COLOR[boss.bar-1],'left')
    text(boss.hp+' / '+boss.max,1168,36,16,'#fff9e8','right')
    rect(880,50,360,14,'#4e3253')
    rect(880,50,360*boss.hp/boss.max,14,FORM_COLOR[boss.bar-1])
    text('锻炼值',880,78,14,'#ffd36a','left')
    rect(940,72,200,12,'#6a4a28')
    rect(940,72,200*train/100,12,'#ff9a33')
    if(marriage?.active)text('联姻中',1180,78,14,'#ffd0dc')
  }
  if(bannerT>0)text(banner,640,120,28,'#fff9e8')
  if(intro>0){
    text('打碎或抢走蛋白粉，等他喊 yeah 秀腹肌再打',640,160,20,'#fff9e8')
  }
  for(const p of labels)text(p.text,p.x,p.y,18,p.color)
}
function controls(){
  buttons=[]
  const add=(x,y,w,h,key,label)=>{
    buttons.push({x,y,w,h,key})
    rect(x,y,w,h,'#18132bcc')
    text(label,x+w/2,y+h/2,touch?20:16,'#fff9e8')
  }
  add(24,620,90,70,'left','左')
  add(124,620,90,70,'right','右')
  add(230,620,90,70,'jump','跳')
  add(700,620,80,70,'jab','J')
  add(790,620,80,70,'punch','U')
  add(880,620,80,70,'kick','I')
  add(970,620,80,70,'step','O')
  add(1060,620,80,70,'field','K')
  add(1150,620,80,70,keys.KeyF,'F')
  add(1188,118,72,40,'pause','暂停')
}
function modal(){
  buttons=[]
  rect(0,0,W,H,'#150c2dae')
  rect(290,140,700,420,'#fff9e8')
  text(paused?'战斗暂停':mode==='won'?'彩虹桥突破！':'这次没守住桥',640,190,36,'#18132b')
  if(paused){
    ;['A/D 或左右键移动，空格跳跃','J 普攻  U / I / O 技能  K 大招','等 yeah 腹肌弱点再打，乱打会涨锻炼值','打碎或抢走蛋白粉，红桥先处理联姻小兵'].forEach((s,i)=>text(s,640,250+i*36,20,'#18132b'))
  }else text('击败 '+level.kills+' 个敌人',640,260,22,'#18132b')
  const choice=(x,key,label)=>{
    buttons.push({x:x-110,y:470,w:220,h:56,key})
    rect(x-110,470,220,56,key==='accept'?'#63ffcb':'#ffe047')
    text(label,x,498,22,'#18132b')
  }
  choice(500,'reset','重新开始')
  choice(780,'accept',paused?'继续':'返回')
}
function frame(){
  ctx.setTransform(canvas.width/1280,0,0,canvas.height/720,0,0)
  ctx.save()
  if(shake)ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake)
  drawBridge()
  for(const can of cans)drawCan(can)
  for(const e of foes)drawMinion(e)
  if(boss)drawBoss()
  if(bride&&bride.hp>0)drawMinion(bride)
  drawHero()
  drawBubbles()
  for(const s of shots){
    ctx.fillStyle='#444'
    ctx.fillRect(s.x-16,FLOOR-s.z-10,32,16)
  }
  for(const w of waves){
    ctx.strokeStyle=FORM_COLOR[boss.bar-1]
    ctx.lineWidth=6
    ctx.beginPath();ctx.arc(w.x,FLOOR-8,28,PI,0);ctx.stroke()
  }
  for(const p of fx){
    ctx.globalAlpha=max(0,p.life*2)
    ctx.fillStyle=p.color
    ctx.fillRect(p.x,p.y,6,6)
    ctx.globalAlpha=1
  }
  ctx.restore()
  drawHud()
  if(mode==='play'&&!paused)controls()
  else modal()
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
function press(key){
  if(key==='pause'&&mode==='play'){paused=!paused;heldKeys.clear();return}
  if(mode!=='play'){
    if(key==='accept'){
      if(paused)paused=false
      else level.exit()
    }
    if(key==='reset')resetFight()
    return
  }
  if(paused)return
  if(key==='kick'){heldKeys.add('kick');skills.press('kick');return}
  if(['jab','punch','step','field','tooth','lasso','jump'].includes(key))skills.press(key)
}
function release(key){
  heldKeys.delete(key)
  if(key==='kick'&&mode==='play'&&!paused)skills.release()
}
canvas.onpointerdown=e=>{
  const k=target(e)
  if(!k)return
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,k)
  if(k==='left'||k==='right'||k==='jab')heldKeys.add(k)
  press(k)
}
canvas.onpointerup=canvas.onpointercancel=e=>{
  const k=pointers.get(e.pointerId)
  pointers.delete(e.pointerId)
  if(!k)return
  if(k==='left'||k==='right'||k==='jab')heldKeys.delete(k)
  release(k)
}
onkeydown=e=>{
  const k=keys[e.code]
  if(!k||e.repeat)return
  e.preventDefault()
  down.set(e.code,k)
  if(k==='left'||k==='right'||k==='jab')heldKeys.add(k)
  press(k)
}
onkeyup=e=>{
  const k=down.get(e.code)
  down.delete(e.code)
  if(!k)return
  if(k==='left'||k==='right'||k==='jab')heldKeys.delete(k)
  release(k)
}
onblur=()=>{if(mode==='play')paused=true;heldKeys.clear()}
document.onvisibilitychange=()=>{if(document.hidden)onblur()}
function resize(){
  const z=clamp(max(innerWidth,innerHeight)*devicePixelRatio/1280,1,2)
  canvas.width=round(1280*z);canvas.height=round(720*z)
}
let previous
function loop(now){
  const dt=min(.067,(now-(previous||now))/1000);previous=now
  const count=Math.ceil(dt*120)
  for(let i=0;i<count;i++)tickWorld(dt/count)
  frame()
  requestAnimationFrame(loop)
}

resetFight()
for(const name of ['me','boss','foes','cans','shots','mode','paused','train','marriage','bride','skills','resetFight','tickWorld','frame','press','living','startMarriage','hitBoss','beginForm','makeMinion','makeCan','endMarriage','clock','MINION_HP','MINION_ATK','BARS','art']){
  Object.defineProperty(window,name,{configurable:true,get:()=>eval(name),set:value=>{eval(name+'=value')}})
}
Promise.all(assets).then(()=>{
  onresize=resize;resize();frame();requestAnimationFrame(loop)
}).catch(err=>{
  console.error(err)
  onresize=resize;resize();frame();requestAnimationFrame(loop)
})
