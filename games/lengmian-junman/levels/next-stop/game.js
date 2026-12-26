// 热量城 · 夜市码头
const W=1280, H=720, floor=514
const canvas=document.createElement('canvas')
canvas.width=W
canvas.height=H
canvas.setAttribute('aria-label','热量城。A D 移动，空格跳跃，J 连击，U I O 技能，K 大招，P 暂停查看招式。')
const ctx=canvas.getContext('2d')
level.root.replaceChildren(canvas)
const style=document.createElement('style')
style.textContent='body{overflow:hidden;background:#090f24;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}'+
  '#game{padding:0}canvas{position:fixed;left:50%;top:50%;width:min(100vw,177.77778dvh);transform:translate(-50%,-50%);touch-action:none}'+
  '@media(orientation:portrait){canvas{width:min(100dvh,177.77778vw);transform:translate(-50%,-50%) rotate(90deg)}}'
document.head.append(style)

const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
const rand=(a,b)=>a+Math.random()*(b-a)
const sign=n=>n<0?-1:1
const {player:p,character,run:{hero}}=level
const knight=hero==='maigei', counter=hero==='lengmian-junman'
const fieldDuration=hero==='lengmian-junman'?4:6
const face=({maigei:'maigei','lengmian-junman':'hero','qiao-bu-re':'qiao','xiao-cheng-xu':'xiao'})[hero]
const art={}
function loadArt(id){
  const img=art[id]=new Image()
  img.src=level.assets[id+'.webp']
  return img.decode()
}

const ink='#0c1025', cream='#fff6df', gold='#ffdb58', mint='#63f7cc', red='#ff5758', pink='#ff87bb'
const tea={color:'#ffc479',wind:.95,speed:420,cd:3.25,damage:5,slow:.30,duration:2}
let sticky=0,walkPenalty=0
const food={
  boba:{name:'珍珠奶茶',hp:68,h:153,speed:96,range:565,color:tea.color},
  chicken:{name:'拳击鸡腿',hp:82,h:138,speed:128,range:103,color:gold,
    frames:[[80,4,340,510],[6,520,494,488]]},
  soda:{name:'续杯汽水',hp:68,h:134,speed:108,range:466,color:mint,
    frames:[[589,10,355,507],[518,602,497,406]]},
  donut:{name:'爆浆甜甜圈',hp:74,h:113,speed:124,range:432,color:pink,
    frames:[[1046,65,437,446],[1079,593,403,412]]},
  snail:{name:'螺蛳粉',hp:335,h:192,speed:112,range:458,color:'#a6ffe0',elite:true,
    frames:[[44,24,535,575],[0,678,633,521]]},
  pot:{name:'火锅超人',hp:415,h:204,speed:134,range:469,color:gold,elite:true,
    frames:[[4,10,519,604],[530,42,720,574]]},
  stew:{name:'冒菜',hp:385,h:197,speed:110,range:605,color:'#ffab66',elite:true,
    frames:[[625,20,591,580],[636,642,605,580]]}
}
const waves=[
  {tip:'奶茶命中会减速，等珍珠飞近再跳起或闪避',group:[['boba',728],['chicken',1025]]},
  {tip:'打断汽水回血，甜甜圈倒下时躲开爆炸',group:[['donut',525],['chicken',779],['soda',1050]]},
  {tip:'跳过螺蛳粉的米粉鞭，趁它收招时反打',group:[['snail',601],['donut',965]]},
  {tip:'躲开冒菜的落点，再跳过两侧的辣浪',group:[['donut',484],['stew',742],['soda',1085]]}
]
const totalFoes=waves.reduce((n,w)=>n+w.group.length,0)
let wave=0, foes=[], shots=[], hazards=[], effects=[], elapsed=0, time=0, scene=0
let ready=false, started=false, paused=false, ended=false, between=0, oilIn=0
let field=0, shake=0, flash=0, stop=0, tooth=null, chargedSword=false
let anger=null
if(knight)p.cd.lasso=0
let move=null, charge=null, combo=0, chain=0, steps=2, running=false, muted=false, audio
const me={x:208,z:0,vz:0,dx:0,dir:1,stun:0,immune:0,jumps:0}
const bindings={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'jump',
  KeyJ:'jab',KeyU:'punch',KeyI:'kick',KeyO:'step',KeyF:knight?'lasso':'tooth',KeyK:'field',Escape:'pause',KeyP:'pause',KeyM:'mute',KeyL:'exit'}
const inputs=new Map()
const held=name=>[...inputs.values()].includes(name)
const axis=()=>Number(held('right'))-Number(held('left'))
const alive=()=>foes.filter(e=>e.hp>0)

function createFoe(kind,x,i){
  return {
    ...food[kind],kind,x,max:food[kind].hp,dir:-1,dx:0,z:0,vz:0,blink:0,
    state:'walk',left:0,cd:food[kind].elite ? .32 : .45+i*.35,healCD:0,phase:i*2,previous:''
  }
}
const slash={name:'侬撒宁啊！',damage:145,reach:400,stun:1.5,boost:.30,rise:.11,peak:.45,impact:.71,end:.93}
// 麦给专属卡池。每组按普通、黄金、棱彩各五张排列，数字为通关解锁关数。
const swordCards={
  '普攻':[
    ['open',3,'先声夺人','普攻第一剑伤害提高 12%。'],
    ['longJ',1,'一寸长','三段普攻的攻击距离增加 18。'],
    ['chain',1,'慢慢来','衔接下一剑的时间延长 0.35 秒。'],
    ['second',1,'双保险','普攻第二剑伤害提高 12%。'],
    ['hop',1,'踏前一步','普攻前两剑各多向前踏 12 距离。'],
    ['closeJ',2,'贴身护卫','距离不超过 95 时，普攻伤害提高 10%。'],
    ['finish',1,'收剑入鞘','第三剑伤害提高 15%。'],
    ['highJ',2,'登高一剑','空中普攻距离增加 30，伤害提高 12%。'],
    ['jReach',1,'长袖善舞','第三剑攻击距离增加 44。'],
    ['jStep',1,'剑尖点地','第三剑命中返还一闪 0.22 秒冷却。'],
    ['swiftJ',5,'急板三拍','普攻前两剑的动作时间缩短 12%。'],
    ['backJ',4,'背后有眼','第三剑同时斩中身后 128 范围内的敌人。'],
    ['lastJ',4,'最后通牒','对生命低于 30% 的目标，普攻伤害提高 18%。'],
    ['jKill',4,'见好就收','第三剑击败敌人回复 4 点生命，每剑限一次。'],
    ['jElite',2,'以小博大','第三剑对精英和首领的伤害提高 22%。']
  ],
  '剑心':[
    ['edge',1,'开刃','剑心额外伤害从 6 提至 8。'],
    ['edgeJ',1,'剑气外放','带剑心的普攻距离增加 32。'],
    ['edgeU',1,'针尖麦芒','带剑心的第一刺伤害提高 16%。'],
    ['edgeI',2,'月晕','带剑心的拔刀斩半径增加 28。'],
    ['edgeFoot',1,'轻装','持有剑心时地面移动速度提高 8%。'],
    ['edgeBack',3,'以战养战','消耗剑心返还一闪 0.32 秒冷却。'],
    ['edgeCast',1,'心无旁骛','持有剑心时，拔刀斩蓄满时间缩短 16%。'],
    ['edgeCut',1,'心斩','带剑心的拔刀斩伤害提高 12%。'],
    ['edgeSpear',1,'心无杂念','带剑心起手的连刺全程距离增加 42。'],
    ['edgeBoss',1,'直面强敌','带剑心的一击对精英和首领多造成 4 点伤害。'],
    ['edgeStart',3,'枕戈待旦','每波开始时自动获得剑心。'],
    ['edgeHeal',1,'护心镜','消耗剑心回复 3 点生命，每次消耗限一次。'],
    ['edgeTide',1,'心如止水','持有剑心时，受到的伤害降低 15%。'],
    ['edgeCdr',1,'双向磨刀','消耗剑心时，连刺和拔刀斩各返还 0.35 秒冷却。'],
    ['edgeDragon',2,'龙眼','带剑心的大招伤害提高 12%。']
  ],
  '连刺':[
    ['uReach',1,'探路','连刺攻击距离增加 24。'],
    ['uOpener',1,'先手针','第一刺多造成 2 点伤害。'],
    ['uFast',1,'快递加急','连刺每两刺之间的间隔缩短 0.012 秒。'],
    ['uCdr',1,'紧凑阵形','连刺冷却缩短 0.2 秒。'],
    ['uFoot',2,'进击步法','连刺全程额外前进 36 距离。'],
    ['uEnd',1,'一锤定音','末刺伤害提高 25%。'],
    ['uClose',1,'短兵相接','距离不超过 100 时，连刺伤害提高 12%。'],
    ['uGuard',2,'迎刃而上','连刺动作期间受到的伤害降低 25%。'],
    ['uI',2,'针线活','末刺命中返还拔刀斩 0.42 秒冷却。'],
    ['uElite',2,'专破硬壳','连刺对精英和首领的伤害提高 12%。'],
    ['uFan',2,'回马枪','末刺也会刺中身后 150 范围的敌人。'],
    ['uFar',4,'隔桌取菜','距离超过 138 时，连刺伤害提高 22%。'],
    ['uCount',2,'第五封信','末刺前多刺一次，额外一刺伤害为 6。'],
    ['uMark',4,'只此一家','前三刺全中同一个敌人时，末刺对它多造成 8 点伤害。'],
    ['uHeal',2,'针灸','末刺击败敌人回复 5 点生命，每轮限一次。']
  ],
  '拔刀斩':[
    ['iReach',1,'月满西楼','拔刀斩半径增加 22。'],
    ['iQuick',1,'当机立断','蓄力不足一半时，拔刀斩伤害提高 12%。'],
    ['iCast',1,'削短刀鞘','拔刀斩蓄满时间缩短 10%。'],
    ['iCdr',1,'收刀有方','拔刀斩冷却缩短 0.25 秒。'],
    ['iStart',1,'起手生风','拔刀斩起手自带 8% 蓄力。'],
    ['iGuard',3,'沉肩','蓄力期间受到的伤害降低 25%。'],
    ['iFull',2,'月盈','满蓄力拔刀斩伤害提高 12%。'],
    ['iWalk',1,'步月','蓄力时可用方向键以 90 的速度移动。'],
    ['iRing',2,'外环锋刃','距离超过 160 时，拔刀斩伤害提高 18%。'],
    ['iMiss',1,'空山回响','拔刀斩落空返还 1.2 秒冷却。'],
    ['iBrace',4,'定海针','蓄力时第一次普通受击保留蓄力，仍会损失生命。'],
    ['iBack',5,'回身月','拔刀斩对背后的敌人伤害提高 24%。'],
    ['iGroup',4,'团圆饭','拔刀斩同时命中至少两人时返还 1 秒冷却。'],
    ['iWide',3,'大圆满','满蓄力时，拔刀斩半径额外增加 62。'],
    ['iFinish',4,'残月','拔刀斩对生命低于 35% 的目标伤害提高 22%。']
  ],
  '一闪':[
    ['oReach',2,'远行','一闪突进距离增加 38。'],
    ['oWind',1,'先拔为快','一闪起势缩短 0.045 秒。'],
    ['oCdr',1,'脚步轻快','一闪每段恢复时间缩短 0.2 秒。'],
    ['oEdge',1,'刃尖','一闪的剑尖判定向前延长 24。'],
    ['oDmg',1,'破风','一闪伤害提高 10%。'],
    ['oArmor',3,'架刀格挡','一闪拔刀架势期间受到的伤害降低 35%。'],
    ['oSafe',2,'过隙','一闪突进后的闪避保护延长 0.09 秒。'],
    ['oLast',3,'孤注一掷','用掉最后一段一闪时，该段伤害提高 20%。'],
    ['oElite',1,'越过高墙','一闪对精英和首领的伤害提高 18%。'],
    ['oU',1,'递剑','一闪命中返还连刺 0.4 秒冷却。'],
    ['oGroup',4,'一线穿珠','一闪命中至少两人时返还 0.85 秒恢复时间。'],
    ['oKill',2,'脱身','一闪击败敌人返还 1 秒恢复时间，每闪限一次。'],
    ['oDouble',5,'二度闪光','两秒内第二次一闪伤害提高 25%。'],
    ['oFast',3,'瞬步','一闪突进耗时缩短 28%，距离不变。'],
    ['oHeal',1,'穿针引线','一闪命中两个不同目标时，回复 4 点生命。']
  ],
  [slash.name]:[
    ['kReach',3,'龙须','大招向前延长 38 距离。'],
    ['kNear',1,'龙爪','落点前方 135 范围内，大招伤害提高 8%。'],
    ['kFar',1,'龙尾','距离超过 215 时，大招伤害提高 10%。'],
    ['kJump',1,'跃龙门','起跳时向前最多多跃进 45 距离。'],
    ['kTime',1,'余辉','大招的攻防增益延长 0.4 秒。'],
    ['kDrill',3,'青鳞连刺','大招增益期间，连刺的攻击距离增加 56。'],
    ['kDraw',1,'月下拔刀','大招增益期间，拔刀斩的蓄满时间缩短 25%。'],
    ['kJab',3,'斩浪','大招增益期间，普攻距离增加 42。'],
    ['kStep',1,'腾云','大招落地后返还一闪 0.75 秒恢复时间。'],
    ['kElite',2,'逆鳞','大招对精英和首领伤害提高 12%。'],
    ['kHeart',4,'点睛','大招落地后获得剑心。'],
    ['kBack',5,'神龙摆尾','大招也会扫中身后 126 范围内的敌人，后方只受四成伤害。'],
    ['kArmor',1,'龙鳞甲','大招增益期间，受到的伤害再降低 18%。'],
    ['kCycle',5,'风云再起','大招命中后，连刺和拔刀斩各返还 1 秒冷却。'],
    ['kHeal',4,'甘霖','大招命中后每名敌人回复 3 点生命，最多回复 9 点。']
  ],
  '连招':[
    ['uiTime',1,'从容收刀','末刺接拔刀斩的衔接窗口延长 0.5 秒。'],
    ['ioTime',2,'转腕','蓄力转穿身斩时，一闪起势缩短 0.05 秒。'],
    ['ouTime',1,'回眸','一闪接回身追刺的窗口延长 0.5 秒。'],
    ['uiReach',1,'圆桌','末刺接拔刀斩时，拔刀半径增加 26。'],
    ['ouReach',2,'回首望月','一闪接回身追刺时，连刺距离增加 34。'],
    ['uiPower',1,'借势','末刺接拔刀斩时，起手蓄力从 35% 提到 55%。'],
    ['ioReach',2,'一线天','穿身斩突进距离增加 58。'],
    ['ouFast',1,'身后留锋','回身追刺的刺击间隔缩短 18%。'],
    ['jiCast',1,'三合一','普攻第三剑命中后 1.5 秒内拔刀，起手自带 25% 蓄力。'],
    ['ioPower',2,'穿心','满蓄力穿身斩伤害提高 16%。'],
    ['uiCdr',5,'首尾相连','末刺接拔刀斩并命中时，连刺冷却缩短 0.8 秒。'],
    ['ioHeart',3,'穿云','穿身斩命中时返还拔刀斩 0.9 秒冷却。'],
    ['ouEnd',4,'雁回','回身追刺末刺多造成 7 点伤害。'],
    ['ojEnd',3,'闪后收尾','一闪命中后 1.2 秒内接普攻，直接打出第三剑。'],
    ['ikPower',3,'满月升龙','满蓄拔刀斩命中后 2 秒内开大，大招伤害提高 16%。']
  ]
}
const rarities=['普通','黄金','棱彩']

