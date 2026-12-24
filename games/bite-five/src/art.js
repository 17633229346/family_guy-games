const screen=document.querySelector('canvas')
let c=screen.getContext('2d'), W,H,scale,clock=0,buttons=[]
const ink='#21162e',cream='#fff9e7',gold='#ffdf36',white='#ffffff',pinkInk='#ff4c86',mint='#52e4ce'
const pi=Math.PI,sin=Math.sin,cos=Math.cos
function resize(){
  const w=screen.clientWidth,h=screen.clientHeight
  if(!w||!h)return
  const d=Math.min(2.5,devicePixelRatio||1,2400/Math.max(w,h))
  screen.width=Math.round(w*d);screen.height=Math.round(h*d)
  scale=Math.min(screen.height/820,screen.width/388)
  W=screen.width/scale; H=screen.height/scale
}
addEventListener('resize',resize)
resize()
function move(x,y,r=0,s=1,sy=s){c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy)}
function end(){c.restore()}
function paint(fill,stroke,lw=3,path){
  if(fill){c.fillStyle=fill;path?c.fill(path):c.fill()}
  if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;path?c.stroke(path):c.stroke()}
}
function oval(x,y,w,h,fill,stroke,lw,angle=0){
  c.beginPath();c.ellipse(x,y,w,h,angle,0,pi*2);paint(fill,stroke,lw)
}
function dot(x,y,r,fill,stroke,lw){oval(x,y,r,r,fill,stroke,lw)}
function box(x,y,w,h,r,fill,stroke,lw){
  c.beginPath();c.roundRect(x,y,w,h,r);paint(fill,stroke,lw)
}
const paths=new Map()
function path(d,f,s=ink,l=3){
  if(!paths.has(d))paths.set(d,new Path2D(d))
  paint(f,s,l,paths.get(d))
}
function line(x,y,X,Y,f=ink,lw=3){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);paint(null,f,lw)
}
function grad(y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
}
function txt(msg,x,y,size,color=ink,outline=null,lw=3,max=1000,weight=900){
  c.font=weight+' '+size+'px "PingFang SC","Microsoft YaHei",system-ui,sans-serif'
  c.textAlign='center';c.textBaseline='middle'
  if(outline){c.strokeStyle=outline;c.lineWidth=lw;c.strokeText(msg,x,y,max)}
  c.fillStyle=color
  if(weight>=850){c.strokeStyle=color;c.lineWidth=size*.032;c.strokeText(msg,x,y,max)}
  c.fillText(msg,x,y,max)
}
function star(x,y,r,color=gold,n=4,stroke=null,a=0){
  move(x,y,a)
  c.beginPath()
  for(let i=0;i<2*n;i++){
    const m=r*(i%2?.44:1)
    c.lineTo(m*sin(pi*i/n),-m*cos(pi*i/n))
  }
  c.closePath();paint(color,stroke,Math.max(1,r*.15));end()
}
function panel(x,y,w,h,r,color=cream,depth=5){
  box(x+2,y+depth,w,h,r,ink)
  box(x,y,w,h,r,color,ink,3)
}
function hit(x,y,w,h,fn,label){
  buttons.push({x,y,w,h,fn,label})
}
function button(x,y,w,h,label,fn,col=gold,size=17){
  panel(x-w/2,y-h/2,w,h,h*.29,col,4)
  line(x-w*.32,y-h*.34,x+w*.32,y-h*.34,'#ffffff8c',2.5)
  txt(label,x,y+1,size,ink,null,0,w-12)
  hit(x-w/2,y-h/2,w,h+4,fn,label)
}
function cloud(x,y,s){
  move(x,y,0,s)
  path('M-81 11 Q-93 -16 -59 -20 C-60 -57 -15 -63 2 -40 C21 -58 56 -37 53 -14 Q90 -19 83 10 Q68 25 -69 19Z','#fffef4',null)
  oval(-25,27,54,3,'#ffffff99');end()
}
function burst(x,y,r,tint){
  move(x,y)
  c.beginPath()
  for(let j=0;j<24;j++){
    const a=j*pi/12,d=r*(j%2?.74:1+.1*sin(j*4))
    c.lineTo(d*cos(a),d*sin(a))
  }
  c.closePath();paint(tint,ink,3);end()
}
function scenery(time,ground=377){
  const top=Math.min(0,410-H/2)-5,bottom=410+H/2+5
  const left=-W/2-5
  box(left,top,W+10,bottom-top,0,'#ffda35')
  move(0,ground-55,.045*sin(time*.65))
  const r=W+H
  c.beginPath()
  for(let i=0;i<22;i++){
    c.moveTo(0,0);c.lineTo(r,0);c.lineTo(r,r*.13);c.rotate(pi/11)
  }
  paint('#ffe96a');end()
  // Screen-printed dots along the edges.
  c.beginPath()
  for(let x=-Math.ceil(W/26);x<=W/26;x++)for(let j=0;j<10;j++){
    const X=x*13+(j%2)*6,Y=ground-j*12,d=3.8-.34*j
    c.moveTo(X+d,Y);c.arc(X,Y,d,0,pi*2)
  }
  paint('#f99538aa')
  box(left,ground,W+10,bottom-ground,0,mint)
  const cols=Math.ceil(W/80)
  for(let j=0,y=ground;y<bottom;j++){
    const dy=Math.min(110,17+j*9)
    const a=40+(y-ground)*.24,b=a+dy*.24
    c.beginPath()
    for(let i=-cols;i<=cols;i++){
      if((i+j)%2)continue
      c.moveTo(i*a,y);c.lineTo((i+1)*a,y);c.lineTo((i+1)*b,y+dy);c.lineTo(i*b,y+dy)
    }
    paint('#28c7c4');y+=dy
  }
  line(left,ground,-left,ground,ink,4)
  for(let i=0;i<Math.floor(W/440);i++){
    for(const dir of [-1,1]){
      move(dir*(298+211*i),278+45*sin(i+time*.75),dir*-.28,dir,1)
      burst(0,0,65,i%2?mint:pinkInk)
      oval(-10,-9,22,27,white,ink)
      oval(19,-7,16,22,white,ink)
      dot(-18,-8,5,ink);dot(13,-9,4,ink)
      path('M-21 24 Q0 14 15 27',null,ink,4)
      end()
    }
  }
}
function flags(y){
  for(const d of [-1,1]){
    move(0,y,0,d,1)
    path('M119 81L150 65L147 77L179 63L155 89L154 79Z',pinkInk,ink,2.6)
    end()
  }
}
function logo(x,y,s=1){
  move(x,y,-.05,s)
  const str='乱吃东西的下场'
  for(let k=0;k<3;k++)for(let i=0;i<str.length;i++){
    const v=i-3
    move(v*45+(k===0?3:0),(i%2?2:-2)+(k===0?7:0),[.08,-.12,.07,-.1,.05,-.05,.14][i],1,i===4?.88:1.09)
    const fill=i<4?white:'#ff5782'
    txt(str[i],0,0,46,k===0?ink:fill,k===2?null:ink,k===0?12:10)
    end()
  }
  star(-169,-22,11,white,4,ink);star(169,12,9,mint,4,ink)
  end()
}
function book(x,y){
  move(x,y,0,.83)
  path('M0 -9 Q-6 -14 -15 -12V10Q-6 9 0 13Q5 9 15 10V-12Q6 -14 0 -9Z','#7ae4cb',ink,2.6)
  line(0,-8,0,11,ink,2);star(-7,-2,4,white);line(5,-3,11,-5,ink,1.5);line(5,2,11,0,ink,1.5)
  end()
}
function soundIcon(x,y,on){
  move(x,y)
  path('M-12 -4H-7L0 -10V10L-7 4H-12Z',ink,ink,2)
  if(on)path('M4 -5Q9 0 4 5M8 -9Q17 0 8 9',null,ink,2.7)
  else {line(4,-4,12,4);line(4,4,12,-4)}
  end()
}
