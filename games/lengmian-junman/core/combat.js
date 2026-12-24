// Runs inside a level. Geometry and attack timing belong to the local engine.
const fighter=Adventure.roster[run.hero]
const Combat=(()=>{
  function player(){
    return {hp:run.hp,energy:debug?.energy||0,cd:{punch:0,kick:0,step:0},...Adventure.stats(run)}
  }
  function hit(p,action,target,ultimate){
    if(target.hp<=0||action.hit.has(target))return false
    action.hit.add(target)
    const hard=action.damage>=22
    if(!ultimate)p.energy=Math.min(100,p.energy+(hard?(run.hero==='xiao-cheng-xu'?15:10):5))
    return true
  }
  function reward(p,kills){
    const before=p.maxHp
    Object.assign(p,Adventure.stats(run,kills))
    p.hp=Math.min(p.maxHp,p.hp+p.maxHp-before+(run.hero==='qiao-bu-re'?4:0))
    return p.maxHp>before
  }
  function ultimate(p){
    if(p.energy!==100)return false
    if(!debug?.infinite)p.energy=0
    return true
  }
  function cooldown(p){
    return {punch:2.8*p.cooldown,kick:3.8*p.cooldown,step:3.2*p.cooldown}
  }
  return {player,hit,reward,ultimate,cooldown}
})()