// 试装只保留在本关的实例中，正式冒险不写入额外强化。
const selectedCards=new Set()
const has=id=>knight&&selectedCards.has(id)
const sword={boost:0,maxBoost:5,ui:0,ou:0,ji:0,oj:0,ik:0,double:0,turn:1}
function clearLinks(){
  anger=null
  for(const key of swordTimers)if(key!=='boost')sword[key]=0
  if(has('edgeStart'))chargedSword=true
}
const swordTimers=['boost','ui','ou','ji','oj','ik','double']
function reduceCD(slot,seconds){
  p.cd[slot]=Math.max(0,p.cd[slot]-seconds)
}
function restore(n){
  const amount=Math.min(n,p.maxHp-p.hp)
  if(amount>0){
    p.hp+=amount
    pop(me.x,floor-me.z-173,'+'+amount,mint)
  }
}
function swordDamage(a,e){
  const d=(e.x-me.x)*a.dir,dist=Math.abs(d),low=e.hp/(e.kind==='boss'?bossHealth[e.bar-1]:e.max)
  let bonus=0,flat=0
  if(a.swordBonus){
    if(has('edgeBoss')&&e.elite)flat+=4
    if(has('edgeU')&&a.type==='thrust'&&a.index===1)bonus+=.16
    if(has('edgeCut')&&a.type==='draw')bonus+=.12
    if(has('edgeDragon')&&a.type==='dragon')bonus+=.12
  }
  if(a.type==='jab'){
    if(has('open')&&combo===0)bonus+=.12
    if(has('second')&&combo===1)bonus+=.12
    if(has('closeJ')&&dist<=95)bonus+=.1
    if(has('highJ')&&a.air)bonus+=.12
    if(has('lastJ')&&low<.3)bonus+=.18
    if(combo===2){
      if(has('finish'))bonus+=.15
      if(has('jElite')&&e.elite)bonus+=.22
    }
  }else if(a.type==='thrust'){
    if(has('uOpener')&&a.index===1)flat+=2
    if(has('uClose')&&dist<=100)bonus+=.12
    if(has('uElite')&&e.elite)bonus+=.12
    if(has('uFar')&&dist>138)bonus+=.22
    if(a.index===a.count){
      if(has('uEnd'))bonus+=.25
      if(has('uMark')&&a.marks.get(e)===3)flat+=8
      if(has('ouEnd')&&a.follow)flat+=7
    }
  }else if(a.type==='draw'){
    if(has('iQuick')&&a.power<.5)bonus+=.12
    if(has('iFull')&&a.power===1)bonus+=.12
    if(has('iRing')&&dist>160)bonus+=.18
    if(has('iBack')&&d<0)bonus+=.24
    if(has('iFinish')&&low<.35)bonus+=.22
  }else if(a.type==='flash'){
    if(has('oDmg'))bonus+=.1
    if(has('oLast')&&!steps)bonus+=.2
    if(has('oElite')&&e.elite)bonus+=.18
    if(has('oDouble')&&a.double)bonus+=.25
    if(has('ioPower')&&a.power===1)bonus+=.16
  }else if(a.type==='dragon'){
    if(d<0)return a.base*.4
    if(has('kNear')&&dist<=135)bonus+=.08
    if(has('kFar')&&dist>215)bonus+=.1
    if(has('kElite')&&e.elite)bonus+=.12
    if(has('ikPower')&&a.linked)bonus+=.16
  }
  return (a.base+flat)*(1+bonus)*(sword.boost&&a.type!=='dragon'?1+slash.boost:1)
}
function swordHit(a,e){
  const first=a.attack.hit.size===1
  if(first&&a.swordBonus){
    chargedSword=false
    if(has('edgeBack'))reduceCD('step',.32)
    if(has('edgeHeal'))restore(3)
    if(has('edgeCdr')){reduceCD('punch',.35);reduceCD('kick',.35)}
  }
  if(a.type==='jab'&&combo===2){
    sword.ji=1.5
    if(first&&has('jStep'))reduceCD('step',.22)
    if(!e.hp&&has('jKill')&&!a.healed){a.healed=true;restore(4)}
  }
  if(a.type==='thrust'){
    if(first)restore(1)
    if(a.index<=3)a.marks.set(e,(a.marks.get(e)||0)+1)
    if(a.index===a.count){
      sword.ui=1.05+(has('uiTime') ? .5:0)
      if(first&&has('uI'))reduceCD('kick',.42)
      if(!e.hp&&has('uHeal')&&!a.healed){a.healed=true;restore(5)}
    }
  }
  if(a.type==='draw'&&first){
    if(a.power===1)sword.ik=2
    if(has('uiCdr')&&a.follow)reduceCD('punch',.8)
  }
  if(a.type==='flash'){
    if(first){
      sword.oj=1.2
      if(has('oU'))reduceCD('punch',.4)
      if(has('ioHeart')&&a.power!==null)reduceCD('kick',.9)
    }
    if(a.attack.hit.size===2){
      if(has('oGroup'))reduceCD('step',.85)
      if(has('oHeal'))restore(4)
    }
    if(!e.hp&&has('oKill')&&!a.refund){a.refund=true;reduceCD('step',1)}
  }
}
function defendSword(damage){
  // Apply the temporary defense separately from card reductions and round just once.
  if(sword.boost)damage*=1-slash.boost
  let resist=0
  if(has('edgeTide')&&chargedSword)resist+=.15
  if(has('kArmor')&&sword.boost)resist+=.18
  if(has('uGuard')&&move?.type==='thrust')resist+=.25
  if(has('iGuard')&&charge)resist+=.25
  if(has('oArmor')&&move?.type==='flash'&&move.t<move.wind)resist+=.35
  return Math.max(1,Math.round(damage*(1-resist)))
}
function blade(a,damage){
  a.swordBonus=chargedSword&&a.type!=='flash'
  a.base=damage+(a.swordBonus?(has('edge')?8:6):0)
  a.attack=level.attack(a.base)
  a.heavy=damage>=22
}
function swordMove(type,life,reach,damage,data={}){
  chain=0
  me.dx=0
  move={type,dir:me.dir,t:0,life,reach,...data}
  if(damage)blade(move,damage)
}
function beginThrust(){
  if(p.cd.punch||charge)return
  const follow=sword.ou>0
  if(follow)me.dir=sword.turn
  else if(axis())me.dir=axis()
  sword.ou=0
  const count=has('uCount')?5:4
  const spacing=(.133-(has('uFast') ? .012:0))*(follow&&has('ouFast') ? .82:1)
  const reach=205+(has('uReach')?24:0)+(chargedSword&&has('edgeSpear')?42:0)+
    (sword.boost&&has('kDrill')?56:0)+(follow&&has('ouReach')?34:0)
  p.cd.punch=Combat.cooldown(p).punch*(has('uCdr')?2.6/2.8:1)
  swordMove('thrust',.217+(count-1)*spacing,reach,0,{marks:new Map(),follow,index:0,count,spacing})
  if(follow)pop(me.x,300,'回身追刺',mint)
}
function beginDraw(){
  if(p.cd.kick||charge)return
  if(axis())me.dir=axis()
  const follow=sword.ui>0
  const preload=follow?(has('uiPower') ? .55:.35):sword.ji&&has('jiCast') ? .25:0
  const duration=1.05*(has('iCast') ? .9:1)*(chargedSword&&has('edgeCast') ? .84:1)*
    (sword.boost&&has('kDraw') ? .75:1)
  charge={time:duration*(preload+(has('iStart') ? .08:0)),duration,follow}
  move=null
  sword.ui=sword.ji=0
  if(follow)pop(me.x,300,'借势拔刀',mint)
  sound(170,600,.22,'triangle')
}
function commitDraw(){
  const c=charge
  charge=null
  p.cd.kick=Combat.cooldown(p).kick*(has('iCdr')?3.55/3.8:1)
  return Math.min(1,c.time/c.duration)
}
function drawRadius(power,follow){
  return 145+103*power+(has('iReach')?22:0)+(chargedSword&&has('edgeI')?28:0)+
    (power===1&&has('iWide')?62:0)+(follow&&has('uiReach')?26:0)
}
function releaseDraw(){
  const follow=charge.follow,power=commitDraw()
  const radius=drawRadius(power,follow)
  swordMove('draw',.345,radius,Math.round(22+35*power),{power,follow})
}
function flashCooldown(){
  return Combat.cooldown(p).step*(knight&&has('oCdr')?3/3.2:1)
}
function beginFlash(){
  if(!steps)return
  if(axis())me.dir=axis()
  const power=charge?commitDraw():null
  const linked=power!==null
  sword.ou=0
  steps--
  if(!p.cd.step)p.cd.step=flashCooldown()
  const wind=.16-(has('oWind') ? .045:0)-(linked&&has('ioTime') ? .05:0)
  const travel=has('oFast') ? .115:.16
  const range=256+(has('oReach')?38:0)+(linked&&has('ioReach')?58:0)
  swordMove('flash',wind+travel+.108,66+(has('oEdge')?24:0),linked?Math.round(25+26*power):16,
    {wind,travel,range,power,from:me.x,double:sword.double>0})
  if(linked)pop(me.x,300,'穿身斩',mint)
  sound(295,567,wind,'triangle')
}
function beginDragon(){
  if(axis())me.dir=axis()
  let distance=118+(has('kJump')?45:0)
  for(const e of foes){
    const delta=(e.x-me.x)*me.dir
    if(delta>=0)distance=Math.min(distance,Math.max(0,delta-92))
  }
  charge=null
  me.stun=me.vz=0
  me.immune=Math.max(me.immune,slash.impact+.03)
  swordMove('dragon',slash.end,slash.reach+(has('kReach')?38:0),slash.damage,
    {distance,fromZ:me.z,peak:Math.max(189,me.z+54),linked:sword.ik>0})
  burst(me.x,floor-me.z-40,mint,14)
  sound(151,1190,slash.peak,'triangle',.12)
}
function swordContact(a){
  for(const e of foes){
    const d=(e.x-me.x)*a.dir
    const extra=e.kind==='boss'&&e.bar===2?92:e.elite?34:0
    if(a.type==='draw'){
      if(Math.hypot(d,e.z+e.h/2-me.z-82)>a.reach+extra)continue
    }else{
      const rear=a.type==='thrust'&&a.index===a.count&&has('uFan')?150:
        a.type==='dragon'?(has('kBack')?126:0):24
      if(d< -rear||d>a.reach+extra||me.z>e.z+e.h+12||e.z>me.z+(a.type==='dragon'?300:148))continue
    }
    hit(e,a)
    if(!move||!foes.length)break
  }
}
function updateDragon(a,dt){
  const t=a.t
  const progress=t=>clamp((t-slash.rise)/(slash.impact-slash.rise),0,1)
  me.x=clamp(me.x+(progress(t)-progress(t-dt))*a.distance*a.dir+me.dx*dt,53,W-53)
  me.dx*=Math.exp(-8*dt)
  if(t<slash.peak){
    const up=clamp((t-slash.rise)/(slash.peak-slash.rise),0,1)
    me.z=a.peak-(a.peak-a.fromZ)*(1-up)**2
  }else if(t<slash.impact){
    me.z=a.peak*(1-((t-slash.peak)/(slash.impact-slash.peak))**2)
  }else if(!a.landed){
    a.landed=true
    me.z=me.vz=me.jumps=0
    swordContact(a)
    const hits=a.attack.hit.size
    sword.maxBoost=5+(has('kTime') ? .4:0)
    sword.boost=sword.maxBoost
    if(has('kStep'))reduceCD('step',.75)
    if(has('kHeart'))chargedSword=true
    if(has('kCycle')&&hits){reduceCD('punch',1);reduceCD('kick',1)}
    if(has('kHeal'))restore(Math.min(3,hits)*3)
    const center=me.x+a.dir*a.reach/2
    burst(center,floor-20,mint,31)
    ripple(center,floor-34,gold,a.reach/2)
    quake(10)
    sound(218,32,.36,'sawtooth',.08)
  }
}
// One counter per hit. Keep the actual attacker even when a projectile arrives later.
function beginLasso(){
  const target=anger
  p.cd.lasso=5
  anger=charge=null
  if(target.caught){
    releaseFood()
    state(boss,'recover',.39)
  }
  const distance=target===boss&&boss.bar===2?166:100
  me.dir=sign(target.x-me.x)
  if(me.x+me.dir*distance<55||me.x+me.dir*distance>W-55)me.dir*=-1
  me.stun=me.dx=0
  me.immune=Math.max(me.immune,.52)
  if(target===boss)boss.stun=Math.max(boss.stun,.52)
  else stagger(target,.52)
  target.dx=target.vz=0
  swordMove('lasso',.52,0,0,{target,from:target.x,height:target.z,to:me.x+me.dir*distance,
    base:27,heavy:true,attack:level.attack(27)})
  sound(210,740,.19,'triangle')
}
function updateLasso(a){
  const e=a.target
  if(a.t<.36){
    const u=clamp((a.t-.1)/.23,0,1)
    e.x=a.to+(a.from-a.to)*(1-u)**2
    e.z=a.height*(1-u)
  }else if(!a.cracked){
    a.cracked=true
    hit(e,a)
    pop(e.x,floor-e.h-10,'啪！',gold)
    sound(1320,55,.09,'sawtooth',.1)
  }
}
function updateSword(a,dt){
  a.t+=dt
  if(a.type==='lasso'){lift(me,dt);updateLasso(a)}
  else if(a.type==='dragon')updateDragon(a,dt)
  else{
    lift(me,dt)
    if(a.type==='thrust'){
      if(a.index<a.count&&a.t>=.056+a.index*a.spacing){
        a.index++
        const last=a.index===a.count
        const gap=foes.some(e=>(e.x-me.x)*a.dir>=0&&(e.x-me.x)*a.dir<82)
        if(!gap)me.x=clamp(me.x+a.dir*(has('uFoot')?84:48)/a.count,53,W-53)
        blade(a,last?12:a.index===4?6:7)
        swordContact(a)
        const z=floor-me.z-73-[0,15,-14,7,0][a.index-1]
        effect('stab',me.x,z,last?gold:mint,.15,{dir:a.dir,reach:a.reach})
        sound(439+a.index*44,115,.09,'triangle')
      }
    }else if(a.type==='draw'&&!a.cut&&a.t>.08){
      a.cut=true
      swordContact(a)
      const n=a.attack.hit.size
      if(n>=2&&has('iGroup'))reduceCD('kick',1)
      if(!n&&has('iMiss'))reduceCD('kick',1.2)
      effect('circle',me.x,floor-me.z-82,a.power===1?gold:mint,.315,{radius:a.reach})
      sound(762,101,.23,'triangle',.1)
    }else if(a.type==='flash'&&a.t>=a.wind){
      if(!a.released){
        a.released=true
        a.from=me.x
        me.immune=Math.max(me.immune,a.travel+.11+(has('oSafe') ? .09:0))
        chargedSword=true
        sword.double=2
        sound(868,121,.17,'triangle')
      }
      if(!a.crossed){
        const u=clamp((a.t-a.wind)/a.travel,0,1)
        me.x=clamp(a.from+a.dir*a.range*u,53,W-53)
        swordContact(a)
        if(u===1){
          a.crossed=true
          if([...a.attack.hit].some(e=>(me.x-e.x)*a.dir>0)){
            sword.ou=1.18+(has('ouTime') ? .5:0)
            sword.turn=-a.dir
          }
        }
      }
    }
  }
  if(move===a&&a.t>=a.life)move=null
}
function swordAction(key){
  if(move?.type==='dragon'||move?.type==='lasso')return
  if(key==='lasso'&&anger)return beginLasso()
  if(key==='field'){
    if(!sword.boost&&level.ultimate())beginDragon()
    return
  }
  if(me.stun>0)return
  if(move&&move.type!=='jab'){
    const link=(key==='kick'&&move.type==='thrust'&&sword.ui)||
      (key==='punch'&&move.type==='flash'&&move.crossed&&sword.ou)
    if(!link)return
  }
  if(key==='step')beginFlash()
  else if(key==='punch')beginThrust()
  else if(key==='kick')beginDraw()
  else if(key==='jab'&&!move&&!charge)normal()
  else if(key==='jump'&&!charge&&me.jumps<2){
    me.jumps++
    me.vz=730
    burst(me.x,floor-me.z,cream,5)
    sound(234,534,.13)
  }
}


