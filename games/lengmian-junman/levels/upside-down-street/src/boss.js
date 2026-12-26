const arenaLeft=roads[3][1]-1280,arenaY=roads[3][2]
const blastRadius=101,impactRadius=132
let boss

function startBoss(){
  checkpoint=kills
  stage=3;cam=arenaLeft;cleared=false
  enemies=[];fruit=[];fx=[];shots=[];ghosts=[];teeth=null
  field=shake=freeze=0
  Object.assign(hero,{x:cam+200,y:arenaY,dir:1,vy:0,move:false,ground:true,jumps:0,
    act:null,charge:0,stun:0,inv:0,chain:0,steps:2,cd:{punch:0,kick:0,step:0}})
  resetSkills()
  boss={x:cam+995,y:arenaY,dir:-1,hp:520,max:520,phase:'intro',t:0,lastSpecial:'',
    rage:false,regen:0,flash:0,bombs:[],speed:1,rate:1,defense:.2}
}
function airborne(){
  return ['intro','fly','aim','dive'].includes(boss.phase)
}
function hitBoss(a){
  const b=boss,p=hero
  if(airborne()||b.hp<=0||a.hit.has(b))return
  const d=(b.x-p.x)*p.dir
  if(d>a.range+70||d<-(a.area?a.range+70:78)||p.y<arenaY-212)return
  if(!connect(a,b))return
  sfx(a.damage>=22?'heavy':'hit',1+p.combo*.045)
  const amount=Math.round(a.damage*p.attack*(1-b.defense))
  b.hp=max(0,b.hp-amount);b.flash=.115
  shake=a.damage>=22?7:3;freeze=a.damage>=22?.048:.02
  burst(b.x-sign(b.x-p.x)*65,b.y-97,yellow,44)
  label(b.x,b.y-230,String(amount),b.rage?yellow:white,32)
  if(b.hp>0){stunSurvivor(a,b);return}
  if(!b.rage){
    b.hp=b.max;b.rage=true;b.rate=1.4;b.speed=1.35;b.defense=0
    // End a pending attack before the reveal so the cut-in cannot hide a hit.
    b.phase='reveal';b.t=0;shake=9
    sfx('crow')
    burst(b.x,b.y-70,red,88)
  }else{
    b.phase='defeated';b.t=0;b.bombs=[];defeated();shake=14
    sfx('boom',.8);sfx('crow',.72,.7)
    burst(b.x,b.y-115,yellow,140)
  }
}
function tickBoss(dt){
  const b=boss,p=hero
  if(b.stun>0){b.stun=max(0,b.stun-dt);return}
  const next=phase=>{
    b.phase=phase;b.t=0
    if(phase==='charge')sfx('charge',b.rate/1.22)
    if(phase==='beam')sfx('laser',.74)
    if(phase==='dive'||phase==='kick')sfx('swing',.77)
  }
  const target=()=>clamp(p.x,cam+119,cam+1161)
  b.t+=dt*(airborne()||b.phase==='defeated'||b.phase==='reveal'?1:b.rate)
  b.flash=max(0,b.flash-dt)
  if(b.phase==='defeated'){
    if(b.t>.85){mode='won';syncSound();if(!practice)send('win',kills,hero.hp)}
    return
  }
  if(b.rage&&b.hp<b.max){
    b.regen+=b.max*.005*dt
    const heal=Math.floor(b.regen)
    b.hp=min(b.max,b.hp+heal)
    b.regen-=heal
  }
  for(const egg of b.bombs){
    egg.age+=dt
    if(egg.age>=1){
      sfx('boom',1.5,.8)
      burst(egg.x,arenaY-25,'#fe9b35',blastRadius)
      shake=6
      if(abs(p.x-egg.x)<blastRadius&&p.y>arenaY-90)damage(12,sign(p.x-egg.x),false,b)
    }
  }
  b.bombs=b.bombs.filter(egg=>egg.age<1)
  const distance=abs(p.x-b.x)
  const face=()=>{b.dir=sign(p.x-b.x)}
  const front=()=>(p.x-b.x)*b.dir
  function special(){
    // A sweep punishes hugging the boss or hiding behind it. Never repeat a finisher.
    const sweep=b.lastSpecial==='charge'||(!b.lastSpecial&&(front()<0||distance<164))
    b.lastSpecial=sweep?'sweep':'charge'
    face();next(b.lastSpecial)
  }
  switch(b.phase){
    case 'intro':
      if(b.t>=1.05)next('fly')
      break
    case 'fly': {
      b.y=max(310,b.y-dt*540*b.speed)
      b.x+=b.dir*372*b.speed*dt
      if(b.x<=cam+128||b.x>=cam+1152)b.dir*=-1
      if(b.t>=.54&&b.t>=(b.dropAt||0)&&b.t<2.86/b.rate+.4){
        b.bombs.push({x:p.x,from:b.x,y:b.y-20,age:0})
        b.dropAt=b.t+.93/b.rate
      }
      if(b.t>=.54+2.8/b.rate&&!b.bombs.length){
        b.tx=target();b.sx=b.x;b.dir=sign(b.tx-b.x);b.dropAt=0
        next('aim')
      }
      break
    }
    case 'aim':
      if(b.t>=.82/b.rate)next('dive')
      break
    case 'dive': {
      const f=min(1,b.t*b.speed/.48)
      b.x=b.sx+(b.tx-b.sx)*f;b.y=310+(arenaY-310)*f*f
      if(abs(p.x-b.x)<78&&p.y>b.y-160&&p.y-124<b.y)damage(17,b.dir,false,b)
      if(f>=1){
        sfx('heavy',.69)
        if(abs(p.x-b.x)<impactRadius&&p.y>arenaY-75)damage(17,sign(p.x-b.x),false,b)
        shake=11;burst(b.x,b.y-16,yellow,105)
        next('rest')
      }
      break
    }
    case 'rest':
      if(b.t>1.46)next('stalk')
      break
    case 'stalk':
      face()
      if(distance<=174)next('peck')
      else if(b.t>.84)next('kick')
      else b.x+=b.dir*225*dt*b.speed
      break
    case 'peck': {
      // Wind up once, peck twice in the same direction. The recovery is punishable.
      const jab=pecking(b.t)
      if(jab){
        b.x=clamp(b.x+b.dir*220*dt*b.speed,cam+118,cam+1162)
        if(front()>=-24&&front()<178&&p.y>arenaY-83)damage(9,b.dir,false,b)
      }
      if(b.t>=1.38){
        if(front()<0||distance<118)special()
        else{face();next('kick')}
      }
      break
    }
    case 'kick':
      if(b.t>=.74&&b.t<1.12){
        b.x=clamp(b.x+b.dir*1050*dt*b.speed,cam+118,cam+1162)
        if(front()>=-23&&front()<155&&p.y>arenaY-127)damage(15,b.dir,false,b)
      }
      if(b.t>=1.55)special()
      break
    case 'sweep': {
      // Hair blades travel in both directions. The second set has its own tell.
      for(const wave of waves()){
        if(abs(distance-wave)<46&&p.y>arenaY-78)damage(13,sign(p.x-b.x),false,b)
      }
      if(b.t>(b.rage?3.95:2.55))next('recover')
      break
    }
    case 'reveal':
      if(b.t>.95){
        face();b.lane=clamp(p.x,cam+62,cam+1218)
        next('needles')
      }
      break
    case 'needles': {
      const tip=needleTip(b.t)
      for(const x of needles()){
        if(abs(x-p.x)<52&&tip>=p.y-128&&tip-176<p.y)damage(14,sign(p.x-x),false,b)
      }
      if(b.t>2.13)next('stalk')
      break
    }
    case 'charge':
      if(b.t>1.36){next('beam');shake=6}
      break
    case 'beam':
      if((p.x-b.x)*b.dir>40&&p.y>arenaY-142)damage(21,b.dir,false,b)
      if(b.t>.48)next('recover')
      break
    case 'recover':
      if(b.t>1.12){
        b.dir=b.x<cam+640?1:-1;next('fly')
      }
      break
  }
}

