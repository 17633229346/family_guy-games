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
const species=[
// name, health, height, attack reach, damage, windup, speed, recovery
  ['拳套兵',54,103,101,9,.5,116,1.1],
  ['墨炮手',43,97,760,8,.83,0,2],
  ['重锤精英',132,154,192,18,.9,88,1.55],
  ['摇旗手',48,122,0,0,0,0,0],
  ['怪物队长',216,164,247,16,.67,134,1.27]
]
const floors=roads.flatMap(([a,b,y,ledges],i)=>[[a,y,b-a,i],...ledges.map(l=>[...l,i])])
const cooldown={punch:2.8,kick:3.8,step:3.2}
const gain=[8,8,10,12,25]
let hero,enemies,shots,fruit,fx,ghosts,stage,mode,clock,elapsed,cam,shake,freeze,field,teeth,started,cleared,kills
const held=new Set()
function enter(n){
  stage=n
  cleared=false
  const [a,b,y,,team]=roads[n]
  enemies=team.map(([type,x,level=y])=>{
    const [name,hp,h,reach,power,wind,speed,rest]=species[type]
    return {type,x,y:level,floor:level,name,hp,max:hp,h,reach,power,wind,speed,rest,
      dir:-1,vy:0,push:0,flash:0,delay:.45+type*.18,prep:0,swing:0,stun:0,buff:false}
  })
  shots=[]
  teeth=null
  if(n)label(a+190,y-200,'第 '+(n+1)+' 区',yellow)
}
function reset(duel=false){
  boss=null
  mode='play';clock=elapsed=cam=freeze=shake=field=kills=0;started=false
  held.clear();fx=[];ghosts=[]
  hero={x:210,y:554,dir:1,hp:100,energy:0,vy:0,ground:true,jumps:0,move:false,
    act:null,inv:0,stun:0,combo:0,chain:0,steps:2,charge:0,haste:0,cd:{punch:0,kick:0,step:0}}
  fruit=[[1600,305,1],[2310,300,0],[3040,330,0],[4270,320,0]].map(([x,y,t])=>({x,y,t}))
  if(duel)startBoss()
  else enter(0)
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
  const n=p.chain>0?p.combo:0
  p.combo=(n+1)%5;p.chain=.62
  action('hit',[8,9,10,9,10][n],n===4?.32:.19,n===4?46:22,n===4?155:122,gain[n],n===4?280:0)
}
function finishCharge(punch){
  const p=hero,q=p.charge
  p.charge=0;p.cd.kick=cooldown.kick
  if(punch){
    p.cd.punch=cooldown.punch
    action('blast',13,.34,62,140+q*120,24+Math.round(q*36),400,true)
    label(p.x,p.y-150,'蓄力冲击拳！',yellow)
  }else action('kick',12,.34,145+125*q,123,20+Math.round(q*50),310)
}
function press(k){
  if(mode!=='play')return
  const p=hero
  if(k==='field'&&(field||p.energy<100))return
  started=true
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
    field=6;p.energy=0;shake=8;label(p.x,p.y-235,'动漫力场！',yellow,37)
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
    p.cd.punch=cooldown.punch;p.vy=-515;p.ground=false;p.jumps=max(1,p.jumps)
    action('punch',13,.47,224,144,29,435)
  }
  if(k==='kick'&&!p.cd.kick&&p.ground)p.charge=.001
  if(k==='step'&&p.steps>0){
    if(walk())p.dir=walk()
    p.steps--;p.cd.step=cooldown.step;p.inv=.25
    action('step',13,.21,252,112,22,0,true)
  }
}
function damage(d,dir,fall=false){
  const p=hero
  if(!fall&&(p.inv>0||mode!=='play'))return
  sfx('hit',.68)
  if(!fall)teeth={x:p.x,y:p.y,dir:-dir,life:2}
  p.hp=max(0,p.hp-d);p.inv=1.12;p.stun=.24;p.knock=dir*420
  p.vy=-230;p.ground=false;p.act=null;p.charge=p.chain=0
  shake=8;label(p.x,p.y-122,'−'+d,'#ff6971');burst(p.x,p.y-66,'#ff5335')
  if(!p.hp){mode='lost';syncSound()}
}
function gainEnergy(hard){
  if(field||hero.energy===100)return
  hero.energy=min(100,hero.energy+(hard?10:5))
  if(hero.energy===100){
    sfx('spark')
    label(hero.x,hero.y-184,'力场就绪！',yellow)
  }
}
function strike(a){
  if(boss)return hitBoss(a)
  const p=hero
  for(const e of enemies){
    const d=(e.x-p.x)*p.dir
    if(a.hit.has(e)||d>a.range||d<-(a.area?a.range:32)||e.y<p.y-161||e.y-e.h>p.y+8)continue
    a.hit.add(e)
    e.hp-=a.damage;e.flash=.12
    const hard=a.damage>=22
    if(a.hit.size===1)sfx(hard?'heavy':'hit',1+p.combo*.045)
    const dir=sign(e.x-p.x)
    e.push=dir*(hard?250:69)
    if(a.lift)e.vy=-a.lift*(e.type===4?.4:1)
    if(!e.prep||e.type<2||hard&&e.type!==4){
      e.prep=0;e.stun=hard?.27:.105
    }
    gainEnergy(hard)
    shake=hard?7:3;freeze=hard?.055:.022
    burst(e.x-dir*18,e.y-e.h*.56,hard?yellow:'#fff',hard?65:38)
    label(e.x+Math.random()*36-18,e.y-e.h-26,String(a.damage),hard?yellow:'#fff',hard?38:27)
    if(a.type==='hit'&&a.damage===25)label(e.x+dir*60,e.y-87,'砰！','#ffac38',51)
    if(e.hp<=0){
      kills++;burst(e.x,e.y-56,'#ff7359',86)
      if(e.type===2||e.type===4)fruit.push({x:e.x,y:e.floor-49,t:0})
      if(e.type===3)label(e.x,e.y-157,'鼓舞解除！','#81ffd9')
    }
  }
  enemies=enemies.filter(e=>e.hp>0)
  if(!enemies.length&&!cleared){
    cleared=true;shots=[]
    label(p.x,p.y-190,'清场！','#75ffcf',36)
  }
}
function enemyTick(dt){
  const p=hero,road=roads[stage]
  const flag=enemies.find(e=>e.type===3)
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
        if(e.type===1){
          const angle=Math.atan2(p.y-61-(e.y-50),dx)
          shots.push({x:e.x,y:e.y-50,vx:cos(angle)*375,vy:sin(angle)*375,d})
        }else{
          if(e.type===4)e.x=clamp(e.x+e.dir*min(dist,148),road[0]+50,road[1]-50)
          const range=e.type===4?115:e.reach
          if((p.x-e.x)*e.dir>=-32&&abs(p.x-e.x)<range&&p.y>e.y-(e.type===2?64:110)&&p.y<e.y+106)damage(d,e.dir)
          if(e.type===2){shake=6;burst(e.x+e.dir*100,e.y-9,'#ff8b35',72)}
        }
      }
    }else if(e.type!==3&&!e.stun&&!e.swing){
      e.dir=sign(dx)
      if(dist<e.reach-9&&e.delay<=0)e.prep=e.wind
      else if(dist>e.reach*.66)e.x+=e.speed*e.dir*dt
    }
    const pad=e.type===1?68:44
    e.x=clamp(e.x,road[0]+pad,road[1]-pad)
    if(e.type===1)e.x=clamp(e.x,road[3].at(-1)[0]+42,road[3].at(-1)[0]+road[3].at(-1)[2]-42)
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
  else{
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
  const [a,b,y]=roads[stage]
  p.x=clamp(p.x,boss?arenaLeft+45:a+32,cleared?5550:b-44)
  p.vy+=1860*dt;p.y+=p.vy*dt;p.ground=false
  for(const [x,top,w] of floors){
    if(boss&&top!==arenaY)continue
    if(p.x>=x-6&&p.x<=x+w+6&&prevY<=top&&p.y>=top&&p.vy>=0){
      p.y=top;p.vy=0;p.ground=true;p.jumps=0
    }
  }
  if(p.y<106){p.y=106;p.vy=max(0,p.vy)}
  if(p.y>800){
    damage(12,1,true);teeth=null
    p.x=b-136;p.y=y;p.stun=0;p.vy=0;p.ground=true;p.jumps=0
  }
  if(cleared){
    if(stage===3&&p.x>=5350)startBoss()
    else if(stage<3&&p.ground&&p.x>=roads[stage+1][0])enter(stage+1)
  }
  p.haste=max(0,p.haste-dt)
  for(const f of fruit){
    if(!f.used&&abs(f.x-p.x)<56&&abs(f.y-p.y+63)<85){
      f.used=true
      sfx('pop',1.25)
      if(f.t)p.haste=6
      else p.hp=min(100,p.hp+25)
      label(p.x,p.y-146,f.t?'加速！':'生命 +25','#87ffb0')
    }
  }
  if(boss){
    tickBoss(dt*(field&&boss.phase!=='reveal'&&boss.phase!=='defeated'?.2:1))
    return
  }
  enemyTick(dt*(field?.2:1))
  cam+=(clamp(p.x-450,0,4270)-cam)*(1-Math.exp(-dt*8))
}
