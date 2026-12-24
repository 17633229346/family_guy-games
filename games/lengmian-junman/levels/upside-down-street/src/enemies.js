const species=[
// name, health, height, attack reach, damage, windup, speed, recovery
  ['拳套兵',54,103,101,9,.5,116,1.1],
  ['墨炮手',43,97,760,8,.83,0,2],
  ['重锤精英',132,154,192,18,.9,88,1.55],
  ['摇旗手',48,122,0,0,0,0,0],
  ['怪物队长',216,164,247,16,.67,134,1.27],
  ['菜篮喽啰',58,108,108,9,.48,128,1.05],
  ['弹弓菜贩',46,100,760,8,.8,0,1.9],
  ['萝卜旗手',50,124,0,0,0,0,0],
  ['铁锅厨子',148,150,188,17,.86,84,1.5],
  ['笼车看守',228,168,236,16,.92,120,1.35]
]

// A chapter spans every district before its boss. Always scale from the base stats.
const healthPercent=[100,120,145,175,210,250]
function enemyStats(type,chapter){
  const [name,base,h,reach,attack,wind,speed,rest]=species[type]
  const hp=Math.round(base*healthPercent[chapter-1]/100)
  const power=attack?attack+chapter-1:0
  return {name,hp,max:hp,h,reach,power,wind,speed,rest}
}
