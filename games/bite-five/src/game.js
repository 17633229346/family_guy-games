const key='bite-five-1'
let save={book:[],wins:0,mutations:[],heroes:[],combos:[],sound:true,total:0}
try{Object.assign(save,JSON.parse(localStorage.getItem(key)))}catch{}
save.mutations=[...new Set(save.mutations.map(n=>oldMutations.get(n)||n))]
for(const b of save.book){
  for(const p of b.parts)p.name=bodies[foods[p.id].k].parts[p.s]
  b.name=species(b)
}
let noStore=false
function persist(){try{localStorage.setItem(key,JSON.stringify(save))}catch{noStore=true}}
let eats,player,menu,phase,modal,reveal,last,anim,kind,game,collectionPage,view,tabName
const dialog=document.querySelector('dialog')
dialog.querySelector('button').onclick=()=>dialog.close()
function reset(){
  player=fresh();menu=choices(player);kind=rand(8);phase='eat';modal=null;last=null
  anim=0;game=null;eats=drawN([0,1,2],3)
}
reset()
function startEat(f,s,x){
  const from=menu.findIndex(a=>a.id===f.id)
  if(!eats.length)eats=drawN([0,1,2].filter(m=>m!==reveal.mode),2)
  reveal={f,s,x:x??(from-1)*116,mode:eats.pop()}
  menu=[];anim=0;phase='bite';tone([220,740,110][reveal.mode],.6,'triangle',[3.8,.23,5][reveal.mode])
}
function afterBite(){
  last=bite(player,reveal.f,reveal.s)
  save.mutations=[...new Set([...save.mutations,last.p.name])]
  if(player.hero!=null){
    if(!save.heroes.includes(player.hero))save.heroes.push(player.hero)
    if(audio&&mix&&save.sound)[392,494,587,784,988].forEach((hz,i)=>note(audio.currentTime+i*.105,hz,.42,'triangle',.11))
  }
  save.combos=[...new Set([...save.combos,...last.combos])]
  persist();tone(155,.17,'triangle',.37);tone(365,.33,'sine',1.72)
  menu=player.parts.length===5?[]:choices(player,[],sports[kind][3])
}
function advance(dt){
  if(modal)return
  anim+=dt
  if(phase==='bite'){
    if(anim>=biteTime&&!reveal.eaten){reveal.eaten=true;afterBite()}
    if(anim>biteTime+1.74+(player.hero!=null?.8:0)+(player.parts.length===player.eventAt?.6:0)){
      phase=player.parts.length<5?'eat':'reveal';anim=0
      if(phase==='reveal')tone(392,.57,'triangle',2)
    }
  }else if(phase==='race'){
    if(anim>=1.5){
      if(!game.live){game.live=true;tone(760,.19)}
      const slices=Math.ceil(dt*120)
      for(let i=0;i<slices;i++)tick(game,dt/slices)
      if(game.step>=10){
        if(!game.finished)game.finished=anim
        if(anim-game.finished>.85)finish()
      }
    }
  }
}
function finish(){
  phase='result';anim=0
  player.target=targetScore;player.score=game.points;player.kind=kind;player.name=species(player)
  player.id=String(100000+rand(900000))
  if(player.score>=targetScore)save.wins++
  save.total++
  save.book.unshift(player);save.book=save.book.slice(0,60);persist()
  tone(player.score>=targetScore?445:330,.52,'triangle',player.score>=targetScore?2:.75)
}
function openBook(){
  modal='book';collectionPage=0;tabName=save.book.length?'档案':'变异'
}
function soundToggle(x,y){
  panel(x-20,y-19,40,37,18,cream,3);soundIcon(x,y,save.sound)
  hit(x-22,y-24,45,46,()=>{save.sound=!save.sound;persist();tone(700)},'声音')
}
function toolsBar(){
  panel(-180,18,89,37,19,cream,3);book(-159,37)
  txt('图鉴',-123,37,16)
  hit(-183,12,96,47,openBook,'图鉴')
  soundToggle(107,37)
  panel(139,18,40,37,18,cream,3);txt('?',159,37,24)
  hit(136,12,47,46,()=>modal='help','玩法')
}
function progress(n){
  for(let j=0;j<4;j++){
    const x=(j-1.5)*87
    const focus=n>=2&&sports[kind][3]===j
    box(x-40,438,80,30,10,focus?gold:cream,ink,2.5)
    txt(statNames[j]+' '+player.stats[j],x,454,15)
  }
}
function gainLabel(f){
  return f.gains.map((v,i)=>v?statNames[i][0]+'+'+v:'').filter(Boolean).join(' ')
}
function card(f,x,y,idx){
  const col=types[f.t].color
  const main=player.parts.length>=2?sports[kind][3]:-1
  const hitStat=f.gains[main]>0
  move(x,y,(idx-1)*.018)
  panel(-52,-79,104,162,13,hitStat?'#fff2a0':white,4)
  box(-47,-74,94,68,9,col+'77')
  oval(0,-14,29,4,'#21162e29')
  snack(f.id,0,-41+sin(clock*4+idx)*2,65,.16*sin(clock*3+idx))
  if(!player.parts.length&&heroes.some(h=>h.ids[0]===f.id)){
    star(-34,-61,20,gold,7,ink);txt('秘',-34,-61,13)
  }else if(f.combos.length){
    box(-50,-78,40,19,6,ink)
    txt('组合',-30,-68,12,gold)
  }
  txt(f.name,0,9,17,ink,null,0,92)
  box(-45,23,90,24,7,hitStat?gold:col+'77')
  txt(gainLabel(f),0,35,14,ink,null,0,85)
  const options=[...new Set(f.options.map(s=>statNames[slotStat[s]]))]
  txt(options.join('/')+' +2',0,64,13,'#56456e',null,0,93)
  end()
}
const biteTime=.84
const noises=['滋溜！','反了啊！','吸——！']
function eatScene(){
  const n=player.parts.length,busy=phase==='bite'
  const a=busy?anim:0,flying=busy&&!reveal.eaten
  const u=clamp(a/biteTime,0,1)
  const mode=busy?reveal.mode:-1
  const reverse=flying&&mode===1
  const swell=busy&&!flying?Math.exp(-(a-biteTime)*6):0
  const size=(n?1:1.16)*(player.eventAt<=n&&player.event===1?.93:1)
  const y=310
  logo(0,105)
  move(0,165,-.025)
  box(-132,-15,264,30,7,ink)
  const main=sports[kind][3]
  const clue=n>=2?'主练 '+statNames[main]+'  ·  副练 '+statNames[sports[kind][4]]:'吃两口给线索，五口揭晓比赛！'
  txt(clue,0,0,16,n>=2?gold:white,null,0,248)
  end()
  if(!busy)toolsBar()
  oval(0,409,133,19,'#34234b40')
  oval(0,399,129,22,white,ink,4);oval(0,398,106,14,'#b4eceb',ink,2.5)
  oval(0,399,68,9,'#17424d55')
  for(const i of [-1,1]){
    move(151*i,296+9*sin(clock*3+i),i*.24)
    path('M-4 -20L5 -38L12 -29L-2 -16M-3 -5L17 -12L18 -2L-4 0',ink)
    star(2,47,12,white,4,ink,.14);end()
  }
  const open=flying?Math.min(1,u*4):swell*.46
  const shrink=reverse?1-.98*clamp((u-.6)*2.5,0,1):1
  const tilt=flying&&mode===2?u*u*pi*4:.045*sin(clock*3)+swell*.45
  const expand=1+swell*.23*sin((a-biteTime)*33)
  const hero=heroes[player.hero]
  if(hero)heroBurst(y,a-biteTime)
  creature(player,0,y,size*expand*shrink,clock,{chew:open,happy:busy&&!flying,tilt})
  if(busy&&!flying){
    const v=(a-biteTime)*1.5
    if(v<1)for(let i=0;i<22;i++){
      const angle=i*2.4,r=50+v*124
      star(r*sin(angle),y+r*cos(angle)+v*v*37,(1-v)*15,[gold,white,pinkInk,mint][i%4],5,ink,angle+4*v)
    }
  }
  progress(n)
  panel(-184,491,368,294,21,cream,6)
  box(-175,501,350,275,14,null,'#f89961',2)
  if(flying){
    const target=y+16
    if(mode===0){
      const pull=1-clamp((u-.43)/.57,0,1)**2
      const v=Math.min(1,u/.36)*pull
      const X=reveal.x*pull,Y=target+(589-target)*pull
      const tx=reveal.x*v,ty=target+(589-target)*v
      for(const [color,width] of [[ink,24],[pinkInk,17],['#ffa4af',3]]){
        c.beginPath();c.moveTo(0,target)
        c.quadraticCurveTo(tx*.5+68*sin(pi*u*3),ty*.53+target*.47,tx,ty)
        paint(null,color,width)
      }
      snack(reveal.f.id,X,Y,83*pull+12,sin(30*u)*.26,Math.min(1,u*3))
    }else if(reverse){
      const v=clamp((u-.14)/.6,0,1)
      snack(reveal.f.id,reveal.x*(1-v),590-(590-y)*v-55*sin(v*pi),
        (80+v*135)*(1-.86*clamp((u-.84)/.16,0,1)),.16*sin(u*20),Math.min(1,u*4))
    }else{
      for(let i=0;i<4;i++){
        const v=(u+i/7)%1
        oval(0,target+210*v,23+v*59,6+v*10,null,ink,2.3)
      }
      snack(reveal.f.id,(reveal.x+72*sin(u*17))*(1-u),585-(585-target)*u,90*(1-u)+15,u*pi*4,1)
    }
    move(0,704,-.08)
    txt(noises[mode],0,0,40,pinkInk,ink,6)
    end()
    return
  }
  if(busy){
    const p=last.p,event=n===player.eventAt
    txt(hero?'★ 隐藏英雄觉醒 ★':'吞了'+reveal.f.name+'，现在是',0,527,17)
    move(0,570,-.045+.07*swell)
    txt(hero?hero.name:p.name,0,0,36,hero?gold:types[p.t].color,ink,6,321)
    end()
    txt(hero?hero.line:gagLines[p.s],0,615,16,ink,null,0,325)
    txt(last.gains.map((v,i)=>v?statNames[i]+' +'+v:'').filter(Boolean).join('   '),0,650,16,ink,null,0,318)
    if(last.combos.length)txt('隐藏组合  '+last.combos.map(i=>pairs[i]).join(' · '),0,684,17,'#b44625',null,0,314)
    if(event){
      txt('突发！'+events[player.event][0],0,719,20,'#753cbf')
      txt(events[player.event][1],0,749,15)
    }else txt(hero?recipeText(hero):bodies[reveal.f.k].line,0,733,16,'#792d54',null,0,316)
    return
  }
  panel(-111,478,222,36,12,pinkInk,4)
  const trail=trailFor(player)
  let hint=n>=2?'金卡补主属性   ·   组合加成已算入色条':'色条必得   ·   下排随机选一项 +2'
  if(!n)hint='带「秘」的食物藏着英雄配方，吃下找线索'
  else if(secret(player))hint='★ 秘方集齐！吃完第五口变身 ★'
  else if(trail&&menu.some(f=>f.id===trail.ids[n]))hint='秘方线索  ·  '+trail.hints[n-1]
  txt(hint,0,528,14,hint.includes('秘')?'#8b3069':ink)
  txt('第 '+(n+1)+'/5 口  ·  这次吃谁？',0,496,17,white,ink,3)
  menu.forEach((f,i)=>{
    const x=(i-1)*116
    card(f,x,621,i)
    hit(x-53,541,106,166,()=>startEat(f,pick(f.options),x),f.name)
  })
  if(player.reroll)button(-83,739,147,42,'换一盘  ×1',()=>{
    menu=choices(player,menu.map(f=>f.id),sports[kind][3]);player.reroll=0;tone(470,.18)
  },'#b2f1e4',16)
  else txt('已换过菜单',-83,740,15,'#847c68')
  if(player.lock)button(83,739,147,42,'指定变异  ×1',()=>modal='lock','#ffd39c',16)
  else txt('已指定变异',83,740,15,'#847c68')
}
function stats(b,y){
  for(let j=0;j<4;j++){
    const x=-120+j*80
    txt(statNames[j],x,y,14,'#536277')
    txt(b.stats[j],x,y+26,23)
    box(x-29,y+46,58,7,4,'#e5dbc4')
    box(x-29,y+46,Math.min(58,3+b.stats[j]*4.5),7,4,['#35c9ac','#fe997a','#ffb431','#8592fa'][j])
  }
}
function revealScene(){
  flags(-8)
  if(player.hero!=null)heroBurst(274,anim)
  txt(player.hero!=null?'隐藏英雄登场！':'吃成啥了？！',0,65,38,gold,ink,7)
  txt(species(player),0,121,22,ink,white,5)
  oval(0,355,74,12,'#29744855')
  creature(player,0,274,1,clock,{happy:true})
  panel(-177,391,354,390,29)
  txt('10 次挑战  ·  成功 '+targetScore+' 次过关',0,428,18,ink)
  const rolling=anim<1.26
  txt(sports[rolling?Math.floor(anim*11)%8:kind][0],0,479,39,rolling?white:gold,ink,6)
  if(!rolling){
    txt(sports[kind][1],0,529,16,ink,null,0,321)
    txt(raceTip(player,kind),0,570,15,'#6d336d',null,0,320)
    stats(player,610)
    button(0,723,275,56,'开始比赛',()=>{
      game=newRace(player,kind);phase='race';anim=0
    })
  }
}
function playScene(){
  const s=sports[kind]
  txt(s[0],0,75,35,gold,ink,7)
  panel(132,29,45,38,17,cream,3)
  line(150,42,150,54,ink,4);line(159,42,159,54,ink,4)
  hit(129,26,53,48,()=>{game.held=false;modal='pause'},'暂停')
  txt(s[1],0,133,17,ink,white,4,348)
  txt('得分 '+game.points+'    目标 '+targetScore+'    剩余 '+(10-game.step)+' 次',0,169,17)
  raceArt(game,clock)
  txt(raceTip(player,kind),0,560,15,ink,white,3,341)
  if(!game.live){
    txt(String(3-Math.floor(anim*2)),0,357,79,gold,ink,9)
  }
  const tired=(kind===3||kind===6)&&game.lock>0
  const col=tired?'#d1d6df':game.held?'#ffad37':gold
  panel(-137,594+(game.held?4:0),274,106,52,col,8)
  txt(tired?'蓄力中':s[2],0,648,30)
  if(tired)box(-74,671,148*clamp(1-game.lock/game.recovery,0,1),6,3,ink)
  txt('触摸赛场或按钮  ·  电脑按空格',0,750,15,ink,cream,3)
  hit(-185,177,370,575,()=>{if(game.live&&game.step<10)push(game)},s[2])
}
const phrases=[
  '跑得挺快，就是方向有点随缘。',
  '游泳像一颗努力不沉底的汤圆。',
  '牛顿看完决定先去喝杯茶。',
  '一头撞出了新物种的尊严。',
  '当场表演了什么叫能屈能伸。',
  '风很大，发型比意志还坚定。',
  '裁判一度分不清谁才是球。',
  '离山顶只差一口气和一双手。'
]
function report(b){
  const won=b.score>=(b.target??6)
  panel(-174,36,348,611,28)
  txt('饭 后 鉴 定 书    #'+b.id,0,74,16,'#59778b')
  box(-156,104,312,225,20,grad(104,228,'#ffdc47','#ff99af'),ink,3)
  for(let i=0;i<12;i++)star((i%2?1:-1)*(96+i*4),130+i*16,8,i%2?white:gold)
  oval(0,290,72,10,'#40958755')
  creature(b,0,222,.84,clock,{happy:won})
  box(-148,112,65,25,12,ink);txt(b.hero!=null?'彩蛋':ranks[b.rank],-115,125,13,gold)
  txt(b.name,0,361,26,ink,null,0,309)
  b.parts.forEach((p,i)=>food(p.id,(i-2)*51,409,41))
  txt(sports[b.kind][0]+'  '+b.score+'/10  ·  '+(won?'挑战成功':'惜败'),0,459,20,won?'#10816c':'#c35435')
  txt(b.hero!=null?heroes[b.hero].line:won?phrases[b.kind]:bodies[foods[b.parts[4].id].k].line,0,495,15,ink,null,0,309)
  if(b.target)txt(raceTip(b,b.kind),0,518,13,'#6d336d',null,0,310)
  stats(b,548)
  txt(b.hero!=null?'英雄配方  '+recipeText(heroes[b.hero]):events[b.event][0]+'  ·  '+(b.combos.map(i=>pairs[i]).join(' / ')||'纯天然，无组合'),0,619,13,'#625482',null,0,305)
}
function share(b){
  const output=document.createElement('canvas')
  output.width=1080;output.height=1944
  const old=c;c=output.getContext('2d')
  c.scale(3,3);c.translate(180,-20);c.lineCap=c.lineJoin='round'
  box(-180,20,360,648,0,mint)
  report(b);c=old
  const url=output.toDataURL('image/png')
  dialog.querySelector('a').href=url;dialog.querySelector('img').src=url
  dialog.showModal()
}
function resultScene(b,fromBook){
  report(b)
  button(-84,700,153,45,'保存卡片',()=>share(b),'#baf1ff')
  button(84,700,153,45,fromBook?'返回图鉴':'再吃五口',fromBook?()=>modal='book':reset)
  button(0,765,172,38,fromBook?'回到游戏':'查看图鉴',fromBook?()=>modal=null:openBook,cream,15)
  if(noStore)txt('本机禁止存储，记录仅在本页有效',0,806,13)
}
function recipeText(h){
  return h.ids.map(id=>foods[id].name).join(' + ')
}
function heroBurst(y,t){
  move(0,y,.05*sin(t*4),1,.73)
  for(let j=0;j<14;j++){
    move(0,0,j*pi/7,1,1+.06*sin(t*9+j))
    path('M-15 -55L0 -166L15 -55Z',j%2?gold:white,ink,2);end()
  }
  end()
}
function bookScene(){
  panel(-181,58,362,704,26)
  txt('进化图鉴',0,104,28)
  txt('出赛 '+save.total+' 局   ·   获胜 '+save.wins+' 局   ·   变异 '+save.mutations.length+'/'+bodies.length*slots.length,0,144,15)
  const tabs=['档案','变异','组合','彩蛋']
  tabs.forEach((v,i)=>button((i-1.5)*82,191,74,36,v,()=>{tabName=v;collectionPage=0},tabName===v?gold:white,16))
  const archive=tabName==='档案',genes=tabName==='变异',eggs=tabName==='彩蛋'
  const all=archive?save.book:genes?bodies:eggs?heroes:pairs
  const perPage=tabName==='组合'?10:5,pages=Math.max(1,Math.ceil(all.length/perPage))
  if(!all.length)txt('比完第一场，就能收录小怪兽啦',0,405,17)
  if(archive)txt(noStore?'暂时无法持久保存':'本机保留最近 60 个物种，点击查看',0,239,13)
  else if(eggs)txt('五口内集齐三样，顺序不限   '+save.heroes.length+'/'+heroes.length,0,238,14)
  else txt(genes?'每个主体有 8 种怪招，吃过的会点亮':'吃到两种对应食物即可触发   '+save.combos.length+'/20',0,239,13)
  all.slice(collectionPage*perPage,collectionPage*perPage+perPage).forEach((v,i)=>{
    const idx=i+collectionPage*perPage
    if(archive){
      const y=267+i*73
      box(-156,y,312,66,16,'#ffefd0',ink,1.5)
      creature(v,-120,y+37,.26,clock)
      txt(v.name,20,y+21,16,ink,null,0,204)
      txt(sports[v.kind][0]+'  '+v.score+'/10   '+ranks[v.rank],20,y+46,13)
      txt('›',140,y+30,22)
      hit(-156,y,312,66,()=>{view=v;modal='view'},v.name)
    }else if(genes||eggs){
      const y=294+i*71
      const found=eggs?save.heroes.includes(idx):v.parts.some(n=>save.mutations.includes(n))
      box(-159,y-32,318,65,12,found?'#ffedbf':'#eef0f5',ink,1.5)
      if(eggs){
        if(found){move(-115,y,0,.29);heroSuit(idx,clock);mug(clock,0,false,false,true,idx);end()}
        else {star(-115,y,25,gold,7,ink);txt('?',-115,y,22)}
        txt(found?v.name:'秘密英雄  '+(idx+1),35,y-12,16)
        txt(recipeText(v),35,y+13,14,'#635078',null,0,220)
      }else{
        if(found){move(-116,y-7,0,.23);shell(idx,clock,types[v.t].color);mug(clock,0,false,false,true,idx);end()}
        txt(found?v.name:'？？？',-116,y+(found?20:0),13)
        v.parts.forEach((name,j)=>{
          const x=-39+j%4*55,Y=y+(j<4?-14:14)
          const lit=save.mutations.includes(name)
          box(x-25,Y-12,50,24,6,lit?types[v.t].color:white)
          txt(slots[j],x,Y,12,lit?ink:'#687087',null,0,46)
        })
      }
    }else{
      const y=278+36*i
      const found=save.combos.includes(idx),t=types[idx%10]
      dot(-143,y,6,t.color,ink,1.6)
      txt(found?v:'？？？',-82,y,15)
      const detail=t.name+' + '+types[(idx+1+Math.floor(idx/10))%10].name
      txt(detail,75,y,14,found?'#138065':'#626d81')
    }
  })
  if(collectionPage)button(-110,652,83,33,'上一页',()=>collectionPage--,white,14)
  if(collectionPage<pages-1)button(110,652,83,33,'下一页',()=>collectionPage++,white,14)
  txt((collectionPage+1)+' / '+pages,0,652,15)
  button(0,711,172,44,'返回',()=>modal=null)
}
function overlay(){
  buttons=[]
  box(-W/2,-H/2, W,H+820,0,'#0f224c85')
  if(modal==='book')bookScene()
  if(modal==='view')resultScene(view,true)
  if(modal==='help'){
    panel(-175,128,350,564,26)
    txt('五口进化赛',0,178,29)
    ;['吃完两口给主属性提示，五口揭晓项目。','色条为必得属性，已含组合加成。','下排随机选一项 +2，可指定一次。','主属性越高越好，金卡保证加主属性。','副属性也会影响比赛，每局可换一盘。','遇到突发事件，属性还可能暴涨！','10 次中成功 '+targetScore+' 次就赢了。'].forEach((s,i)=>txt(s,0,246+i*40,16))
    txt('首盘选「秘」再跟线索吃，图鉴可查配方。',0,512,15,'#8b3069')
    txt('电脑可按 1 / 2 / 3 选食物，空格比赛',0,548,14)
    txt('手机点选或按住，比赛可随时暂停',0,576,14)
    button(0,634,195,46,'知道啦',()=>modal=null)
  }
  if(modal==='lock'){
    panel(-179,126,358,554,26)
    txt('指定这口的变异',0,175,24)
    txt('选个怪招，剩下几口都带着它',0,216,15)
    menu.forEach((f,i)=>{
      const y=294+i*109
      food(f.id,-122,y-11,57)
      txt(f.name,-122,y+23,13)
      txt(gainLabel(f),-122,y+40,12,ink,null,0,85)
      f.options.forEach((s,j)=>{
        const x=-19+j*116
        button(x,y-6,108,42,bodies[f.k].parts[s],()=>{
          player.lock=0;modal=null;startEat(f,s)
        },j?'#c2f3f0':'#ffd78c',15)
        txt(statNames[slotStat[s]]+' +2',x,y+32,13)
      })
    })
    button(0,618,170,42,'先不指定',()=>modal=null,white)
  }
  if(modal==='pause'){
    panel(-155,290,310,231,25)
    txt('休息一下',-25,338,25);soundToggle(96,338)
    button(0,405,212,46,'继续比赛',()=>{modal=null;game.held=false})
    button(0,472,160,38,'放弃并重开',reset,white,15)
  }
}
function frame(){
  buttons=[]
  c.setTransform(scale,0,0,scale,screen.width/2,(screen.height-scale*820)/2)
  c.lineCap=c.lineJoin='round'
  scenery(clock)
  if(phase==='eat'||phase==='bite')eatScene()
  if(phase==='reveal')revealScene()
  if(phase==='race')playScene()
  if(phase==='result')resultScene(player,false)
  if(modal)overlay()
  const label=(phase==='eat'?'第'+(player.parts.length+1)+'口 ':phase==='race'?sports[kind][0]+' ':'')+
    buttons.map(b=>b.label).join('、')
  if(label!==screen.getAttribute('aria-label'))screen.setAttribute('aria-label',label||'正在进化')
}
let previous
function loop(now){
  const dt=Math.min(.05,(now-(previous||now))/1000)
  previous=now;clock+=dt
  advance(dt);music();frame()
  requestAnimationFrame(loop)
}
function coords(e){
  const r=screen.getBoundingClientRect()
  return [(e.clientX-r.left-r.width/2)*W/r.width,(e.clientY-r.top-r.height/2)*H/r.height+410]
}
function look(x,y){return buttons.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)}
function fire(b){
  if(!b||dialog.open)return
  soundOnGesture()
  if(phase!=='race')tone(392,.05)
  b.fn();frame()
}
screen.addEventListener('pointermove',e=>screen.style.cursor=look(...coords(e))?'pointer':'default')
screen.addEventListener('pointerdown',e=>{
  if(e.button||!e.isPrimary)return
  screen.setPointerCapture(e.pointerId)
  fire(look(...coords(e)))
})
function release(){if(game)game.held=false}
for(const type of ['pointerup','pointercancel','lostpointercapture'])screen.addEventListener(type,release)
addEventListener('keydown',e=>{
  if(dialog.open||e.repeat)return
  if(e.code==='Space')e.preventDefault()
  if(e.key==='Escape'){
    if(modal)modal=null
    else if(phase==='race'){modal='pause';release()}
    frame();return
  }
  if(modal)return
  if(phase==='eat'&&/^[123]$/.test(e.key))fire(buttons.find(b=>b.label===menu[Number(e.key)-1].name))
  if(e.code==='Space'&&phase==='race')fire(buttons.find(b=>b.label===sports[kind][2]))
  if(e.code==='Enter'&&phase==='reveal')fire(buttons.find(b=>b.label==='开始比赛'))
})
addEventListener('keyup',e=>{if(e.code==='Space')release()})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&phase==='race'){release();modal='pause'}
  music()
})
requestAnimationFrame(loop)
