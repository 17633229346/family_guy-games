// Shared by the host and each sandbox. Only the host writes checkpoints.
function createAdventure(roster){
  const upgrades={power:'强攻 · 伤害 +15%',life:'体魄 · 生命上限 +25',focus:'专注 · 主动技能冷却缩短'}
  function stats(run,kills=0){
    const level=1+Math.floor((run.xp+kills*10)/40)
    const count=id=>run.boons.filter(x=>x===id).length
    return {level,maxHp:100+(level-1)*5+25*count('life'),
      attack:(100+(level-1)*4+count('power')*15)/100,cooldown:.88**count('focus')}
  }
  function begin(hero,stage){
    if(!Object.hasOwn(roster,hero))throw Error('未知角色')
    return {hero,stage,xp:0,hp:100,boons:[],completed:[],pending:false,done:false}
  }
  function clear(run,report,limit){
    if(run.pending||run.done||run.completed.includes(run.stage)||
      !Number.isSafeInteger(report?.kills)||report.kills<0||report.kills>limit||
      !Number.isInteger(report.hp)||report.hp<1||report.hp>stats(run,report.kills).maxHp)return null
    return {...run,hp:report.hp,xp:run.xp+report.kills*10,pending:true}
  }
  function resume(run,list){
    // Legacy saves recorded one boon per completed stage, but no ID history.
    if(!run.completed){
      const others=list.map(l=>l.id).filter(id=>id!==run.stage)
      const completed=others.slice(0,Math.max(0,run.boons.length-Number(run.done)))
      if(run.done)completed.push(run.stage)
      run={...run,completed}
    }
    if(!run.done)return run
    const next=list.find(l=>!run.completed.includes(l.id))
    return next?{...run,stage:next.id,done:false}:run
  }
  function choose(run,id,list){
    if(!run.pending||run.completed.includes(run.stage)||!Object.hasOwn(upgrades,id))return null
    const out={...run,done:true,pending:false,boons:[...run.boons,id],completed:[...run.completed,run.stage]}
    out.hp=Math.min(stats(out).maxHp,run.hp+25+(id==='life'?25:0))
    return resume(out,list)
  }
  function valid(run,list){
    return run&&Object.hasOwn(roster,run.hero)&&list.some(l=>l.id===run.stage)&&
      Number.isSafeInteger(run.xp)&&run.xp>=0&&Array.isArray(run.boons)&&run.boons.every(b=>Object.hasOwn(upgrades,b))&&
      Number.isInteger(run.hp)&&run.hp>0&&run.hp<=stats(run).maxHp&&
      typeof run.done==='boolean'&&typeof run.pending==='boolean'&&!(run.pending&&run.done)&&
      (run.completed===undefined||Array.isArray(run.completed)&&run.completed.every(id=>typeof id==='string')&&
        new Set(run.completed).size===run.completed.length&&run.completed.includes(run.stage)===run.done)
  }
  return {roster,upgrades,stats,begin,clear,choose,valid,resume}
}
const Adventure=createAdventure(/* roster */)
