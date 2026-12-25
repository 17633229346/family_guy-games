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
    action('step',13,.21,252,112,22,0,true)
    if(sword())p.edge=1
  }
}
function damage(d,dir,fall=false){
  const p=hero
  if(debug?.invincible||!fall&&(p.inv>0||mode!=='play'))return
  sfx('hit',.68)
  if(!fall&&run.hero==='lengmian-junman')teeth={x:p.x,y:p.y,dir:-dir,life:2}
  p.hp=max(0,p.hp-d);p.inv=1.12;p.stun=.24;p.knock=dir*420
  p.vy=-230;p.ground=false;p.act=null;p.charge=p.chain=0
  shake=8;label(p.x,p.y-122,'−'+d,'#ff6971');burst(p.x,p.y-66,'#ff5335')
  if(!p.hp){mode='lost';syncSound()}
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
