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
  if(sword())return bladeInput('jab')
  const n=p.chain>0?p.combo:0
  p.combo=(n+1)%5;p.chain=.62
  action('hit',[8,9,10,9,10][n],n===4?.32:.19,n===4?46:22,n===4?155:122,kit.jab.damage[n],n===4?280:0)
}
function finishCharge(punch){
  if(sword()){blade.release();syncBlade();return}
  const p=hero,q=p.charge
  p.charge=0;p.cd.kick=cooldown.kick
  const spec=punch?kit.scroll.blast:kit.scroll.kick
  const damage=spec.base+Math.round(q*spec.bonus)
  if(punch){
    p.cd.punch=cooldown.punch
    action('blast',13,.34,62,spec.range+q*spec.extra,damage,400,true)
    p.act.charged=true
    label(p.x,p.y-150,'蓄力冲击拳！',yellow)
  }else{
    action('kick',12,.34,spec.travel+spec.extra*q,123,damage,310)
    p.act.charged=q>=.35
  }
}
function press(k){
  if(mode!=='play')return
  const p=hero
  if(k==='field'&&(field||p.energy<100))return
  started=true
  if(side.feed?.(k))return
  if(sword())return bladeInput(({attack:'jab',back:'lasso'})[k]||k)
  if(k==='back'&&teeth){
    p.x=teeth.x;p.y=teeth.y;p.dir=teeth.dir;p.stun=0;p.inv=.45
    p.charge=0;p.vy=-440;p.ground=false;teeth=null
    action('upper',...kit.scroll.tooth);label(p.x,p.y-140,'回牙！',yellow)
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
    field=kit.ultimate.duration;shake=8;label(p.x,p.y-235,'动漫力场！',yellow,37)
    return
  }
  if(k==='kick'&&p.act?.type==='punch'&&!p.cd.kick){
    p.cd.kick=cooldown.kick;p.vy=230
    action('air',...kit.scroll.air);label(p.x,p.y-130,'凌空飞踢',yellow)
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
    p.vy=-515;p.ground=false;p.jumps=max(1,p.jumps)
    action('punch',...kit.scroll.punch)
  }
  if(k==='kick'&&!p.cd.kick&&p.ground)p.charge=.001
  if(k==='step'&&p.steps>0){
    if(walk())p.dir=walk()
    p.steps--;p.cd.step=cooldown.step;p.inv=.25
    action('step',...kit.scroll.step)
  }
}
function damage(d,dir,fall=false,source=null){
  const p=hero
  if(debug?.invincible||!fall&&(p.inv>0||mode!=='play'))return false
  sfx('hit',.68)
  if(!fall&&kit.counter==='tooth')teeth={x:p.x,y:p.y,dir:-dir,life:2}
  if(sword()&&!fall)d=blade.defend(d)
  p.hp=max(0,p.hp-d);p.inv=1.12;p.stun=.24;p.knock=dir*420
  p.vy=-230;p.ground=false;p.act=null;p.charge=p.chain=0
  if(sword()){
    blade.move=blade.charge=null
    blade.chain=0
    if(blade.provoke(fall?null:source))label(p.x,p.y-172,'发怒！F 捆绑',yellow)
  }
  shake=8;label(p.x,p.y-122,'−'+d,'#ff6971');burst(p.x,p.y-66,'#ff5335')
  if(!p.hp){mode='lost';syncSound()}
  return true
}
function connect(a,target){
  const before=hero.energy
  if(a.skill){
    if(a.type==='dragon'&&(target.x-hero.x)*a.skill.dir<0)return false
    if(a.target&&target!==a.target)return false
    if(!blade.connect(a.skill,target))return false
    a.damage=a.skill.attack.damage
  }else if(!Combat.hit(hero,a,target,field))return false
  if(before<100&&hero.energy===100){
    sfx('spark')
    label(hero.x,hero.y-184,sword()?kit.ultimate.name:'力场就绪！',yellow)
  }
  return true
}
function defeated(){
  if(Combat.reward(hero,++kills))label(hero.x,hero.y-198,'升级！Lv.'+hero.level,mint)
}