const cardGroups=Object.keys(swordCards)
let book=false,groupIndex=0,gradeIndex=0
function bookCards(){
  return swordCards[cardGroups[groupIndex]].slice(gradeIndex*5,gradeIndex*5+5)
}
function toggleBook(){
  if(!knight||started||paused||ended||!ready)return
  resetInputs()
  book=!book
  if(!book)chargedSword=has('edgeStart')
}
function equip(index){
  const id=bookCards()[index][0]
  if(has(id))selectedCards.delete(id)
  else if(selectedCards.size<2)selectedCards.add(id)
}
function bookKey(code){
  if(['KeyH','Escape','Enter'].includes(code))toggleBook()
  if(code==='Backspace')selectedCards.clear()
  if(code==='ArrowLeft')groupIndex=(groupIndex+6)%7
  if(code==='ArrowRight')groupIndex=(groupIndex+1)%7
  if(code==='ArrowUp')gradeIndex=(gradeIndex+2)%3
  if(code==='ArrowDown')gradeIndex=(gradeIndex+1)%3
  if(/^Digit[1-5]$/.test(code))equip(Number(code.at(-1))-1)
}
function bookClick(x,y){
  if(y>586&&y<675){
    if(x>960)toggleBook()
    else if(x>752)selectedCards.clear()
  }else if(y>108&&y<177&&x>=49&&x<1232){
    groupIndex=Math.min(6,Math.floor((x-49)/169))
  }else if(y>183&&y<244&&x>49&&x<590){
    gradeIndex=Math.min(2,Math.floor((x-49)/180))
  }else if(y>254&&y<565&&x>=49&&x<1234)equip(Math.floor((x-49)/237))
}
function drawBook(){
  const colors=['#bbd8ff',gold,'#efbaff']
  const groups=cardGroups
  rect(0,0,W,H,'#090c21')
  label('麦给  /  海克斯试装',50,61,34,cream,'left')
  label('105 张专属技能卡   ·   最多带两张   ·   仅本次试玩',1222,63,20,mint,'right')
  groups.forEach((name,i)=>{
    rect(49+i*169,112,156,57,i===groupIndex?mint:'#222e49',13)
    label(name,127+i*169,141,23,i===groupIndex?ink:cream)
  })
  rarities.forEach((name,i)=>{
    rect(49+i*180,188,166,50,i===gradeIndex?colors[i]:ink,12,colors[i])
    label(name,132+i*180,214,21,i===gradeIndex?ink:colors[i])
  })
  label('← → 切技能    ↑ ↓ 切品质    1–5 选卡或撤下',1220,214,18,'#bac9e5','right')
  const artFrames=[1,0,1,2,0,3,2]
  bookCards().forEach(([id,unlock,name,desc],i)=>{
    const x=49+i*237,cx=x+111,active=has(id),col=active?mint:colors[gradeIndex]
    rect(x,262,222,297,active?'#153e42':'#1b233e',18,col,active?5:2)
    rect(x+9,272,204,102,col,12)
    const pose=(artFrames[groupIndex]+i)%4
    if(groupIndex===5&&i===4){
      const dragon=art['azure-dragon']
      sprite('azure-dragon',[0,0,dragon.width,dragon.height],cx,371,94,1)
    }else if(groupIndex===5||i===4){
      sprite('maigei-slash',moonFrames[pose],cx,371,94,1)
    }else sprite('maigei-skills',swordFrames[pose],cx,371,94,1)
    rect(x+15,280,33,32,ink,8)
    label(i+1,x+31,297,18,col)
    label(name,cx,401,23,col)
    const lines=desc.match(/.{1,10}/gu)
    lines.forEach((line,n)=>label(line,cx,438+n*24,18,cream))
    label(active?'已装备  ✓':'第 '+unlock+' 关后可抽',cx,536,16,active?mint:'#a8b6d6')
  })
  const picked=Object.values(swordCards).flat().filter(([key])=>has(key)).map(c=>c[2])
  label('已选 '+picked.length+' / 2',52,617,23,mint,'left')
  label(picked.join('  ＋  ')||'空位可保留',189,617,23,cream,'left')
  label('可跨进度试装，不写入冒险存档。选满后可点原卡撤下。',52,661,17,'#adbfdb','left')
  rect(756,595,175,69,'#273252',16)
  label('清空',843,631,23)
  rect(960,595,262,69,mint,16)
  label('确定  ·  返回战场',1091,631,23,ink)
}

function spawn(index){
  sticky=0
  wave=index
  if(knight)clearLinks()
  oilIn=rand(3.5,5)
  foes=waves[wave].group.map(([kind,x],i)=>createFoe(kind,x,i))
  if(index){
    Object.assign(me,{x:165,z:0,vz:0,dx:0,dir:1,jumps:0,stun:0,immune:.45})
    tooth=charge=move=null
    chain=0
    const bonus=Math.min(12,p.maxHp-p.hp)
    p.hp+=bonus
    if(bonus)pop(me.x,floor-175,'+'+bonus,mint)
    burst(me.x,floor-62,mint,10)
  }
}

// Short synthesised effects start only after an input gesture.
function sound(hz,end,len=.1,shape='sine',gain=.055){
  if(!audio||muted||audio.state!=='running')return
  const o=audio.createOscillator(), g=audio.createGain(), t=audio.currentTime
  o.type=shape
  o.frequency.setValueAtTime(hz,t)
  o.frequency.exponentialRampToValueAtTime(end,t+len)
  g.gain.setValueAtTime(gain,t)
  g.gain.exponentialRampToValueAtTime(.0001,t+len)
  o.connect(g).connect(audio.destination)
  o.start(t)
  o.stop(t+len)
}
function effect(kind,x,y,color,life,extras={}){
  effects.push({kind,x,y,color,life,t:life,vx:0,vy:0,...extras})
}
function pop(x,y,text,color=cream){
  effect('text',clamp(x,76,W-76),Math.max(145,y),color,.78,{text,vy:-65})
}
function burst(x,y,color,count=8){
  for(let i=0;i<count;i++){
    const a=rand(0,Math.PI*2),v=rand(85,335)
    effect('spark',x,y,i%3?color:cream,rand(.15,.4),{vx:v*Math.cos(a),vy:v*Math.sin(a)-70})
  }
}
function ripple(x,y,color,radius){
  effect('ring',x,y,color,.34,{radius})
}
function quake(n){shake=Math.max(n,shake)}
function updateEffects(dt){
  for(const f of effects){
    f.x+=f.vx*dt
    f.y+=f.vy*dt
    if(f.kind==='spark')f.vy+=800*dt
    f.t-=dt
  }
  effects=effects.filter(f=>f.t>0)
  shake=Math.max(0,shake-38*dt)
  flash=Math.max(0,flash-2.4*dt)
}
function lift(a,dt){
  if(a.z>0||a.vz>0){
    a.vz-=1840*dt
    a.z=Math.max(0,a.z+a.vz*dt)
    if(!a.z){a.vz=0;a.jumps=0}
  }
  a.x=clamp(a.x+a.dx*dt,53,W-53)
  a.dx*=Math.exp(-8*dt)
}
function hurt(damage,dir,source,pullTo){
  if(me.immune>0||debug?.invincible||p.hp<=0)return false
  if(counter)tooth={x:me.x,z:me.z,dir:-dir,life:2}
  if(knight)damage=defendSword(damage)
  p.hp=Math.max(0,p.hp-damage)
  if(knight&&!p.cd.lasso&&p.hp&&source?.hp&&foes.includes(source)){
    anger=source
    pop(me.x,floor-me.z-220,'发怒！',red)
  }
  me.dx=dir*445
  if(pullTo!==undefined)me.dx=clamp((pullTo-me.x)*8,-2900,2900)
  me.immune=.78
  me.stun=.24
  if(has('iBrace')&&charge&&!charge.braced){
    charge.braced=true
    pop(me.x,floor-me.z-224,'定海针',mint)
  }else move=charge=null
  chain=0
  flash=.29
  quake(6)
  burst(me.x,floor-me.z-93,red)
  pop(me.x,floor-me.z-175,'−'+damage,'#ff856e')
  sound(146,36,.23,'sawtooth')
  return true
}
function state(e,name,duration){
  e.state=name
  e.left=e.duration=duration
}
function stagger(e,duration){
  if(!e.hp||(e.state==='dizzy'&&e.left>=duration))return
  if(e.state==='heal'){
    pop(e.x,floor-e.h-48,'治疗中断',gold)
    e.healCD=3
    e.target=null
  }
  state(e,'dizzy',duration)
  e.cd=.32
}
function knockOut(e){
  if(e.kind==='pot'){
    const gain=Math.min(36,p.maxHp-p.hp)
    p.hp+=gain
    if(gain)pop(me.x,288,'火锅回血 +'+gain,mint)
    ripple(me.x,411,mint,106)
  }
  burst(e.x,floor-e.z-e.h/2,e.color,20)
  if(e.kind==='donut'){
    hazards.push({kind:'bomb',x:e.x,r:164,t:1.18,total:1.18})
    sound(410,1040,.43,'triangle')
  }else{
    ripple(e.x,floor-e.z-e.h*.5,e.color,95)
  }
}
function hit(e,a){
  const before=e.hp, oldBar=e.bar, oldLevel=p.level, hp=p.hp
  if(knight)a.attack.damage=swordDamage(a,e)
  if(!level.hit(a.attack,e,field>0||sword.boost>0||a.type==='dragon'))return
  if(knight)swordHit(a,e)
  const x=e.x-a.dir*24, y=floor-e.z-e.h*.55
  pop(x,y-46,oldBar!==e.bar?before:before-e.hp,a.heavy?gold:cream)
  burst(x,y,a.heavy?gold:mint,a.heavy?14:7)
  sound(a.heavy?198:265,44,.145,'triangle',.16)
  if(p.level>oldLevel)pop(me.x,floor-me.z-190,'升级  Lv.'+p.level,gold)
  else if(p.hp>hp)pop(me.x,floor-me.z-175,'+'+(p.hp-hp),mint)
  if(a.heavy){
    quake(5)
    stop=.041
    ripple(x,y,gold,74)
  }
  if(e===boss)return onBossHit(oldBar,a.type==='dragon'?slash.stun:0)
  if(!e.hp)return knockOut(e)
  e.blink=.12
  // The dragon interrupts elite attacks too, including a leap or a charge in progress.
  if(a.type==='dragon'){
    stagger(e,slash.stun)
    e.dx=0
    return
  }
  if(!e.elite&&e.state!=='roll'){
    if(e.state==='heal'||a.heavy)stagger(e,a.heavy ? .39 : .25)
    if(a.launch)e.vz=529
    e.dx=a.dir*(a.heavy?450:78)
  }else if(e.state==='walk'||e.state==='dizzy'){
    e.dx=a.dir*(a.heavy?184:38)
  }
}

// Every swing, including a dash through a group, owns a single Combat hit set.
function strike(type,damage,life,reach,speed,pose,options={}){
  move={type,dir:me.dir,life,t:0,reach,speed,pose,heavy:damage>=22,...options}
  if(knight)blade(move,damage)
  else move.attack=level.attack(damage)
  if(type==='step')me.immune=Math.max(me.immune,.32)
  sound(type==='step'?615:295,79,.12,'triangle')
}
function aim(){
  const near=alive().sort((a,b)=>Math.abs(me.x-a.x)-Math.abs(me.x-b.x))[0]
  if(axis())me.dir=axis()
  else if(near)me.dir=sign(near.x-me.x)
}
function normal(){
  aim()
  const damage=knight?[11,12,22]:[8,8,10,12,25]
  combo=chain>0?(combo+1)%damage.length:0
  if(sword.oj&&has('ojEnd')){combo=2;sword.oj=0}
  chain=has('chain') ? .99:.64
  const last=combo===damage.length-1
  const air=me.z>0
  const reach=knight ? 151+(has('longJ')?18:0)+(last&&has('jReach')?44:0)+
    (has('highJ')&&air?30:0)+(has('edgeJ')&&chargedSword?32:0)+(sword.boost&&has('kJab')?42:0) : 130
  strike('jab',damage[combo],last ? .35 : has('swiftJ') ? .192:.218,reach,last?145:has('hop')?150:94,
    knight?8+combo:[8,9,10,8,12][combo],{air,rear:last&&has('backJ')?128:47})
}
function finishCharge(blast){
  const power=Math.min(1,charge.time/1.05)
  charge=null
  p.cd.kick=Combat.cooldown(p).kick
  if(blast)p.cd.punch=Combat.cooldown(p).punch
  strike(blast?'blast':'kick',Math.round((blast?33:24)+power*36),.38,
    blast?237:166,blast?120:535,blast?13:12,{radial:blast})
  if(blast){
    ripple(me.x,floor-me.z-66,gold,237)
    quake(6)
  }
}
function action(key){
  if(knight)return swordAction(key)
  if(key==='field'&&!field&&level.ultimate()){
    field=fieldDuration
    flash=.38
    sound(92,812,.48,'triangle',.16)
    ripple(me.x,floor-me.z-84,mint,405)
    pop(me.x,floor-me.z-190,'动漫力场',mint)
    return
  }
  if(key==='tooth'&&tooth){
    Object.assign(me,{x:tooth.x,z:tooth.z,dir:tooth.dir,vz:364,dx:0,immune:.45,stun:0})
    tooth=charge=null
    strike('counter',27,.32,146,72,11,{radial:true,launch:true})
    return
  }
  if(me.stun>0)return
  if(key==='jump'&&me.jumps<2&&move?.type!=='step'){
    me.jumps++
    me.vz=730
    burst(me.x,floor-me.z,cream,5)
    sound(234,534,.13)
  }
  if(key==='step'&&steps&&move?.type!=='step'){
    steps--
    if(!p.cd.step)p.cd.step=Combat.cooldown(p).step
    if(axis())me.dir=axis()
    charge=null
    me.dx=0
    strike('step',16,.185,74,1430,6,{radial:true})
    return
  }
  if(key==='punch'&&!p.cd.punch){
    if(charge)return finishCharge(true)
    aim()
    p.cd.punch=Combat.cooldown(p).punch
    me.vz=483
    me.jumps=Math.max(1,me.jumps)
    strike('punch',28,.41,148,443,11,{launch:true})
    return
  }
  if(key==='kick'&&!p.cd.kick&&!charge){
    if(move?.type==='punch'&&move.attack.hit.size&&me.z>0){
      p.cd.kick=Combat.cooldown(p).kick
      me.vz=40
      strike('kick',38,.39,171,535,12)
    }else if(move?.type!=='punch'){
      aim()
      move=null
      charge={time:0}
    }
  }
  if(key==='jab'&&!move&&!charge)normal()
}
function updateHero(dt){
  for(const key of Object.keys(p.cd))p.cd[key]=Math.max(0,p.cd[key]-dt)
  if(!p.cd.step&&steps<2){
    steps++
    if(steps<2)p.cd.step=flashCooldown()
  }
  if(tooth&&(tooth.life-=dt)<=0)tooth=null
  me.immune=Math.max(0,me.immune-dt)
  me.stun=Math.max(0,me.stun-dt)
  chain-=dt
  running=false
  if(knight){
    for(const key of swordTimers)sword[key]=sword[key]>dt+1e-9?sword[key]-dt:0
    if(move&&move.type!=='jab')return updateSword(move,dt)
    if(charge){
      charge.time+=dt
      if(charge.time+1e-9>=charge.duration)charge.time=charge.duration
      if(axis())me.dir=axis()
      if(has('iWalk'))me.x+=axis()*90*dt
      lift(me,dt)
      return
    }
  }
  const dir=axis()
  if(!me.stun&&!move&&!charge&&held('jab'))normal()
  if(charge){
    charge.time+=dt
    if(dir)me.dir=dir
    me.x+=me.dir*(130+Math.min(1,charge.time)*255)*dt
    running=true
  }else if(!move&&!me.stun&&dir){
    running=true
    me.dir=dir
    me.x+=dir*368*(1-walkPenalty)*dt*(chargedSword&&has('edgeFoot')?1.08:1)
  }
  if(move){
    const close=move.type==='jab'&&foes.some(e=>Math.abs(e.x-me.x)<93&&(e.x-me.x)*move.dir>0)
    if(!close)me.x+=(move.speed*move.dir+(move.type==='jab'?dir*190:0))*dt
  }
  lift(me,dt)
  if(!move)return
  const a=move
  a.t+=dt
  for(const e of foes){
    const distance=(e.x-me.x)*a.dir,extra=e===boss&&boss.bar===2?99:e.elite?32:0
    if(a.t<a.life*.77&&distance<=a.reach+extra&&distance>=-(a.radial?a.reach+extra:(a.rear||47)+extra)
        &&me.z<e.z+e.h+12&&e.z<me.z+155)hit(e,a)
    if(film||boss?.hp===0)return
  }
  if(a.t>=a.life)move=null
}


