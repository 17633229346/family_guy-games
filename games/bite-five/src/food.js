// All food illustrations use the same 72-unit coordinate system.
function food(id,x,y,size,r=0){
  move(x,y,r,size/72)
  const red='#ff5349',orange='#ff9b32',green='#7ad945',pink='#ff9bb6',aqua='#5bdafd',w=white
  const f=foods[id],base=types[f.t].color
  if(f.icon){
    c.font='56px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'
    c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
    c.fillText(f.icon,0,1,65)
    end();return
  }
  function shine(x=-13,y=-13){oval(x,y,4,7,'#ffffffcb',null,0,.7)}
  function seeds(n=5,color=ink){
    for(let a=0;a<n;a++)oval(13*sin(a*2.4),11*cos(a*2.4),2,3,color,null,0,a)
  }
  function leaf(x=0,y=-18){
    move(x,y);path('M0 2 Q-18 1 -17 -12Q0 -13 0 2 Q4 -16 18 -12Q17 3 0 2Z',green);end()
  }
  function legs(n,col){
    for(let i=0;i<n;i++){
      move((i-(n-1)/2)*10,11,(i-(n-1)/2)*-.15)
      path('M-5 0 Q-8 13 -4 16 Q8 21 5 0',col)
      end()
    }
  }
  switch(id){
    case 0:
      path('M-30 21 Q-6 18 1 -11 C9 -35 36 -17 24 3 Q8 36 -30 21Z',red)
      path('M-24 22Q15 23 25 -9Q20 24 -24 22','#d9313a',null)
      path('M1 -13Q4 -26 18 -21L22 -30Q30 -31 28 -25L23 -18Q31 -14 27 -3L18 -10L12 -7L11 -14Z',green)
      line(-5,9,2,-1,w,3);break
    case 1:
      path('M-5 1L-23 12C-36 9 -36 26 -26 25C-25 36 -8 33 -12 21L4 6Z',cream)
      path('M-9 17Q-22 9 -13 -10C-4 -35 25 -31 29 -11Q33 11 8 15Q-3 21 -9 17Z','#fa8c2b')
      path('M-7 11Q23 7 27 -13Q31 10 0 15Z','#c85522',null)
      shine(2,-14);dot(12,-6,2,'#b54f29');dot(4,3,2,'#b54f29');break
    case 2:case 4:
      c.rotate(-.73)
      if(id===2)box(-30,-18,60,36,17,'#fdb750',ink)
      else path('M-24 0L-33 -8V8ZM24 0L33 -8V8Z',red)
      box(-32,-10,64,20,10,'#e85843',ink)
      path('M-24 0Q-19 -12 -12 0T0 0T12 0T24 0',null,gold,4);break
    case 3:
      path('M8 -9Q12 -32 27 -29L23 -18L33 -18Q32 -5 8 -9Z',red)
      path('M-7 8C27 23 21 -26 -9 -19C-37 -13 -26 26 -4 24Z',orange)
      path('M-22 1L-7 0M-12 -16L-4 -6M-16 17L-7 9',null,cream,4);break
    case 5:case 6:case 23:
      c.rotate(.22)
      box(-18,-27,36,54,8,id===5?red:base,ink)
      box(-18,-28,36,6,3,w,ink,2);box(-18,22,36,6,3,w,ink,2)
      path('M-16 5Q4 5 16 -10V2Q0 13 -16 14Z',cream,null)
      if(id===23)seeds()
      else txt(id===5?'POP':'SODA',0,-3,12,w,ink,3)
      break
    case 7:
      c.rotate(-.22)
      path('M-32 -10H32A32 32 0 0 1 -32 -10Z',green)
      path('M-27 -9H27A27 25 0 0 1 -27 -9Z',red,cream,3)
      for(let j=-1;j<2;j++)oval(j*12,2-j*j*5,2,3,ink);break
    case 8:
      c.rotate(.34);box(-5,8,10,24,5,'#f9bf7a',ink)
      box(-18,-30,36,46,13,aqua,ink);box(-16,-27,32,18,10,pink);shine(-9,-17);break
    case 9:
      dot(0,5,25,'#ac693e',ink);oval(0,-10,23,10,cream,ink)
      path('M-2 -9L3 -26L14 -30',null,ink,7);path('M-2 -9L3 -26L14 -30',null,red,3);leaf(12,-9);break
    case 10:case 44:
      legs(5,id===10?pink:'#ffa28e')
      if(id===10)oval(0,-5,25,23,'#ff87ab',ink)
      else path('M-25 10L0 -32L25 10Z',cream)
      dot(-10,-4,3,ink);dot(10,-4,3,ink);oval(0,3,6,5,pink,ink,2.5);shine(-11,-17);break
    case 11:case 12:case 13:
      if(id===11){
        path('M-29 16L-21 -13Q-19 -23 0 -23T21 -13L29 16Q29 26 0 26T-29 16Z',pink)
        oval(0,-14,20,8,'#ffcddc',ink,2);dot(4,-21,7,red,ink,2);shine(-14,0)
      }else if(id===12){
        line(-20,25,23,-27,'#975522',6)
        for(let i=-1;i<=1;i++)dot(11*i,-12*i,13,[green,w,pink][i+1],ink,2.5)
      }else{
        line(0,5,0,29,ink,8);line(0,5,0,29,cream,3)
        path('M0 12C-22 29 -36 2 -22 -9Q-21 -28 -6 -25Q13 -37 19 -14C40 -1 23 24 0 12Z',pink)
        shine()
      }break
    case 14:case 20:case 21:case 24:
      if(id===24)for(let i=0;i<8;i++){c.rotate(pi/4);box(-6,-32,12,17,2,base,ink)}
      if(id===21)star(0,0,34,base,6,ink)
      else dot(0,0,27,id===14?'#f6b34b':id===20?'#526079':base,ink)
      if(id===14)dot(0,-2,23,pink)
      for(let i=0;i<10;i++){c.rotate(pi/5);line(-3,-18,1,-16,id===14?[w,aqua,gold][i%3]:'#47516b',3)}
      dot(0,0,10,cream,ink);break
    case 15:
      c.rotate(.65);path('M-25 -23V3A25 25 0 0 0 25 3V-23H9V4A9 9 0 0 1 -9 4V-23Z',red)
      for(let i of [-25,9])box(i,-24,16,11,1,w,ink,2);break
    case 16:
      c.rotate(.43);box(-7,-31,14,10,2,ink)
      box(-16,-24,32,51,5,green,ink)
      path('M5 -19L-10 3H-1L-4 19L10 -5H1Z',gold,ink,2);break
    case 17:
      for(let i of [-1,1]){dot(i*18,-20,10,red,ink);line(11*i,15,17*i,26,ink,5)}
      dot(0,1,24,w,ink);path('M0 -14V2L11 9',null,ink,4);dot(0,2,3,red);break
    case 18:case 19:
      if(id===18){
        dot(0,-7,22,gold,ink);path('M-9 -5L0 10L9 -5',null,'#e28728')
        box(-10,13,20,14,5,base,ink);shine()
      }else{
        for(let i of [-8,8])box(i-3,-26,6,20,3,w,ink)
        path('M0 5Q-10 30 19 26',null,ink,6)
        box(-20,-10,40,26,10,base,ink)
      }break
    case 22:path('M-23 25L11 -14',null,ink,13);line(-23,25,11,-14,orange,7)
      c.rotate(.65);box(-24,-25,49,23,4,base,ink);break
    case 25:
      path('M-10 26V9Q-31 11 -30 -10Q-25 -23 -17 -12V-5H-10V-20C-10 -34 10 -34 10 -20V2H17V-7Q24 -20 30 -7Q34 18 10 15V26Z',green)
      line(-3,-19,-3,16,'#399b52');dot(6,-15,2,w);break
    case 26:
      box(-13,-4,26,30,9,cream,ink);path('M-28 2C-25 -38 25 -38 28 2Q0 11 -28 2Z',red)
      dot(-12,-7,5,cream);dot(4,-18,5,cream);dot(14,-4,4,cream);break
    case 27:case 29:
      c.rotate(.44)
      path('M-18 -14Q0 -25 18 -14L2 29Q0 34 -3 29Z',id===29?orange:green)
      leaf();line(-11,-5,-3,-5,ink,2);line(0,6,8,6,ink,2);break
    case 28:
      path('M0 -14 C-31 -32 -34 10 -14 25Q-8 30 0 26 Q11 33 19 20C36 -2 21 -28 0 -14Z',red)
      leaf(2,-14);shine(-12,-4);break
    case 30:
      path('M-18 19Q-26 -23 25 -28L19 0L13 -2L11 8Q-1 24 -18 19Z',cream)
      line(-26,29,11,-13);break
    case 31:
      for(let i=0;i<4;i++){c.rotate(pi/2);path('M0 0C-41 -18 4 -52 3 -11Z',aqua)}
      dot(0,0,8,gold,ink);break
    case 32:
      path('M0 9Q14 24 -3 31',null);oval(0,-8,20,23,red,ink);shine(-9,-18);break
    case 33:
      path('M-32 -3L32 -24L11 26L-4 10L-14 16L-13 4Z',white)
      path('M-13 4L32 -24L-4 10',null,ink,2);break
    case 34:cloud(0,3,.37);path('M-18 18L-24 25M1 18L-5 25M20 18L14 25',null,'#288fc5',4);break
    case 35:case 43:
      star(0,0,32,id===35?gold:orange,5,ink,.17);dot(-7,-3,2,ink);dot(7,-3,2,ink);break
    case 36:path('M4 -29C-44 -18 -21 48 26 13Q-6 12 4 -29Z',gold);star(17,-11,9,orange,4,ink);break
    case 37:star(0,0,33,gold,10,ink);dot(0,0,21,orange,ink);shine(-8,-10);break
    case 38:
      c.rotate(.68);path('M0 -29Q20 -16 23 21L0 11L-23 21Q-20 -16 0 -29',red)
      path('M0 -34Q18 -19 11 15H-11Q-18 -19 0 -34Z',cream)
      dot(0,-9,7,aqua,ink);path('M-6 16L0 31L6 16Z',orange);break
    case 39:c.rotate(-.43);dot(0,0,22,'#ab8cff',ink);oval(0,0,35,7,null,ink,7);oval(0,0,35,7,null,gold,3);shine(-6,-13);break
    case 40:path('M-19 0L-33 -14V14Z',orange);oval(4,0,23,17,aqua,ink);dot(16,-3,3,ink);path('M-6 0L-15 -6V8Z',aqua,ink,2);break
    case 41:
      for(const i of [-1,1]){dot(i*23,-12,10,red,ink);line(i*11,5,i*24,16);line(i*13,1,i*27,6)}
      oval(0,3,21,16,red,ink);dot(-7,-1,3,ink);dot(7,-1,3,ink);break
    case 42:path('M-11 24Q-47 -15 -17 -18Q-4 -34 5 -23Q28 -26 31 -5Q31 8 11 24Z',pink)
      for(const i of [-1,0,1])line(0,19,i*14,-10,cream,3);break
    case 45:case 46:
      if(id===46)c.rotate(-.6)
      path('M-29 -19Q0 -28 29 -19L0 29Z',gold)
      path('M-28 -18Q0 -26 28 -18',null,orange,7)
      dot(-10,-6,6,id===46?red:orange);dot(7,-10,4,id===46?red:orange);dot(0,8,4,orange);break
    case 47:case 49:
      for(let i=-2;i<=2;i++){
        if(id===47){move(i*8,-12,i*.13);box(-4,-14+i%2*4,9,32,2,gold,ink,2);end()}
        else {dot(i*9,-9,10,cream,ink,2);if(i%2)dot(i*9,-21,9,cream,ink,2)}
      }
      path('M-26 -7Q0 2 26 -7L21 26H-21Z',red);star(0,11,10,gold,5);break
    case 48:
      box(-27,5,54,19,10,orange,ink);box(-29,-4,58,18,8,'#9e4f29',ink)
      path('M-29 2L-7 9L17 3H29V-7H-29Z',gold,ink,2)
      path('M-29 -4Q-26 -28 0 -26Q26 -28 29 -4Z',orange)
      for(let i of [-1,0,1])line(i*12-2,-13-(!i?6:0),i*12+1,-14-(!i?6:0),cream,3)
  }
  end()
}

// The menu is alive. A snack's face reacts as it gets pulled off its card.
function snack(id,x,y,size,r,fear=0){
  move(x,y,r,size/72)
  food(id,0,0,72)
  const blink=sin(clock*2.7+id)>.991&&!fear
  move(0,0,-r*.5)
  for(const i of [-1,1]){
    const X=9*i,Y=i*1.4-2-fear*6
    if(blink)line(X-6,Y,X+6,Y,ink,2.5)
    else{
      dot(X,Y,i<0?9:7,white,ink,2.4)
      dot(X+sin(clock*4+id)*3,Y-2,i<0?2.7:2,ink)
      line(X-4,Y-12-i*2,X+4,Y-12+i*2,ink,2.5)
    }
  }
  if(fear>.05){
    oval(0,10,6+fear*14,4+fear*11,ink,pinkInk,2)
    box(-7,6-fear*10,6,5,1,white)
  }else if(id%2)path('M-7 10Q0 17 6 9',null,ink,2.5)
  else line(-6,11,6,9,ink,2.5)
  end();end()
}
