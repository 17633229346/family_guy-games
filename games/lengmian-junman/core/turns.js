// One accepted action advances cooldowns once. Resolve a blade move at its
// authored contact phases, without a frame loop or a wall clock.
function turnSkills(level){
  const p=level.player,cd=Combat.cooldown(p),blade=kit.style==='blade'
  const me={x:300,z:0,dir:1,jumps:0,stun:0,immune:0}
  let target,back=false,field=0,stun=0,guard=false,casting=false
  const events=[],emit=kind=>(...args)=>events.push({kind,args})
  const hit=(e,a)=>runtime.connect(a,e)
  const runtime=blade&&Skills.realtime({
    turnBased:true,level,me,floor:0,width:1280,axis:()=>0,held:()=>false,lift(){},stagger(){},
    get foes(){return target?[target]:[]},alive:()=>[target],hit,contact:a=>hit(target,a),
    colors:{},events:Object.fromEntries(['phase','pop','burst','effect','sound','ripple','quake'].map(k=>[k,emit(k)]))
  })
  const moves={j:['jab',kit.jab.name],u:['punch',kit.punch.name],i:['kick',kit.kick.name],
    o:['step',kit.step.name],k:['field',blade?kit.ultimate.name:'力场']}
  if(kit.counter)moves.f=[kit.counter,blade?kit.lasso.name:kit.trait]
  function enabled(key){
    if(!moves[key])return false
    const [slot]=moves[key]
    if(key==='k')return p.energy===kit.ultimate.cost&&!field&&(!blade||!runtime.sword.boost)
    if(key==='f')return blade?!!runtime.anger&&target.hp>0:back
    if(key==='o'&&blade)return runtime.steps>0
    return !p.cd[slot]
  }
  function act(key,enemy){
    if(!enabled(key)||enemy.hp<=0)return false
    target=enemy
    events.length=0
    guard=key==='o'
    casting=key==='k'
    const [slot]=moves[key]
    if(!blade&&key==='k'){
      if(level.ultimate())field=kit.ultimate.turns
      return false
    }
    for(const id in p.cd)p.cd[id]=Math.max(0,p.cd[id]-1)
    if(blade){
      Object.assign(me,{x:300,z:0,dir:1})
      Object.assign(enemy,{x:380,z:0})
      runtime.turn(slot)
      if(key==='k'&&enemy.hp>0)stun=Math.ceil(kit.ultimate.stun)
    }else{
      if(cd[slot])p.cd[slot]=Math.ceil(cd[slot])
      if(key==='f')back=false
      level.hit(level.attack(kit.turn[slot]),enemy,field>0)
    }
    return true
  }
  function finish(retaliate,damage){
    if(retaliate&&!guard&&!field&&!stun&&!debug?.invincible){
      p.hp-=blade?runtime.defend(damage):damage
      if(blade)runtime.provoke(target)
      else back=kit.counter==='tooth'
    }
    field=Math.max(0,field-1)
    stun=target.hp>0?Math.max(0,stun-1):0
    if(blade&&!casting&&runtime.sword.boost)runtime.sword.boost--
    if(blade&&!target.hp)runtime.clearLinks()
  }
  return {moves,enabled,act,finish,events,get field(){return field},get boost(){return blade&&runtime.sword.boost}}
}
