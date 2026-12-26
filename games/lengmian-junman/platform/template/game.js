// 示例机制：敌人每三回合反击一次，按 O 可以躲避。修改敌人数时同步调整 maxKills。
const waves=[['矿虫',60],['铁甲虫',85],['矿虫',65],['矿井守卫',160]]
const p=level.player
const skills=level.skills.turns(level)
let enemy,turn=0,paused=false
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
const {moves}=skills
const buttons={}
for(const [key,[,name]] of Object.entries(moves)){
  buttons[key]=node('button',key.toUpperCase()+' '+name,actions)
  buttons[key].onclick=()=>act(key)
}
const tools=node('div','')
const pause=node('button','暂停',tools)
node('button','退出',tools).onclick=level.exit
function draw(){
  status.textContent=level.character.name+' Lv.'+p.level+' · 生命 '+p.hp+'/'+p.maxHp+' · 能量 '+p.energy+' / 100'
  target.textContent=enemy.name+' · 生命 '+enemy.hp
  const {field,boost}=skills
  hint.textContent=paused?'暂停中':boost?'攻防 +30% · '+boost+' 回合':field?'力场还剩 '+field+' 回合':turn===2?'敌人即将反击！按 O 可躲避':'再行动 '+(3-turn)+' 次敌人将反击'
  pause.textContent=paused?'继续':'暂停'
  for(const key in moves)buttons[key].disabled=paused||!skills.enabled(key)
}
function act(key){
  if(!buttons[key]||buttons[key].disabled)return
  if(skills.act(key,enemy)){
    const retaliate=enemy.hp>0&&++turn===3
    skills.finish(retaliate,14)
    if(p.hp<=0)return level.lose()
    if(retaliate)turn=0
    if(!enemy.hp){
      if(level.kills===waves.length)return level.win()
      spawn()
    }
  }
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
