const species=[
// name, health, height, attack reach, damage, windup, speed, recovery
  ['拳套兵',54,103,101,9,.5,116,1.1],
  ['墨炮手',43,97,760,8,.83,0,2],
  ['重锤精英',132,154,192,18,.9,88,1.55],
  ['摇旗手',48,122,0,0,0,0,0],
  ['怪物队长',216,164,247,16,.67,134,1.27]
]

// A chapter spans every district before its boss. Always scale from the base stats.
const healthPercent=[100,120,145,175,210,250]
function enemyStats(type,chapter){
  const [name,base,h,reach,attack,wind,speed,rest]=species[type]
  const hp=Math.round(base*healthPercent[chapter-1]/100)
  const power=attack?attack+chapter-1:0
  return {name,hp,max:hp,h,reach,power,wind,speed,rest}
}