// 碳水酵母 · Only the second health bar is a kill. Eaten summons do not grant XP.
const bossHealth=[820,1420]
const oilHealPerSecond=30
let boss=null, film=null, pool=null
const bossName=()=>boss.bar===1?'88斤神秘女人':'碳水教母'
function startBoss(){
  sticky=0
  wave=waves.length
  if(knight)clearLinks()
  boss=Object.assign(level.boss(...bossHealth),{
    kind:'boss',x:926,h:205,z:0,dx:0,vz:0,dir:-1,elite:true,color:gold,
    blink:0,stun:0,cd:0,pressure:0,lastHit:-10,cryCD:0,callIn:.14,called:0,biteIn:3.65,
    memory:0,memoryIn:5.7,drinks:0,walking:false
  })
  state(boss,'walk',0)
  foes=[boss]
  hazards=[]
  shots=[]
  oilIn=rand(4,6)
  tooth=charge=move=null
  Object.assign(me,{x:185,z:0,vz:0,dx:0,dir:1,jumps:0,stun:0,immune:.5})
  const gain=Math.min(38,p.maxHp-p.hp)
  p.hp+=gain
  if(gain)pop(me.x,floor-180,'+'+gain,mint)
  chain=0
}
function summon(kind,x){
  // Leave room for the boss in the host's 1000-kill ceiling, even in endless fights.
  if(level.kills+foes.length>=1000)return
  const e=createFoe(kind,x,0)
  e.cd=1.1
  e.vz=192
  foes.push(e)
  burst(x,floor-68,e.color,17)
  ripple(x,floor-53,e.color,115)
  sound(180,530,.3,'triangle')
}
function releaseFood(){
  if(boss.food){
    boss.food.caught=false
    boss.food=null
  }
}
function shockwave(){
  const b=boss
  quake(12)
  sound(820,164,.55,'sawtooth')
  ripple(b.x,385,'#aeefff',790)
  ripple(b.x,385,cream,395)
  for(const a of [me,...foes]){
    if(a===b||a.eaten)continue
    a.dx=sign(a.x-b.x)*2460
    a.vz=396
    if(a===me){
      if(move?.type!=='dragon')move=charge=null
      me.stun=.24
    }else stagger(a,.67)
  }
}
function onBossHit(oldBar,stun){
  const b=boss
  if(b.bar!==oldBar){
    b.stun=0
    releaseFood()
    shockwave()
    film={t:0,pieces:Array.from({length:36},(_,i)=>({
      kind:['chicken','soda','donut'][i%3],angle:i*2.4,
      radius:rand(249,618),height:rand(65,118),delay:i/35
    }))}
    resetInputs()
    move=tooth=anger=null
    shots=[]
    hazards=[]
    return
  }
  if(!b.hp){
    burst(b.x,345,gold,45)
    ripple(b.x,345,cream,347)
    sound(105,491,.62,'triangle')
    for(const e of foes)if(e!==b)burst(e.x,421,e.color,13)
    foes=[]
    shots=[]
    hazards=[]
    pool=null
    return
  }
  b.blink=.11
  if(stun){
    b.stun=stun
    // Interrupt regular attacks. Pause scripted actions so they finish exactly once.
    if(['ladle','fist','rock'].includes(b.state))state(b,'walk',0)
  }
  if(b.bar===1&&b.cryCD<=0&&b.state!=='sob'){
    const gap=elapsed-b.lastHit
    b.pressure=gap<.68?b.pressure+gap:0
    b.lastHit=elapsed
    if(b.pressure>=1.5){
      releaseFood()
      b.pressure=0
      state(b,'sob',.86)
      pop(b.x,floor-b.h-40,'要哭了！','#8de5ff')
    }
  }
}
function updateFilm(dt){
  const prev=film.t
  film.t+=dt
  if(film.t<.9){
    lift(me,dt)
    for(const e of foes)if(e!==boss)lift(e,dt)
  }
  if(prev<.9&&film.t>=.9){
    foes=[boss]
    effects=[]
    sound(93,534,.54,'triangle')
  }
  if(prev<2.1&&film.t>=2.1)sound(91,812,1.84,'triangle',.15)
  if(prev<4.1&&film.t>=4.1){quake(13);sound(223,30,.5,'sawtooth')}
  if(film.t<4.94)return
  film=null
  Object.assign(boss,{h:330,x:931,dir:-1,blink:0,cd:0})
  Object.assign(me,{x:203,z:0,dx:0,vz:0,stun:0,immune:0,jumps:0,dir:1})
  oilIn=rand(2.1,2.65)
  state(boss,'discard',1.22)
  ripple(boss.x,377,gold,183)
}
function updateCook(b,dt){
  b.callIn-=dt
  b.biteIn-=dt
  b.cryCD-=dt
  if(elapsed-b.lastHit>=.68)b.pressure=0
  if(b.state==='sob'){
    if(b.left<=0){
      shockwave()
      b.cryCD=5.2
      b.cd=1.5
      state(b,'wail',.68)
    }
    return
  }
  if(b.state==='summon'){
    if(b.left<=0){
      const kinds=['chicken','soda','donut']
      const elite=b.called%2===1&&!foes.some(e=>e!==b&&e.elite&&!e.eaten)
      const kind=elite?(Math.random()<.5?'snail':'stew'):kinds[Math.floor(rand(0,3))]
      summon(kind,b.spawnX)
      b.called++
      b.callIn=rand(3.3,4.4)
      state(b,'recover',.34)
    }
    return
  }
  if(b.state==='bite'){
    const t=b.food
    if(!t.hp){
      releaseFood()
      state(b,'recover',.39)
      return
    }
    const u=1-b.left/b.duration
    t.x=b.grabX+(b.x+b.dir*42-b.grabX)*u
    t.z=(165-t.h*.45)*u+130*Math.sin(Math.PI*u)
    if(b.left<=0){
      const heal=Math.min(bossHealth[0]-b.hp,t.elite?82:49)
      t.eaten=true
      b.hp+=heal
      releaseFood()
      if(heal)pop(b.x,236,'+'+heal,mint)
      burst(b.x+b.dir*43,361,mint,18)
      sound(323,781,.26)
      state(b,'recover',.55)
    }
    return
  }
  if(b.state==='ladle'){
    if(b.left<=0){
      b.x=clamp(b.x+b.dir*55,92,W-92)
      melee(b,178,103,8)
      sound(540,92,.2,'triangle')
      state(b,'swipe',.28)
      b.cd=1.46
    }
    return
  }
  if(b.state!=='walk'){
    if(b.left<=0)state(b,'walk',0)
    return
  }
  const snacks=foes.filter(e=>e!==b&&e.hp&&!e.eaten)
  b.dir=sign(me.x-b.x)
  if(b.callIn<=0&&snacks.length<3){
    b.spawnX=clamp(b.x+(b.x>640?-1:1)*rand(178,324),94,W-94)
    state(b,'summon',.49)
  }else if(b.biteIn<=0&&b.hp<bossHealth[0]&&snacks.length&&move?.type!=='lasso'){
    b.food=snacks[Math.floor(rand(0,snacks.length))]
    b.food.caught=true
    b.grabX=b.food.x
    b.dir=sign(b.grabX-b.x)
    b.biteIn=rand(6.5,8)
    state(b,'bite',1.09)
  }else if(Math.abs(me.x-b.x)>164){
    b.x+=b.dir*166*dt
    b.walking=true
  }else if(b.cd<=0)state(b,'ladle',.59)
}
function updateMother(b,dt){
  if(b.state==='discard'){
    if(b.left<=0){
      shots.push({kind:'ladle',source:b,x:b.x+b.dir*86,z:82,dir:b.dir,t:0,speed:648,damage:12})
      state(b,'recover',.45)
      sound(800,130,.28,'triangle')
    }
    return
  }
  if(b.memory>0){
    b.memory=Math.max(0,b.memory-dt)
    if(!b.memory)pop(b.x,159,'回过神了',cream)
  }else b.memoryIn-=dt
  if(b.state==='approach'){
    const goal=clamp(pool.x+(pool.x<640?118:-118),149,W-149)
    if(Math.abs(goal-b.x)<5){
      b.dir=sign(pool.x-b.x)
      b.sips=0
      b.oilTicks=0
      b.healText=0
      state(b,'sip',2.86)
    }else{
      b.dir=sign(goal-b.x)
      b.x+=b.dir*142*dt
      b.walking=true
    }
    return
  }
  if(b.state==='sip'){
    // Use the drink animation's clock so pausing or slowing time also affects healing.
    const ticks=Math.floor((b.duration-Math.max(0,b.left))*oilHealPerSecond+1e-8)
    const heal=Math.min(ticks-b.oilTicks,bossHealth[1]-b.hp)
    b.oilTicks=ticks
    b.hp+=heal
    b.healText+=heal
    if(b.healText>=15||(b.left<=0&&b.healText)){
      pop(b.x-b.dir*85,241,'+'+b.healText,mint)
      b.healText=0
    }
    if(b.sips<2&&b.left<=1.9-1.13*b.sips){
      b.sips++
      pop(b.x,218,b.sips===1?'咕噜！':'咕噜！！','#ffb959')
      burst(pool.x,496,'#ff7530',12)
      sound(136,470,.26,'triangle',.15)
    }
    if(b.left<=0){
      b.drinks++
      summon('pot',b.x>640?b.x-308:b.x+308)
      pool=null
      oilIn=rand(6.5,9.6)
      b.cd=1.4
      state(b,'recover',.52)
    }
    return
  }
  if(b.state==='rock'){
    if(b.left<=0){
      const from=b.x+b.dir*53
      shots.push({kind:'rock',source:b,x:from,from,to:b.aimX,z:279,t:0,duration:.96,damage:15})
      b.cd=2.96
      state(b,'smash',.52)
      sound(134,43,.28,'sawtooth')
    }
    return
  }
  if(b.state==='fist'){
    if(b.left<=0){
      melee(b,249,124,14)
      b.cd=2.39
      state(b,'smash',.52)
      quake(7)
      sound(143,34,.26,'triangle',.19)
    }
    return
  }
  if(b.state!=='walk'){
    if(b.left<=0)state(b,'walk',0)
    return
  }
  if(b.memoryIn<=0&&!b.memory){
    b.memory=4.8
    b.memoryIn=rand(9,13)
    b.cd=0
    pop(b.x,158,'我才 88 斤！',pink)
    ripple(b.x,302,pink,231)
    sound(275,718,.32,'triangle')
  }
  if(pool&&!b.memory){
    state(b,'approach',0)
    return
  }
  b.dir=sign(me.x-b.x)
  const dist=Math.abs(me.x-b.x)
  if(dist>318&&b.cd<=0&&!b.memory){
    b.aimX=me.x
    state(b,'rock',1.29)
  }else if(dist>186){
    b.walking=true
    b.x+=b.dir*(b.memory?226:64)*dt
  }else if(b.cd<=0)state(b,'fist',1.03)
}
function updateBoss(dt){
  const b=boss
  b.walking=false
  b.blink=Math.max(0,b.blink-dt)
  if(b.stun>0){
    b.stun=b.stun>dt+1e-9?b.stun-dt:0
    return
  }
  const pace=b.memory?2.3:1
  b.left-=dt*pace
  b.cd-=dt*pace
  if(b.bar===1)updateCook(b,dt)
  else updateMother(b,dt)
  const edge=b.bar===1?92:151
  b.x=clamp(b.x,edge,W-edge)
}
function updateRock(a){
  const u=Math.min(1,a.t/a.duration)
  a.x=a.from+(a.to-a.from)*u
  a.z=279*(1-u)+560*u*(1-u)
  if(!a.hit&&Math.abs(me.x-a.x)<68&&a.z<me.z+173&&a.z+56>me.z){
    a.hit=hurt(a.damage,sign(a.to-a.from),a.source)
  }
  if(u===1){
    if(!a.hit&&Math.abs(me.x-a.to)<100&&me.z<75)hurt(a.damage,sign(me.x-a.x),a.source)
    a.spent=true
    quake(9)
    burst(a.x,floor-21,'#aebcd1',22)
    ripple(a.x,floor-19,cream,94)
    sound(135,32,.23,'sawtooth')
  }
}

// Attacks lock their facing or their landing point as soon as the tell starts.
function fire(e,kind,dir,speed,damage){
  shots.push({kind,source:e,x:e.x,dir,speed,damage,z:kind==='bubble'?79:22,t:0})
}
function walk(e,dt){
  const dist=Math.abs(me.x-e.x)
  e.dir=sign(me.x-e.x)
  if(e.kind==='soda'&&e.healCD<=0){
    const wounded=alive().filter(t=>!t.caught&&!t.eaten&&t!==boss&&t.hp<t.max-9).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]
    if(wounded){
      e.target=wounded
      state(e,'heal',1.1)
      sound(545,845,.22)
      return
    }
  }
  if(dist>e.range||e.cd>0){
    const retreat=(e.kind==='soda'||e.kind==='boba')&&dist<271
    const dir=retreat?-e.dir:dist>e.range?e.dir:0
    e.x+=dir*e.speed*dt
    if(dir)e.phase+=dt*9
    return
  }
  if(e.kind==='boba'){
    // Commit to the visible line for the whole windup. No homing after release.
    const distance=Math.max(90,dist-53)
    e.slope=clamp((me.z+71-119)/distance,-.42,.5)
    state(e,'brew',tea.wind)
    sound(235,620,.4,'triangle',.04)
  }else if(e.kind==='pot'){
    state(e,'launch',.83)
  }else if(e.kind==='snail'&&e.previous!=='whip'){
    state(e,'whip',.86)
  }else if(e.kind==='stew'&&e.previous!=='slam'){
    e.from=e.x
    e.to=clamp(me.x,91,W-91)
    state(e,'aim',.67)
  }else if(e.kind==='soda')state(e,'shoot',.63)
  else if(e.kind==='donut')state(e,'spin',.78)
  else if(dist<127)state(e,'wind',e.elite ? .52 : .47)
  else e.x+=e.dir*e.speed*dt
  if(e.elite&&e.state==='walk'&&e.cd<=-1.5)e.previous=''
}
function melee(e,reach,height,damage,pull=false){
  const delta=(me.x-e.x)*e.dir
  if(delta>=-42&&delta<=reach&&me.z<height)
    hurt(damage,e.dir,e,pull?e.x+e.dir*78:undefined)
}
function updateFoe(e,dt){
  if(e===boss)return updateBoss(dt)
  if(e.caught||e.eaten)return
  e.blink=Math.max(0,e.blink-dt)
  e.left-=dt
  e.healCD-=dt
  e.cd-=dt
  if(e.state!=='leap')lift(e,dt)
  if(e.z>0&&e.state!=='leap')return
  switch(e.state){
    case 'walk':walk(e,dt);break
    case 'heal':
      if(!e.target.hp||e.target.eaten||e.left<=0){
        const t=e.target
        if(t.hp&&!t.eaten){
          const gain=Math.min(t.max-t.hp,t.elite?30:22)
          t.hp+=gain
          pop(t.x,floor-t.z-t.h-45,'+'+gain,mint)
          burst(t.x,floor-t.z-t.h*.6,mint)
          sound(502,1020,.29)
        }
        e.target=null
        e.healCD=4.7
        e.cd=.7
        state(e,'recover',.29)
      }
      break
    case 'brew':
      if(e.left<=0){
        const speed=tea.speed/Math.hypot(1,e.slope)
        shots.push({kind:'tea',source:e,x:e.x+e.dir*53,z:119,dir:e.dir,
          speed,vz:speed*e.slope,t:0,damage:tea.damage})
        e.cd=tea.cd
        state(e,'recover',.42)
        burst(e.x+e.dir*53,floor-119,tea.color,7)
        sound(660,95,.19,'triangle')
      }
      break
    case 'shoot':
      if(e.left<=0){
        fire(e,'bubble',e.dir,323,6)
        e.cd=2.55
        state(e,'recover',.3)
        sound(640,232,.13)
      }
      break
    case 'spin':
      if(e.left<=0){
        e.connected=false
        state(e,'roll',.81)
      }
      break
    case 'roll':
      e.x+=e.dir*584*dt
      e.phase+=dt*11*e.dir
      if(!e.connected&&Math.abs(e.x-me.x)<64&&me.z<83)e.connected=hurt(8,e.dir,e)
      if(e.left<=0||e.x<65||e.x>W-65){
        e.cd=1.8
        state(e,'recover',.72)
      }
      break
    case 'whip':
      if(e.left<=0){
        melee(e,462,112,10,true)
        sound(614,93,.24,'triangle')
        e.previous='whip'
        e.cd=1.36
        state(e,'lash',.36)
      }
      break
    case 'aim':
      if(e.left<=0)state(e,'leap',.72)
      break
    case 'leap':{
      const u=clamp(1-e.left/e.duration,0,1)
      e.x=e.from+(e.to-e.from)*u
      e.z=197*4*u*(1-u)
      if(e.left<=0){
        if(Math.abs(me.x-e.x)<141&&me.z<130)hurt(14,sign(me.x-e.x),e)
        for(const d of [-1,1])fire(e,'pepper',d,381,9)
        e.previous='slam'
        e.cd=2.05
        state(e,'land',.85)
        burst(e.x,floor,'#ff8026',25)
        quake(11)
        sound(167,27,.32,'sawtooth')
      }
      break
    }
    case 'launch':
      if(e.left<=0){
        e.connected=false
        state(e,'rocket',.61)
      }
      break
    case 'rocket':
      e.x+=e.dir*836*dt
      if(!e.connected&&Math.abs(me.x-e.x)<103&&me.z<120)e.connected=hurt(13,e.dir,e)
      if(e.left<=0||e.x<83||e.x>W-83){
        for(const d of [-1,1])fire(e,'pepper',d,332,7)
        quake(5)
        e.cd=2.34
        state(e,'recover',.89)
      }
      break
    case 'wind':
      if(e.left<=0){
        melee(e,154,115,e.elite?10:6)
        e.previous='punch'
        e.cd=e.elite?2.16:1.48
        state(e,'punch',.34)
      }
      break
    case 'punch':
      if(e.left<=0){
        if(!e.elite)melee(e,166,105,7)
        state(e,'recover',.36)
      }
      break
    default:if(e.left<=1e-9)state(e,'walk',0)
  }
  e.x=clamp(e.x,e.elite?87:56,W-(e.elite?87:56))
}
function updateShots(dt){
  for(const a of shots){
    a.t+=dt
    if(a.kind==='rock'){updateRock(a);continue}
    a.x+=a.dir*dt*a.speed
    if(a.kind==='tea'){
      // One collision for the whole splash, including its decorative pearl trail.
      a.z+=a.vz*dt
      if(a.z<0||a.z>floor||a.t>2.4){a.spent=true;continue}
      if(Math.abs(a.x-me.x)<46&&a.z>=me.z-12&&a.z<=me.z+140){
        a.spent=true
        if(hurt(a.damage,a.dir,a.source)&&p.hp>0){
          sticky=tea.duration
          pop(me.x,floor-me.z-141,'黏住了！',tea.color)
        }
        burst(a.x,floor-a.z,tea.color,14)
      }
      continue
    }
    if(Math.abs(a.x-me.x)<50&&me.z<a.z+22){
      hurt(a.damage,a.dir,a.source)
      burst(a.x,floor-a.z,a.kind==='pepper'?red:mint)
      a.spent=true
    }
  }
  shots=shots.filter(a=>a.x>-33&&a.x<W+33&&!a.spent)
}

