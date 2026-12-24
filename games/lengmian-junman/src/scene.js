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
  move(x,y,0,dir*s,s)
  c.drawImage(art.hero,u,v,w,h,-w/2,-h+7,w,h)
  end()
}
function stamp(img,sx,sy,sw,sh,x,y,scale,dir=1){
  move(x,y,0,dir*scale,scale)
  c.drawImage(img,sx,sy,sw,sh,-sw/2,-sh+6,sw,sh)
  end()
}
function drawHero(x,y,n,dir=1){
  if(cast==='maigei'){
    const pose=Math.max(0,Math.min(15,n|0))
    stamp(art.maigei,(pose%4)*256,Math.floor(pose/4)*256,256,256,x,y,.68,dir)
  }else if(cast==='qiao'||cast==='xiao'){
    const map=[0,1,2,3,4,4,4,4,5,5,6,5,6,4,7,1]
    const pose=map[Math.max(0,Math.min(15,n|0))]
    stamp(art[cast],(pose%4)*320,Math.floor(pose/4)*360,320,360,x,y,.5,dir)
  }else boy(x,y,n,dir)
}
function city(){
  if(quest){
    c.drawImage(art.farm,-((cam*.12)%180),0,1460,720)
    if(boss)rect(0,0,1280,720,boss.rage?'#840c3752':'#3a12632e')
    if(field){
      const g=c.createRadialGradient(hero.x-cam,hero.y-83,25,hero.x-cam,hero.y-83,894)
      g.addColorStop(0,'#8935e751');g.addColorStop(1,'#111142ec')
      rect(0,0,1280,720,g)
    }
    return
  }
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
function drawCrate(x,y,w){
  const floor=path[2][2],top=16,side=14
  oval(x+w/2+4,floor+5,w*.5,9,'#1a102866')
  poly([x+w-3,y+top-2,x+w+side,y+2,x+w+side,floor-10,x+w-3,floor],'#8d5428',ink,5)
  poly([x+3,y+top,x+w-3,y+top-3,x+w-3,floor,x+3,floor+2],'#c98445',ink,5)
  poly([x+3,y+top,x+20,y-4,x+w+side-2,y-8,x+w-3,y+top-3],'#e2b56a',ink,5)
  for(let i=1;i<4;i++){
    const yy=y+top+(floor-y-top)*i/4
    line([x+10,yy,x+w-10,yy-2],'#8a4e24',3)
    line([x+w-1,yy-3,x+w+side-4,yy-8],'#6d3c1c',3)
  }
  line([x+18,y+top+4,x+w-16,floor-8],'#7a431f',3)
  line([x+w-18,y+top+2,x+16,floor-8],'#7a431f',3)
  line([x+16,y+6,x+w+side-8,y],'#f0d19a',2)
  for(const [bx,by] of [[x+6,y+top+4],[x+w-24,y+top],[x+6,floor-22],[x+w-24,floor-24]]){
    poly([bx,by,bx+18,by-1,bx+17,by+16,bx-1,by+17],'#4e3b30',ink,3)
    oval(bx+5,by+8,2.4,2.4,'#1c120c')
    oval(bx+13,by+7,2.4,2.4,'#1c120c')
  }
}
function landscape(){
  for(const [x,y,w,i] of floors){
    if(boss&&y!==(quest?path[3][2]:arenaY))continue
    if(x>cam+1290||x+w<cam-10)continue
    if(quest){
      if(y===path[i][2]){
        rect(x,y,w,78,'#b56a38')
        c.drawImage(art.cart,60,455,1160,200,x,y-10,w,70)
      }else{
        rect(x,y,w,28,'#8d4e28')
        c.drawImage(art.cart,80,470,1120,160,x,y-6,w,36)
      }
      continue
    }
    if(y===path[i][2]){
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
  if(quest){
    for(const d of drops){
      if(d.used)continue
      move(d.x,d.y)
      oval(0,0,8,16,'#ff8a2a',ink,3)
      line([0,-14,4,-24],mint,3)
      end()
    }
    if(stage<2){
      const cageX=path[stage][1]-90,cageY=path[stage][2]
      const open=stage===1&&ally
      stamp(art.bunnies,open?320:0,640,320,320,cageX,cageY,.42,1)
      if(stage===0)stamp(art.cart,0,20,1280,400,cageX-40,cageY,.28,1)
    }
    if(ally&&stage!==2)stamp(art.bunnies,0,0,320,320,ally.x,ally.y,.48,1)
    if(stage===2){
      for(const [x,y,w] of path[2][3])drawCrate(x,y,w)
    }
    if(feed){
      const mood=feed.phase==='evil'||feed.phase==='done'||ally.mood==='evil'?2:0
      stamp(art.bunnies,mood*320,0,320,320,ally.x,ally.y,.5,1)
      stamp(art.bunnies,640,640,320,320,ally.x-78,ally.y,.28,1)
      for(const s of feed.shots){
        move(s.x,s.y,Math.atan2(s.vy,s.vx))
        oval(0,0,16,8,'#ff8a2a',ink,3);end()
      }
      if(feed.drag||feed.charge){
        const ang=feed.aim,pow=feed.power
        c.setLineDash([8,8])
        let px=hero.x+36,py=hero.y-78,vx=cos(ang)*(420+380*pow),vy=sin(ang)*(420+380*pow)
        for(let i=0;i<18;i++){
          vy+=980/30;px+=vx/30;py+=vy/30
          oval(px,py,3,3,yellow)
        }
        c.setLineDash([])
      }
    }
  }
  if(!quest&&cam>3960&&!boss){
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
  if(quest)return raiders()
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
function raiders(){
  for(const e of enemies){
    if(e.type===7){
      oval(e.x,e.y-8,420,28,'#ffde391c','#ffe57d99',2)
    }
    if(!e.prep)continue
    const power=1-e.prep/e.wind
    if(e.type===6){
      c.setLineDash([8,8])
      line([e.x,e.y-55,hero.x,hero.y-60],'#ff254f',2+power*3);c.setLineDash([])
    }else if(e.type!==7){
      move(e.x,e.y,0,e.dir,1)
      const l=e.reach
      poly([-15,0,l,0,l-7,-19,-9,-19],'#ff0a414d',red,2)
      rect(0,-13,l*power,9,'#ff2245');end()
    }
  }
  for(const e of enemies){
    const col=e.type-5,row=e.swing>0||e.prep>0?1:0
    const s=e.h/210
    oval(e.x,e.floor,46,7,'#100d316b')
    if(e.flash)c.filter='brightness(3)'
    stamp(art.raiders,col*300,row*300,300,300,e.x,e.y,s,-e.dir)
    c.filter='none'
    const bar=e.type>=8?120:84,top=e.y-e.h-18
    rect(e.x-bar/2-2,top-3,bar+4,11,ink)
    rect(e.x-bar/2,top,bar*e.hp/e.max,5,e.type===7?yellow:red)
    if(e.type>=7||e.buff)text(e.name+(e.buff?' ↑':''),e.x,top-18,17,e.buff||e.type===7?yellow:white,5)
    if(e.prep)text('!',e.x,top-40,36,yellow,6)
  }
  for(const s of shots){
    move(s.x,s.y,Math.atan2(s.vy,s.vx))
    oval(0,0,14,8,s.carrot?'#ff8a2a':'#16d1ef',ink,3);end()
  }
}
function drawRabbit(){
  const b=boss
  if(!b)return
  const cell=b.rage?2:1
  const s=b.phase==='intro'?0.7:1.05
  if(b.flash)c.filter='brightness(2.4)'
  stamp(art.bunnies,cell*320,0,320,320,b.x,b.y+(b.phase==='leap'?0:0),s,-b.dir)
  c.filter='none'
  for(const jar of jars)stamp(art.bunnies,640,320,320,320,jar.x,jar.y,.38,1)
  for(const bug of bugs){
    oval(bug.x,bug.y,28,6,'#100d316b')
    if(bug.flash)c.filter='brightness(3)'
    stamp(art.bunnies,320,320,320,320,bug.x,bug.y,.34,-bug.dir)
    c.filter='none'
  }
  for(const s of shots){
    move(s.x,s.y)
    oval(0,0,12,7,'#ff8a2a',ink,3);end()
  }
}
function fighter(){
  const p=hero,a=p.act
  for(const g of ghosts){
    c.globalAlpha=.4*(1-(clock-g.t)/.17);drawHero(g.x,g.y,g.pose,g.dir)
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
  drawHero(p.x,p.y,pose,p.dir)
  c.restore()
  if(field>5.72){
    move(p.x+26*p.dir,p.y-105)
    star(0,0,58*(field-5.72)/.28,4,white,mint,2);end()
  }
  if(p.charge){
    rect(p.x-47,p.y-183,94,13,ink);rect(p.x-44,p.y-180,p.charge*88,7,yellow)
  }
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
  if(boss)quest?drawRabbit():drawBoss()
  else monsters()
  fighter()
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
