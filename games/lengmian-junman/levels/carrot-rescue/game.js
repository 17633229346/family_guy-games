const chapter=1
const canvas=document.createElement('canvas')
canvas.width=1280;canvas.height=720
canvas.style.cssText='display:block;position:absolute;left:50%;top:50%;width:min(100vw,177.7778dvh);aspect-ratio:16/9;transform:translate(-50%,-50%);outline:none'
if(matchMedia('(orientation:portrait)').matches)canvas.style.width='min(100dvh,177.7778vw)',canvas.style.transform='translate(-50%,-50%) rotate(90deg)'
document.body.style.cssText='margin:0;overflow:hidden;background:#17112a;touch-action:none;user-select:none'
document.body.append(canvas)
const ctx=canvas.getContext('2d')
const art={}
const assets=Object.entries({
  portrait:fighter.image,hero:level.assets['hero.png'],maigei:level.assets['maigei.png'],
  faces:level.assets['faces.png'],farm:level.assets['farm.png'],cart:level.assets['cart.png'],
  raiders:level.assets['raiders.png'],bunnies:level.assets['bunnies.png']
}).map(async ([k,src])=>{
  const im=art[k]=new Image()
  im.src=src
  await im.decode()
})

// Start, duration and gain in the shared sound clip. The last 22 seconds loop.
const cues={
  swing:[0,.41,.16],hit:[.5,.4,.42],heavy:[1,.62,.57],dash:[1.7,.59,.35],
  charge:[2.4,1.14,.25],laser:[3.7,.45,.35],boom:[4.3,1.51,.39],
  crow:[6,1.29,.32],spark:[7.4,.8,.23],pop:[8.3,.73,.36],wind:[9.2,22,.22]
}
let soundCtx,soundBank,ambient,muted=false
function unlockSound(){
  if(!window.AudioContext||muted)return
  if(!soundCtx){
    soundCtx=new AudioContext()
    soundBank=Promise.resolve(null)
  }
  if(soundCtx.state!=='running')soundCtx.resume()
}
function sfx(name,rate=1,volume=1){
  if(!soundBank||muted)return
  soundBank.then(buffer=>{
    if(!buffer||muted||mode==='pause'||!started)return
    const [offset,duration,level]=cues[name]
    const node=soundCtx.createBufferSource(),gain=soundCtx.createGain()
    node.buffer=buffer
    node.playbackRate.value=rate
    gain.gain.value=level*volume
    node.connect(gain).connect(soundCtx.destination)
    if(name==='wind'){
      if(ambient||mode!=='play')return
      ambient=node
      node.loop=true;node.loopStart=offset;node.loopEnd=offset+duration
      node.start(0,offset)
    }else node.start(0,offset,duration)
  })
}
function syncSound(){
  if(!soundCtx)return
  if(muted||mode==='pause'){
    soundCtx.suspend()
    return
  }
  if(started&&mode==='play'){
    if(!ambient)sfx('wind')
  }else if(ambient){
    ambient.stop();ambient=null
  }
}

const species=[
// name, health, height, attack reach, damage, windup, speed, recovery
  ['拳套兵',54,103,101,9,.5,116,1.1],
  ['墨炮手',43,97,760,8,.83,0,2],
  ['重锤精英',132,154,192,18,.9,88,1.55],
  ['摇旗手',48,122,0,0,0,0,0],
  ['怪物队长',216,164,247,16,.67,134,1.27],
  ['菜篮喽啰',58,108,108,9,.48,128,1.05],
  ['弹弓菜贩',46,100,760,8,.8,0,1.9],
  ['萝卜旗手',50,124,0,0,0,0,0],
  ['铁锅厨子',148,150,188,17,.86,84,1.5],
  ['笼车看守',228,168,236,16,.92,120,1.35]
]

// A chapter spans every district before its boss. Always scale from the base stats.
const healthPercent=[100,120,145,175,210,250]
function enemyStats(type,chapter){
  const [name,base,h,reach,attack,wind,speed,rest]=species[type]
  const hp=Math.round(base*healthPercent[chapter-1]/100)
  const power=attack?attack+chapter-1:0
  return {name,hp,max:hp,h,reach,power,wind,speed,rest}
}