// Oil runs on the map clock. It keeps falling even when the last enemy is stunned.
function updateHazards(dt){
  if(!pool)oilIn-=dt
  if(oilIn<=0&&foes.length){
    const firstPool=boss?.bar===2&&!boss.drinks
    const target=firstPool ? boss.x+rand(-164,164) : Math.random()<.64 ? me.x : rand(80,W-80)
    hazards.push({kind:'oil',x:clamp(target+rand(-69,69),69,W-69),r:92,total:1.52,t:1.52})
    oilIn=rand(4.1,6.5)-wave*.36
    sound(306,670,.25,'triangle')
  }
  for(const h of hazards){
    h.t-=dt
    if(h.t>0)continue
    const bomb=h.kind==='bomb', color=bomb?pink:'#ff902c'
    if(Math.abs(me.x-h.x)<h.r&&(bomb?me.z<112:true))hurt(bomb?13:9,sign(me.x-h.x))
    if(!bomb&&boss?.bar===2&&!pool)pool={x:h.x}
    for(const e of foes){
      if(e===boss||e.caught)continue
      if(Math.abs(e.x-h.x)>=h.r||(e.z>120&&bomb))continue
      const interrupted=['whip','aim','leap'].includes(e.state)
      stagger(e,bomb?1.86:1.08)
      if(interrupted)pop(e.x,floor-e.z-e.h-46,'打断！',gold)
    }
    effect('splash',h.x,floor,color,.43,{radius:h.r})
    burst(h.x,floor-38,color,bomb?34:25)
    quake(bomb?10:6)
    sound(131,24,.34,'sawtooth',.085)
  }
  hazards=hazards.filter(h=>h.t>0)
}
function update(dt){
  if(paused||ended)return
  time+=dt
  if(!started)return
  updateEffects(dt)
  if(film){updateFilm(dt);return}
  if(stop>0){stop-=dt;return}
  if(between>0){
    between=Math.max(0,between-dt)
    if(!between){
      if(boss){ended=true;level.win()}
      else if(wave===waves.length-1)startBoss()
      else spawn(wave+1)
    }
    return
  }
  elapsed+=dt
  field=field>dt+1e-9?field-dt:0
  const slow=field ? .2 : 1
  // Only weight walking on the final partial frame. Skill timing stays intact.
  walkPenalty=sticky>0&&dt>0?tea.slow*Math.min(1,sticky/dt):0
  updateHero(dt*(field?2:1))
  sticky=sticky>dt+1e-9?sticky-dt:0
  if(film)return
  if(foes.some(e=>!e.hp))foes=alive()
  for(const e of foes)updateFoe(e,dt*(e===boss&&e.state==='discard'?1:slow))
  if(foes.some(e=>e.eaten))foes=foes.filter(e=>!e.eaten)
  if(anger&&!foes.includes(anger))anger=null
  // Keep silhouettes readable, even when several enemies close in on the same side.
  for(let i=0;i<foes.length;i++)for(let j=i+1;j<foes.length;j++){
    const a=foes[i],b=foes[j]
    if(a.z||b.z||a.caught||b.caught||a.state==='roll'||b.state==='roll')continue
    const gap=(a.h+b.h)*.39-Math.abs(a.x-b.x)
    if(gap>0){
      const push=sign(a.x-b.x)*gap*dt*slow*6
      if(a!==boss&&a.state==='walk')a.x=clamp(a.x+push,61,W-61)
      if(b!==boss&&b.state==='walk')b.x=clamp(b.x-push,61,W-61)
    }
  }
  updateShots(dt*slow)
  updateHazards(dt)
  if(p.hp<=0){ended=true;level.lose();return}
  if(!foes.length&&!hazards.length){
    sticky=0
    shots=[]
    between=1.65
    charge=move=null
    sound(352,881,.32,'triangle')
  }
}

const touch=navigator.maxTouchPoints>0
// 手机沿用正式关卡的中心点和触控宽度，桌面保留原来的圆形按键。
const pads=touch?[
  ['left',86,626,136],['right',222,626,136],
  ['field',530,638,127,'K',knight?slash.name:'力场','#ff86b4'],
  ['punch',660,638,127,'U',knight?'连刺':'冲拳','#ffe191'],
  ['kick',790,638,127,'I',knight?'拔刀斩':'蓄踢','#ffc06a'],
  ['step',920,638,127,'O',knight?'一闪':'顺身','#79e9ff'],
  ['jab',1059,638,147,'J','普攻',gold],
  ['jump',1197,638,127,'空格','跳跃',mint]
]:[
  ['left',78,641,53,'A','左','#8caaff'],['right',202,641,53,'D','右','#8caaff'],
  ['jump',335,641,53,'空格','跳跃','#7bddd9'],
  ['field',651,642,53,'K',knight?slash.name:'力场',knight?mint:'#c49bff'],
  ['punch',783,641,53,'U',knight?'连刺':'冲拳','#83d9ff'],
  ['kick',912,641,53,'I',knight?'拔刀斩':'蓄踢','#ffa061'],
  ['step',1040,641,53,'O',knight?'一闪':'顺身',mint],
  ['jab',1190,628,69,'J',knight?'剑斩':'连击',gold]
]
if(knight)pads.push(['book',...(touch?[400,638,127]:[491,641,53]),'H','海克斯','#dac6ff'])
if(counter)pads.push(['tooth',...(touch?[400,638,127]:[501,643,45]),'F','回牙',cream])
const topKeys=touch?[['mute',416,55,39],['pause',1220,55,41]]:[['mute',1153,51,30],['pause',1230,51,30]]
function resetInputs(){
  inputs.clear()
  charge=null
  running=false
}
function pause(on){
  paused=on
  resetInputs()
}
function press(id,key){
  if(!ready||ended||!key||inputs.has(id))return
  if(!audio&&window.AudioContext)audio=new AudioContext()
  if(audio?.state==='suspended')audio.resume().catch(()=>{})
  if(key==='book'){toggleBook();return}
  if(key==='mute'){muted=!muted;return}
  if(key==='pause'){pause(!paused);return}
  if(paused){
    if(key==='exit'){ended=true;level.exit()}
    return
  }
  if(key==='exit')return
  if(between||film){
    if(['left','right','jab'].includes(key))inputs.set(id,key)
    return
  }
  if((key==='lasso'&&!anger)||(key==='tooth'&&!tooth)||(key==='field'&&p.energy<100))return
  if(held(key)){inputs.set(id,key);return}
  inputs.set(id,key)
  started=true
  action(key)
}
function release(id,cancel=false){
  const key=inputs.get(id)
  inputs.delete(id)
  if(key==='kick'&&!held('kick')&&charge){
    if(cancel)charge=null
    else if(knight)releaseDraw()
    else finishCharge(false)
  }
}
function point(ev){
  const rect=canvas.getBoundingClientRect()
  const u=(ev.clientX-rect.left)/rect.width,v=(ev.clientY-rect.top)/rect.height
  return rect.width<rect.height?[v*W,(1-u)*H]:[u*W,v*H]
}
// The follow-up prompt uses the same inputs as the skill buttons, including hold/release for I.
function comboPrompt(){
  if(!knight||!started||film||between)return
  if(anger)return ['lasso','F 牛仔捆绑',1]
  if(me.stun)return
  if(charge&&steps)return ['step','O 穿身斩',Math.min(1,charge.time/charge.duration)]
  if(move&&move.type!=='jab'&&move.type!=='thrust'&&!(move.type==='flash'&&move.crossed))return
  if(sword.ou&&!p.cd.punch&&move?.type!=='thrust')
    return ['punch','U 回身追刺',sword.ou/(has('ouTime')?1.68:1.18)]
  if(sword.ui&&!p.cd.kick&&move?.type!=='flash')
    return ['kick','I 借势拔刀',sword.ui/(has('uiTime')?1.55:1.05)]
}
function padAt(ev){
  const [x,y]=point(ev)
  if(paused&&y>474&&y<558&&Math.abs(x-640)<280)return x>640?'pause':'exit'
  for(const [key,cx,cy,r] of topKeys){
    if(touch){
      const top=16
      if(x>=cx-r&&x<cx+r&&y>=top&&y<top+2*r)return key
    }else if(Math.hypot(x-cx,y-cy)<r+8)return key
  }
  if(paused)return
  for(const [key,cx,cy,size] of pads){
    const dx=x-cx,dy=y-cy
    if(touch){
      if(dx< -size/2||dx>=size/2)continue
      if(key==='left'||key==='right'){if(y<538||y>=720)continue}
      else if(dy< -64||dy>=64)continue
    }else if(key==='book'&&started){
      if(Math.abs(dx)>=83||Math.abs(dy)>=39)continue
    }else if(Math.hypot(dx,dy)>=size+8)continue
    return key==='book'&&started?comboPrompt()?.[0]:key
  }
}
canvas.addEventListener('pointerdown',ev=>{
  ev.preventDefault()
  canvas.setPointerCapture(ev.pointerId)
  if(book){bookClick(...point(ev));return}
  press(ev.pointerId,padAt(ev))
})
canvas.addEventListener('pointermove',ev=>{
  const key=inputs.get(ev.pointerId)
  if(key!=='left'&&key!=='right')return
  const next=padAt(ev)
  if(next==='left'||next==='right')inputs.set(ev.pointerId,next)
})
canvas.addEventListener('pointerup',ev=>release(ev.pointerId))
for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,ev=>release(ev.pointerId,true))
canvas.addEventListener('contextmenu',ev=>ev.preventDefault())
addEventListener('keydown',ev=>{
  if(ev.ctrlKey||ev.metaKey||ev.altKey)return
  if(book||ev.code==='KeyH'&&knight){
    ev.preventDefault()
    if(!ev.repeat)book?bookKey(ev.code):toggleBook()
    return
  }
  if(!bindings[ev.code])return
  ev.preventDefault()
  if(!ev.repeat)press(ev.code,bindings[ev.code])
})
addEventListener('keyup',ev=>release(ev.code))
function suspend(){
  if(started&&!ended)pause(true)
  else resetInputs()
}
addEventListener('blur',suspend)
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
addEventListener('orientationchange',resetInputs)

// Canvas drawing in fixed 1280 × 720 coordinates.
const TAU=Math.PI*2
function rect(x,y,w,h,color,r=0,border='',width=2){
  ctx.beginPath()
  ctx.roundRect(x,y,w,h,r)
  paint(color,border,width)
}
function paint(fill,line,width){
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(line){ctx.strokeStyle=line;ctx.lineWidth=width;ctx.stroke()}
}
function oval(x,y,rx,ry,color,border='',width=2){
  ctx.beginPath()
  ctx.ellipse(x,y,rx,ry,0,0,TAU)
  paint(color,border,width)
}
function path(points,color,line='',width=2){
  ctx.beginPath()
  for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1])
  if(color)ctx.closePath()
  paint(color,line,width)
}
function label(text,x,y,size,color=cream,align='center',outline=0){
  ctx.font='900 '+size+'px "Microsoft YaHei", "PingFang SC", system-ui, sans-serif'
  ctx.textAlign=align
  ctx.textBaseline='middle'
  if(outline){ctx.strokeStyle=ink;ctx.lineWidth=outline;ctx.strokeText(text,x,y)}
  ctx.fillStyle=color
  ctx.fillText(text,x,y)
}
function arc(x,y,r,ratio,color,width=4){
  ctx.beginPath()
  ctx.arc(x,y,r,-Math.PI/2,TAU*clamp(ratio,0,1)-Math.PI/2)
  paint('',color,width)
}
function gradient(y,h,colors){
  const fill=ctx.createLinearGradient(0,y,0,y+h)
  colors.forEach(([stop,color])=>fill.addColorStop(stop,color))
  return fill
}
function back(){
  const height=art.city.height*1486/art.city.width
  ctx.drawImage(art.city,-scene,0,1486,height)
  rect(-12,-12,W+24,546,gradient(0,510,[[0,'#070f38bc'],[.26,'#12123318'],[.61,'#16114216'],[.84,'#10133193'],[1,'#071731ba']]))
  if(field)rect(-12,-12,W+24,547,'#2d146f77')
  if(move?.type==='dragon')rect(-12,-12,W+24,547,'#031b37ab')
  // Slow wisps of embers along the river.
  for(let i=0;i<30;i++){
    const phase=i*275.66+time
    const x=(i*213.4+time*8)%1332-20,y=485-((i*123.45+time*25)%346)
    oval(x+9*Math.sin(phase),y,1.9,1.9,i%3?'#ffd583be':'#ff8062be')
  }
  // Tiled promenade and the brass edging of the quay.
  const dock=gradient(466,253,[[0,'#68456a'],[.18,'#423357'],[.54,'#211f40'],[1,'#11172e']])
  rect(-20,462,W+40,280,dock)
  rect(-20,458,W+40,12,ink)
  rect(-20,460,W+40,4,'#fb9b65')
  rect(-20,470,W+40,2,'#c37972')
  for(let j=-8;j<=9;j++){
    const x=640+j*110-(scene%110)
    path([x,472,640+(x-640)*1.62,737],'','#201833aa',3)
    rect(x+5,462,42,3,'#ffedac')
  }
  for(const y of [487,513,552,610,699]){
    rect(-15,y,W+30,3,'#191534a8')
    rect(-15,y+3,W+30,1,'#c37d9d59')
  }
  rect(-15,545,W+30,205,gradient(545,175,[[0,'#10142d11'],[.73,'#080e2499'],[1,'#060c20da']]))
}
function shadow(x,z,w){
  oval(x,floor,w*(1-z/500),11,'#090c218c')
  oval(x,floor,w*.73,6,'#080c2599')
}
function sprite(sheet,frame,x,y,height,dir,anchor=.5){
  const [sx,sy,sw,sh]=frame
  const width=sw*height/sh
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(dir,1)
  ctx.drawImage(art[sheet],sx,sy,sw,sh,-width*anchor,-height,width,height)
  ctx.restore()
}

const greenFrames=[
  [94,7,155,306],[370,20,205,293],[667,80,226,233],[988,6,212,300],
  [21,325,270,290],[378,330,196,285],[652,332,261,283],[1016,329,189,286],
  [43,639,256,291],[370,642,224,288],[647,636,269,294],[997,622,185,308],
  [34,946,263,249],[318,955,305,243],[650,950,273,295],[987,941,218,304]
]
const guestFrames={
  qiao:[[77,6,281,436],[493,10,319,430],[938,10,340,430],[1450,0,252,444],
        [59,456,345,423],[494,451,354,429],[899,456,416,424],[1406,449,309,433]],
  xiao:[[66,10,295,430],[492,12,345,428],[946,12,336,430],[1433,4,277,437],
        [36,469,373,409],[497,466,350,411],[897,469,429,410],[1386,468,359,409]]
}
function fighterFrame(pose,x,y,dir,bob){
  if(knight){
    sprite(face,[pose%4*256,Math.floor(pose/4)*256,256,256],x,y,185+bob,-dir)
  }else if(face==='hero'){
    const frame=greenFrames[pose]
    sprite(face,frame,x,y,frame[3]*.566+bob,dir,pose===8 ? .34 : pose===10 ? .4 : .5)
  }else{
    const i=[0,0,0,3,1,2,1,2,4,6,5,3,5,6,7,3][pose]
    const frame=guestFrames[face][i]
    sprite(face,frame,x,y,frame[3]*.399+bob,dir,i===4 ? .36 : .5)
  }
}