function pecking(t){return t>=.55&&t<.73||t>=.97&&t<1.15}
function waves(){
  return (boss.rage?[1,2.42]:[1]).filter(t=>boss.t>=t).map(t=>(boss.t-t)*818)
}
function needles(){
  return Array.from({length:13},(_,i)=>boss.lane+(i-6)*210).filter(x=>x>=cam&&x<=cam+1280)
}
function needleTip(t){return min(arenaY+16,(t-1.18)*1120+100)}
function bossStatus(){
  if(boss.kind==='rabbit')return rabbitStatus()
  const b=boss
  move(470,19)
  ribbon(0,0,674,79,ink,white)
  ribbon(13,6,115,32,b.rage?red:yellow,null)
  text(b.rage?'BOSS 2/2':'BOSS 1/2',70,22,18,ink)
  text('抖动的凶鸡',221,22,25)
  text(b.hp+' / '+b.max,586,23,20)
  if(b.rage){
    text('暴走 · 破甲',369,22,20,'#ff7996')
    if(b.hp>0&&b.hp<b.max)text('回血中',465,22,20,mint)
  }else text('第一形态',402,22,20,yellow)
  rect(24,46,621,18,'#52334a')
  rect(24,46,621*b.hp/b.max,18,b.rage?'#ff3454':'#ff943d')
  rect(24,46,621*b.hp/b.max,5,'#ffffff69')
  for(let i=1;i<10;i++)rect(24+62.1*i,46,2,18,ink)
  end()
  const hint={
    intro:'空中无敌，等它落地！',fly:'空中无敌  ·  躲开巧克力炸弹',
    aim:'俯冲锁定  ·  离开红圈',dive:'俯冲！',rest:'落地了  ·  趁现在反击！',
    stalk:'小心追击！',peck:'小鸡啄米  ·  连啄两下，跳起或绕后',
    kick:'鸡爪飞踹  ·  起跳躲开',sweep:b.rage?'双重甩发  ·  连躲两道发刃':'中分大回旋  ·  跳过发刃',
    reveal:'满血暴走！  攻速↑  移速↑  防御↓  持续回血',needles:'天降发针  ·  走到红线之间',
    charge:'激光蓄力  ·  跳起或绕后',beam:'灼热激光！',recover:'力竭  ·  反击！',defeated:'击败抖动的凶鸡！'
  }
  const safe=['rest','recover','defeated'].includes(b.phase)
  text(hint[b.phase],806,123,23,safe?mint:yellow,6)
  if(b.phase==='reveal'){
    const offset=1-min(1,b.t*9,(.95-b.t)*9)
    move(640-1280*offset*offset,235,-.045)
    poly([-568,-68,584,-89,537,72,-603,49],ink,white,7)
    c.clip()
    for(let j=0;j<28;j++){
      const y=j*6-85
      poly([-600,y,-70+sin(j*9+clock*14)*210,y+9,-600,y+18],j%2?red:'#8c1448')
    }
    c.drawImage(art.fury,1408,53,247,179,-427,-244,523,378)
    text('看！得！见！了！',307,-9,47,yellow,9,417)
    end()
  }
}
function targetRing(x,r,f){
  oval(x,arenaY-2,r,16,'#ff184b60',ink,6)
  oval(x,arenaY-2,r,16,null,'#ff365c',4)
  oval(x,arenaY-2,r*(1-f),16*(1-f),null,white,3)
  for(const i of [-1,1])line([x+i*r,arenaY-6,x+i*r,arenaY-31],red,5)
}
// Body anchors keep the feet planted as the beak, leg and hair extend.
const roosterFrames=[
  [0,0,435,434,213,222],[452,0,430,434,654,222],
  [877,0,448,434,1095,222],[1333,0,441,434,1540,416],
  [0,460,432,411,198,855],[436,475,443,395,701,824],
  [884,463,437,396,1137,831],[1323,469,451,394,1553,823]
]
function bossFrame(i,x,y,size,dir,turn=0){
  const [u,v,w,h,ax,ay]=roosterFrames[i]
  const s=size/444
  move(x,y,turn,-dir*s,s)
  c.drawImage(boss.rage?art.fury:art.fringe,u,v,w,h,u-ax,v-ay,w,h)
  end()
}
function hairStrike(b){
  const t=b.t
  if(b.phase==='peck'||b.phase==='kick'){
    const kick=b.phase==='kick',wind=kick?.74:.55
    const reach=kick?min(554,(b.dir===1?cam+1280-b.x:b.x-cam)):178
    move(b.x,arenaY-5,0,b.dir,1)
    if(t<wind){
      poly([0,0,reach,0,reach-24,-18,0,-18],'#ff334b77',red,2)
      rect(0,-11,reach*t/wind,5,yellow)
      for(let i=31;i<reach-9;i+=64)chevron(i,-18,yellow,.65)
      text('!',42,-234,39,yellow,6)
    }else if(kick&&t<1.12){
      for(let j=0;j<6;j++){
        const y=-52-j*20
        line([-140-65*cos(clock*24+j),y,28,y],j%2?white:yellow,4)
      }
    }
    end()
  }
  if(b.phase==='sweep'){
    const countdown=t<1?1-t:b.rage&&t<2.42?2.42-t:0
    if(countdown>0&&countdown<=1){
      targetRing(b.x,156,1-countdown)
      for(const side of [-1,1])chevron(b.x+side*150,arenaY-37,yellow,side)
    }
    for(const reach of waves()){
      for(const side of [-1,1]){
        move(b.x+reach*side,arenaY,0,side,1)
        const accent=b.rage?'#ff3b56':'#af87ff'
        poly([-121,-12,-24,-24,-62,-47,4,-33,-23,-92,35,-51,39,-15,-2,0],ink,white,3)
        poly([-98,-9,7,-19,-19,-32,23,-25,-2,-67,32,-37,29,-14],accent)
        star(28,-9,14,5,yellow)
        end()
      }
    }
  }
  if(b.phase==='needles'){
    for(const x of needles()){
      if(t<1.18){
        rect(x-52,151,104,arenaY-151,'#ed143943')
        c.setLineDash([14,9]);line([x,155,x,arenaY],red,4);c.setLineDash([])
        targetRing(x,52,t/1.18)
        move(x,172,PI/2);chevron(0,0,yellow);end()
      }else{
        move(x,needleTip(t))
        poly([0,0,-21,-103,-3,-80,-22,-184,6,-143,24,-156,16,-36],ink,white,3)
        poly([0,-12,-10,-75,7,-56,-11,-151,15,-105],'#ff2849')
        if(needleTip(t)>=arenaY)star(0,-13,31,6,yellow,ink)
        end()
      }
    }
  }
}
function drawBoss(){
  const b=boss,phase=b.phase
  const tremble=b.rage?sin(clock*93)*5:0
  const x=b.x+tremble,air=airborne()
  const y=b.y-(air&&phase!=='intro'?83:110)+(air?sin(clock*7)*6:0)
  const laser=phase==='charge'||phase==='beam'
  if(phase==='intro'){
    move(cam+640,283,-.055)
    ribbon(-307,-53,608,106,ink,white)
    text('首领出没',-166,-2,34,yellow)
    text('抖动的凶鸡',89,-2,45,white)
    if(!started)text(touch?'按方向键开战':'按 A 或 D 开战',0,86,23,white,6)
    end()
  }
  if(phase==='aim'||phase==='dive'){
    const k=phase==='aim'?min(1,b.t*b.rate/.82):1
    const target=b.tx
    poly([b.sx,228,target-impactRadius,arenaY,target+impactRadius,arenaY],'#ff20553d')
    c.setLineDash([12,10]);line([b.sx,228,target,arenaY],red,4);c.setLineDash([])
    targetRing(target,impactRadius,k)
    text('!',target,arenaY-65,57,yellow,7)
  }
  for(const egg of b.bombs){
    const f=egg.age
    const ex=egg.from+(egg.x-egg.from)*f
    const ey=egg.y+(arenaY-egg.y-15)*f*f-36*sin(PI*f)
    targetRing(egg.x,blastRadius,f)
    move(ex,ey,.3*sin(8*f))
    c.drawImage(art.boss,1024,512,512,512,-42,-42,84,84)
    end()
    if(f>.58)text('!',egg.x,arenaY-48,32,yellow,5)
  }
  oval(b.x,arenaY,air?52:91,10,'#28102b70')
  hairStrike(b)
  if(phase==='defeated'){
    bossFrame(3,x,y-120*sin(PI*b.t/.85),max(0,254*(1-b.t/.85)),b.dir,b.t*11)
    return
  }
  c.save()
  if(b.rage){
    c.shadowBlur=19;c.shadowColor='#ff2348'
    for(const side of [-1,1]){
      move(x+side*100,y,.16*side,side,1)
      line([0,-55,19,-36,4,-23,25,-5],ink,9)
      line([0,-55,19,-36,4,-23,25,-5],yellow,4);end()
    }
  }
  if(b.flash>0)c.filter='brightness(2)'
  const jab=phase==='peck'&&pecking(b.t)
  const kick=phase==='kick'&&b.t>=.74&&b.t<1.28
  const sweep=phase==='sweep'&&waves().some(d=>d<400)
  let pose=3
  if(phase==='fly')pose=Math.floor(clock*9*b.rate)%2
  if(phase==='dive'||phase==='aim')pose=2
  if(laser)pose=4
  if(jab)pose=5
  if(kick)pose=6
  if(sweep)pose=7
  const angle=phase==='stalk'?.08*sin(clock*21):phase==='peck'&&!jab?-.11*b.dir:0
  const foot=pose<3?y:b.y-(phase==='stalk'?abs(sin(clock*14))*12:0)
  bossFrame(pose,x,foot,kick||jab?304:sweep?338:272,b.dir,angle+tremble*.009)
  end()
  if(phase==='rest'){
    for(let i=0;i<3;i++){
      const a=clock*5+i*2*PI/3
      star(x+cos(a)*55,y-127+12*sin(a),14,5,yellow,ink,2)
    }
  }
  if(laser){
    const beam=phase==='beam',f=beam?1:min(1,b.t/1.36)
    const mouth=x+b.dir*39,level=arenaY-122,edge=b.dir>0?cam+1280:cam
    move(mouth,level)
    const ray=[0,0,edge-mouth,0]
    c.shadowBlur=20;c.shadowColor='#ff193e'
    if(beam){
      line(ray,'#fe1049',48);line(ray,'#ff9e2b',35);line(ray,white,19+sin(clock*50)*4)
    }else{
      c.setLineDash([19,8]);line(ray,red,4);c.setLineDash([])
      line(ray,'#ffc955a8',f*14)
    }
    star(0,0,11+29*f,10,'#ff732b',yellow,3)
    oval(0,0,8+f*15,8+f*15,yellow)
    oval(0,0,5+f*11,5+f*11,white)
    if(!beam)for(let i=0;i<9;i++){
      const a=i*2.4+clock*2,r=115-((clock*2+i*.25)%1)*84
      star(r*cos(a),r*sin(a),8,4,yellow,red,1)
    }
    end()
  }
}