const {abs,min,max,cos,sin,PI}=Math
const clamp=(x,a,b)=>max(a,min(x,b))
const sign=x=>x<0?-1:1
const roads=[
// left, right, floor, elevated platforms (x,y,width), enemies (type,x,optional floor)
  [0,1180,554,[[894,391,242]],[[0,720],[1,1020,391]]],
  [1370,2500,530,[[1435,366,260],[2170,359,226]],[[0,1770],[0,2020],[3,2220]]],
  [2690,3890,555,[[2910,390,235],[3420,368,253]],[[2,3210],[1,3540,368],[3,3680]]],
  [4080,5550,535,[[4120,380,220],[4800,349,232]],[[0,4530],[4,4780],[3,5140],[1,4940,349]]]
]
let path=roads,floors=[],span=4270,quest=1
function rebuildFloors(){
  floors=path.flatMap(([a,b,y,ledges],i)=>[[a,y,b-a,i],...ledges.map(l=>[...l,i])])
}
rebuildFloors()
let cooldown
const gain=[8,8,10,12,25]
const swordGain=[14,16,26]
let boss
let hero,enemies,shots,fruit,fx,ghosts,stage,mode,clock,elapsed,cam,shake,freeze,field,teeth,started,cleared,kills
let drops=[],carrots=0,gathered=0,feed=null,ally=null,bugs=[],jars=[],bossTally=0
const held=new Set()
function sword(){return run.hero==='maigei'}
function edgeBonus(){
  const p=hero
  if(!p.edge)return 0
  p.edge=0
  label(p.x,p.y-168,'剑心',mint)
  return 6
}
function enter(n){
  stage=n
  cleared=false
  feed=null
  const [a,b,y,,team]=path[n]
  enemies=team.map(([type,x,level=y])=>{
    return {type,x,y:level,floor:level,...enemyStats(type,quest?1:chapter),
      dir:-1,vy:0,push:0,flash:0,delay:.45+type*.18,prep:0,swing:0,stun:0,buff:false,home:x}
  })
  shots=[]
  teeth=null
  drops=drops.filter(d=>d.keep)
  if(n)label(a+190,y-200,'第 '+(n+1)+' 区',yellow)
  if(quest&&n===2)startFeed()
}
function reset(){
  startCarrot()
}
function label(x,y,text,color,size=28){
  // Step through a short stack of floating labels when hits overlap.
  const width=size*text.length
  for(let i=0;i<5;i++){
    const overlap=fx.some(f=>f.text&&f.age<.59&&
      abs(f.x-x)<(width+f.size*f.text.length)*.58+8&&abs(f.y-67*f.age/f.end-y)<(size+f.size)*.6+10)
    if(!overlap)break
    y-=size+15
  }
  fx.push({x,y,text,color,size,age:0,end:.78})
}
function burst(x,y,color,r=42){
  fx.push({x,y,color,r,age:0,end:.24})
}
function walk(){return +held.has('right')-held.has('left')}
function action(type,pose,time,travel,range,damage,lift=0,area=false){
  const p=hero
  p.act={type,pose,time,left:time,travel,range,damage,lift,area,hit:new Set()}
  if(type==='hit')sfx('swing',damage>=22?1.15:1.65,.55)
  else if(type==='upper'||type==='step')sfx('dash',1.4)
  else sfx('swing',type==='kick'?.78:1.03)
}
function attack(){
  const p=hero
  if(walk())p.dir=walk()
  if(sword()){
    const n=p.chain>0?p.combo:0
    p.combo=(n+1)%3;p.chain=.62
    action('hit',[8,9,10][n],n===2?.3:.18,n===2?40:24,n===2?158:132,swordGain[n]+edgeBonus(),n===2?240:0)
    return
  }
  const n=p.chain>0?p.combo:0
  p.combo=(n+1)%5;p.chain=.62
  action('hit',[8,9,10,9,10][n],n===4?.32:.19,n===4?46:22,n===4?155:122,gain[n],n===4?280:0)
}
function finishCharge(punch){
  const p=hero,q=p.charge
  p.charge=0;p.cd.kick=cooldown.kick
  if(sword()){
    if(punch){
      p.cd.punch=cooldown.punch
      action('blast',12,.34,70,150+q*110,26+Math.round(q*34)+edgeBonus(),360,true)
      hero.act.charged=true
      label(p.x,p.y-150,'回旋重斩！',yellow)
    }else{
      action('kick',12,.36,120+110*q,148,22+Math.round(q*48)+edgeBonus(),280)
      hero.act.charged=true
      label(p.x,p.y-150,'重斩！',yellow)
    }
    return
  }
  if(punch){
    p.cd.punch=cooldown.punch
    action('blast',13,.34,62,140+q*120,24+Math.round(q*36),400,true)
    hero.act.charged=true
    label(p.x,p.y-150,'蓄力冲击拳！',yellow)
  }else{
    action('kick',12,.34,145+125*q,123,20+Math.round(q*50),310)
    hero.act.charged=q>=.35
  }
}
function press(k){
  if(mode!=='play')return
  const p=hero
  if(k==='field'&&(field||p.energy<100))return
  started=true
  if(feed&&!feed.done)return feedPress(k)
  if(k==='back'&&teeth){
    p.x=teeth.x;p.y=teeth.y;p.dir=teeth.dir;p.stun=0;p.inv=.45
    p.charge=0;p.vy=-440;p.ground=false;teeth=null
    action('upper',11,.29,32,135,22,685,true);label(p.x,p.y-140,'回牙！',yellow)
    return
  }
  if(p.stun>0)return
  if(p.charge){
    if(k==='punch'&&!p.cd.punch)finishCharge(true)
    return
  }
  if(k==='field'){
    sfx('boom',.72);sfx('spark',.78)
    if(!Combat.ultimate(p))return
    field=6;shake=8;label(p.x,p.y-235,'动漫力场！',yellow,37)
    return
  }
  if(k==='kick'&&p.act?.type==='punch'&&!p.cd.kick){
    p.cd.kick=cooldown.kick;p.vy=230
    action('air',12,.32,183,141,34,240);label(p.x,p.y-130,'凌空飞踢',yellow)
    return
  }
  // A held basic attack must not lock out skills or platform jumps.
  if(p.act?.type==='hit'){
    if(k==='jump'&&p.jumps<2||k==='punch'&&!p.cd.punch||k==='kick'&&p.ground&&!p.cd.kick||k==='step'&&p.steps)p.act=null
  }
  if(p.act&&!(k==='punch'&&p.act.type==='upper'))return
  if(k==='jump'&&p.jumps<2&&p.y>162){
    sfx('swing',1.9,.6)
    p.vy=-850;p.jumps++;p.ground=false
    burst(p.x,p.y-5,'#fff',19)
  }
  if(k==='attack')attack()
  if(k==='punch'&&!p.cd.punch){
    p.cd.punch=cooldown.punch
    if(sword()){
      p.vy=-180;p.ground=false;p.jumps=max(1,p.jumps)
      action('thrust',11,.4,260,156,28+edgeBonus(),120)
      label(p.x,p.y-140,'突刺！',yellow)
    }else{
      p.vy=-515;p.ground=false;p.jumps=max(1,p.jumps)
      action('punch',13,.47,224,144,29,435)
    }
  }
  if(k==='kick'&&!p.cd.kick&&p.ground)p.charge=.001
  if(k==='step'&&p.steps>0){
    if(walk())p.dir=walk()
    p.steps--;p.cd.step=cooldown.step;p.inv=.25
    action('step',sword()?13:13,.21,252,112,22,0,true)
    if(sword())p.edge=1
  }
}
function damage(d,dir,fall=false){
  const p=hero
  if(debug?.invincible||!fall&&(p.inv>0||mode!=='play'))return false
  sfx('hit',.68)
  if(!fall&&run.hero==='lengmian-junman')teeth={x:p.x,y:p.y,dir:-dir,life:2}
  p.hp=max(0,p.hp-d);p.inv=1.12;p.stun=.24;p.knock=dir*420
  p.vy=-230;p.ground=false;p.act=null;p.charge=p.chain=0
  shake=8;label(p.x,p.y-122,'−'+d,'#ff6971');burst(p.x,p.y-66,'#ff5335')
  if(!p.hp){mode='lost';syncSound()}
  return true
}
function strike(a){
  hitBugs(a)
  if(boss)return quest?hitRabbit(a):hitBoss(a)
  const p=hero
  for(const e of enemies){
    const d=(e.x-p.x)*p.dir
    if(a.hit.has(e)||d>a.range||d<-(a.area?a.range:32)||e.y<p.y-161||e.y-e.h>p.y+8)continue
    if(!connect(a,e))continue
    const amount=Math.round(a.damage*p.attack)
    e.hp-=amount;e.flash=.12
    const hard=a.damage>=22
    if(a.hit.size===1)sfx(hard?'heavy':'hit',1+p.combo*.045)
    const dir=sign(e.x-p.x)
    e.push=dir*(hard?250:69)
    if(a.lift)e.vy=-a.lift*(e.type===4||e.type===9?.4:1)
    if(e.type===9){
      if(a.charged){e.prep=0;e.stun=.32}
    }else if(!e.prep||e.type<2||e.type===5||e.type===6||hard&&e.type!==4){
      e.prep=0;e.stun=hard?.27:.105
    }
    shake=hard?7:3;freeze=hard?.055:.022
    burst(e.x-dir*18,e.y-e.h*.56,hard?yellow:'#fff',hard?65:38)
    label(e.x+Math.random()*36-18,e.y-e.h-26,String(amount),hard?yellow:'#fff',hard?38:27)
    if(a.type==='hit'&&a.damage===25)label(e.x+dir*60,e.y-87,'砰！','#ffac38',51)
    if(e.hp<=0){
      defeated();burst(e.x,e.y-56,'#ff7359',86)
      if(e.type===2||e.type===4)fruit.push({x:e.x,y:e.floor-49,t:0})
      if(e.type===3||e.type===7)label(e.x,e.y-157,'鼓舞解除！','#81ffd9')
      if(quest&&(e.type===5||e.type===6||e.type===8)){
        const n=e.type===8?2:2
        for(let i=0;i<n;i++)drops.push({x:e.x+i*28-14,y:e.floor-36,vy:-220,floor:e.floor-28})
      }
    }
  }
  enemies=enemies.filter(e=>e.hp>0)
  if(!enemies.length&&!cleared){
    cleared=true;shots=[]
    label(p.x,p.y-190,'清场！','#75ffcf',36)
    if(quest&&stage===1){
      ally={x:path[1][1]-180,y:path[1][2],open:1}
      label(ally.x,ally.y-160,'笼子打开了！',mint,32)
    }
  }
}
function enemyTick(dt){
  const p=hero,road=path[stage]
  const flag=enemies.find(e=>e.type===3||e.type===7)
  for(const e of enemies){
    e.buff=!!flag&&e!==flag&&Math.hypot(e.x-flag.x,e.y-flag.y)<480
    e.flash=max(0,e.flash-dt);e.stun=max(0,e.stun-dt)
    e.delay-=dt;e.swing=max(0,e.swing-dt)
    e.x+=e.push*dt;e.push*=Math.exp(-10*dt)
    e.vy+=1850*dt;e.y=min(e.floor,e.y+e.vy*dt)
    if(e.y===e.floor)e.vy=0
    const dx=p.x-e.x,dist=abs(dx)
    if(e.prep>0){
      e.prep=max(0,e.prep-dt)
      if(!e.prep){
        e.swing=.3;e.delay=e.rest
        const d=Math.round(e.power*(e.buff?1.5:1))
        if(e.type===1||e.type===6){
          const angle=Math.atan2(p.y-61-(e.y-50),dx)
          shots.push({x:e.x,y:e.y-50,vx:cos(angle)*375,vy:sin(angle)*375,d,carrot:e.type===6})
        }else{
          if(e.type===4||e.type===5||e.type===9)e.x=clamp(e.x+e.dir*min(dist,148),road[0]+50,road[1]-50)
          const range=e.type===4||e.type===9?115:e.reach
          if((p.x-e.x)*e.dir>=-32&&abs(p.x-e.x)<range&&p.y>e.y-(e.type===2||e.type===8?64:110)&&p.y<e.y+106){
            const hurt=damage(d,e.dir)
            if(hurt&&e.type===5&&carrots>0){carrots--;gathered=carrots;label(p.x,p.y-150,'胡萝卜被抢走了！',yellow)}
          }
          if(e.type===2||e.type===8){shake=6;burst(e.x+e.dir*100,e.y-9,'#ff8b35',72)}
        }
      }
    }else if(e.type!==3&&e.type!==7&&!e.stun&&!e.swing){
      e.dir=sign(dx)
      if(dist<e.reach-9&&e.delay<=0)e.prep=e.wind
      else if(dist>e.reach*.66)e.x+=e.speed*e.dir*dt
    }
    const pad=e.type===1||e.type===6?68:44
    e.x=clamp(e.x,road[0]+pad,road[1]-pad)
    if(e.type===1)e.x=clamp(e.x,road[3].at(-1)[0]+42,road[3].at(-1)[0]+road[3].at(-1)[2]-42)
    if(e.type===6){
      const ledge=road[3].find(l=>abs(l[1]-e.floor)<2)||road[3][0]
      if(ledge)e.x=clamp(e.x,ledge[0]+42,ledge[0]+ledge[2]-42)
    }
  }
  for(const s of shots){
    s.x+=s.vx*dt;s.y+=s.vy*dt
    if(abs(s.x-p.x)<36&&abs(s.y-p.y+62)<58){damage(s.d,sign(s.vx));s.used=true}
  }
  shots=shots.filter(s=>!s.used&&s.y<740&&abs(s.x-p.x)<1050)
}
function step(dt){
  if(mode!=='play')return
  clock+=dt
  if(!started)return
  if(freeze>0){freeze-=dt;return}
  elapsed+=dt
  const p=hero
  field=max(0,field-dt);shake=max(0,shake-42*dt)
  for(const f of fx)f.age+=dt
  fx=fx.filter(f=>f.age<f.end)
  ghosts=ghosts.filter(g=>clock-g.t<.17)
  if(teeth&&(teeth.life-=dt)<=0)teeth=null
  for(const k in p.cd)p.cd[k]=max(0,p.cd[k]-dt)
  if(!p.cd.step)p.steps=2
  p.stun=max(0,p.stun-dt);p.inv=max(0,p.inv-dt);p.chain-=dt
  const dir=walk(),speed=field?2:1,prevY=p.y
  p.move=false
  if(p.stun)p.x+=p.knock*dt
  else if(feed&&!feed.done){
    if(dir){p.dir=dir;p.x+=dir*220*dt;p.move=true}
  }else{
    if(!p.act&&!p.charge&&held.has('attack'))attack()
    if(p.act){
      const a=p.act,delta=min(a.left,dt*speed)
      if(a.type==='hit'&&dir)p.x+=dir*dt*105*speed
      if(a.travel>100&&clock-(ghosts.at(-1)?.t||0)>.032)ghosts.push({x:p.x,y:p.y,t:clock,pose:a.pose,dir:p.dir})
      p.x+=p.dir*a.travel*delta/a.time
      a.left-=delta
      if(a.left<a.time*.87)strike(a)
      if(a.left<=0)p.act=null
    }else{
      if(dir)p.dir=dir
      if(p.charge){
        p.charge=min(1,p.charge+dt)
        p.x+=p.dir*(80+350*p.charge)*dt*speed;p.move=true
        if(!held.has('kick'))finishCharge(false)
      }else{
        p.x+=dir*(p.haste?460:365)*dt*speed;p.move=!!dir
      }
    }
  }
  const [a,b,y]=path[stage]
  const goal=quest?path[path.length-1][1]:5550
  p.x=clamp(p.x,boss?(quest?path[3][0]+45:arenaLeft+45):a+32,cleared&&(!feed||feed.done)?goal:b-44)
  p.vy+=1860*dt;p.y+=p.vy*dt;p.ground=false
  for(const [x,top,w] of floors){
    if(boss&&!quest&&top!==arenaY)continue
    if(boss&&quest&&top!==path[3][2])continue
    if(p.x>=x-6&&p.x<=x+w+6&&prevY<=top&&p.y>=top&&p.vy>=0){
      p.y=top;p.vy=0;p.ground=true;p.jumps=0
    }
  }
  if(p.y<106){p.y=106;p.vy=max(0,p.vy)}
  if(p.y>800){
    damage(12,1,true);teeth=null
    p.x=b-136;p.y=y;p.stun=0;p.vy=0;p.ground=true;p.jumps=0
  }
  if(quest)tickFarm(dt)
  else if(cleared){
    if(stage===3&&p.x>=5350)startBoss()
    else if(stage<3&&p.ground&&p.x>=path[stage+1][0])enter(stage+1)
  }
  if(quest)for(const d of drops){
    if(d.used)continue
    d.vy+=1600*dt;d.y=min(d.floor||path[stage][2]-28,d.y+d.vy*dt)
    if(abs(d.x-p.x)<48&&abs(d.y-p.y+40)<70){
      d.used=true;gathered++;carrots++
      label(p.x,p.y-146,'胡萝卜 +1','#ffb15a')
    }
  }
  p.haste=max(0,p.haste-dt)
  for(const f of fruit){
    if(!f.used&&abs(f.x-p.x)<56&&abs(f.y-p.y+63)<85){
      f.used=true
      sfx('pop',1.25)
      if(f.t)p.haste=6
      else p.hp=min(p.maxHp,p.hp+25)
      label(p.x,p.y-146,f.t?'加速！':'生命 +25','#87ffb0')
    }
  }
  if(boss){
    const slow=field&&boss.phase!=='reveal'&&boss.phase!=='defeated'?.2:1
    if(quest)tickRabbit(dt*slow)
    else tickBoss(dt*slow)
    return
  }
  if(feed&&!feed.done){
    tickFeed(dt)
    cam+=(clamp(p.x-450,path[2][0],path[2][0])-cam)*(1-Math.exp(-dt*8))
    return
  }
  enemyTick(dt*(field?.2:1))
  if(ally){
    ally.x+=(p.x-70-ally.x)*(1-Math.exp(-dt*3))
    ally.y=p.y
  }
  cam+=(clamp(p.x-450,path[0][0],span)-cam)*(1-Math.exp(-dt*8))
}

