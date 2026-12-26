const c=ctx,ink='#18132b',white='#fff9e8',yellow='#ffe047',mint='#63ffcb',red='#ff4265'
function move(x,y,r=0,s=1,v=s){c.save();c.translate(x,y);c.rotate(r);c.scale(s,v)}
function end(){c.restore()}
function paint(fill,stroke,w=3){
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
function poly(pts,f,s,w,closed=true){
  c.beginPath();c.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  if(closed)c.closePath()
  paint(f,s,w)
}
function line(pts,s,w){poly(pts,null,s,w,false)}
function oval(x,y,a,b,f,s,w){c.beginPath();c.ellipse(x,y,a,b,0,0,PI*2);paint(f,s,w)}
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function text(v,x,y,size,f=white,w=0,limit=900,align='center',stroke=ink){
  c.font='1000 '+size+'px "PingFang SC","Microsoft YaHei",system-ui,sans-serif'
  c.textAlign=align;c.textBaseline='middle'
  if(w){c.lineWidth=w;c.strokeStyle=stroke;c.strokeText(v,x,y,limit)}
  c.fillStyle=f;c.fillText(v,x,y,limit)
  c.strokeStyle=f;c.lineWidth=size*.021;c.strokeText(v,x,y,limit)
}
function star(x,y,r,n,f,s,w=2){
  const v=[]
  for(let i=0;i<n*2;i++){
    const a=i*PI/n,l=i%2?r*.37:r
    v.push(x+sin(a)*l,y-cos(a)*l)
  }
  poly(v,f,s,w)
}
function chevron(x,y,color,scale=1){
  move(x,y,0,scale)
  poly([-11,-17,0,-17,14,0,0,17,-11,17,2,0],color,ink,3);end()
}
// Frame bounds and foot anchors in the two original transparent atlases.
const frames=[
  [94,7,155,306],[370,20,205,293],[667,80,226,233],[988,6,212,300],
  [21,325,270,290],[378,330,196,285],[652,332,261,283],[1016,329,189,286],
  [43,639,256,291],[370,642,224,288],[647,636,269,294],[997,622,185,308],
  [34,946,263,249],[318,955,305,243],[650,950,273,295],[987,941,218,304]
]
const enemyFrames=[
  [26,18,363,379],[398,51,330,347],[753,0,429,397],[1233,4,307,394],[1574,4,409,394],
  [0,430,391,337],[395,456,318,312],[709,432,519,336],[1153,451,379,317],[1515,437,468,331]
]
function boy(x,y,n,dir=1){
  const [u,v,w,h]=frames[n],s=.546
  // 麦给图集默认朝左，左右移动时要按 facing 再翻一次。
  move(x,y,0,(run.hero==='maigei'?-dir:dir)*s,s)
  if(run.hero==='lengmian-junman')c.drawImage(art.hero,u,v,w,h,-w/2,-h+7,w,h)
  else if(run.hero==='maigei'){
    const pose=Math.max(0,Math.min(15,n|0))
    c.drawImage(art.maigei,(pose%4)*256,Math.floor(pose/4)*256,256,256,-88,-170,176,176)
  }else{
    // Shared pose timing, distinct silhouettes for the two prototype fighters.
    const flower=run.hero==='qiao-bu-re',coat=flower?'#30283b':'#576fdc'
    const stride=n>=4&&n<=7?sin(n*PI/2)*46:n===3?32:12
    const kick=n===12?118:0,reach=[8,9,10,11,13].includes(n)?94:0
    for(const side of [-1,1]){
      const foot=side*(stride+18)+(side>0?kick:0),top=side>0?-kick*.7:0
      line([side*18,-106,foot,top-12],ink,39)
      line([side*18,-106,foot,top-12],flower?'#657991':'#38304b',31)
      oval(foot+6,top-10,26,12,white,ink,4)
    }
    oval(0,-139,51,61,coat,ink,5)
    for(const side of [-1,1]){
      const dx=side>0?58+reach:-48,dy=n===11?-254:-128-reach*.45
      line([side*34,-164,dx,dy],ink,34);line([side*34,-164,dx,dy],coat,25)
      oval(dx,dy,18,18,'#ffdaa6',ink,4)
    }
    const [cx,cy,size]=fighter.crop
    c.save();oval(0,-229,62,62,white,ink,7);c.clip()
    c.drawImage(art.portrait,cx,cy,size,size,-62,-291,124,124);c.restore()
  }
  end()
}
function city(){
  c.drawImage(art.sky,-cam*880/4270,0,2160,720)
  if(boss)rect(0,0,1280,720,boss.rage?"#840c3752":"#3a12632e")
  if(field){
    const g=c.createRadialGradient(hero.x-cam,hero.y-83,25,hero.x-cam,hero.y-83,894)
    g.addColorStop(0,'#8935e751');g.addColorStop(1,'#111142ec')
    rect(0,0,1280,720,g)
    for(let i=0;i<58;i++){
      move(hero.x-cam,hero.y-83,i*2.4)
      poly([248+120*sin(clock*5+i),0,1400,-14,1400,7],i%2?'#4cfaff6b':'#fff6bd5e')
      end()
    }
  }
  // A slower layer of overhead wires, poles and floating panels.
  for(let i=0;i<6;i++){
    const x=94+i*750-cam*.61
    if(x< -780||x>1330)continue
    const y=393+sin(i*4)*40,z=393+sin((i+1)*4)*40
    move(x,y);c.globalAlpha=.68
    for(let j=0;j<3;j++){
      c.beginPath();c.moveTo(0,6+j*9);c.quadraticCurveTo(290,118+j*43,750,z-y+9*j)
      paint(null,'#583269',2)
    }
    rect(-5,-15,10,319,'#422854')
    for(let j=0;j<2;j++){
      rect(-30,3+j*23,60,6,'#4a275b')
      for(const k of [-22,22])rect(k,-6+j*23,5,10,'#522b56')
    }
    end()
  }
  for(let i=0;i<27;i++){
    const x=((i*281-cam*.48-clock*(10+i%4*7))%1430+1430)%1430-70
    const y=67+(i*159)%453+22*sin(i+clock)
    move(x,y,clock*.24+i,1+cos(i+clock*.4)*.3)
    if(i%4===1){
      poly([-12,-5,9,-10,16,6,-5,10],white,'#965384',1.4)
      poly([-8,-3,7,-7,11,2,-3,6],'#ba78bd')
    }else star(0,0,3+i%6,4,white)
    end()
  }
}
function landscape(){
  for(const [x,y,w,i] of floors){
    if(boss&&y!==arenaY)continue
    if(x>cam+1290||x+w<cam-10)continue
    if(y===roads[i][2]){
      c.drawImage(art.road,0,150,1774,315,x,y-28,w,194)
      // High contrast safety sign at each broken edge.
      if(i<3){
        const X=x+w-56
        rect(X-4,y-109,8,101,ink)
        move(X,y-93,-.07)
        poly([-40,-22,16,-22,42,0,16,22,-40,22],i<stage||cleared&&stage===i?mint:yellow,ink,4)
        chevron(-16,0,ink,.7);chevron(3,0,ink,.7);end()
      }
    }else{
      c.drawImage(art.road,0,650,1774,232,x,y-10,w,70)
      for(const u of [.19,.81])oval(x+u*w,y+38,7,9+sin(28*clock)*4,'#fff19eb0')
    }
  }
  for(const f of fruit){
    if(f.used||f.x>cam+1360||f.x<cam-80)continue
    move(f.x,f.y+sin(clock*4)*6)
    star(0,0,37+3*sin(clock*5),9,'#fff8a7b5')
    oval(-6,1,14,18,f.t?yellow:red,ink,3);oval(7,1,14,18,f.t?yellow:red,ink,3)
    rect(-8,-13,16,29,f.t?yellow:red)
    line([-2,-10,4,-27],ink,4)
    oval(10,-22,10,5,mint,ink,2);oval(-9,-6,4,5,white)
    star(21,-16,7,4,white);end()
  }
  if(cam>3960&&!boss){
    move(5400,413)
    for(let i=0;i<5;i++){
      c.shadowBlur=20;c.shadowColor=mint
      oval(0,0,73-i*8,115-i*10,'#211441',i%2?ink:cleared?mint:'#907587',5)
    }
    c.shadowBlur=0
    text(cleared?'首领':'封印',0,0,25,white,4)
    end()
  }
}
function monsters(){
  for(const e of enemies){
    if(e.type===3){
      const x=e.x,y=e.y-44
      oval(x,y+36,479,31,'#ffde391c','#ffe57d99',2)
      for(const m of enemies.filter(v=>v.buff)){
        c.setLineDash([12,10]);c.lineDashOffset=-clock*43
        line([x,y,m.x,m.y-m.h*.4],yellow,3);c.setLineDash([])
      }
    }
    if(!e.prep)continue
    const power=1-e.prep/e.wind
    if(e.type===1){
      c.setLineDash([8,8])
      line([e.x,e.y-55,hero.x,hero.y-60],'#ff254f',2+power*3);c.setLineDash([])
    }else{
      move(e.x,e.y,0,e.dir,1)
      const l=e.reach
      poly([-15,0,l,0,l-7,-19,-9,-19],'#ff0a414d',red,2)
      rect(0,-13,l*power,9,'#ff2245');end()
    }
  }
  for(const e of enemies){
    const {x,y,h,type}=e
    const attacking=e.swing>0||type===3&&sin(clock*5)>0
    const idx=type+(attacking?5:0),[a,b,w,l]=enemyFrames[idx]
    const s=h/enemyFrames[type][3]
    oval(x,e.floor,48,7,'#100d316b')
    const bob=sin(clock*(field?1:6)+type)
    move(x,y-abs(bob)*3,0,-e.dir*s,s)
    if(e.flash)c.filter='brightness(3)'
    if(e.buff){c.shadowColor=yellow;c.shadowBlur=15}
    // Keep weapons in their cells where the flag and hammer interlock.
    if(idx===7)poly([0,-l,w-84,-l,w-84,-l+93,w-5,-47,w,0,0,0].map((v,i)=>i%2?v:v-w/2),null)
    if(idx===8)poly([-w/2,-l,w/2,-l,w/2-22,0,-w/2+82,0,-w/2+65,-116,-w/2,-225],null)
    if(idx===9)poly([-w/2,-l,w/2,-l,w/2,0,-w/2+34,0,-w/2+29,-108,-w/2,-159],null)
    if(idx>=7)c.clip()
    c.drawImage(art.foes,a,b,w,l,-w/2,-l+3,w,l)
    end()
    const bar=type===4?134:type===2?109:82
    const top=y-h-21
    rect(x-bar/2-2,top-3,bar+4,11,ink)
    rect(x-bar/2,top,bar*e.hp/e.max,5,type===3?yellow:red)
    if(type>=2||e.buff)text(e.name+(e.buff?' ↑':''),x,top-19,17,e.buff||type===3?yellow:white,5)
    if(e.prep)text('!',x,top-(type>=2||e.buff?52:27),38,yellow,6)
    if(e.buff){
      for(let i=0;i<3;i++){
        const py=y-(clock*68+i*34)%105
        line([x-33+i*24,py+6,x-26+i*24,py,x-19+i*24,py+6],yellow,3)
      }
    }
  }
  for(const s of shots){
    move(s.x,s.y,Math.atan2(s.vy,s.vx))
    poly([-66,0,0,-11,0,11],'#81ffffb0')
    oval(0,0,16,12,'#16d1ef',ink,4);star(0,0,11,5,white);end()
  }
}
function drawFighter(){
  const p=hero,a=p.act
  for(const g of ghosts){
    c.globalAlpha=.4*(1-(clock-g.t)/.17);boy(g.x,g.y,g.pose,g.dir)
  }
  c.globalAlpha=1
  if(teeth){
    move(teeth.x,teeth.y-114+sin(clock*9)*5)
    star(0,0,43,9,yellow,ink)
    c.beginPath();c.moveTo(-26,-7);c.quadraticCurveTo(0,6,26,-7);c.bezierCurveTo(21,28,-21,28,-26,-7)
    paint(white,ink,4)
    text(touch?'回牙':'F',0,-50,20,white,5);end()
  }
  const pose=p.stun?14:a?a.pose:!p.ground?3:p.move?4+Math.floor(clock*(field?28:14))%4:!started?0:1
  if(p.ground)oval(p.x,p.y,57,8,'#190d2685')
  c.save()
  if(p.charge===1||field){c.shadowColor=field?mint:yellow;c.shadowBlur=22}
  if(p.charge===1)c.filter='sepia(1) saturate(4) brightness(1.4)'
  if(p.inv&&sin(clock*37)>0)c.globalAlpha=.57
  boy(p.x,p.y,pose,p.dir)
  c.restore()
  if(field>5.72){
    move(p.x+26*p.dir,p.y-105)
    star(0,0,58*(field-5.72)/.28,4,white,mint,2);end()
  }
  if(p.charge){
    rect(p.x-47,p.y-183,94,13,ink);rect(p.x-44,p.y-180,p.charge*88,7,yellow)
  }
  drawBladeTrail(p,a)
  if(a){
    move(p.x,p.y-70,0,p.dir,1)
    const r=1-a.left/a.time
    if(a.type==='blast')oval(0,0,15+a.range*r,110*r,'#ffe16155',yellow,7)
    if(a.type!=='step'){
      c.beginPath();c.arc(9,1,79+30*r,-1.45+r,1.05+r)
      c.arc(9,1,72+26*r,1.05+r,-1.45+r,true)
      paint(field?mint:yellow,white,2)
    }
    end()
  }
}
function scene(){
  city()
  move(-cam+shake*sin(clock*177),shake*cos(clock*212))
  landscape()
  if(boss)drawBoss()
  else monsters()
  drawFighter()
  for(const f of fx){
    const v=f.age/f.end
    move(f.x,f.y-(f.text?67*v:0),-.11)
    c.globalAlpha=min(1,(1-v)*3)
    if(f.text)text(f.text,0,0,f.size*(1+.21*sin(v*PI*2)),f.color,6)
    else{
      star(0,0,f.r*(.55+v),10,f.color,ink,2)
      star(0,0,f.r*.6,7,white)
    }
    end()
  }
  end()
}