const swordFrames=[
  [25,128,483,407,145,.46],[517,118,722,417,151,.57],
  [20,710,626,487,157,.57],[737,602,484,611,202,.29]
]
const moonFrames=[
  [10,203,593,366,132,.55],[746,25,508,506,200,.25],
  [3,637,537,557,198,.56],[584,798,654,440,147,.56]
]
function weapon(sheet,frame,x,y,d){
  const [sx,sy,w,h,height,anchor]=frame
  sprite(sheet,[sx,sy,w,h],x,y,height,-d,anchor)
}
function dragonArt(a,x,y){
  const t=a.t,d=a.dir
  const u=clamp((t-.235)/.168,0,1)
  const down=clamp((t-slash.peak)/(slash.impact-slash.peak),0,1)
  if(t>.369){
    const amount=clamp((t-.369)/.16,0,1)
    const opacity=amount*clamp((a.life-t)/.165,0,1)
    const width=(366+down*96)*(.68+amount*.32)
    const cx=clamp(x+d*(161+(a.reach*.55-161)*down),width*.5,W-width*.5)
    const cy=138+down*61
    ctx.save()
    ctx.globalAlpha=opacity
    ctx.translate(cx,cy)
    ctx.scale(d,1)
    ctx.shadowBlur=18
    ctx.shadowColor='#0fc7cb'
    ctx.drawImage(art['azure-dragon'],-width/2,0,width,width*2/3)
    ctx.restore()
    if(down>0){
      ctx.save()
      ctx.translate(x,floor-27)
      ctx.scale(d,1)
      ctx.globalAlpha=opacity
      for(const [i,color] of [mint,cream,gold].entries()){
        ctx.beginPath()
        ctx.moveTo(-72,-333)
        ctx.quadraticCurveTo(173,-375,a.reach-i*14,-355+369*down)
        ctx.quadraticCurveTo(167,-328+i*13,-72,-333)
        paint(color,'',1)
      }
      ctx.restore()
    }
  }
  if(t<slash.rise)weapon('maigei-skills',swordFrames[0],x,y,d)
  else if(t<.357)weapon('maigei-skills',swordFrames[3],x,y,d)
  else weapon('maigei-slash',moonFrames[t<.491?1:a.landed?3:2],x,y,d)
  if(t>=slash.rise&&t<.462){
    // Light streams from the rim into the raised sword, then the blade changes.
    const f=clamp((t-slash.rise)/.245,0,1)
    const hx=x-d*95,hy=y-177
    ctx.save()
    ctx.shadowColor=mint
    ctx.shadowBlur=20
    path([x-d*25,y-145,x-d*126,y-193],'',mint,5+u*6)
    for(let i=0;i<22;i++){
      const a=i*2.4+t*2,dist=(1-f)*(55+(i%6)*20)
      const vx=Math.cos(a),vy=Math.sin(a)
      path([hx+dist*vx,hy+dist*vy,hx+(dist+19)*vx,hy+(dist+19)*vy],'',i%3?mint:gold,3)
    }
    const r=(5+u*24)*(t>.37?Math.max(0,(.462-t)/.092):1)
    oval(hx,hy,r,r,cream)
    ctx.restore()
  }
  if(boss?.stun&&boss.bar===2)return
  const tx=clamp(x+((d>0?W-x:x)>294?205:-290)*d,boss?.memory?918:482,W-153)
  rect(tx-136,110,272,48,'#092535ed',14,gold,2)
  label(slash.name,tx,135,26,mint,'center',3)
}
// Glasses anchors in each 256px atlas cell (run, sword strikes, shout).
const angryEyes={run:[66,66,-.19],8:[108,81,-.16],9:[113,78,-.15],10:[109,70,-.13],14:[98,51,-.24]}
function angryPose(x,y,dir,pose,whip=false){
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(-dir*185/256,185/256)
  ctx.translate(-128,-256)
  ctx.save()
  if(whip){
    // Keep the gauntlet, leaving the sword outside the whip pose.
    path([0,0,256,0,256,256,0,256,0,186,82,148,71,108,0,108],'')
    ctx.clip()
  }
  ctx.shadowColor='#ff3318'
  ctx.shadowBlur=10
  ctx.drawImage(art.maigei,pose%4*256,Math.floor(pose/4)*256,256,256,0,0,256,256)
  ctx.restore()
  // Expression follows the tilt of the glasses in each pose.
  const [ex,ey,tilt]=angryEyes[pose]||angryEyes.run
  ctx.translate(ex,ey)
  ctx.rotate(tilt)
  oval(2,-3,31,19,'#eb311957')
  for(const side of [-1,1]){
    ctx.save()
    ctx.scale(side,1)
    path([2,-6,28,-11,25,5,6,7],'#9d151f',ink,2)
    path([4,-3,24,-8,20,2,9,3],'#fff6a0')
    path([2,-5,14,-16,34,-18,19,-12,6,-2],'#321423')
    ctx.restore()
  }
  if(pose!==14)path([-7,18,8,15,17,19,1,25],cream,'#4a151d',2)
  ctx.translate(39,-29+Math.sin(time*16)*2)
  for(let i=0;i<4;i++){
    ctx.rotate(Math.PI/2)
    const vein=[2,-14,4,-5,14,-3]
    path(vein,'',cream,8)
    path(vein,'','#ed1927',4)
  }
  ctx.restore()
}
function drawLasso(a,x,y){
  const e=a.target,dir=sign(e.x-x)
  const cast=clamp(a.t/.1,0,1),pull=clamp((a.t-.1)/.23,0,1)
  const recoil=clamp((a.t-.39)/.13,0,1)
  const drive=cast*12-10*pull+10*Math.sin(recoil*Math.PI)
  const body=x+dir*drive
  const extended=a.t>.035&&recoil<.8
  angryPose(body,y,dir,extended?10:14,extended)
  const hand=body+dir*(extended?34:44),hy=y-(extended?96:95)
  const dx=e.x-hand,dy=floor-e.z-e.h*.54-hy
  const length=Math.hypot(dx,dy)*(1-(1-cast)**2)*(1-recoil)
  if(length<1)return
  ctx.save()
  ctx.translate(hand,hy)
  ctx.rotate(Math.atan2(dy,dx))
  // A taut leather lash with a bright cutting edge, running from the fist to the attacker.
  const grip=Math.min(22,length*.3)
  const width=a.cracked?7:4
  path([0,-width,grip,-width,length,-1,length,1,grip,width,0,width],'#bc3020',ink,4)
  path([grip,-2,length,0,grip,1],'#ffd267')
  rect(-4,-5,grip+4,10,'#442135',3,ink,2)
  for(const at of [0,grip-3])rect(at,-5,3,10,gold)
  for(let i=grip+6;i<length-6;i+=13){
    const h=width*(1-i/length)
    path([i-2,-h,i+2,h],'','#662330',2)
  }
  const snap=a.cracked?1-recoil:1-pull
  if(snap>0)for(const side of [-1,1]){
    const offset=side*(8+9*(1-snap))
    const start=length*(side>0 ? .31:.05)
    path([start,offset,length,offset,start+length*.14,offset+side*4*snap],cream)
  }
  if(a.cracked||cast>.96&&pull<.28){
    const size=a.cracked?47*(1-recoil):24
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4+.24
      ctx.save()
      ctx.translate(length,0)
      ctx.rotate(angle)
      path([0,-6,size*(i%2 ? .6:1),0,0,6],i%2?cream:gold)
      ctx.restore()
    }
    oval(length,0,8,8,cream)
  }
  ctx.restore()
}
function swordArt(){
  const x=me.x,y=floor-me.z,a=move
  if(a?.type==='lasso')return drawLasso(a,x,y)
  if(a?.type==='dragon'){dragonArt(a,x,y);return}
  const pose=charge?0:a.type==='draw'?(a.cut?2:0):a.type==='flash'?(a.released?1:0):
    (a.index&&a.t-.056-(a.index-1)*a.spacing<.094?1:0)
  if(a?.type==='flash'&&a.released){
    for(let i=0;i<5;i++){
      const h=y-64-i*9
      path([a.from,h,x+me.dir*(73+i*5),h-8],'',i===2?cream:'#6eeaffb9',i===2?6:2)
    }
    ctx.save()
    ctx.globalAlpha=.24
    weapon('maigei-skills',swordFrames[0],a.from,y,me.dir)
    ctx.restore()
  }
  if(charge){
    const u=Math.min(1,charge.time/charge.duration)
    const radius=drawRadius(u,charge.follow),color=u===1?gold:mint
    oval(x,y-82,radius,radius,color+'15',color,3)
    oval(x,y-4,radius,14,color+'33',color,2)
    rect(x-56,y-172,112,13,ink,6)
    rect(x-53,y-169,106*u,7,u===1?gold:mint,4)
    ctx.shadowColor=gold
    ctx.shadowBlur=22*u
  }
  weapon('maigei-skills',swordFrames[pose],x,y,me.dir)
  if(!pose)label('✦',x-14*me.dir,y-63,charge?24+14*Math.sin(time*16):26,gold)
}
function bladeEffect(f,ratio){
  if(f.kind==='stab'){
    const tip=f.x+f.dir*f.reach
    path([f.x,f.y-6*ratio,tip,f.y,f.x,f.y+6*ratio],f.color,cream,1)
  }
  if(f.kind==='circle'){
    ctx.save()
    ctx.translate(f.x,f.y)
    ctx.shadowBlur=18
    ctx.shadowColor=f.color
    const r=f.radius*(1-.4*ratio**4)
    oval(0,0,r,r,f.color+'17',f.color,3)
    for(let i=0;i<3;i++){
      const a=i*TAU/3+ratio*4
      ctx.beginPath()
      ctx.arc(0,0,r,a,a+1.83)
      ctx.arc(0,0,r*(1-.13*ratio),a+1.83,a,true)
      paint(i===0?cream:f.color,'',0)
    }
    oval(0,15,r,47,'',cream,5*ratio)
    ctx.restore()
  }
}

function drawHero(){
  const {x,z,dir}=me,y=floor-z
  if(anger){
    const d=sign(anger.x-x)
    for(let i=-2;i<=2;i++){
      const u=(time*1.9+i*.23+1)%1
      const sx=x+i*22,sy=y-14-150*u
      path([sx-5,sy,sx+4,sy,sx-d*12,sy-32*(1-u)],i%2?red:gold)
    }
    if(!charge&&!move&&!running&&!z){
      angryPose(x+Math.sin(time*59)*1.6,y,d,14)
      return
    }
  }
  if(knight&&(charge||move&&move.type!=='jab')){
    ctx.save()
    swordArt()
    ctx.restore()
    return
  }
  const pose=me.stun?14:move?move.pose:z>0?(knight?5:3):running?4+Math.floor(time*12)%4:1
  const power=charge?Math.min(charge.time/1.05,1):0
  if(tooth){
    const tx=tooth.x, ty=floor-tooth.z-125+Math.sin(time*7)*5
    oval(tx,ty,28,28,'#ffcb413a',gold,3)
    rect(tx-18,ty-9,36,20,cream,[4,4,12,12],ink,3)
    path([tx,ty-8,tx,ty+8],'',ink,2)
  }
  ctx.save()
  if(move?.type==='step'||field&&running){
    for(let i=3;i>0;i--){
      ctx.globalAlpha=.1*(4-i)
      fighterFrame(pose,x-i*28*dir,y,dir,0)
    }
  }
  ctx.globalAlpha=me.immune>0&&Math.sin(time*36)>0 ? .62 : 1
  ctx.shadowBlur=power===1||field||sword.boost?23:5
  ctx.shadowColor=power===1?gold:field||sword.boost?mint:'#ffdbae'
  if(anger)angryPose(x,y,dir,pose)
  else fighterFrame(pose,x,y,dir,pose===1?Math.sin(time*4)*2:0)
  ctx.restore()
  if(power){
    rect(x-48,y-193,96,12,ink,5)
    rect(x-45,y-190,90*power,6,gold,3)
  }
  if(move&&move.type!=='step'){
    const progress=move.t/move.life
    ctx.save()
    ctx.translate(x,y-85)
    ctx.scale(move.dir,1)
    ctx.globalAlpha=1-progress
    for(let n=0;n<2;n++){
      ctx.beginPath()
      const start=-1+progress*1.1+n*.25
      ctx.arc(34,0,move.reach*.65-n*12,start,start+1.16)
      paint('',n?cream:knight?'#9beaff':gold,n?3:7)
    }
    ctx.restore()
  }
  if(!started){
    const ty=y-204+Math.sin(time*4)*4
    label('1P',x,ty-13,20,mint,'center',6)
    path([x-10,ty,x+10,ty,x,ty+10],mint,ink,2)
  }
}