function connect(a,target){
  const before=hero.energy
  if(!Combat.hit(hero,a,target,field))return false
  if(before<100&&hero.energy===100){
    sfx('spark')
    label(hero.x,hero.y-184,'力场就绪！',yellow)
  }
  return true
}
function defeated(){
  if(Combat.reward(hero,++kills))label(hero.x,hero.y-198,'升级！Lv.'+hero.level,mint)
}
function gainEnergy(hard){
  if(field||hero.energy===100)return
  hero.energy=min(100,hero.energy+(hard?(run.hero==='xiao-cheng-xu'?15:10):5))
  if(hero.energy===100){
    sfx('spark')
    label(hero.x,hero.y-184,'力场就绪！',yellow)
  }
}

const farm=[
  [0,1480,554,[[760,400,240]],[[5,640],[5,980],[6,860,400]]],
  [1660,3280,540,[[1780,372,250],[2460,360,240]],[[8,2140],[7,2480],[9,2920]]],
  [3460,4740,550,[[3720,410,210],[4180,400,200]],[]],
  [4920,6200,535,[[5080,380,220]],[]]
]
function bossStatus(){return rabbitStatus()}
function rabbitStatus(){
  const b=boss
  move(470,19)
  ribbon(0,0,674,79,ink,white)
  ribbon(13,6,115,32,b.rage?red:yellow,null)
  text(b.rage?'BOSS 2/2':'BOSS 1/2',70,22,18,ink)
  text('兔老大',221,22,25)
  text(b.hp+' / '+b.max,586,23,20)
  text(b.rage?'二阶段 · 坏笑':'一阶段 · 发怒',430,22,20,b.rage?'#ff7996':yellow)
  rect(24,46,621,18,'#52334a')
  rect(24,46,621*b.hp/b.max,18,b.rage?'#ff3454':'#ff943d')
  end()
  const hint={intro:'兔子正在变大，落地前打不到',stalk:'躲开蟑螂和胡萝卜',jar:'它要扔蟑螂罐！',carrot:'胡萝卜飞过来了',leap:'跳砸  ·  离开落点',recover:'力竭  ·  反击',reveal:'坏笑露出来了  ·  第二条血',defeated:'兔老大倒下了'}
  text(hint[b.phase]||'兔老大',806,123,23,yellow,6)
}
function startCarrot(){
  boss=null
  quest=1;path=farm;span=4920;rebuildFloors()
  mode='play';clock=elapsed=cam=freeze=shake=field=0;started=true
  held.clear();fx=[];ghosts=[];drops=[];carrots=gathered=kills=bossTally=0;feed=null;ally=null;bugs=[];jars=[]
  fruit=[]
  hero={...Combat.player(),edge:0};cooldown=Combat.cooldown(hero)
  Object.assign(hero,{x:180,y:554,dir:1,vy:0,ground:true,jumps:0,move:false,act:null,inv:0,stun:0,combo:0,chain:0,steps:2,charge:0,edge:0,cd:{punch:0,kick:0,step:0}})
  enter(0)
  label(360,340,'胡萝卜营救',yellow,36)
}
function tickFarm(dt){
  if(boss)return
  if(feed&&!feed.done)return
  if(!cleared)return
  const p=hero
  if(stage<2&&p.ground&&p.x>=path[stage+1][0])enter(stage+1)
  else if(stage===2&&feed&&feed.done&&p.ground&&p.x>=path[3][0])startRabbit()
}
function startFeed(){
  const bank=clamp(carrots,5,8)
  carrots=bank
  feed={time:60,bank,full:0,need:4,shots:[],aim:-.72,power:.62,drag:null,done:false,phase:'play',burp:0}
  ally={x:path[2][1]-220,y:path[2][2],open:1,mood:'kind'}
  hero.x=path[2][0]+160;hero.y=path[2][2];hero.vx=0
  cam=path[2][0]
  started=true
  label(hero.x,hero.y-180,'投喂兔子',yellow,32)
}
function retryFeed(){
  const hp=hero.hp,bank=feed?feed.bank:clamp(carrots,5,8)
  carrots=bank
  enter(2)
  hero.hp=hp
  mode='play'
}
function feedPress(k){
  if(!feed||feed.phase!=='play')return
  if(k==='left')feed.aim=clamp(feed.aim-.08,-1.35,-.15)
  if(k==='right')feed.aim=clamp(feed.aim+.08,-1.35,-.15)
  if(k==='jump')feed.power=clamp(feed.power+.08,.28,1)
  if(k==='kick')feed.power=clamp(feed.power-.08,.28,1)
  if(k==='attack')feed.charge=true
}
function feedRelease(k){
  if(k==='attack'&&feed&&feed.charge&&feed.phase==='play'){
    feed.charge=false
    throwCarrot(feed.aim,feed.power)
  }
}
function throwCarrot(angle,power){
  if(!feed||feed.phase!=='play'||carrots<=0)return
  carrots--
  const speed=420+380*power
  feed.shots.push({x:hero.x+36,y:hero.y-78,vx:cos(angle)*speed,vy:sin(angle)*speed})
  sfx('swing',1.3,.7)
}
function tickFeed(dt){
  const f=feed,p=hero
  if(!f)return
  if(f.phase==='play'){
    f.time=max(0,f.time-dt)
    if(f.charge)f.power=clamp(f.power+dt*.35,.28,1)
  }
  ally.x=path[2][1]-240+sin(clock*1.3)*36
  ally.y=path[2][2]
  const bowlX=ally.x-70,bowlY=ally.y-18
  for(const s of f.shots){
    s.vy+=980*dt;s.x+=s.vx*dt;s.y+=s.vy*dt
    const hitRabbit=abs(s.x-ally.x)<54&&abs(s.y-(ally.y-48))<58
    const hitBowl=abs(s.x-bowlX)<46&&s.y>bowlY-10&&s.y<ally.y+8&&s.vy>0
    if(hitRabbit||hitBowl){
      s.used=true
      if(f.phase==='play'){
        f.full++
        label(ally.x,ally.y-120,'好吃！','#ffb15a')
        if(f.full>=f.need){
          f.phase='burp';f.burp=0
        }
      }
    }else if(s.y>ally.y+20||s.x>path[2][1]+40)s.used=true
  }
  f.shots=f.shots.filter(s=>!s.used)
  if(f.phase==='burp'||f.phase==='evil'){
    f.burp+=dt
    if(f.burp>1.1){f.phase='evil';ally.mood='evil'}
    if(f.burp>2.2){f.done=true;f.phase='done';cleared=true;label(p.x,p.y-180,'兔子露出了坏笑',red,32)}
  }
  if(f.phase==='play'&&(f.time<=0||carrots<=0&&!f.shots.length&&f.full<f.need)){
    f.phase='fail'
    mode='lost'
  }
  if(!f.done)p.x=clamp(p.x,path[2][0]+40,path[2][0]+420)
}
function feedPointer(kind,x,y){
  if(!feed||feed.phase!=='play'||mode!=='play')return false
  if(kind==='down'){
    feed.drag={x,y}
    return true
  }
  if(kind==='move'&&feed.drag){
    const dx=x-feed.drag.x,dy=y-feed.drag.y
    feed.aim=Math.atan2(dy,dx||1)
    feed.power=clamp(Math.hypot(dx,dy)/220,.28,1)
    return true
  }
  if(kind==='cancel'&&feed.drag){
    feed.drag=null
    return true
  }
  if(kind==='up'&&feed.drag){
    throwCarrot(feed.aim,feed.power)
    feed.drag=null
    return true
  }
  return false
}
function startRabbit(again=false){
  if(again)kills=bossTally
  else bossTally=kills
  stage=3;cam=path[3][0];cleared=false;feed=null
  enemies=[];shots=[];fruit=[];fx=[];ghosts=[];teeth=null;bugs=[];jars=[]
  field=shake=freeze=0
  mode='play'
  held.clear()
  Object.assign(hero,{x:cam+200,y:path[3][2],dir:1,vy:0,move:false,ground:true,jumps:0,act:null,charge:0,stun:0,inv:0,chain:0,steps:2,cd:{punch:0,kick:0,step:0}})
  if(again){hero.hp=hero.maxHp;hero.energy=0}
  boss={x:cam+980,y:path[3][2],dir:-1,hp:480,max:480,phase:'intro',t:0,rage:false,flash:0,speed:1,rate:1,defense:.15,kind:'rabbit'}
  ally=null
}
function rabbitAir(){
  return boss&&['intro','leap','slam'].includes(boss.phase)
}
function hitBugs(a){
  if(!bugs.length)return
  const p=hero
  for(const bug of bugs){
    const d=(bug.x-p.x)*p.dir
    if(a.hit.has(bug)||d>a.range+20||d<-(a.area?a.range:28)||abs(bug.y-p.y)>90)continue
    a.hit.add(bug)
    bug.hp-=a.damage
    bug.flash=.1
    if(bug.hp<=0)burst(bug.x,bug.y-16,'#c47a32',28)
  }
  bugs=bugs.filter(b=>b.hp>0)
}
function hitRabbit(a){
  const b=boss,p=hero
  if(!b||rabbitAir()||b.hp<=0||a.hit.has(b))return
  const d=(b.x-p.x)*p.dir
  if(d>a.range+80||d<-(a.area?a.range+80:70)||p.y<b.y-220)return
  a.hit.add(b)
  sfx(a.damage>=22?'heavy':'hit',1+p.combo*.045)
  const amount=Math.round(a.damage*p.attack*(1-b.defense))
  b.hp=max(0,b.hp-amount);b.flash=.12
  gainEnergy(a.damage>=22)
  shake=a.damage>=22?7:3;freeze=a.damage>=22?.048:.02
  burst(b.x,b.y-90,yellow,44)
  label(b.x,b.y-210,String(amount),b.rage?yellow:white,32)
  if(b.hp>0)return
  if(!b.rage){
    b.hp=b.max;b.rage=true;b.rate=1.35;b.speed=1.3;b.defense=0
    b.phase='reveal';b.t=0;shake=9
    sfx('crow')
    burst(b.x,b.y-80,red,88)
  }else{
    b.phase='defeated';b.t=0;kills++
    bugs.forEach(bug=>burst(bug.x,bug.y-10,'#c47a32',24))
    bugs=[];jars=[]
    sfx('boom',.8)
    burst(b.x,b.y-100,yellow,140)
  }
}
function tickRabbit(dt){
  const b=boss,p=hero
  if(!b)return
  b.t+=dt
  b.flash=max(0,b.flash-dt)
  if(b.phase==='defeated'){
    if(b.t>.9){mode='won';syncSound();if(!practice)send('win',kills,hero.hp)}
    return
  }
  if(b.phase==='intro'&&b.t>1){b.phase='stalk';b.t=0}
  if(b.phase==='reveal'&&b.t>.9){b.phase='stalk';b.t=0}
  if(b.phase==='stalk'){
    b.dir=sign(p.x-b.x)
    b.x+=b.dir*90*dt*b.speed
    if(b.t>1.15/b.rate){
      const close=abs(p.x-b.x)<190
      b.cycle=(b.cycle||0)+1
      b.phase=close?'leap':(b.cycle%2?'jar':'carrot')
      b.t=0
    }
  }
  if(b.phase==='jar'&&b.t>.45){
    jars.push({x:b.x,y:b.y-120,vx:sign(p.x-b.x)*260,vy:-280,land:false})
    b.phase='recover';b.t=0
  }
  if(b.phase==='carrot'&&b.t>.4){
    shots.push({x:b.x,y:b.y-90,vx:sign(p.x-b.x)*340,vy:-40,d:10,carrot:true})
    b.phase='recover';b.t=0
  }
  if(b.phase==='leap'){
    if(b.t<.35)b.y=path[3][2]-sin(b.t/.35*PI)*150
    else{
      b.y=path[3][2]
      if(b.t<.5){
        shake=8
        if(abs(p.x-b.x)<120&&p.y>b.y-80)damage(14,sign(p.x-b.x))
        b.phase='recover'
      }
    }
  }
  if(b.phase==='recover'&&b.t>.7){b.phase='stalk';b.t=0}
  b.x=clamp(b.x,cam+160,cam+1160)
  for(const jar of jars){
    if(jar.land)continue
    jar.vy+=1400*dt;jar.x+=jar.vx*dt;jar.y+=jar.vy*dt
    if(jar.y>=path[3][2]-10){
      jar.land=true
      for(let i=0;i<3;i++)bugs.push({x:jar.x+i*18-18,y:path[3][2],hp:16,flash:0,dir:-1})
      burst(jar.x,jar.y-10,'#c47a32',40)
    }
  }
  jars=jars.filter(j=>!j.land)
  for(const bug of bugs){
    bug.flash=max(0,bug.flash-dt)
    bug.dir=sign(p.x-bug.x)
    bug.x+=bug.dir*70*dt*b.speed
    if(abs(bug.x-p.x)<28&&abs(bug.y-p.y)<40)damage(7,bug.dir)
  }
  for(const s of shots){
    s.x+=s.vx*dt;s.y+=s.vy*dt
    if(abs(s.x-p.x)<34&&abs(s.y-p.y+60)<54){damage(s.d,sign(s.vx));s.used=true}
  }
  shots=shots.filter(s=>!s.used&&s.y<760)
}

