const rand=n=>Math.floor(Math.random()*n), pick=a=>a[rand(a.length)]
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
function drawN(a,n) {
  const bag=a.slice()
  return Array.from({length:n},()=>bag.splice(rand(bag.length),1)[0])
}
const types=[
  ['烈焰','#ff654e','辣椒 烤鸡腿 热狗 炸虾 烤肠','熔岩角 烈火翅 喷射靴 火苗须 爆燃尾 火拳 红椒耳 烈阳环'],
  ['汽泡','#5edaff','可乐 汽水 西瓜 冰棒 椰子','冰晶角 汽水翼 冰刀鞋 气泡须 海豚尾 寒冰拳 水滴耳 清凉环'],
  ['弹力','#ff8cc5','章鱼 果冻 糯米团 棉花糖 甜甜圈','软糖角 云朵翼 弹簧腿 糯米须 触手尾 软胶拳 兔兔耳 粉糖环'],
  ['磁力','#9997ff','磁铁 电池 闹钟 灯泡 插头','电极角 电光翼 磁悬靴 雷达须 闪电尾 吸铁拳 音波耳 电磁环'],
  ['钢铁','#93accb','轮胎 螺母 锤子 铁罐 齿轮','钢钻角 机甲翼 滚轮腿 螺丝须 链球尾 铁锤拳 机械耳 齿轮环'],
  ['森林','#8bd351','仙人掌 蘑菇 竹笋 苹果 胡萝卜','荆棘角 叶片翼 树根腿 豆芽须 藤蔓尾 刺球拳 竹叶耳 花冠环'],
  ['轻盈','#70e7cb','羽毛 风扇 气球 纸飞机 云朵','风笛角 旋风翼 踏云靴 蒲公英须 风筝尾 轻羽拳 精灵耳 漂浮环'],
  ['星光','#ffbf35','星星 月亮 太阳 火箭 星球','新月角 极光翼 火箭腿 流星须 彗星尾 星辰拳 日冕耳 星轨环'],
  ['深海','#708eff','小鱼 螃蟹 贝壳 海星 鱿鱼','珊瑚角 鳍翼 脚蹼 珍珠须 鲨鱼尾 蟹钳 海螺耳 潮汐环'],
  ['香脆','#ffa353','芝士 披萨 薯条 汉堡 爆米花','脆筒角 酥皮翼 薯条腿 麦穗须 芝士尾 爆米拳 饼干耳 黄油环']
].map(([name,color,foods,parts],i)=>({name,color,foods:foods.split(' '),parts:parts.split(' '),i}))
// Each of the eight gags stays until the finish.
const forms=['喷火肠','汽水罐','果冻塔','老电视','洗衣机','毒蘑菇','电风扇','飞碟','咸鱼','汉堡']
const slots=['爆肌','眼球出走','腿精','分裂','飙车','厚唇','倒立','公转']
const bodyLines=[
  '火从哪儿喷，取决于哪头没打结。','别晃了！我现在全是气。','三层都是我，中间那层刚睡醒。',
  '雪花屏里有个台在播我的胃。','甩干程序启动。脑子忘了取。','脑袋撑伞了。人还在漏雨。',
  '嘴还没闭上，先吹了个中分。','地球没吃饱，我再转一圈。','翻身成功，另一面也熟了。','上下两片面包夹着我的尊严。'
]
const gagLines=['两条胳膊，八块腹肌，全靠吃。','眼睛先走一步，身体随后就到。','这腿量身高得从楼下开始。','一张嘴吃饭，三个人买单。','脚还没动，轮胎先下班了。','一开口就能把自己亲晕。','我没倒，倒的是整个世界。','刚吃的东西成了我的卫星。']
const oldMutations=new Map()
for(const t of types){
  const names=slots.map(k=>k+forms[t.i])
  t.parts.forEach((name,i)=>oldMutations.set(name,names[i]))
}
// Keep the first 50 food IDs intact for archived games. Each row adds one body per family.
const extraForms=[
  ['麻辣锅','火锅🍲 大蒜🧄 牛排🥩 洋葱🧅 培根🥓','我自己点的微辣，怎么能怪锅呢。'],
  ['珍珠茶','奶茶🧋 牛奶🥛 蜂蜜🍯 茶杯🍵 冰块🧊','珍珠卡在膝盖里，上楼自带响声。'],
  ['布丁','布丁🍮 鸡蛋🥚 蛋糕🍰 曲奇🍪 巧克力🍫','腿抖得很均匀，口感应该不错。'],
  ['收音机','天线📡 耳机🎧 话筒🎤 喇叭📣 音符🎵','正在播报一条来自盲肠的点歌。'],
  ['挖土机','砖头🧱 扳手🔧 镐头⛏️ 路障🚧 拖拉机🚜','挖到三室一厅，也没挖到腹肌。'],
  ['大菠萝','菠萝🍍 香蕉🍌 芒果🥭 猕猴桃🥝 葡萄🍇','头发做硬了，枕头先投了降。'],
  ['热气球','帐篷⛺ 篝火🔥 指南针🧭 背包🎒 地图🗺️','放一个屁就能申请降落了。'],
  ['黑洞','陨石☄️ 望远镜🔭 银河🌌 宇航服🧑‍🚀 黑球⚫','吸了整条银河，还是半糖。'],
  ['大河豚','热带鱼🐠 珊瑚🪸 虾米🦐 海豚🐬 泡泡🫧','有话好好说，别拿针。'],
  ['烤吐司','面包🍞 黄油🧈 煎蛋🍳 可颂🥐 法棍🥖','摔倒的时候果酱面总是朝下。'],

  ['爆竹','鞭炮🧨 红包🧧 灯笼🏮 烟花🎆 鼓🥁','别催，倒计时长在我头上。'],
  ['大浴缸','香皂🧼 花洒🚿 海绵🧽 浴缸🛁 马桶🚽','水温刚好，顺便把脑子泡开。'],
  ['弹簧床','枕边熊🧸 床🛏️ 沙发🛋️ 安眠药💊 闹铃🔔','我梦见自己睡在自己身上。'],
  ['大相机','相机📷 胶片🎞️ 闪电⚡ 放大镜🔍 录像机📹','快门按下去，拍到一张胃镜。'],
  ['大闹表','秒表⏱️ 沙漏⏳ 手表⌚ 钟摆🕰️ 铃铛🛎️','再响一次，我就把自己按掉。'],
  ['食人花','玫瑰🌹 向日葵🌻 樱花🌸 郁金香🌷 四叶草🍀','刚要浇水，水壶被我吃了。'],
  ['纸风筝','风筝🪁 丝带🎀 线团🧶 剪刀✂️ 白纸📄','收线的时候请把我也收走。'],
  ['许愿灯','蜡烛🕯️ 水晶球🔮 宝石💎 灯油🪔 魔杖🪄','三个愿望都许了再来一碗。'],
  ['小潜艇','船锚⚓ 救生圈🛟 轮船🚢 独木舟🛶 鲸鱼🐳','潜望镜里全是隔壁桌的菜。'],
  ['大饭团','米饭🍚 寿司🍣 饭团🍙 便当🍱 米饼🍘','裹紧我的海苔小被子。'],

  ['小火山','岩石🪨 火山🌋 恐龙🦖 化石🦴 沙漠🏜️','打个喷嚏，村里多了一座岛。'],
  ['冰沙机','柠檬🍋 草莓🍓 蓝莓🫐 桃子🍑 樱桃🍒','摇到均匀了，眼睛还在转。'],
  ['大皮球','足球⚽ 网球🎾 篮球🏀 排球🏐 橄榄球🏈','裁判，踢我算犯规吗？'],
  ['掌机','手柄🎮 摇杆🕹️ 磁盘💾 光盘💿 键盘⌨️','存档成功，读档要重新消化。'],
  ['大火车','火车🚂 车票🎫 行李箱🧳 铁轨🛤️ 红绿灯🚦','下一站，十二指肠。'],
  ['树桩','木头🪵 枫叶🍁 栗子🌰 橡树🌳 松树🌲','数了数年轮，刚满五口。'],
  ['大雨伞','雨伞☂️ 水滴💧 雨衣🧥 雪花❄️ 彩虹🌈','收伞前记得把我的脸抽出来。'],
  ['星座猫','猫咪🐱 线轴🧵 小老虎🐯 爪印🐾 老鼠🐭','九条命，有八条在赖床。'],
  ['水母','水母🪼 海浪🌊 螺壳🐚 龙虾🦞 海豹🦭','没长脑子，省下不少烦恼。'],
  ['拉面碗','拉面🍜 筷子🥢 饺子🥟 鸣门卷🍥 汤勺🥄','刚把刘海嗦进去了。'],

  ['烤肉串','肉串🍢 烤肉🍖 烤红薯🍠 玉米🌽 叉子🍴','翻面靠自己，撒料靠风。'],
  ['雪人','雪人⛄ 围巾🧣 手套🧤 滑雪板🎿 冰鞋⛸️','快合影，我只剩下半杯了。'],
  ['拳击套','拳套🥊 金牌🥇 绷带🩹 奖杯🏆 武道服🥋','和自己击掌，把自己打晕了。'],
  ['大手机','手机📱 电话☎️ 电脑💻 传真机📠 传呼机📟','电量百分之一，嘴还在后台运行。'],
  ['保险箱','钥匙🔑 锁头🔒 钱袋💰 硬币🪙 银行卡💳','密码忘了，肚皮暂时打不开。'],
  ['大南瓜','南瓜🎃 茄子🍆 土豆🥔 黄瓜🥒 西兰花🥦','过了午夜，我还是一道菜。'],
  ['大白鹅','鸭子🦆 天鹅🦢 鸽子🕊️ 小鸡🐤 鹦鹉🦜','前方让路，村霸正在巡逻。'],
  ['魔法帽','礼帽🎩 兔子🐰 扑克🃏 骰子🎲 拼图🧩','变没的那只兔子在胃里打牌。'],
  ['章鱼壶','茶壶🫖 马克杯☕ 瓶子🍾 陶罐🏺 墨汁🖋️','喷出来的是墨，泡出来的是茶。'],
  ['大卷饼','卷饼🌯 玉米饼🌮 三明治🥪 沙拉🥗 番茄🍅','卷得再紧，也藏不住我的菜。']
]
const bodies=forms.map((name,i)=>({name,line:bodyLines[i],items:types[i].foods.map(name=>({name}))}))
for(const [name,list,line] of extraForms){
  const items=list.split(' ').map(v=>{
    const [,name,icon]=v.match(/^([一-龥]+)(.+)$/)
    return {name,icon}
  })
  bodies.push({name,items,line})
}
const foods=bodies.flatMap((body,k)=>{
  body.t=k%10
  body.parts=slots.map(s=>s+body.name)
  return body.items.map((item,j)=>({...item,t:body.t,id:k*5+j,j,k}))
})

