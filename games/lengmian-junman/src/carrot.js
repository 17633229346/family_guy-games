const farm=[
  [0,1480,554,[[760,400,240]],[[5,640],[5,980],[6,860,400]]],
  [1660,3280,540,[[1780,372,250],[2460,360,240]],[[8,2140],[7,2480],[9,2920]]],
  [3460,4740,550,[[3720,410,210],[4180,400,200]],[]],
  [4920,6200,535,[[5080,380,220]],[]]
]
const roster=[
  ['junman','冷面俊男'],
  ['qiao','翘不惹'],
  ['xiao','萧承煦'],
  ['maigei','麦给']
]
let pick=0
function choose(i){
  pick=(i+4)%4
  cast=roster[pick][0]
}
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
  hero.hp=100;hero.energy=min(100,hero.energy||0)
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
  if(again){hero.hp=100;hero.energy=0}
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
  const amount=Math.round(a.damage*(1-b.defense))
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
    if(b.t>.9){mode='won';syncSound()}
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