const c=ctx,ink='#18132b',white='#fff9e8',yellow='#ffe047',mint='#63ffcb',red='#ff4265'
function move(x,y,r=0,s=1,v=s){c.save();c.translate(x,y);c.rotate(r);c.scale(s,v)}
function end(){c.restore()}
function paint(fill,stroke,w=3){
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
function poly(pts,f,s,w,closed=true){
  c.beginPath();c.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  if(closed)c.closePath()
  paint(f,s,w)
}
function line(pts,s,w){poly(pts,null,s,w,false)}
function oval(x,y,a,b,f,s,w){c.beginPath();c.ellipse(x,y,a,b,0,0,PI*2);paint(f,s,w)}
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function text(v,x,y,size,f=white,w=0,limit=900,align='center',stroke=ink){
  c.font='1000 '+size+'px "PingFang SC","Microsoft YaHei",system-ui,sans-serif'
  c.textAlign=align;c.textBaseline='middle'
  if(w){c.lineWidth=w;c.strokeStyle=stroke;c.strokeText(v,x,y,limit)}
  c.fillStyle=f;c.fillText(v,x,y,limit)
  c.strokeStyle=f;c.lineWidth=size*.021;c.strokeText(v,x,y,limit)
}
function star(x,y,r,n,f,s,w=2){
  const v=[]
  for(let i=0;i<n*2;i++){
    const a=i*PI/n,l=i%2?r*.37:r
    v.push(x+sin(a)*l,y-cos(a)*l)
  }
  poly(v,f,s,w)
}
function chevron(x,y,color,scale=1){
  move(x,y,0,scale)
  poly([-11,-17,0,-17,14,0,0,17,-11,17,2,0],color,ink,3);end()
}
// Frame bounds and foot anchors in the two original transparent atlases.
const frames=[
  [94,7,155,306],[370,20,205,293],[667,80,226,233],[988,6,212,300],
  [21,325,270,290],[378,330,196,285],[652,332,261,283],[1016,329,189,286],
  [43,639,256,291],[370,642,224,288],[647,636,269,294],[997,622,185,308],
  [34,946,263,249],[318,955,305,243],[650,950,273,295],[987,941,218,304]
]
const enemyFrames=[
  [26,18,363,379],[398,51,330,347],[753,0,429,397],[1233,4,307,394],[1574,4,409,394],
  [0,430,391,337],[395,456,318,312],[709,432,519,336],[1153,451,379,317],[1515,437,468,331]
]
function boy(x,y,n,dir=1){
  const [u,v,w,h]=frames[n],s=.546
  move(x,y,0,dir*s,s)
  if(run.hero==='lengmian-junman')c.drawImage(art.hero,u,v,w,h,-w/2,-h+7,w,h)
  else{
    const flower=run.hero==='qiao-bu-re',coat=flower?'#30283b':'#576fdc'
    const stride=n>=4&&n<=7?sin(n*PI/2)*46:n===3?32:12
    const kick=n===12?118:0,reach=[8,9,10,11,13].includes(n)?94:0
    for(const side of [-1,1]){
      const foot=side*(stride+18)+(side>0?kick:0),top=side>0?-kick*.7:0
      line([side*18,-106,foot,top-12],ink,39)
      line([side*18,-106,foot,top-12],flower?'#657991':'#38304b',31)
      oval(foot+6,top-10,26,12,white,ink,4)
    }
    oval(0,-139,51,61,coat,ink,5)
    for(const side of [-1,1]){
      const dx=side>0?58+reach:-48,dy=n===11?-254:-128-reach*.45
      line([side*34,-164,dx,dy],ink,34);line([side*34,-164,dx,dy],coat,25)
      oval(dx,dy,18,18,'#ffdaa6',ink,4)
    }
    const [cx,cy,size]=fighter.crop
    c.save();oval(0,-229,62,62,white,ink,7);c.clip()
    c.drawImage(art.portrait,cx,cy,size,size,-62,-291,124,124);c.restore()
  }
  end()
}
function stamp(img,sx,sy,sw,sh,x,y,scale,dir=1){
  move(x,y,0,dir*scale,scale)
  c.drawImage(img,sx,sy,sw,sh,-sw/2,-sh+6,sw,sh)
  end()
}
function drawHero(x,y,n,dir=1){
  if(run.hero==='maigei'){
    const pose=Math.max(0,Math.min(15,n|0))
    stamp(art.maigei,(pose%4)*256,Math.floor(pose/4)*256,256,256,x,y,.68,dir)
  }else boy(x,y,n,dir)
}
function city(){
  if(quest){
    c.drawImage(art.farm,-((cam*.12)%180),0,1460,720)
    if(boss)rect(0,0,1280,720,boss.rage?'#840c3752':'#3a12632e')
    if(field){
      const g=c.createRadialGradient(hero.x-cam,hero.y-83,25,hero.x-cam,hero.y-83,894)
      g.addColorStop(0,'#8935e751');g.addColorStop(1,'#111142ec')
      rect(0,0,1280,720,g)
    }
    return
  }
  c.drawImage(art.sky,-cam*880/4270,0,2160,720)
  if(boss)rect(0,0,1280,720,boss.rage?"#840c3752":"#3a12632e")
  if(field){
    const g=c.createRadialGradient(hero.x-cam,hero.y-83,25,hero.x-cam,hero.y-83,894)
    g.addColorStop(0,'#8935e751');g.addColorStop(1,'#111142ec')
    rect(0,0,1280,720,g)
    for(let i=0;i<58;i++){
      move(hero.x-cam,hero.y-83,i*2.4)
      poly([248+120*sin(clock*5+i),0,1400,-14,1400,7],i%2?'#4cfaff6b':'#fff6bd5e')
      end()
    }
  }
  // A slower layer of overhead wires, poles and floating panels.
  for(let i=0;i<6;i++){
    const x=94+i*750-cam*.61
    if(x< -780||x>1330)continue
    const y=393+sin(i*4)*40,z=393+sin((i+1)*4)*40
    move(x,y);c.globalAlpha=.68
    for(let j=0;j<3;j++){
      c.beginPath();c.moveTo(0,6+j*9);c.quadraticCurveTo(290,118+j*43,750,z-y+9*j)
      paint(null,'#583269',2)
    }
    rect(-5,-15,10,319,'#422854')
    for(let j=0;j<2;j++){
      rect(-30,3+j*23,60,6,'#4a275b')
      for(const k of [-22,22])rect(k,-6+j*23,5,10,'#522b56')
    }
    end()
  }
  for(let i=0;i<27;i++){
    const x=((i*281-cam*.48-clock*(10+i%4*7))%1430+1430)%1430-70
    const y=67+(i*159)%453+22*sin(i+clock)
    move(x,y,clock*.24+i,1+cos(i+clock*.4)*.3)
    if(i%4===1){
      poly([-12,-5,9,-10,16,6,-5,10],white,'#965384',1.4)
      poly([-8,-3,7,-7,11,2,-3,6],'#ba78bd')
    }else star(0,0,3+i%6,4,white)
    end()
  }
}
function drawCrate(x,y,w){
  const floor=path[2][2],top=16,side=14
  oval(x+w/2+4,floor+5,w*.5,9,'#1a102866')
  poly([x+w-3,y+top-2,x+w+side,y+2,x+w+side,floor-10,x+w-3,floor],'#8d5428',ink,5)
  poly([x+3,y+top,x+w-3,y+top-3,x+w-3,floor,x+3,floor+2],'#c98445',ink,5)
  poly([x+3,y+top,x+20,y-4,x+w+side-2,y-8,x+w-3,y+top-3],'#e2b56a',ink,5)
  for(let i=1;i<4;i++){
    const yy=y+top+(floor-y-top)*i/4
    line([x+10,yy,x+w-10,yy-2],'#8a4e24',3)
    line([x+w-1,yy-3,x+w+side-4,yy-8],'#6d3c1c',3)
  }
  line([x+18,y+top+4,x+w-16,floor-8],'#7a431f',3)
  line([x+w-18,y+top+2,x+16,floor-8],'#7a431f',3)
  line([x+16,y+6,x+w+side-8,y],'#f0d19a',2)
  for(const [bx,by] of [[x+6,y+top+4],[x+w-24,y+top],[x+6,floor-22],[x+w-24,floor-24]]){
    poly([bx,by,bx+18,by-1,bx+17,by+16,bx-1,by+17],'#4e3b30',ink,3)
    oval(bx+5,by+8,2.4,2.4,'#1c120c')
    oval(bx+13,by+7,2.4,2.4,'#1c120c')
  }
}
function landscape(){
  for(const [x,y,w,i] of floors){
    if(boss&&y!==(quest?path[3][2]:arenaY))continue
    if(x>cam+1290||x+w<cam-10)continue
    if(quest){
      if(y===path[i][2]){
        rect(x,y,w,78,'#b56a38')
        c.drawImage(art.cart,60,455,1160,200,x,y-10,w,70)
      }else{
        rect(x,y,w,28,'#8d4e28')
        c.drawImage(art.cart,80,470,1120,160,x,y-6,w,36)
      }
      continue
    }
    if(y===path[i][2]){
      c.drawImage(art.road,0,150,1774,315,x,y-28,w,194)
      // High contrast safety sign at each broken edge.
      if(i<3){
        const X=x+w-56
        rect(X-4,y-109,8,101,ink)
        move(X,y-93,-.07)
        poly([-40,-22,16,-22,42,0,16,22,-40,22],i<stage||cleared&&stage===i?mint:yellow,ink,4)
        chevron(-16,0,ink,.7);chevron(3,0,ink,.7);end()
      }
    }else{
      c.drawImage(art.road,0,650,1774,232,x,y-10,w,70)
      for(const u of [.19,.81])oval(x+u*w,y+38,7,9+sin(28*clock)*4,'#fff19eb0')
    }
  }
  for(const f of fruit){
    if(f.used||f.x>cam+1360||f.x<cam-80)continue
    move(f.x,f.y+sin(clock*4)*6)
    star(0,0,37+3*sin(clock*5),9,'#fff8a7b5')
    oval(-6,1,14,18,f.t?yellow:red,ink,3);oval(7,1,14,18,f.t?yellow:red,ink,3)
    rect(-8,-13,16,29,f.t?yellow:red)
    line([-2,-10,4,-27],ink,4)
    oval(10,-22,10,5,mint,ink,2);oval(-9,-6,4,5,white)
    star(21,-16,7,4,white);end()
  }
  if(quest){
    for(const d of drops){
      if(d.used)continue
      move(d.x,d.y)
      oval(0,0,8,16,'#ff8a2a',ink,3)
      line([0,-14,4,-24],mint,3)
      end()
    }
    if(stage<2){
      const cageX=path[stage][1]-90,cageY=path[stage][2]
      const open=stage===1&&ally
      stamp(art.bunnies,open?320:0,640,320,320,cageX,cageY,.42,1)
      if(stage===0)stamp(art.cart,0,20,1280,400,cageX-40,cageY,.28,1)
    }
    if(ally&&stage!==2)stamp(art.bunnies,0,0,320,320,ally.x,ally.y,.48,1)
    if(stage===2){
      for(const [x,y,w] of path[2][3])drawCrate(x,y,w)
    }
    if(feed){
      const mood=feed.phase==='evil'||feed.phase==='done'||ally.mood==='evil'?2:0
      stamp(art.bunnies,mood*320,0,320,320,ally.x,ally.y,.5,1)
      stamp(art.bunnies,640,640,320,320,ally.x-78,ally.y,.28,1)
      for(const s of feed.shots){
        move(s.x,s.y,Math.atan2(s.vy,s.vx))
        oval(0,0,16,8,'#ff8a2a',ink,3);end()
      }
      if(feed.drag||feed.charge){
        const ang=feed.aim,pow=feed.power
        c.setLineDash([8,8])
        let px=hero.x+36,py=hero.y-78,vx=cos(ang)*(420+380*pow),vy=sin(ang)*(420+380*pow)
        for(let i=0;i<18;i++){
          vy+=980/30;px+=vx/30;py+=vy/30
          oval(px,py,3,3,yellow)
        }
        c.setLineDash([])
      }
    }
  }
  if(!quest&&cam>3960&&!boss){
    move(5400,413)
    for(let i=0;i<5;i++){
      c.shadowBlur=20;c.shadowColor=mint
      oval(0,0,73-i*8,115-i*10,'#211441',i%2?ink:cleared?mint:'#907587',5)
    }
    c.shadowBlur=0
    text(cleared?'首领':'封印',0,0,25,white,4)
    end()
  }
}
function monsters(){
  if(quest)return raiders()
  for(const e of enemies){
    if(e.type===3){
      const x=e.x,y=e.y-44
      oval(x,y+36,479,31,'#ffde391c','#ffe57d99',2)
      for(const m of enemies.filter(v=>v.buff)){
        c.setLineDash([12,10]);c.lineDashOffset=-clock*43
        line([x,y,m.x,m.y-m.h*.4],yellow,3);c.setLineDash([])
      }
    }
    if(!e.prep)continue
    const power=1-e.prep/e.wind
    if(e.type===1){
      c.setLineDash([8,8])
      line([e.x,e.y-55,hero.x,hero.y-60],'#ff254f',2+power*3);c.setLineDash([])
    }else{
      move(e.x,e.y,0,e.dir,1)
      const l=e.reach
      poly([-15,0,l,0,l-7,-19,-9,-19],'#ff0a414d',red,2)
      rect(0,-13,l*power,9,'#ff2245');end()
    }
  }
  for(const e of enemies){
    const {x,y,h,type}=e
    const attacking=e.swing>0||type===3&&sin(clock*5)>0
    const idx=type+(attacking?5:0),[a,b,w,l]=enemyFrames[idx]
    const s=h/enemyFrames[type][3]
    oval(x,e.floor,48,7,'#100d316b')
    const bob=sin(clock*(field?1:6)+type)
    move(x,y-abs(bob)*3,0,-e.dir*s,s)
    if(e.flash)c.filter='brightness(3)'
    if(e.buff){c.shadowColor=yellow;c.shadowBlur=15}
    // Keep weapons in their cells where the flag and hammer interlock.
    if(idx===7)poly([0,-l,w-84,-l,w-84,-l+93,w-5,-47,w,0,0,0].map((v,i)=>i%2?v:v-w/2),null)
    if(idx===8)poly([-w/2,-l,w/2,-l,w/2-22,0,-w/2+82,0,-w/2+65,-116,-w/2,-225],null)
    if(idx===9)poly([-w/2,-l,w/2,-l,w/2,0,-w/2+34,0,-w/2+29,-108,-w/2,-159],null)
    if(idx>=7)c.clip()
    c.drawImage(art.foes,a,b,w,l,-w/2,-l+3,w,l)
    end()
    const bar=type===4?134:type===2?109:82
    const top=y-h-21
    rect(x-bar/2-2,top-3,bar+4,11,ink)
    rect(x-bar/2,top,bar*e.hp/e.max,5,type===3?yellow:red)
    if(type>=2||e.buff)text(e.name+(e.buff?' ↑':''),x,top-19,17,e.buff||type===3?yellow:white,5)
    if(e.prep)text('!',x,top-(type>=2||e.buff?52:27),38,yellow,6)
    if(e.buff){
      for(let i=0;i<3;i++){
        const py=y-(clock*68+i*34)%105
        line([x-33+i*24,py+6,x-26+i*24,py,x-19+i*24,py+6],yellow,3)
      }
    }
  }
  for(const s of shots){
    move(s.x,s.y,Math.atan2(s.vy,s.vx))
    poly([-66,0,0,-11,0,11],'#81ffffb0')
    oval(0,0,16,12,'#16d1ef',ink,4);star(0,0,11,5,white);end()
  }
}
function raiders(){
  for(const e of enemies){
    if(e.type===7){
      oval(e.x,e.y-8,420,28,'#ffde391c','#ffe57d99',2)
    }
    if(!e.prep)continue
    const power=1-e.prep/e.wind
    if(e.type===6){
      c.setLineDash([8,8])
      line([e.x,e.y-55,hero.x,hero.y-60],'#ff254f',2+power*3);c.setLineDash([])
    }else if(e.type!==7){
      move(e.x,e.y,0,e.dir,1)
      const l=e.reach
      poly([-15,0,l,0,l-7,-19,-9,-19],'#ff0a414d',red,2)
      rect(0,-13,l*power,9,'#ff2245');end()
    }
  }
  for(const e of enemies){
    const col=e.type-5,row=e.swing>0||e.prep>0?1:0
    const s=e.h/210
    oval(e.x,e.floor,46,7,'#100d316b')
    if(e.flash)c.filter='brightness(3)'
    stamp(art.raiders,col*300,row*300,300,300,e.x,e.y,s,-e.dir)
    c.filter='none'
    const bar=e.type>=8?120:84,top=e.y-e.h-18
    rect(e.x-bar/2-2,top-3,bar+4,11,ink)
    rect(e.x-bar/2,top,bar*e.hp/e.max,5,e.type===7?yellow:red)
    if(e.type>=7||e.buff)text(e.name+(e.buff?' ↑':''),e.x,top-18,17,e.buff||e.type===7?yellow:white,5)
    if(e.prep)text('!',e.x,top-40,36,yellow,6)
  }
  for(const s of shots){
    move(s.x,s.y,Math.atan2(s.vy,s.vx))
    oval(0,0,14,8,s.carrot?'#ff8a2a':'#16d1ef',ink,3);end()
  }
}
function drawRabbit(){
  const b=boss
  if(!b)return
  const cell=b.rage?2:1
  const s=b.phase==='intro'?0.7:1.05
  if(b.flash)c.filter='brightness(2.4)'
  stamp(art.bunnies,cell*320,0,320,320,b.x,b.y+(b.phase==='leap'?0:0),s,-b.dir)
  c.filter='none'
  for(const jar of jars)stamp(art.bunnies,640,320,320,320,jar.x,jar.y,.38,1)
  for(const bug of bugs){
    oval(bug.x,bug.y,28,6,'#100d316b')
    if(bug.flash)c.filter='brightness(3)'
    stamp(art.bunnies,320,320,320,320,bug.x,bug.y,.34,-bug.dir)
    c.filter='none'
  }
  for(const s of shots){
    move(s.x,s.y)
    oval(0,0,12,7,'#ff8a2a',ink,3);end()
  }
}
function drawFighter(){
  const p=hero,a=p.act
  for(const g of ghosts){
    c.globalAlpha=.4*(1-(clock-g.t)/.17);drawHero(g.x,g.y,g.pose,g.dir)
  }
  c.globalAlpha=1
  if(teeth){
    move(teeth.x,teeth.y-114+sin(clock*9)*5)
    star(0,0,43,9,yellow,ink)
    c.beginPath();c.moveTo(-26,-7);c.quadraticCurveTo(0,6,26,-7);c.bezierCurveTo(21,28,-21,28,-26,-7)
    paint(white,ink,4)
    text(touch?'回牙':'F',0,-50,20,white,5);end()
  }
  const pose=p.stun?14:a?a.pose:!p.ground?3:p.move?4+Math.floor(clock*(field?28:14))%4:!started?0:1
  if(p.ground)oval(p.x,p.y,57,8,'#190d2685')
  c.save()
  if(p.charge===1||field){c.shadowColor=field?mint:yellow;c.shadowBlur=22}
  if(p.charge===1)c.filter='sepia(1) saturate(4) brightness(1.4)'
  if(p.inv&&sin(clock*37)>0)c.globalAlpha=.57
  drawHero(p.x,p.y,pose,p.dir)
  c.restore()
  if(field>5.72){
    move(p.x+26*p.dir,p.y-105)
    star(0,0,58*(field-5.72)/.28,4,white,mint,2);end()
  }
  if(p.charge){
    rect(p.x-47,p.y-183,94,13,ink);rect(p.x-44,p.y-180,p.charge*88,7,yellow)
  }
  if(a){
    move(p.x,p.y-70,0,p.dir,1)
    const r=1-a.left/a.time
    if(a.type==='blast')oval(0,0,15+a.range*r,110*r,'#ffe16155',yellow,7)
    if(a.type!=='step'){
      c.beginPath();c.arc(9,1,79+30*r,-1.45+r,1.05+r)
      c.arc(9,1,72+26*r,1.05+r,-1.45+r,true)
      paint(field?mint:yellow,white,2)
    }
    end()
  }
}
function scene(){
  city()
  move(-cam+shake*sin(clock*177),shake*cos(clock*212))
  landscape()
  if(boss)quest?drawRabbit():drawBoss()
  else monsters()
  drawFighter()
  for(const f of fx){
    const v=f.age/f.end
    move(f.x,f.y-(f.text?67*v:0),-.11)
    c.globalAlpha=min(1,(1-v)*3)
    if(f.text)text(f.text,0,0,f.size*(1+.21*sin(v*PI*2)),f.color,6)
    else{
      star(0,0,f.r*(.55+v),10,f.color,ink,2)
      star(0,0,f.r*.6,7,white)
    }
    end()
  }
  end()
}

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
  if(p.hp)ribbon(61,39,267*p.hp/p.maxHp,22,p.hp<30?red:mint,null)
  ribbon(62,67,242,12,'#4b3852')
  if(field||p.energy)ribbon(62,67,242*(field?field/6:p.energy/100),12,field?'#73eaff':yellow,null)
  text(fighter.name+' Lv.'+p.level,110,21,20,white,0,121,'left')
  text(p.hp+' / '+p.maxHp,309,21,18,white,0,98,'right')
  star(56,47,66,13,yellow,ink,4)
  oval(56,47,50,50,'#ff9a33',ink,5);c.clip()
  if(run.hero==='maigei')c.drawImage(art.faces,1002,152,208,208,4,-2,100,100)
  else if(run.hero==='lengmian-junman')c.drawImage(art.hero,100,12,151,144,4,0,105,102)
  else {const [x,y,w]=fighter.crop;c.drawImage(art.portrait,x,y,w,w,5,-3,102,102)}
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
  }else if(k==='levels'&&mode!=='play'&&!practice){
    clearInput();send('exit');return
  }else if(k==='reset'||k==='accept'&&(mode==='won'||mode==='lost')){
    clearInput()
    if(mode==='lost'&&feed&&feed.phase==='fail')retryFeed()
    else if(mode==='lost'&&quest&&boss){
      if(k==='reset')startCarrot()
      else startRabbit(true)
    }
    else if(mode==='lost'&&quest)startCarrot()
    else if(mode==='won'&&k==='accept'&&!practice)send('win',kills,hero.hp)
    else reset()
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
startCarrot()
for(const name of ['hero','enemies','boss','feed','mode','kills','carrots','quest','stage','path','ally','drops','bugs','field','held','pointers','assets','run','fighter','sword','swordGain','fx','canvas','started','startCarrot','startRabbit','enter','tickFeed','retryFeed','throwCarrot','enemyTick','damage','strike','action','attack','press','step','frame','activate','release']){
  Object.defineProperty(window,name,{configurable:true,get:()=>eval(name),set:value=>{eval(name+'=value')}})
}
Promise.all(assets).then(()=>{
  onresize=resize;resize();frame();requestAnimationFrame(loop)
})