// Adapt the arena's upward z axis to scrolling y. Targets retain their identity
// across projectiles, multi-hit thrusts and boss health bars.
const sword=()=>kit.style==='blade'
let blade
function resetSkills(){
  if(!sword())return
  const p=hero
  const me={dx:0,
    get z(){return side.floor()-p.y},set z(v){p.y=side.floor()-v},
    get vz(){return -p.vy},set vz(v){p.vy=-v;if(v)p.ground=false},
    get immune(){return p.inv},set immune(v){p.inv=v}
  }
  for(const k of ['x','dir','stun','jumps'])Object.defineProperty(me,k,{get:()=>p[k],set:v=>p[k]=v})
  const targets=()=>boss?[boss,...(side.adds?.()||[])]:enemies
  const level={player:p,attack:damage=>({damage,hit:new Set()}),ultimate:()=>Combat.ultimate(p),
    hit:(a,e,blocked)=>Combat.hit(p,a,e,field||blocked)}
  const contact=a=>strike(sideAction(a))
  blade=Skills.realtime({
    level,me,axis:walk,held:k=>held.has(k==='jab'?'attack':k),
    get foes(){return targets()},get boss(){return boss},
    eligible:e=>e!==boss||(!side.air()&&!['reveal','defeated'].includes(e.phase)),
    alive:()=>targets().filter(e=>e.hp>0),floor:0,width:side.width,
    jumpSpeed:850,walkSpeed:()=>p.haste?460:365,
    lift(){},contact,hit:(e,a)=>contact(a),
    stagger(e,t){e.prep=e.push=e.vy=0;e.stun=t},
    pull(e,u){
      if(e===boss)return
      e.y+=(p.y-e.y)*u
      if(u===1&&e.floor!==undefined)e.floor=side.floor()
    },
    colors:{mint,gold:yellow,cream:white},
    events:{
      phase(event,a){
        if(event==='start'&&a.type==='dragon')label(p.x,p.y-175,kit.ultimate.name,yellow,36)
      },
      pop:(x,y,t,col)=>label(x,p.y-166,t,col),
      sound:hz=>sfx(hz>600?'swing':'dash',1.2),
      quake:n=>shake=max(shake,n),
      ripple:(x,y,col,r)=>burst(x,p.y-46,col,r),
      burst:(x,y,col)=>burst(x,p.y-75,col,66),
      effect:(kind,x,y,col,t,data)=>burst(x+(data.dir||0)*90,p.y-76,col,data.radius||40)
    }
  })
  syncBlade()
}
function sideAction(a){
  const pose={thrust:11,draw:a.cut?12:8,dragon:a.landed?12:3,flash:a.released?13:8,lasso:11}
  return {skill:a,type:a.type,pose:a.pose??pose[a.type],time:a.life,left:a.life-a.t,
    range:a.type==='lasso'?Infinity:a.reach,area:a.type==='draw'||a.type==='lasso',
    target:a.target,charged:a.type==='draw'&&a.power>=.35,damage:a.attack?.damage||0,hit:a.attack?.hit}
}
function syncBlade(){
  hero.act=blade.move?sideAction(blade.move):null
  hero.charge=blade.charge?max(.001,blade.charge.time/blade.charge.duration):0
  hero.edge=Number(blade.chargedSword)
  hero.steps=blade.steps
  hero.combo=blade.combo
  hero.move=blade.running
}
function bladeInput(key){
  if(key==='jump'&&hero.y<=162)return
  blade.press(key)
  syncBlade()
}
function stepBlade(dt){
  if(hero.stun)hero.x+=hero.knock*dt
  blade.tick(dt)
  syncBlade()
  if(hero.act?.type==='flash'&&clock-(ghosts.at(-1)?.t||0)>.032)
    ghosts.push({x:hero.x,y:hero.y,t:clock,pose:hero.act.pose,dir:hero.dir})
}
function cancelCharge(){
  if(sword()&&blade)blade.charge=null
  if(hero)hero.charge=0
}
function stunSurvivor(a,e){
  if(a.type!=='dragon'||e.hp<=0)return
  e.prep=e.push=e.vy=0
  e.stun=kit.ultimate.stun
}
function bladeStatus(){
  if(!sword())return
  const s=blade.sword
  const hint=blade.anger?'F 牛仔捆绑':s.ou?'U 回身追刺':s.ui?'I 借势拔刀':hero.charge?'O 穿身斩':hero.edge?'剑心 +6':''
  if(hint)text(hint,190,159,20,yellow,5)
  if(s.boost)text('攻防 +30% '+s.boost.toFixed(1)+'s',190,183,20,mint,5)
}

function drawBladeTrail(p,a){
  if(!a?.skill)return
  const m=a.skill
  c.save()
  c.strokeStyle=m.type==='lasso'?yellow:mint
  c.lineWidth=5
  c.beginPath()
  if(m.type==='lasso'){
    c.moveTo(p.x,p.y-82)
    c.quadraticCurveTo((p.x+m.target.x)/2,p.y-155,m.target.x,m.target.y-60)
  }else if(m.type==='dragon'){
    c.moveTo(p.x,p.y-114)
    c.lineTo(p.x+p.dir*m.reach*(m.landed?1:.25),p.y-(m.landed?12:202))
  }else if(m.type==='thrust'&&m.index){
    c.moveTo(p.x,p.y-75)
    c.lineTo(p.x+p.dir*m.reach,p.y-70-12*(m.index%2))
  }
  c.stroke()
  c.restore()
}
function stepSkills(dt){
  const p=hero
  if(sword())return stepBlade(dt)
  if(teeth&&(teeth.life-=dt)<=0)teeth=null
  for(const k in p.cd)p.cd[k]=max(0,p.cd[k]-dt)
  if(!p.cd.step)p.steps=2
  p.stun=max(0,p.stun-dt);p.inv=max(0,p.inv-dt);p.chain-=dt
  const dir=walk(),speed=field?2:1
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
}
