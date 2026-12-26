// Runs inside a level. Shared settlement for arena, scrolling and turn-based adapters.
const fighter=Adventure.roster[run.hero]
const kit=fighter.skills
const Combat=(()=>{
  function player(){
    return {hp:run.hp,energy:debug?.energy||0,cd:{punch:0,kick:0,step:0},...Adventure.stats(run)}
  }
  // Round once, after skill bonuses, growth and boss defense. Products of
  // decimal multipliers can land a few floating-point steps below a half.
  function damage(base,attack,defense=0){
    const value=base*attack*(1-defense)
    const half=Math.floor(value)+.5
    return Math.round(Math.abs(value-half)<=4*Number.EPSILON*value?half:value)
  }
  function hit(p,action,target,ultimate){
    if(target.hp<=0||action.hit.has(target))return false
    action.hit.add(target)
    const hard=action.damage>=22
    if(!ultimate)p.energy=Math.min(100,p.energy+(hard?kit.heavyEnergy:5))
    return true
  }
  function reward(p,kills){
    const before=p.maxHp
    Object.assign(p,Adventure.stats(run,kills))
    p.hp=Math.min(p.maxHp,p.hp+p.maxHp-before+kit.heal)
    return p.maxHp>before
  }
  function ultimate(p){
    if(p.energy!==kit.ultimate.cost)return false
    if(!debug?.infinite)p.energy=0
    return true
  }
  function cooldown(p){
    return {punch:kit.punch.cd*p.cooldown,kick:kit.kick.cd*p.cooldown,step:kit.step.cd*p.cooldown}
  }
  return {player,damage,hit,reward,ultimate,cooldown}
})()
