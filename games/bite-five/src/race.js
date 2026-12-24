const targetScore=7
const sports=[
 ['跨栏冲刺','靠近木栏时起跳，越高的栏越要算准','跳跃',1,3,'跳高','滞空'],
 ['泡泡潜泳','按住上浮，松开下潜，钻进气泡圈','按住上浮',3,0,'穿圈容差','潜泳速度'],
 ['穿云飞行','轻点拍翅，穿过星环，别一直连点','拍翅',1,3,'拍翅升力','穿圈容差'],
 ['铁头撞墙','墙心进黄区再撞，每面墙只有一拳','冲撞',2,0,'冲撞距离','反应余量'],
 ['果冻钻洞','进洞前按住，完全出洞再松开回气','按住变扁',3,2,'变扁速度','憋气时长'],
 ['台风拔河','看脚下回力条，回满再点，守住黄线','蹬地',0,2,'蹬地距离','抗风'],
 ['大脚开球','球心进入黄区时起脚，每球只能踢一次','射门',2,3,'射门范围','反应余量'],
 ['峭壁蹦蹦','趁指针在绿区点一下，每轮一次','蹬墙',0,3,'绿区宽度','瞄准时间']
]
// Diminishing returns keep specialist builds useful without making timing optional.
function training(b,kind){
  const [, , ,primary,secondary]=sports[kind]
  const effect=i=>b.stats[i]/(b.stats[i]+10)
  const p=effect(primary),s=effect(secondary)
  return {
    height:58+85*p,gravity:1080-470*s,
    swim:93+168*s,flap:145+73*p,
    ring:kind===1?6+44*p:7+39*p+10*s,
    early:kind===3?.052+.49*p:.04+.4*p,
    late:kind===3?.012+.065*s:.015+.11*s,
    recovery:kind===3?.73-.74*s:.48,
    compress:4.4+15*p,breath:.84+1.17*s,
    stride:13+24*p,wind:115-59*s,
    green:.115+.59*p,tempo:7.9-5.3*s
  }
}
function raceTip(b,k){
  const g=training(b,k),a=sports[k]
  const primary=['能跳 '+Math.round(g.height)+' 格','容差 ±'+Math.round(g.ring)+' 格','升力 '+Math.round(g.flap),
    '提前 '+Math.round(g.early*1000)+' 毫秒','压扁需 '+(1.61/g.compress).toFixed(2)+' 秒',
    '每步 '+Math.round(g.stride)+' 格','提前 '+Math.round(g.early*1000)+' 毫秒','绿区 '+Math.round(g.green*100)+'%'][k]
  return statNames[a[3]]+b.stats[a[3]]+' · '+primary+'    '+statNames[a[4]]+b.stats[a[4]]+' · '+a[6]
}
function newRace(b,kind){
  let next=2.1
  const bars=drawN([42,46,49,51,53,54,55,69,80,91],10)
  const marks=Array.from({length:10},(_,i)=>{
    if(i)next+=1.26+rand(62)/100
    return {at:next,y:68+rand(163),bar:bars[i],length:.28+rand(30)/100,
      phase:rand(628)/100,done:false}
  })
  return {kind,...training(b,kind),elapsed:0,step:0,x:kind===5?134:78,y:264,
    v:0,held:false,gas:1,flat:0,points:0,streak:0,feedback:0,impact:0,fly:0,air:0,lock:0,marks}
}
function score(g,m,ok){
  m.done=true;m.ok=ok;g.step++
  g.feedback=ok?.58:-.52
  if(ok){g.points++;g.streak++;tone(490+g.streak*50,.13,'sine',1.32)}
  else{g.streak=0;tone(173,.18,'triangle',.5)}
}
function pointer(m,t,g){return sin((t-m.at)*g.tempo+m.phase)}
function push(g){
  g.held=true
  if(g.lock>0)return
  const k=g.kind,m=g.marks[g.step]
  if(!m)return
  const d=m.at-g.elapsed
  if(k===0&&g.y>=263&&g.v>=0){g.v=-Math.sqrt(2*g.height*g.gravity);tone(290,.12,'sine',1.9)}
  if(k===2){g.lock=.105;g.v=-g.flap;tone(500,.08,'sine',1.3)}
  if(k===5){g.lock=.185;g.x=Math.min(330,g.x+g.stride);g.impact=.12;tone(240,.08)}
  if((k===3||k===6)&&d<=1){
    g.impact=.25;g.lock=g.recovery
    const ok=d>=-g.late&&d<=g.early
    score(g,m,ok)
    if(ok)m.hit=g.elapsed
  }
  if(k===7&&d<=1.2){
    const ok=Math.abs(pointer(m,g.elapsed,g))<=g.green
    if(ok){g.fly=.45;g.air=1-g.air}
    score(g,m,ok)
  }
}
function tick(g,dt){
  g.elapsed+=dt
  g.feedback-=Math.sign(g.feedback)*Math.min(Math.abs(g.feedback),dt)
  for(const field of ['impact','fly','lock'])g[field]=Math.max(0,g[field]-dt)
  const k=g.kind,t=g.elapsed
  if(k<=2){
    if(k===1)g.v+=((g.held?-g.swim:g.swim)-g.v)*dt*10
    else g.v+=dt*(k===0?g.gravity:530)
    g.y+=dt*g.v
    if(g.y<35||g.y>264){g.y=clamp(g.y,35,264);g.v=0}
  }
  if(k===4){
    g.gas=clamp(g.gas+dt*(g.held?-1/g.breath:1.3),0,1)
    const down=g.held&&g.gas>0
    g.flat+=((down?1:0)-g.flat)*dt*g.compress
  }
  if(k===5)g.x=clamp(g.x-dt*(g.wind+25*sin(3*t)),45,330)
  const m=g.marks[g.step]
  if(!m)return
  const d=m.at-t
  if(k===4&&d<=0&&g.flat<.8)m.bump=true
  if(d>(k===4?-m.length:k===6||k===3?-g.late:0))return
  const ok=k===0?264-g.y>=m.bar:k<3?Math.abs(g.y-m.y)<=g.ring:
    k===4?!m.bump:k===5?g.x>=174:false
  score(g,m,ok)
}
function panicEyes(x,y,size,t){
  move(x,y,.12*sin(t*6),size)
  for(const d of [-1,1]){
    dot(d*8,0,9,white,ink,2.5)
    dot(d*8-3,2*sin(t*4),2.5,ink)
    line(d*6,-10,d*15,-14,ink,2.5)
  }
  end()
}
function raceArt(g,t){
  const k=g.kind,sec=g.elapsed,speed=158
  panel(-181,196,362,332,24,white,5)
  move(-178,199)
  c.beginPath();c.roundRect(0,0,356,326,21);c.clip()
  box(0,0,356,326,0,k===1?grad(0,320,'#75edec','#288fc4'):grad(0,320,'#b09cfa','#ffe9c4'))
  for(let i=0;i<5;i++){
    const x=(i*127+6600-sec*24)%635-112
    if(k===1){dot(x,45+i*38,12, '#ffffff20','#ffffff8c',1.5);dot(x+9,24+i*38,4,white)}
    else {cloud(x,78+i*25,.53);panicEyes(x-4,72+i*25,.52,t+i)}
    if(k!==7)oval(x,303,93,76+24*sin(i),'#2287af28')
  }
  if(k!==7){
    box(0,287,356,42,0,k===1?'#e6c48b':'#e59863')
    box(0,283,356,10,0,k===1?'#ffdd92':'#94db47',ink,2)
    for(let i=0;i<11;i++)box((i*45+4500-sec*speed)%495-50,304,26,5,2,'#ffffff80')
  }
  if(k===3||k===6){
    const w=speed*(g.early+g.late),left=78-speed*g.late
    box(left,174,w,109,6,'#ffed5399','#ffcb1f',2)
    txt(g.lock>0?'恢复中':'出手区',left+w/2,159,13,ink,white,3)
  }
  if(k===4){
    box(97,49,162,12,6,ink)
    box(99,51,158*g.gas,8,4,g.gas>.2?'#a4ee61':'#ff8162')
    txt('气',85,54,13)
  }
  if(k===5){
    box(174,62,190,221,0,'#d7ff6c63')
    line(174,62,174,283,gold,5)
    box(91,301,174,14,7,ink)
    box(94,304,168*(1-g.lock/.185),8,4,g.lock?gold:mint)
    txt('守住这里',252,86,18,ink,white,4)
    for(let i=0;i<15;i++){
      const x=(i*103+12000-sec*430)%410-33
      line(x,103+i*11,x+38,99+i*11,'#ffffffa8',3)
    }
    txt('下次判定  '+Math.max(0,(g.marks[g.step]?.at||sec)-sec).toFixed(1),178,45,16)
  }
  if(k===7){
    for(let i=0;i<2;i++){
      box(i?301:-10,0,65,330,8,'#b17962',ink)
      for(let j=0;j<8;j++)box(i?313:4,(j*56+g.points*130-g.fly*289+1000)%448-62,40,30,7,'#d59c73')
    }
    const m=g.marks[g.step]
    const j=g.fly/.45
    const target=g.air?267:89
    g.x=target+(g.air?-178:178)*j
    g.y=244-sin(pi*j)*116
    box(66,268,224,16,8,cream,ink)
    const green=g.green*103
    box(178-green,269,green*2,14,4,'#5cce73')
    if(m&&m.at-sec<=1.2){
      const pos=178+pointer(m,sec,g)*103
      box(pos-4,259,8,34,4,gold,ink,2)
      box(78,70,200*clamp((m.at-sec)/1.2,0,1),6,3,'#ff8f43')
    }else txt(g.step===10?'攀岩结束':'准备蹬墙',178,57,16)
  }
  if(k!==5&&k!==7)for(const m of g.marks){
    const x=78+(m.at-sec)*speed
    if(x>400||x< -110)continue
    if(m.done&&!m.ok&&(k===3||k===6))continue
    if(k===0){
      const top=283-m.bar
      txt(m.bar,x,top-23,13,g.height<m.bar?'#be2551':ink,white,3)
      box(x-5,top,10,m.bar,2,'#ffe7ac',ink,2);box(x-16,top,32,13,4,'#ff6449',ink,2)
      line(x-7,top+3,x-12,top+10,white);line(x+6,top+3,x+1,top+10,white);panicEyes(x,top-2,.76,t)
    }else if(k<=2){
      const r=g.ring
      oval(x,m.y,19,r,null,ink,10)
      oval(x,m.y,19,r,null,m.done&&!m.ok?'#f08674':gold,6)
      if(!m.done)star(x,m.y,14,white,5,ink,t*2)
    }else if(k===4){
      const w=m.length*speed
      box(x+4,72,w-8,186,6,'#568cd2',ink);box(x,236,w,24,6,m.bump?'#f48a82':'#83b9ff',ink)
      panicEyes(x+w/2,231,.92,t);pathArrow(x+w/2,210)
    }else if(k===3){
      for(let j=0;j<5;j++){
        const f=m.ok?(sec-m.hit):0
        move(x+f*(220+j*50),274-j*20-f*(320+j*30)+f*f*530,f*12)
        box(-15,-10,30,20,3,'#e57956',ink,2);line(-10,-4,5,-4,'#ffba88',3);if(j===4)panicEyes(0,-3,.89,t);end()
      }
    }else{
      const f=m.ok?(sec-m.hit):0
      move(x+f*435,266-620*f+500*f*f,sec*6)
      dot(0,0,18,white,ink);star(0,0,9,ink,5)
      for(let i=0;i<5;i++){c.rotate(pi*.4);dot(0,15,3,ink)}
      panicEyes(0,-2,.75,t);end()
    }
  }
  const squashed=g.flat*.42
  if(g.streak>=2){
    for(let i=1;i<6;i++){
      const p=player.parts[5-i]
      star(g.x-i*9,g.y+6*sin(i+t*12),9-i,types[p.t].color,4,white,i+t)
    }
  }
  const px=g.x+(k===3||k===6?g.impact*115:0)
  oval(px,283,27,5,'#19325744')
  creature(player,px,g.y+squashed*40,.31,t,{run:true,tilt:k===2?g.v*.0008:k===7?g.fly*14:.13,squash:squashed})
  if(g.feedback){
    const n=g.feedback>0?['腿挺忙！','潜得漂亮','飞得离谱','墙先怂了','薄如纸片','站住了！','球先走了','又高一截'][k]+(g.streak>1?' ×'+g.streak:''):[g.height<g.marks[Math.max(0,g.step-1)].bar?'弹力不足':'起跳没踩准','泡泡跑了','翅膀请假','墙没同意','肉太多了','被吹懵了','踢了个寂寞','手滑了'][k]
    txt(n,178,113-30*(.6-Math.abs(g.feedback)),23,g.feedback>0?gold:white,ink,5)
  }
  for(let j=0;j<10;j++)dot(34+j*32,23,8,g.marks[j].done?g.marks[j].ok?gold:'#f48a82':white,ink,2)
  end()
}
function pathArrow(x,y){
  move(x,y);path('M-7 -4L0 4L7 -4',null,white,4);end()
}