// Separate poses keep the ladle, grabbing hand, mouth and feet aligned with each action.
const beanFrames=[
  [17,0,463,512],[505,16,503,481],[1071,23,450,489],
  [0,531,516,489],[524,512,479,512],[1018,515,515,505]
]
const globeFrames=[
  [0,4,490,505],[510,5,507,506],[1031,2,501,510],
  [0,526,512,498],[512,530,512,494],[1024,525,512,499]
]
function prop(kind,x,y,h,angle=0){
  const coords=kind==='rock'?[15,669,557,564]:[635,651,601,585]
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(angle)
  sprite('hotpot',coords,0,h/2,h,1)
  ctx.restore()
}
function drawPool(){
  const x=pool.x
  oval(x,511,104,18,'#691b2b','#ffdb65',3)
  oval(x,508,97,15,'#ed4420','#ff8722',3)
  for(let i=0;i<10;i++){
    const a=time*1.5+i*2.4
    oval(x+Math.cos(a)*79,508+Math.sin(a)*9,9,3,i%2?gold:'#9a1421')
    const y=497-(time*63+i*13)%51
    oval(x+Math.sin(6*i+time*.7)*63,y,3,4,'#ffae487d')
  }
}
function bossTell(){
  const b=boss,x=b.x,d=b.dir,s=b.state
  const u=b.duration?1-clamp(b.left/b.duration,0,1):0
  if(s==='summon')warning(b.spawnX,108,mint,u)
  if(s==='sob'){
    oval(x,412,108+63*u,96+60*u,'#80dcff30','#90eaff',4)
    arc(x,392,127,u,cream,7)
    for(let i=0;i<6;i++){
      const a=i*1.047+time*3
      oval(x+127*Math.cos(a),392+127*Math.sin(a),6,11,'#8edfff')
    }
  }
  if(s==='ladle'||s==='fist'){
    const reach=s==='fist'?249:233
    warning(x+d*reach/2,reach/2,red,u)
  }
  if(s==='rock')warning(b.aimX,100,'#ff8343',u*.48)
  if(s==='discard'){
    const tip=x+d*800
    ctx.save()
    ctx.setLineDash([12,9])
    path([x,432,tip,432],'','#ffcb66',5)
    ctx.restore()
    for(let i=0;i<3;i++){
      const xx=x+(248+i*38+190*u)*d
      path([xx-12*d,412,xx,431,xx-12*d,450],'',gold,6)
    }
  }
}
function drawBoss(){
  const b=boss,x=b.x,y=floor,d=b.dir,s=b.state
  const u=b.duration?1-clamp(b.left/b.duration,0,1):0
  const stride=b.walking?Math.sin(time*(b.memory?16:9)):0
  const bob=b.walking?Math.abs(stride)*7:Math.sin(time*4)*2
  const mini=b.bar===1||film&&film.t<4.1
  ctx.save()
  if(b.blink>0){ctx.shadowBlur=26;ctx.shadowColor=cream}
  if(mini){
    const i=film||s==='wail'?4:s==='bite'?5:s==='swipe'?3:
      ['summon','ladle','sob'].includes(s)?2:stride>0?1:0
    const jitter=s==='sob'?Math.sin(time*80)*5*u:0
    sprite('bean',beanFrames[i],x+jitter,y-bob,b.h,-d,i===3 ? .655:.5)
    if(s==='swipe'){
      ctx.beginPath()
      ctx.arc(x,403,156,d<0?2.48:-1.5,d<0?4.6:.67)
      paint('',cream,7*(1-u)+1)
    }
  }else{
    const i=s==='discard'||s==='fist'||s==='rock'&&u>.48?2:
      s==='smash'?3:s==='rock'?4:s==='sip'?5:stride>0?1:0
    const height=i===5?b.h*.79:b.h
    if(b.memory>0){
      ctx.save()
      ctx.globalAlpha=.5
      ctx.shadowColor=pink
      ctx.shadowBlur=23
      sprite('bean',beanFrames[1],x-d*142,y-25,212,-d)
      ctx.restore()
      for(let k=0;k<6;k++)label('✦',x+Math.cos(k*2.1+time)*156,y-183+Math.sin(k*2.1+time)*137,19,pink,'center',4)
    }
    sprite('globe',globeFrames[i],x,y-bob,height,-d,i===3 ? .6:.5)
    if(s==='discard'){
      const wind=u**4
      prop('ladle',x+d*(113-27*wind),214+214*wind,134-21*wind,1.53+wind*(TAU-1.53))
    }
    if(s==='rock'){
      const lift=clamp((u-.19)*2.65,0,1)
      prop('rock',x+d*78,479-lift*304,104+lift*53,-lift*.27)
    }
    if(s==='sip'&&pool&&!b.stun){
      const t=(b.duration-b.left)-.2-b.sips*1.13
      if(t>=0&&t<.78){
        for(let j=0;j<9;j++){
          const progress=(t*1.87+j/9)%1
          const tx=pool.x+(x+65*d-pool.x)*progress+7*Math.sin(7*progress)
          oval(tx,506-174*progress,9,12,j%2?'#ff982d':'#fc4217',gold,1)
        }
      }
      for(let j=0;j<2;j++)oval(x-15+j*30,y-height-16,10,10,j<b.sips?gold:ink,cream,2)
    }
  }
  ctx.restore()
  if(film)return
  if(b.stun>0){
    const ty=y-(s==='sip'?b.h*.79:b.h)-17
    rect(x-68,ty-19,136,37,'#191832f5',13,gold,2)
    label('眩晕 '+(Math.ceil(b.stun*10)/10).toFixed(1)+' 秒',x,ty,19,gold)
    stunStars(x,ty-26)
    return
  }
  const calls={summon:'上菜！',bite:'开吃！',sob:'绷不住了…',wail:'哇啊啊！',ladle:'炒勺横扫',
    discard:'飞勺！',rock:'巨石投掷',fist:'重拳',approach:'好香啊…',sip:'狂吸两口'}
  if(calls[s]){
    const ty=s==='sip'?y-74:Math.max(132,y-b.h-32)
    const tx=clamp(x,87,W-87)
    const w=calls[s].length*21+34
    rect(tx-w/2,ty-19,w,37,'#13132fee',13,cream,2)
    label(calls[s],tx,ty,20,s==='sip'||s==='bite'?mint:gold)
  }
}
function bossHud(){
  const x=touch?467:411,y=17,w=458,ratio=boss.hp/bossHealth[boss.bar-1]
  rect(x,y,w,82,'#0b1028ef',19,'#f9994b',3)
  label('碳水酵母',x+20,y+23,19,gold,'left')
  label(bossName(),x+w/2+16,y+23,23,cream)
  label(boss.bar===1?'Ⅰ':'Ⅱ',x+w-35,y+23,24,'#ffaf79')
  rect(x+19,y+43,w-38,20,'#43223a',6)
  const healing=boss.state==='sip'&&!boss.stun&&boss.hp<bossHealth[1]
  if(ratio)rect(x+19,y+43,(w-38)*ratio,20,healing?mint:boss.memory?pink:'#fb5b45',6)
  label(boss.hp+' / '+bossHealth[boss.bar-1],x+w/2,y+53,15,cream,'center',3)
  const power=boss.bar===1?boss.pressure/1.5:boss.memory/4.8
  if(power>0)rect(x+19,y+67,(w-38)*power,6,boss.bar===1?'#85ddff':pink,3)
  if(boss.memory>0&&!boss.stun){
    rect(512,108,256,37,'#641945df',13,pink)
    label('陷入回忆  ·  '+boss.memory.toFixed(1)+' 秒',640,126,20,cream)
  }
}
function bossHint(){
  const b=boss
  if(b.stun>0)return '首领眩晕中，趁机追击！'
  if(!started)return '按方向键开战　·　持续攻击会让她爆哭，震开全场'
  if(b.state==='discard'||shots.some(a=>a.kind==='ladle'))return '现在能动了！跳起或按 O 躲开飞勺'
  if(b.state==='bite')return '她在偷吃！抢先打掉食物，阻止回血'
  if(b.state==='sob')return '要爆哭了！她会把全场震开'
  if(b.state==='sip')return '吸油时每秒回血 '+oilHealPerSecond+' 点，趁她坐下全力攻击！'
  if(b.memory)return '她觉得自己只有 88 斤！小心快速连拳'
  if(b.state==='rock'||shots.some(a=>a.kind==='rock'))return '巨石已锁定落点，离开地面的橙圈'
  if(b.state==='approach')return '辣油引走了碳水教母，跟上去抢攻'
  if(foes.some(e=>e.kind==='pot'))return '击败火锅超人可回复 36 点生命'
  return b.bar===1?'持续攻击会引发爆哭，小心她抓食物回血':'躲过重拳，等她坐下喝辣油时反击'
}
function drawFilm(){
  const t=film.t
  if(t<.9){
    rect(0,0,W,73,ink)
    rect(0,620,W,100,ink)
    label('哇啊啊啊啊！',640,663,40,'#b8eaff')
    return
  }
  const u=clamp((t-2.1)/2,0,1)
  ctx.save()
  rect(0,0,W,H,'#190d30f2')
  const cx=640, cy=395
  for(let i=0;i<68;i++){
    const a=i*TAU/68, r=268+83*Math.sin(time*6+i*29)
    path([cx+r*Math.cos(a),cy+r*Math.sin(a),cx+895*Math.cos(a-.044),cy+895*Math.sin(a-.044),
      cx+895*Math.cos(a+.044),cy+895*Math.sin(a+.044)],i%2?'#aa2a52':'#f66836')
  }
  if(t<4.1){
    if(t<2.1){
      const h=320+Math.min(1,(t-.9)*3)*104
      sprite('bean',beanFrames[4],640,592,h,1)
    }else{
      const size=538+u*120
      ctx.drawImage(art.gulp,cx-size/2,cy-size*.64,size,size)
    }
    for(const piece of film.pieces){
      const enter=clamp((t-.9-piece.delay*.68)*3.7,0,1)
      const q=clamp((u-piece.delay*.44)/.56,0,1)
      if(!enter||q>=1)continue
      const angle=piece.angle+(t-.9)*1.55+q*2.4
      const radius=piece.radius*(1-q*q)
      const x=cx+Math.cos(angle)*radius,y=cy+Math.sin(angle)*radius*.54
      const h=piece.height*enter*(1-q**3)
      ctx.save()
      ctx.translate(x,y)
      ctx.rotate(angle*1.51)
      sprite('mobs',food[piece.kind].frames[0],0,h/2,h,1)
      ctx.restore()
    }
  }else{
    const f=clamp((t-4.1)/.47,0,1)
    const height=156+345*(1-(1-f)**3)+Math.sin(f*Math.PI)*42
    sprite('globe',globeFrames[2],640,606,height,1)
    prop('ladle',471,171,149,.3)
    if(f<1)rect(0,0,W,H,'rgba(255,244,197,'+(1-f)+')')
  }
  rect(0,0,W,70,ink)
  rect(0,615,W,105,ink)
  label('碳 水 酵 母',640,34,25,gold)
  label(t<2.1?'再来三十六份！':t<4.1?'一  口  闷  ！':'碳 水 教 母',640,667,43,t<4.1?cream:gold)
  ctx.restore()
}

function pearl(x,y,r){
  oval(x,y,r,r,'#321932',ink,1.8)
  oval(x-r*.26,y-r*.37,r*.36,r*.21,'#a67c99')
}
function drawBoba(e,by,ht){
  const brewing=e.state==='brew',u=brewing?1-e.left/e.duration:0
  const pulse=brewing?Math.sin(u*38)*u:0
  ctx.save()
  ctx.translate(e.x,by)
  ctx.scale(e.dir,ht/e.h)
  // Boots, swinging fists and a broad, sealed cup with a bent striped straw.
  for(const d of [-1,1]){
    const hop=e.state==='walk'?Math.sin(e.phase)*d*4:0
    oval(18*d+4,-8+hop,16,9,'#713352',ink,4)
    oval(18*d+8,-11+hop,7,2.5,'#fba3a9')
    const fy=-55+10*d-18*u
    path([29*d,-65,49*d,fy],'',ink,11)
    oval(49*d,fy,11,13,'#ffd994',ink,4)
    oval(49*d+2,fy-5,5,3,cream)
  }
  const bend=brewing?1:0
  const tube=[8,-104,17,-144,30,-144,53,-119-19*(1-bend)]
  path(tube,'',ink,18)
  path(tube,'','#ef3767',11)
  path([12,-119,14,-127],'',cream,11)
  path([35,-144+5*bend,40,-143+11*bend],'',cream,9)
  oval(53,-119-19*(1-bend),5,7,ink,'#ff8595',2)
  ctx.save()
  ctx.translate(0,-65)
  ctx.scale(1+u*.13+pulse*.025,1-u*.05)
  ctx.translate(0,65)
  const cup=[-42,-111,42,-111,31,-20,23,-13,-23,-13,-31,-20]
  path(cup,gradient(-111,99,[[0,'#fff3cf'],[.32,'#ffc679'],[.78,'#d6803b'],[1,'#813653']]),ink,5)
  ctx.save()
  ctx.clip()
  path([-42,-95,-8,-89,13,-98,44,-91,43,-112,-42,-112],'#fff4d1')
  for(let i=0;i<6;i++)oval(-35+14*i,-93+Math.sin(i+time*4)*3,9,5,'#fff4d1')
  for(const [x,y,r] of [[-25,-38,8],[-10,-42,7],[6,-38,9],[23,-42,8],[-19,-24,9],[-2,-24,8],[16,-24,9]])
    pearl(x,y+Math.sin(time*5+x)*(1+4*u),r)
  path([-34,-89,-28,-35],'','#fffae793',5)
  ctx.restore()
  rect(-47,-119,94,15,'#ff5375',7,ink,4)
  rect(-41,-116,79,4,'#ffdabd',2)
  for(const d of [-1,1]){
    const x=5+17*d
    oval(x,-74,10,12,cream,ink,3)
    oval(x+3,-73,5,8,ink)
    oval(x+4,-77,2,2,cream)
    path([x-11*d,-80,x+10*d,-90-3*u],'',ink,5)
    oval(5+24*d,-60,5+4*u,3+3*u,'#f16c55')
  }
  if(brewing)oval(5,-56,5+u*3,5+u*3,ink,cream,2)
  else path([-5,-58,3,-52,16,-60],'',ink,4)
  ctx.restore()
  if(brewing){
    arc(53,-119,20,u,tea.color,5)
    oval(53,-119,4+u*9,4+u*9,tea.color,cream,2)
    pearl(53,-119,3+u*4)
  }
  ctx.restore()
}
function drawTea(a){
  ctx.save()
  ctx.translate(a.x,floor-a.z)
  ctx.scale(a.dir,1)
  ctx.rotate(-Math.atan2(a.vz,a.speed))
  const tail=Math.min(1,a.t*6)
  for(let i=4;i>=1;i--){
    const r=12-i*1.6,x=-i*19*tail,y=Math.sin(a.t*22+i*5)*8*tail
    oval(x,y,r*1.55,r,tea.color,ink,2)
    if(i%2===0)pearl(x,y,r*.69)
    else oval(x,y-4,r*.7,2,cream)
  }
  oval(0,0,23,16,tea.color,ink,3)
  oval(2,-7,12,4,cream)
  pearl(5,2,10)
  ctx.restore()
}
function drawFoe(e){
  if(e===boss)return drawBoss()
  const {state:s,kind:k,x,h,color}=e
  const active=['rocket','roll','spin','heal','shoot','lash','punch','land'].includes(s)
  const frame=e.frames?.[Number(active)]
  const by=floor-e.z
  const ht=e.caught ? h*clamp(boss.left/boss.duration+.25,.25,1) : h+(s==='walk'?Math.sin(time*4+e.phase)*2.6:0)
  const y=by-ht
  ctx.save()
  if(e.blink>0||s==='heal'){
    ctx.shadowBlur=19
    ctx.shadowColor=s==='heal'?mint:cream
  }
  if(k==='boba')drawBoba(e,by,ht)
  else if(k==='donut'&&active){
    ctx.translate(x,by-h/2)
    ctx.rotate(s==='roll'?e.phase:time*e.dir*8)
    sprite('mobs',frame,0,h/2,h,-e.dir)
  }else{
    const whip=k==='snail'&&active
    const height=ht*(whip ? .9 : active&&k==='soda' ? .83 : 1)
    sprite(k==='pot'?'hotpot':e.elite?'bowls':'mobs',frame,x,by,height,-e.dir,k==='pot'&&active ? .65 : whip ? .65 : k==='chicken'&&active ? .61 : .5)
  }
  ctx.restore()
  if(e.caught)return
  const width=e.elite?172:99, tx=clamp(x,width*.55,W-width*.55)
  const signals={brew:'蓄力喷射',launch:'冲拳',wind:'出拳',spin:'滚动',whip:'米粉鞭',aim:'跳砸',leap:'跳砸',heal:'回血中',dizzy:'眩晕',shoot:'气泡'}
  const signal=signals[s]
  const tip=e.elite&&k!=='pot' ? (signal?e.name+' · '+signal:'精英 · '+e.name) : signal||e.name
  const col=s==='heal'?mint:s==='dizzy'?gold:signal?'#ff956b':color
  const ty=Math.max(126,y-26)
  rect(tx-width/2,ty-16,width,34,'#0b1028e8',9,e.elite?gold:ink,2)
  label(tip,tx,ty-3,e.elite?19:17,col)
  rect(tx-width/2+6,ty+8,width-12,6,'#55263b',3)
  rect(tx-width/2+6,ty+8,(width-12)*e.hp/e.max,6,e.elite?'#ff7151':color,3)
  if(s==='dizzy')stunStars(x,ty-26)
}
function stunStars(x,y){
  for(let i=0;i<3;i++)label('✦',x+Math.cos(time*7+i*2.1)*36,y+Math.sin(time*7+i*2.1)*6,22,gold,'center',3)
}
function warning(x,r,color,ratio){
  oval(x,floor,r,19,color+'45',ink,6)
  oval(x,floor,r,19,'',color,3)
  oval(x,floor,r*ratio,18*ratio,color+'74',cream,1.6)
}
function tell(e){
  if(e===boss)return bossTell()
  if(e.caught)return
  const {state:s,x,dir:d}=e, u=e.duration?1-e.left/e.duration:0
  if(s==='brew'){
    const px=x+53*d,py=floor-e.z-119
    const reach=Math.min(640,e.slope<0?(floor-py)/-e.slope:Infinity)
    ctx.save()
    ctx.setLineDash([12,10])
    ctx.lineDashOffset=-time*42
    const ray=[px,py,px+d*reach,py-reach*e.slope]
    path(ray,'',ink,7)
    path(ray,'',u>.74?'#ff725a':tea.color,4)
    ctx.restore()
    for(const t of [.28,.58,.88]){
      const dx=reach*t
      const ax=px+d*dx,ay=py-e.slope*dx
      path([ax-9*d,ay-7,ax,ay,ax-9*d,ay+7],'',cream,3)
    }
  }
  if(s==='aim'||s==='leap')warning(e.to,141,'#ff5539',s==='aim'?u*.47:.47+.53*u)
  if(['wind','whip','spin','launch'].includes(s)){
    const range=s==='whip'?462:s==='spin'||s==='launch'?490:164
    const color=s==='whip'?'#fff09a':s==='spin'?pink:'#ff684b'
    rect(x+(d<0?-range:0),floor-12,range,14,color+'60',6)
    rect(x+(d<0?-range*u:0),floor-5,range*u,5,color,3)
    for(let i=1;i<=3;i++){
      const px=x+d*(range-27*i+10*u)
      path([px-d*9,481,px,491,px-d*9,501],'',color,5)
    }
  }
  if(s==='heal'){
    const other=e.target
    const x2=other.x,y2=floor-other.z-other.h*.61
    ctx.save()
    ctx.setLineDash([13,8])
    ctx.lineDashOffset=-time*56
    path([x,floor-82,x2,y2],'',mint,5)
    ctx.restore()
    arc(x,floor-78,63,u,mint,5)
    for(let i=0;i<4;i++){
      const a=time*3+i*Math.PI/2
      label('+',x2+64*Math.cos(a),y2+64*Math.sin(a),33,mint,'center',4)
    }
  }
}
function drawWhip(e){
  const distance=462*Math.min(1,e.left/.26)
  for(let i=-1;i<=1;i++)for(const line of [true,false]){
    ctx.beginPath()
    for(let n=0;n<=44;n++){
      const u=n/44
      ctx.lineTo(e.x+e.dir*distance*u,431+i*8+Math.sin(u*13+time*16+i)*11)
    }
    paint('',line?ink:cream,line?9:5)
  }
}
function drawShot(a){
  if(a.kind==='tea')return drawTea(a)
  const x=a.x,y=floor-a.z
  if(a.kind==='rock'){
    warning(a.to,100,'#ff8343',.48+.52*a.t/a.duration)
    prop('rock',x,y,126,a.t*4)
  }else if(a.kind==='ladle'){
    prop('ladle',x,y,113,a.t*14*a.dir)
  }else if(a.kind==='pepper'){
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(a.dir,1)
    path([-59,19,-8,5,-18,-23,4,-16,1,-51,28,-10,31,17],'#ff5128',ink,3)
    path([-43,18,6,9,5,-12,20,4,24,15],gold)
    ctx.restore()
  }else{
    oval(x,y,20,20,'#27eec197',cream,3)
    oval(x-6,y-7,5,5,cream)
    oval(x-29*a.dir,y+9,6,6,'#78f9db9c',mint,2)
  }
}
function drawHazard(h){
  const u=1-h.t/h.total, bomb=h.kind==='bomb',color=bomb?pink:'#ffa332'
  warning(h.x,h.r,color,u)
  if(bomb){
    const y=floor-33-Math.abs(Math.sin(time*10))*9
    ctx.save()
    ctx.globalAlpha=.72+.28*Math.sin(22*time)
    sprite('mobs',food.donut.frames[1],h.x,y+29,67,1)
    ctx.restore()
    arc(h.x,y-4,39,u,cream,5)
    label('快爆了！',h.x,y-61,22,pink,'center',6)
  }else{
    const y=108+383*Math.max(0,1-h.t/.6)**2
    const x=clamp(h.x,74,W-74)
    ctx.save()
    ctx.setLineDash([9,9])
    path([x,y,x,floor-15],'','#ffbd57c0',3)
    ctx.restore()
    if(h.t>.6){
      rect(x-58,148,116,35,'#b7351a',12,gold,2)
      label('火锅热油',x,166,20,cream)
    }
    ctx.save()
    ctx.translate(x,y)
    ctx.beginPath()
    ctx.moveTo(0,-40)
    ctx.bezierCurveTo(7,-13,26,-13,22,7)
    ctx.bezierCurveTo(17,32,-22,29,-22,4)
    ctx.quadraticCurveTo(-21,-9,0,-40)
    paint('#fa5518','#ffda58',4)
    oval(-8,6,5,9,'#ffe689')
    oval(18,-26,5,8,'#ffb52b')
    ctx.restore()
  }
}
function drawFx(){
  for(const f of effects){
    const ratio=f.t/f.life
    ctx.globalAlpha=Math.min(1,ratio*2.6)
    if(f.kind==='stab'||f.kind==='circle')bladeEffect(f,ratio)
    if(f.kind==='text')label(f.text,f.x,f.y,23+Math.max(0,ratio-.8)*22,f.color,'center',5)
    if(f.kind==='spark')path([f.x,f.y,f.x-f.vx*.042,f.y-f.vy*.042],'',f.color,4)
    if(f.kind==='ring')oval(f.x,f.y,f.radius*(1-ratio),f.radius*(1-ratio),'',f.color,8*ratio)
    if(f.kind==='splash'){
      const r=f.radius
      oval(f.x,f.y,r,18,f.color+'87',cream,3)
      for(let i=-4;i<=4;i++){
        const x=f.x+i*r/5
        const y=f.y-(1-Math.abs(i)/6)*(130+Math.cos(i*16)*47)*Math.sin(Math.PI*ratio)
        path([x-r/5,f.y,x+i*6,y,x+r/5,f.y],f.color)
        path([x-13,f.y,x+i*4,y*.68+f.y*.32,x+13,f.y],cream)
      }
    }
  }
  ctx.globalAlpha=1
}

