// 示例机制：敌人每三回合反击一次，顺身可以躲避。修改敌人数时同步调整 maxKills。
const waves=[['矿虫',60],['铁甲虫',85],['矿虫',65],['矿井守卫',160]]
const p=level.player
const cd=Combat.cooldown(p)
let enemy,turn=0,field=0,back=false,paused=false
const root=level.root
function node(tag,text,parent=root){
  const el=document.createElement(tag)
  el.textContent=text
  parent.append(el)
  return el
}
function spawn(){
  const [name,hp]=waves[level.kills]
  enemy={name,hp}
  turn=0
}
const status=node('div','')
const target=node('strong','')
const hint=node('div','')
const actions=node('div','')
const moves={
  j:['普攻',12],u:['冲拳',29,'punch'],i:['蓄踢',42,'kick'],o:['顺身',22,'step'],
  f:[level.character.trait,22],k:['力场',0]
}
const buttons={}
for(const [key,[name]] of Object.entries(moves)){
  buttons[key]=node('button',key.toUpperCase()+' '+name,actions)
  buttons[key].onclick=()=>act(key)
}
const tools=node('div','')
const pause=node('button','暂停',tools)
node('button','退出',tools).onclick=level.exit
function draw(){
  status.textContent=level.character.name+' Lv.'+p.level+' · 生命 '+p.hp+'/'+p.maxHp+' · 能量 '+p.energy+' / 100'
  target.textContent=enemy.name+' · 生命 '+enemy.hp
  hint.textContent=paused?'暂停中':field?'力场还剩 '+field+' 回合':turn===2?'敌人即将反击！顺身可躲避':'再行动 '+(3-turn)+' 次敌人将反击'
  pause.textContent=paused?'继续':'暂停'
  for(const [key,[,,slot]] of Object.entries(moves)){
    buttons[key].disabled=paused||p.cd[slot]>0||key==='f'&&!back||key==='k'&&(p.energy<100||field>0)
  }
}
function act(key){
  if(!buttons[key]||buttons[key].disabled)return
  if(key==='k'){
    if(level.ultimate())field=4
    draw();return
  }
  const [,damage,slot]=moves[key]
  for(const id in p.cd)p.cd[id]=Math.max(0,p.cd[id]-1)
  if(slot)p.cd[slot]=Math.ceil(cd[slot])
  if(key==='f')back=false
  level.hit(level.attack(damage),enemy,field>0)
  if(!enemy.hp){
    if(level.kills===waves.length)return level.win()
    spawn()
  }else if(++turn===3){
    turn=0
    if(!field&&key!=='o'&&!debug?.invincible){
      p.hp-=14
      if(p.hp<=0)return level.lose()
      back=level.run.hero==='lengmian-junman'
    }
  }
  field=Math.max(0,field-1)
  draw()
}
pause.onclick=()=>{paused=!paused;draw()}
onblur=()=>{paused=true;draw()}
onkeydown=e=>{
  if(e.repeat)return
  if(e.key==='Escape')pause.click()
  else act(e.key.toLowerCase())
}
spawn()
draw()