// The recipe is unordered. A first-course ingredient leads to two chances to complete it.
const heroes=[
  ['锅盖飞侠','火锅 风扇 齿轮','锅盖起飞！汤留在原地。','叶片一转就凉快 咬合的铁牙齿'],
  ['珍珠炮手','奶茶 爆米花 章鱼','三分糖，七分火力！','电影院里咔嚓响 八只手同时开炮'],
  ['弹簧警长','布丁 闹钟 牛排','地心引力，你被捕了！','每天早上吵你起床 煎到七分熟'],
  ['断电博士','插头 雪人 魔杖','一键关掉全城的闹钟。','一晒太阳就缩水 施法用的小棍'],
  ['拆迁袋鼠','锤子 拳套 胡萝卜','拆完这栋，袋里还有一栋。','拳王戴在手上 兔子的零食'],
  ['葱花剑客','竹笋 拉面 闪电','拔剑一秒，切葱两小时。','把面条嗦进去 天上劈下来的电光'],
  ['逆风快递员','纸飞机 火箭 披萨','迟到一分钟，赔一颗星球。','点火后飞向太空 切成三角的意式大饼'],
  ['月薪守护者','月亮 钱袋 可乐','替你守住月底最后一块钱。','装着工资的小口袋 摇一摇就喷的黑汽水'],
  ['深海播音员','鲸鱼 话筒 辣椒','本次海啸由我的高音赞助。','唱歌用它扩音 吃了嘴里着火'],
  ['吐司预言家','面包 水晶球 蘑菇','明早七点，你会再次饿醒。','透明的占卜道具 森林里长着小伞']
].map(([name,recipe,line,hints],i)=>({i,name,line,hints:hints.split(' '),ids:recipe.split(' ').map(n=>foods.find(f=>f.name===n).id)}))
function trailFor(b){
  return heroes.find(h=>b.parts.length>0&&b.parts.length<3&&b.parts.every((p,i)=>h.ids[i]===p.id))
}
function secret(b){
  return heroes.find(h=>h.ids.every(id=>b.parts.some(p=>p.id===id)))
}
const statNames=['速度','弹力','力量','灵巧']
const typeStat=[2,3,1,0,2,3,1,0,3,2], slotStat=[2,1,0,3,0,2,3,1]
const pairs='可乐火箭 泡泡蹦床 磁力弹弓 超导战车 钢铁森林 风滚草 踏星飞行 星辰大海 深海大餐 火山烧烤 辣味软糖 气泡发电机 果冻坦克 光合作用 飞天铁块 向日葵 海上龙卷风 银河爆米花 水火双生 冰镇全家桶'.split(' ')
const events=[
 ['迷你化','缩小一圈，灵巧暴涨',3],['巨人症','体型膨胀，力量暴涨',2],
 ['月球引力','轻飘飘，弹力暴涨',1],['彩虹突变','彩虹星星围着转，全属性提升',4],
 ['双倍基因','这一口的属性翻倍',5],['金色传说','浑身冒金光，稀有度提升',6],
 ['打饱嗝','嗝声不断，速度暴涨',0],['夜光体','自带光晕，灵巧暴涨',3],
 ['肌肉果冻','软得离谱，力量暴涨',2],['顺风耳','风在帮你，速度暴涨',0]
]
const ranks=['普通','稀有','超稀有','史诗','传说']
// Only the fixed food and pair bonuses are public before the bite.
function nutrition(b,f){
  const gains=[0,0,0,0],combos=[]
  gains[typeStat[f.t]]++
  const has=t=>t===f.t||b.parts.some(q=>q.t===t)
  for(let i=0;i<pairs.length;i++){
    if(!b.combos.includes(i)&&has(i%10)&&has((i+1+Math.floor(i/10))%10)){
      combos.push(i);gains[i%4]+=2
    }
  }
  return {gains,combos}
}
function choices(b,excluded=[],primary) {
  const available=foods.filter(f=>!b.parts.some(p=>p.id===f.id)&&!excluded.includes(f.id))
  const free=slots.map((_,s)=>s).filter(s=>!b.parts.some(p=>p.s===s))
  const last=b.parts[b.parts.length-1]
  const bag=types.filter(t=>t.i!==last?.t&&available.some(f=>f.t===t.i))
  const n=b.parts.length
  const trail=trailFor(b)
  let special
  if(!n)special=foods[pick(heroes.filter(h=>!excluded.includes(h.ids[0]))).ids[0]]
  else if(trail)special=available.find(f=>f.id===trail.ids[n])
  const kinds=drawN(bag,3)
  if(special&&!kinds.some(t=>t.i===special.t))kinds[rand(3)]=types[special.t]
  if(b.parts.length>=2&&primary!=null){
    const helps=t=>nutrition(b,{t:t.i}).gains[primary]>0
    if(!kinds.some(helps)){
      const replace=pick(kinds.filter(t=>t.i!==special?.t))
      kinds[kinds.indexOf(replace)]=pick(bag.filter(helps))
    }
  }
  return kinds.map(type=>{
    const f=type.i===special?.t?special:pick(available.filter(f=>f.t===type.i))
    const fav=(f.j*3+f.k)%8
    const options=free.includes(fav)?[fav,pick(free.filter(s=>s!==fav))]:drawN(free,2)
    return {...f,options,...nutrition(b,f)}
  })
}
function bite(b,f,s) {
  const before=b.stats.slice()
  const p={id:f.id,t:f.t,s,name:bodies[f.k].parts[s]}
  const {gains,combos}=nutrition(b,f)
  b.parts.push(p)
  b.combos.push(...combos)
  b.stats=b.stats.map((v,i)=>v+gains[i])
  const doubled=b.parts.length===b.eventAt&&b.event===4
  if(doubled)b.stats[typeStat[p.t]]++
  b.stats[slotStat[s]]+=doubled?4:2
  if(b.parts.length===b.eventAt){
    const k=events[b.event][2]
    if(k<4)b.stats[k]+=4
    if(k===4)b.stats=b.stats.map(v=>v+2)
  }
  b.rank=Math.min(4,b.combos.length+(b.event===5&&b.parts.length>=b.eventAt?2:0))
  if(b.parts.length===5)b.hero=secret(b)?.i
  return {p,combos,gains:b.stats.map((v,i)=>v-before[i])}
}
function fresh(){
  return {parts:[],combos:[],stats:[0,0,0,0],event:rand(10),eventAt:2+rand(3),rank:0,reroll:1,lock:1}
}
function species(b){
  if(b.hero!=null)return heroes[b.hero].name
  const last=b.parts[b.parts.length-1]
  return (b.combos.length?pairs[b.combos[0]]:slots[b.parts[0].s])+last.name
}