function hud(){
  // Portrait, health and energy share the native character and campaign stats.
  rect(46,17,332,86,'#0c122bee',23,'#3b4160',3)
  const [sx,sy,w]={
    hero:[105,9,122],maigei:[62,0,142],qiao:[100,10,225],xiao:[122,15,220]
  }[face]
  oval(65,60,47,47,character.color,ink,6)
  ctx.save()
  oval(65,60,40,40,ink)
  ctx.clip()
  ctx.drawImage(art[face],sx,sy,w,w,25,20,80,80)
  ctx.restore()
  label(character.name,124,38,23,cream,'left')
  label('Lv.'+p.level,353,38,18,gold,'right')
  rect(124,54,231,20,'#54283e',6)
  rect(124,54,231*p.hp/p.maxHp,20,mint,6)
  label(p.hp+' / '+p.maxHp,239,64,15,cream,'center',3)
  rect(124,81,231,10,'#3c3850',5)
  if(p.energy||field)rect(124,81,231*(field?field/fieldDuration:p.energy/100),10,field?'#bc93ff':gold,5)
  for(let i=1;i<5;i++)rect(124+231*i/5,81,2,10,ink)
  if(boss)bossHud()
  else{
    ctx.save()
    ctx.translate(640,0)
    path([-147,-8,147,-8,126,70,102,86,-102,86,-126,70],'#0c1026ef',ink,5)
    path([-140,-5,-120,66,-100,79,100,79,120,66,140,-5],'','#ffac53',3)
    label('热 量 城',-41,30,28,gold)
    label((wave+1)+' / '+waves.length+' 波',62,31,18,cream)
    for(let i=0;i<waves.length;i++)rect(-90+i*46,56,41,7,i<=wave?i===wave?gold:mint:'#404263',3)
    ctx.restore()
  }
  rect(938,23,164,56,'#0e142eee',18,'#595070',2)
  label('击倒',978,50,19,cream)
  label(boss?level.kills:level.kills+' / '+totalFoes,1047,50,23,gold)
  for(const [type,x,y] of topKeys){
    if(touch)oval(x,y,28,28,ink,cream,3)
    else oval(x,y,29,29,'#0e142eee','#827894',2)
    if(type==='pause'){
      if(paused)path([x-8,y-11,x+11,y,x-8,y+11],cream)
      else for(const offset of [-9,3])rect(x+offset,y-11,6,22,cream,2)
    }else{
      path([x-16,y-5,x-10,y-5,x-2,y-12,x-2,y+12,x-10,y+5,x-16,y+5],cream)
      if(muted){
        path([x+5,y-6,x+15,y+6],'',red,3)
        path([x+15,y-6,x+5,y+6],'',red,3)
      }else for(let i=0;i<2;i++){
        ctx.beginPath()
        ctx.arc(x-1,y,9+i*7,-.8,.8)
        paint('',cream,3)
      }
    }
  }
  if(sticky>0){
    const y=(field||tooth||anger||chargedSword||p.cd.lasso?151:111)+(sword.boost?48:0)
    rect(34,y,215,40,'#27172aee',11,tea.color,2)
    pearl(52,y+17,9)
    label('移速 −'+Math.round(tea.slow*100)+'%   '+(Math.ceil(sticky*10-1e-9)/10).toFixed(1)+'s',151,y+17,20,tea.color)
    rect(44,y+32,195*sticky/tea.duration,4,tea.color,2)
  }
  if(sword.boost>0){
    rect(34,111,300,40,'#091f32f0',10,mint)
    label('攻击 +30%  防御 +30%   '+sword.boost.toFixed(1)+' 秒',184,129,19,mint)
    rect(43,144,282*sword.boost/sword.maxBoost,4,mint,2)
  }
  if(p.cd.lasso){
    const y=sword.boost?159:111
    rect(211,y,167,33,'#161836f0',10)
    label('捆绑冷却 '+p.cd.lasso.toFixed(1)+'s',294,y+16,18,cream)
  }
  if(field||chargedSword||tooth||anger){
    const effect=anger?'发怒！  F 捆绑':field?'动漫力场  '+field.toFixed(1)+' s':chargedSword?'剑心  +'+(has('edge')?8:6):'回牙  '+tooth.life.toFixed(1)+' s'
    const top=sword.boost?159:111
    rect(34,top,173,33,'#161836f0',10)
    label(effect,121,top+16,18,anger?'#ff856e':field?'#daaaff':gold)
  }
}
function touchButton([key,x,y,w,,name,color]){
  const on=held(key)
  if(key==='left'||key==='right'){
    oval(x,y,58,58,on?mint:'#171329db',cream,4)
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(key==='left'?-1.45:1.45,1.45)
    path([-11,-17,0,-17,14,0,0,17,-11,17,2,0],cream,ink,3)
    ctx.restore()
    return
  }
  if(key==='tooth'&&!tooth)return
  const prompt=key==='book'&&started?comboPrompt():null
  if(key==='book'&&started&&!prompt)return
  const wait=key==='field'?field||sword.boost:key==='step'&&steps?0:p.cd[key]
  const off=wait>0||key==='field'&&(p.energy<100||move?.type==='dragon')
  const text=off?cream:ink
  ctx.save()
  ctx.translate(x,y+(on?4:0))
  ctx.scale(1,1.32)
  const left=-w/2+3,right=left+w-7
  function ribbon(top,fill){
    path([left+10,top,right,top,right-10,top+70,left,top+70],fill,ink,4)
  }
  ribbon(-29,ink)
  ribbon(-36,anger&&key==='book'?'#ff856e':prompt?mint:off?'#5b536c':color)
  if(prompt){
    label(prompt[1].slice(2),0,-5,22,ink)
    rect(-43,15,86,5,ink,2)
    rect(-43,15,86*prompt[2],5,gold,2)
  }else if(key==='field'&&!wait){
    label(name,knight?4:0,-10,knight?16:21,text)
    label(p.energy===100?'就绪':p.energy+'%',0,14,16,text)
  }else label(wait?wait.toFixed(1):name,0,0,23,text)
  if(key==='step')for(let i=0;i<2;i++)oval(28+i*13,-25,5,5,i<steps?mint:'#393557',ink,2)
  ctx.restore()
}
function controls(){
  if(touch){
    rect(0,575,W,145,gradient(575,145,[[0,'#0b092000'],[1,'#100822ef']]))
    for(const pad of pads)touchButton(pad)
  }else desktopButtons()
  const bossAction=boss&&(!started||['discard','sip','bite','sob'].includes(boss.state))
  const tip=bossAction?bossHint():!started?'按 A / D 或点方向键开打　·　按住 J 连击　·　P 暂停查看招式':
    hazards.some(h=>h.kind==='oil')?'注意落油！离开橙圈，热油也能烫晕敌人':
    hazards.some(h=>h.kind==='bomb')?'甜甜圈要炸了！跳起或冲出粉圈':boss?bossHint():waves[wave].tip
  ctx.font='900 19px "Microsoft YaHei", system-ui'
  const hint=knight&&!started?(touch?'点海克斯试装  ':'H 海克斯试装  ')+selectedCards.size+
    (touch?'/2　·　方向键开战　·　暂停查看连招':'/2　·　方向键开战　·　P 查看连招'):tip
  const width=ctx.measureText(hint).width+62
  rect(631-width/2,536,width,38,'#0c1025ee',18,'#52435d',2)
  label(hint,631,555,19,started?cream:gold)
}
function desktopButtons(){
  const cds=Combat.cooldown(p)
  cds.step=flashCooldown()
  for(const [key,x,cy,r,letter,name,color] of pads){
    if(key==='book'&&started){
      const prompt=comboPrompt()
      if(prompt){
        const [,title,progress]=prompt
        rect(x-82,cy-34,164,68,'#102637',16,mint)
        label(title,x,cy-6,21,mint)
        rect(x-63,cy+15,126,5,'#3e5775',3)
        rect(x-63,cy+15,126*progress,5,charge?gold:mint,3)
      }
      continue
    }
    const on=held(key), y=cy+(on?5:0)
    const disabled=key==='tooth' ? !tooth :
      key==='field' ? p.energy<100||!!field||!!sword.boost||move?.type==='dragon' :
      key==='step' ? !steps : p.cd[key]>0
    const wait=p.cd[key]||0
    const fill=disabled?'#33364d':color
    if(!on)oval(x,y+5,r+2,r+2,ink,ink,4)
    oval(x,y,r,r,fill,ink,4)
    oval(x,y,r-6,r-6,on?'#fff7de':disabled?'#191f3a':'#ffffff20',disabled?'#565875':'#fff7e1ab',2)
    const text=disabled?'#9c9dbc':ink
    if(key==='left'||key==='right'){
      const d=key==='left'?-1:1
      path([x+17*d,y-9,x-9*d,y-27,x-9*d,y+9],text)
      label(letter,x,y+23,18,text)
      continue
    }
    const show=key==='field'&&(field||sword.boost) ? Math.ceil(field||sword.boost)+'s' :
      wait&&(key!=='step'||!steps) ? wait.toFixed(1) : name
    label(show,x,y-10,show.length>=5?17:r>60?31:r<50?21:show.length===3?21:24,text)
    const keyWidth=letter.length>1?48:31
    rect(x-keyWidth/2,y+8,keyWidth,24,disabled?'#323953':ink,6)
    label(letter,x,y+20,16,disabled?'#b9bed5':cream)
    if(wait)arc(x,y,r-4,1-wait/cds[key],cream)
    if(key==='field'&&sword.boost)arc(x,y,r-4,sword.boost/sword.maxBoost,mint)
    else if(key==='field'&&p.energy>0&&!field)arc(x,y,r-4,p.energy/100,gold)
    if(key==='step')for(let i=0;i<2;i++)oval(x+31+i*14,y-40,7,7,i<steps?mint:'#393557',ink,3)
    if((key==='field'&&!disabled)||(key==='tooth'&&tooth))
      oval(x,y,r+3+2*Math.sin(time*8),r+3+2*Math.sin(time*8),'',gold,4)
  }
}
function overlay(){
  if(paused){
    rect(0,0,W,H,'#060a20c9')
    rect(295,114,690,486,'#161932',30,gold,4)
    label('热量城  ·  已暂停',640,169,35,gold)
    const list=knight?[
      ['F','受击发怒，牛仔捆绑拉回攻击者抽一鞭，冷却 5 秒'],
      ['U → I','连刺每段命中回 1 血，末刺接拔刀自带 '+(has('uiPower')?55:35)+'% 蓄力'],
      ['I → O','蓄力按 O 穿身斩，消耗两招冷却'],
      ['O → U','一闪穿过敌人后，按 U 回身追刺'],
      ['K',slash.name+'眩晕 '+slash.stun+' 秒，攻防 +30% 持续 '+(has('kTime')?'5.4':'5')+' 秒'],
      ['剑心','一闪后下一剑伤害 +'+(has('edge')?8:6)+'，大招增益期间不攒能']
    ]:[
      ['A / D','左右移动，空格或 W 二段跳'],
      ['J / O','按住连续攻击，顺身可穿过敌人'],
      ['U / I','冲拳命中后在空中按 I 接飞踢'],
      ['I → U','按住 I 蓄力，松手出招，蓄力时按 U 震开敌群'],
      ['K','能量满时开启 '+fieldDuration+' 秒力场，减速敌人'],
      [character.trait,character.desc]
    ]
    list.forEach(([key,desc],i)=>{
      label(key,355,232+i*39,20,mint,'left')
      label(desc,465,232+i*39,20,cream,'left')
    })
    rect(360,482,260,64,'#343958',16)
    rect(660,482,260,64,gold,16)
    label('L  返回菜单',490,514,23)
    label('P  继续战斗',790,514,23,ink)
    label('M  音效开关',640,571,16,'#bfb8d9')
  }else if(between){
    rect(395,194,490,128,'#0c1025ea',25,gold,3)
    const last=!!boss, entering=wave===waves.length-1
    label(last?'热量城  ·  清场！':entering?'首领来袭  ·  碳水酵母':'第 '+(wave+1)+' 波清场',640,238,36,gold)
    label(last?'击倒 '+level.kills+'    /    用时 '+Math.ceil(elapsed)+' 秒':entering?'补充体力  ·  迎战 88斤神秘女人':'休整回血  ·  准备下一波',640,285,21)
  }
}
function render(){
  ctx.lineJoin=ctx.lineCap='round'
  if(book){drawBook();return}
  ctx.save()
  if(!paused&&shake>0)ctx.translate(rand(-shake,shake),rand(-shake,shake))
  back()
  if(pool)drawPool()
  for(const e of foes)shadow(e.x,e.z,e.h*.43)
  shadow(me.x,me.z,64)
  for(const e of foes)tell(e)
  for(const e of foes)drawFoe(e)
  if(anger){
    const x=anger.x,y=floor-anger.z-anger.h-56+Math.sin(time*8)*4
    path([x-15,y,x+15,y,x,y+16],red,cream,3)
  }
  if(sticky>0){
    oval(me.x,floor-me.z-4,48,8,'#fca54ea6',tea.color,2)
    for(let i=-1;i<=1;i++)pearl(me.x+i*32,floor-me.z-9-6*Math.sin(time*8+i),6)
  }
  drawHero()
  for(const e of foes)if(e.state==='lash')drawWhip(e)
  for(const a of shots)drawShot(a)
  for(const h of hazards)drawHazard(h)
  drawFx()
  ctx.restore()
  if(flash)rect(0,0,W,H,'rgba('+(field?'165,111,255,':'255,70,65,')+flash+')')
  if(film){
    drawFilm()
    if(!paused){
      const [,x,y]=topKeys[1]
      oval(x,y,24,24,ink,'#aaa3b6')
      rect(x-7,y-9,5,18,cream,2)
      rect(x+2,y-9,5,18,cream,2)
    }
  }else{
    hud()
    controls()
  }
  overlay()
}

let last=0
function frame(now){
  const dt=Math.min(.075,(now-last)/1000)
  last=now
  if(!paused){
    const n=Math.max(1,Math.ceil(dt*120))
    for(let i=0;i<n;i++)update(dt/n)
    scene+=(Math.min(206,wave*48+me.x*.044)-scene)*dt*2
  }
  render()
  if(!ended)requestAnimationFrame(frame)
}
rect(0,0,W,H,ink)
label('热量城  ·  夜市开张中',640,360,30,gold)
Promise.all(['city','mobs','bowls','bean','globe','gulp','hotpot',face,...(knight?['maigei-skills','maigei-slash','azure-dragon']:[])].map(loadArt)).then(()=>{
  spawn(0)
  ready=true
  requestAnimationFrame(frame)
})
