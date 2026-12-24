// The main face stays centered so eating, racing and the collection use the same puppet.
function shell(k,t,accent){
  const wobble=sin(t*5),red='#ff5341',cheese='#ffb935',violet='#9974fd'
  switch(k){
    case -1:
      path('M-71 9 Q-87 -26 -56 -51 Q-33 -75 -6 -66 Q20 -84 48 -53 C88 -52 70 1 79 16 Q77 52 44 47 Q25 63 6 48 Q-28 68 -46 45 Q-85 43 -71 9Z',cream,ink,5)
      path('M-39 -55Q-53 -78 -35 -81Q-21 -82 -29 -72M-32 -58Q-15 -86 4 -77',null,ink,4)
      for(const i of [-1,1]){
        move(i*70,8,wobble*.13,i,1)
        path('M-1 0Q35 -8 27 -26M26 -25L21 -33M27 -25L29 -35M28 -25L36 -28',null,ink,4);end()
      }
      break
    case 0:
      for(const i of [-1,1]){
        move(i*76,0,0,i,1)
        path('M-6 -1L17 -17L16 13Z',red,ink,4)
        move(16,0,.08*wobble,1+.14*wobble,1)
        path('M0 0Q9 -23 17 -12L31 -27L28 -6L51 3L23 6L34 23Q10 23 0 0Z','#ff761a',ink,3)
        path('M1 0L20 -6L15 0L23 9Z',gold,null);end();end()
      }
      path('M-73 -21 Q-64 -47 -36 -41 Q5 -30 37 -42Q80 -53 80 -4 Q81 49 16 47 Q-87 55 -73 -21Z',red,ink,5)
      for(let i=0;i<3;i++)line(-59+i*8,-22,-55+i*8,-31,cream,3)
      break
    case 1:
      move(0,-51)
      for(let j=0;j<5;j++){
        const u=(t*1.8+j/5)%1
        dot((j-2)*14*u,-u*43,3+4*u,white,ink,2)
      }
      oval(16,-11,18,9,null,ink,6,-.5);oval(16,-11,18,9,null,white,2,-.5);end()
      box(-57,-50,114,102,14,'#39c5ff',ink,5)
      for(const i of [-1,1])box(-53,i*51-6,106,12,6,'#d2dcf3',ink,4)
      path('M-54 33L54 -31V-15L-54 46Z',white,null)
      for(let j=0;j<5;j++)dot(43,30-((t*25+j*12)%64),3,white)
      break
    case 2:
      for(let j=0;j<3;j++){
        move((j-1)*wobble*10,33-j*34,.04*sin(t*6+j))
        const w=73-j*10
        box(-w,-24,w*2,48,18,['#ff72ac','#7cefe2','#ff97cb'][j],ink,5)
        oval(-w+14,-9,9,4,white,null,0,-.65)
        end()
      }
      dot(0,-66,13,red,ink,3)
      path('M0 -76Q4 -93 22 -89',null,ink,4)
      break
    case 3:
      path('M-31 -78L-8 -43L38 -73',null,ink,4)
      dot(-31,-78,6,pinkInk,ink);dot(38,-73,6,mint,ink)
      box(-79,-53,158,110,18,violet,ink,5)
      box(-69,-42,118,86,19,'#afffd8',ink,4)
      for(let i=-26;i<35;i+=6)line(-61,i,42,i,'#25276621',2)
      dot(63,-21,9,gold,ink);line(60,-19,66,-24)
      for(let i=0;i<4;i++)line(58,6+i*7,68,6+i*7)
      break
    case 4:
      box(-62,-70,124,131,11,'#c4ccff',ink,5)
      line(-60,-42,61,-42,ink,4)
      box(-49,-61,54,12,3,ink);txt('88:88',-22,-55,10,'#98ff99')
      dot(42,-56,8,pinkInk,ink,2);dot(22,-56,5,white,ink,2)
      dot(0,9,46,white,ink,4)
      dot(0,9,40,'#81d4ff',ink,3)
      move(0,9,t*3)
      for(let i=0;i<6;i++){dot(0,-33,5,i%2?pinkInk:gold);c.rotate(pi/3)}end()
      break
    case 5:
      path('M-37 -41Q-32 -11 -57 31Q-68 60 1 54Q76 60 54 24L38 -41Z','#ffefb5',ink,5)
      move(0,-37,wobble*.09)
      path('M-87 3 C-76 -55 -12 -49 8 -49Q70 -44 87 4Q88 25 0 6Q-93 26 -87 3Z','#f9517b',ink,5)
      oval(-44,-17,18,10,white,null,0,-.4);oval(8,-31,13,9,white);oval(52,-10,15,8,white,null,0,.4);end()
      break
    case 6:
      dot(0,-7,72,cream,ink,5)
      move(0,-7,t*4)
      for(let i=0;i<5;i++){
        path('M0 0C-88 -16 -33 -95 -14 -45Q-5 -20 0 0Z',i%2?mint:accent,ink,3)
        c.rotate(pi*.4)
      }
      end()
      dot(0,-7,41,'#fff69c',ink,3)
      break
    case 7:
      for(let i=-1;i<=1;i++){
        const f=sin(t*10+i)
        oval(i*34,37,9,11+6*f,gold,ink)
      }
      dot(0,-13,55,'#aceeff',ink,5)
      oval(-21,-48,15,5,white,null,0,-.58)
      oval(0,18,98,25,violet,ink,5)
      for(let i=-2;i<=2;i++)dot(i*35,23-i*i*1.4,6,sin(t*7+i)>0?gold:pinkInk,ink,2)
      break
    case 8:
      move(-64,-6,wobble*.32)
      path('M0 -6L-41 -37Q-51 -1 -39 33L3 14Z',cheese,ink,4);end()
      path('M-50 -23L-15 -69L8 -51L29 -68L45 -31Z',cheese,ink,4)
      path('M-78 -2Q-6 -101 88 -8Q32 75 -34 36Z','#57ebc4',ink,5)
      path('M-45 -17Q-20 -3 -44 18M-30 -25Q-10 -7 -30 25',null,'#13898b',4)
      oval(33,38,23,10,cheese,ink,3,.34)
      break
    case 9:
      box(-72,19,144,39,19,'#f8a54a',ink,5)
      box(-82,1,164,31,14,'#84452f',ink,4)
      path('M-84 -3L-55 21L-20 9L4 28L33 11L76 20L78 -4Z',gold,ink,4)
      for(let i=-3;i<=3;i++)dot(i*23,-4,16,'#83da45',ink,3)
      move(0,-5-Math.max(0,wobble)*9)
      path('M-81 -8Q-78 -65 -4 -62Q79 -64 80 -8Q80 1 0 0Q-81 2 -81 -8Z','#ffb33f',ink,5)
      for(let j=-2;j<=2;j++)oval(j*21,-47+4*j*j,5,2,cream,null,0,.65*cos(j*4))
      end()
      break
    case 10: // 麻辣锅
      for(const i of [-1,1])oval(72*i,-12,24,13,null,ink,8)
      path('M-78 -33Q-74 61 0 57Q74 61 78 -33Z',red,ink,5)
      oval(0,-33,78,24,cheese,ink,5)
      for(let j=-2;j<=2;j++)food([54,0,26,51,27][j+2],26*j,-47+sin(t*5+j)*7,35,j*.38)
      break
    case 11:
      line(26,0,42,-91,ink,18);line(26,0,42,-91,pinkInk,11)
      path('M-62 -50H62L47 60H-47Z','#eaad7d',ink,5)
      for(let i=-2;i<=2;i++)dot(i*18,46+wobble*i*2,9,'#552943',ink,2)
      box(-70,-61,140,18,9,white,ink,4);break
    case 12:
      oval(0,48,97,15,white,ink,4)
      path('M-80 30L-57 -41Q-55 -56 0 -56T57 -41L80 30Q82 51 0 51T-80 30Z','#ffe473',ink,5)
      path('M-62 -31Q-62 -70 0 -60Q70 -61 62 -25Q48 24 40 -30Q0 -45 -62 -31Z','#bb5534',ink,4)
      dot(-30,-65+wobble*3,13,red,ink);break
    case 13:
      path('M-55 -44V-71H55V-44M46 -59L95 -94',null,ink,7)
      box(-85,-48,170,102,17,mint,ink,5)
      for(const i of [-1,1]){
        dot(i*57,11,23,ink);dot(i*57,11,12+wobble*4,violet)
        dot(i*61,-28,9,gold,ink)
      }
      break
    case 14:
      box(-71,27,143,36,18,ink)
      for(let j=-2;j<=2;j++)star(j*25,45,11,gold,5,null,t*3)
      path('M20 16L80 -65L116 3L95 2L77 -32L44 31Z',cheese,ink,5)
      move(98,2+wobble*7);path('M-15 0H19V36L-26 26Z',gold,ink,4);end()
      box(-68,-62,125,103,14,cheese,ink,5)
      box(-58,-52,104,82,10,'#aff2ff',ink,4);break
    case 15:
      move(0,-34,wobble*.16)
      path('M0 16L-63 -32L-19 -21L-9 -65L13 -21L63 -41L26 10Z','#79df60',ink,5);end()
      oval(0,2,64,61,gold,ink,5)
      for(let i=-1;i<=1;i+=2)path(i>0?'M-47 -34L44 37M-57 -8L24 51M-22 -49L56 8':'M47 -34L-44 37M57 -8L-24 51M22 -49L-56 8',null,'#e78e2a',4)
      break
    case 16:
      path('M-48 13L-21 64H21L48 13Z',null,ink,5)
      box(-29,46,58,20,6,cheese,ink,4)
      path('M-26 37C-118 -12 -73 -78 0 -78S118 -12 26 37Z',pinkInk,ink,5)
      path('M-19 39Q-71 -72 0 -78Q71 -72 19 39Z',gold,ink,4);break
    case 17:
      dot(0,0,68,violet,ink,5);dot(0,0,58,ink)
      move(0,0,-.26)
      for(let i=0;i<3;i++)oval(0,0,105-i*6,18-i*6,null,[pinkInk,gold,mint][i],5)
      star(94*sin(t*3),17*cos(t*3),13,white);end()
      dot(0,0,46,'#524082');break
    case 18:
      path('M-48 2L-104 -37L-91 14L-103 35Z',cheese,ink,5)
      move(0,0,.08*wobble)
      star(0,0,87,cheese,14,ink)
      dot(0,0,64,'#ffcf54',ink,4);oval(0,28,52,30,cream);end();break
    case 19:
      path('M-59 -12C-112 -78 112 -78 59 -12V48Q59 57 43 57H-43Q-59 57 -59 48Z','#d77a36',ink,5)
      path('M-47 -18C-90 -62 90 -62 47 -18V44H-47Z','#ffe6a5',ink,3)
      move(6,-54,.18*wobble);box(-22,-10,44,21,5,gold,ink);end();break
    case 20:
      path('M0 -44Q-16 -86 27 -77',null,ink,6)
      star(27,-77,18+wobble*5,gold,7,ink,t)
      box(-51,-61,102,122,10,red,ink,5)
      for(const i of [-1,1])box(-52,i*53-8,104,16,5,gold,ink,4)
      break
    case 21:
      for(let j=-3;j<=3;j++)dot(j*21,-36+8*sin(t*3+j),20,white,ink,3)
      food(27,-22,-58,40,.5)
      path('M-87 -20Q-77 58 -44 54H44Q77 58 87 -20Z','#8bddff',ink,5)
      box(-95,-30,190,20,10,white,ink,4);break
    case 22:
      for(let j=-2;j<=2;j++){
        move(j*33,12,0,1,1+.16*sin(t*5+j))
        path('M0 0L-12 9L12 18L-12 27L12 36L0 45',null,ink,6);end()
      }
      box(-93,49,186,13,6,violet,ink,4)
      box(-90,-43,180,75,20,'#ffbed9',ink,5)
      box(-78,-57,69,26,10,white,ink,4);break
    case 23:
      box(-36,-71,72,30,6,ink);box(-28,-66,56,20,4,wobble>.75?gold:white)
      box(-81,-48,162,100,12,'#384469',ink,5)
      dot(-58,-29,8,red,ink);dot(62,-30,8,gold,ink)
      dot(0,1,53,white,ink,4);dot(0,1,46,'#64cfe4',ink,4)
      if(wobble>.75)star(0,-67,28,white,8)
      break
    case 24:
      for(const i of [-1,1]){
        move(i*48,-47,i*.6+.21*sin(t*20))
        path('M-32 0Q0 -56 32 0Z',red,ink,5);end()
      }
      dot(0,0,64,cheese,ink,5);dot(0,0,53,white,ink,3)
      move(0,0,t*3);line(0,0,12,-43,red,5);end();break
    case 25:
      move(0,-5,.14*sin(t*3))
      for(let i=0;i<9;i++){
        oval(0,-58,25,32,i%2?pinkInk:'#ff847c',ink,4);c.rotate(2*pi/9)
      }
      end();dot(0,0,53,gold,ink,5)
      for(let i=-2;i<=2;i++){move(i*15,32-2*i*i);path('M-7 7L0 -6L7 7Z',white,ink,2);end()}
      break
    case 26:
      move(0,47,wobble*.46)
      path('M0 0Q-37 27 44 39',null,ink,4)
      path('M-14 9L12 28V6L-14 29Z',pinkInk,ink);end()
      path('M-90 -20L0 -78L90 -20L0 63Z',mint,ink,5)
      path('M-90 -20L0 -78V-20H90L0 63V-20Z',gold,ink,4);break
    case 27:
      oval(56,-2,43,31,null,ink,14);oval(56,-2,43,31,null,gold,6)
      path('M-109 -43Q-58 -19 -42 -25Q25 -60 69 -15Q78 34 22 40L48 55H-42L-23 39Q-67 31 -109 -43Z',cheese,ink,5)
      oval(0,-38,48,13,gold,ink,4);dot(0,-55,11,mint,ink)
      star(-108,-61+wobble*9,17,white,4,ink,t);break
    case 28:
      path('M0 -36V-75H33',null,ink,20);path('M0 -36V-75H33',null,cheese,10)
      oval(-91,-6,9,7+19*Math.abs(wobble),mint,ink,4)
      oval(0,0,88,51,gold,ink,5)
      for(let j=-1;j<=1;j++)dot(j*58,0,j?14:43,'#91ebff',ink,4)
      break
    case 29:
      path('M-80 21L-26 -60Q0 -88 26 -60L80 21Q94 56 51 56H-51Q-94 56 -80 21Z',white,ink,5)
      box(-36,16,72,40,4,'#396153',ink,4)
      for(const i of [-1,1])oval(i*56,21,6,3,pinkInk)
      break
    case 30:
      move(0,-39,0,1,1+.18*wobble)
      path('M-26 1L-55 -43L-16 -24L-3 -64L17 -28L49 -48L24 2Z',red,ink,4);end()
      path('M-97 54L-36 -52H36L97 54Z','#ad725c',ink,5)
      path('M-52 -27L-37 -55H38L63 -7L37 -19L26 15L7 -26L-28 -8Z','#ff7946',ink,3);break
    case 31:
      box(-61,22,122,40,10,violet,ink,5)
      dot(0,45,9,gold,ink)
      path('M-67 -58H67L46 30H-46Z','#a5eeff',ink,5)
      for(let j=-2;j<=2;j++)dot(20*j,4+15*sin(t*9+j),11,j%2?pinkInk:gold,ink,2)
      box(-74,-68,148,18,7,mint,ink,4);break
    case 32:
      dot(0,-2,68,cream,ink,5)
      move(0,-2,t*1.3)
      for(let j=0;j<3;j++){
        path('M0 0L0 -67Q38 -68 58 -33Z',[red,gold,mint][j],ink,3)
        c.rotate(2*pi/3)
      }
      end();break
    case 33:
      for(let i of [-1,1]){
        box(i*74-22,-45,44,95,21,i<0?mint:pinkInk,ink,5)
        for(let j=0;j<4;j++)dot(i*76+9*cos(j*pi/2),9*sin(j*pi/2),4,ink)
      }
      box(-60,-57,120,114,12,'#4e427b',ink,5);box(-50,-46,100,91,6,'#c2ef77',ink,4);break
    case 34:
      for(let j=0;j<3;j++)dot(-60+sin(t*3+j)*9,-48-j*16,11+j*2,cream,ink)
      box(-77,-22,147,67,10,'#5395f0',ink,4)
      box(-78,-44,32,34,3,ink);box(2,-61,76,97,7,red,ink,5)
      box(12,-49,55,48,4,mint,ink);box(-9,-69,96,15,7,cheese,ink,4)
      for(let j=-1;j<=1;j++){dot(50*j,45,21,ink);star(50*j,45,17,white,6,null,t*4)}
      break
    case 35:
      path('M-92 53Q-56 38 -61 -44H61Q57 31 92 53L37 46L30 60H-30L-48 43Z','#be7544',ink,5)
      oval(0,-44,61,22,'#ffd694',ink,4)
      oval(0,-44,39,12,null,'#b97137',3)
      move(30,-49,wobble*.34);path('M0 0Q-8 -36 29 -35Q30 -10 0 0Z','#84cf54',ink);end();break
    case 36:
      path('M0 -71V54Q24 85 35 50',null,ink,9)
      path('M-96 23Q-88 -62 0 -62Q88 -62 96 23Q60 0 36 24Q0 0 -36 24Q-60 0 -96 23Z',pinkInk,ink,5)
      path('M-36 24Q-38 -55 0 -62Q38 -55 36 24Q0 0 -36 24Z',gold,ink,4)
      break
    case 37:
      path('M51 17Q114 19 85 -39',null,ink,23);path('M51 17Q114 19 85 -39',null,violet,14)
      path('M-64 0L-58 -73L-20 -43H20L58 -73L64 0Q75 54 0 54T-64 0Z',violet,ink,5)
      for(let i of [-1,1])for(let j=0;j<3;j++)line(i*44,8+j*6,i*83,15*j-6,ink,3)
      star(-42,-41,12,gold,4,null,t);break
    case 38:
      for(let j=-3;j<=3;j++){
        move(18*j,0,.23*sin(t*5+j))
        path('M0 0Q-18 24 0 39T-6 65',null,ink,12);path('M0 0Q-18 24 0 39T-6 65',null,pinkInk,6);end()
      }
      path('M-80 14C-82 -98 82 -98 80 14Q65 35 40 14Q20 35 0 14Q-20 35 -40 14Q-65 35 -80 14Z','#ff96d0',ink,5)
      oval(-35,-43,16,7,white,null,0,-.55);break
    case 39:
      for(let j=0;j<2;j++)line(18+j*14,0,46+j*29,-89,ink,6)
      oval(0,-22,88,28,'#e78130',ink,4)
      for(let j=-3;j<=3;j++)oval(j*19,-28+6*sin(t*4+j),20,14,null,gold,6)
      path('M-87 -25Q0 -2 87 -25Q74 60 0 60T-87 -25Z',red,ink,5)
      path('M-78 6Q0 25 78 6',null,white,9);break
    case 40:
      move(0,0,-.52)
      line(0,64,0,-96,ink,13);line(0,64,0,-96,cheese,6)
      for(let j=-1;j<=1;j++){
        move(0,j*44,.16*sin(t*5+j))
        box(-56,-20,112,41,15,[red,'#84cf54','#d77345'][j+1],ink,4);end()
      }
      end();break
    case 41:
      dot(0,28,48,white,ink,5)
      dot(0,-21,52,white,ink,5)
      box(-54,7,108,23,10,pinkInk,ink,4)
      move(36,19,wobble*.3);box(-12,0,24,43,6,pinkInk,ink,4);end()
      move(-8,-62,-.22);box(-30,-28,60,32,6,'#428dff',ink,4);box(-42,-5,84,11,4,'#428dff',ink,4);end();break
    case 42:
      box(-44,29,88,33,7,white,ink,4)
      path('M-55 31C-111 -108 80 -87 55 -8Q100 -28 75 12L45 34Z',red,ink,5)
      path('M-44 -29Q-34 -50 -12 -49',null,white,7);break
    case 43:
      box(-51,-70,102,137,15,ink,ink,5)
      box(-43,-60,86,117,11,'#97ecff')
      box(-23,-63,46,12,6,ink);line(-17,49,17,49,ink,4)
      for(const i of [-1,1])for(let j=0;j<2;j++){
        move(i*(61+j*14+wobble*4),0,0,i,1);path('M0 -32Q17 0 0 32',null,ink,5);end()
      }
      break
    case 44:
      box(-71,-61,142,121,13,'#527093',ink,5);box(-58,-49,116,97,6,'#97b1cb',ink,4)
      dot(0,0,40,ink);star(0,0,38,white,6,null,t*2)
      for(const i of [-1,1])box(-71,24*i-12,20,24,5,gold,ink);break
    case 45:
      path('M-14 -28Q-31 -99 21 -79L8 -65L12 -26Z','#5aad45',ink,4)
      for(let j=-2;j<=2;j++)oval(j*26,2,34,56-Math.abs(j)*6,j%2?'#ff842d':cheese,ink,4)
      break
    case 46:
      path('M-24 37Q-77 -5 -98 24Q-56 74 11 58Q77 51 50 -23Q47 -76 -23 -42Q-49 -24 -24 37Z',white,ink,5)
      move(46,1,wobble*.08);path('M0 -23L66 -7L0 8Z',cheese,ink,4);end()
      break
    case 47:
      move(0,-35,wobble*.16)
      path('M-23 10Q-81 -82 -39 -56L0 -5Q41 -90 41 -51L24 10Z',white,ink,4);end()
      path('M-76 -39H76L48 55H-48Z',violet,ink,5)
      box(-93,-46,186,22,10,ink);box(-54,26,108,19,5,pinkInk,ink,3)
      for(const i of [-1,1])star(i*54,-17,12,gold,4,null,t);break
    case 48:
      oval(57,-1,39,36,null,ink,17);oval(57,-1,39,36,null,pinkInk,9)
      path('M-50 -14L-108 -40Q-87 6 -51 14C-40 76 71 67 61 -5Q54 -51 0 -51Q-48 -51 -50 -14Z',pinkInk,ink,5)
      oval(0,-45,47,14,cream,ink,4);dot(0,-63,10,violet,ink)
      for(const i of [-1,1]){move(i*30,30,.35*wobble,i,1);path('M0 0Q38 39 51 1',null,ink,15);path('M0 0Q38 39 51 1',null,pinkInk,8);end()}
      break
    case 49:
      for(let i=-2;i<=2;i++)dot(i*22,-43+6*sin(t*5+i),21,i%2?red:'#6dbf38',ink)
      path('M-74 -37L57 8L40 54H-40ZM74 -37L40 54H-40L-42 7Z','#ffd389',ink,5)
      for(let j=0;j<3;j++)line(-29+j*11,34,-22+j*11,40,'#ae6632',3)
  }
}
// Hero silhouettes keep the same mouth anchor so they can race and pose for cards.
function heroSuit(h,t){
  const w=sin(t*6),col=types[h].color,cheese='#ffad39'
  for(const i of [-1,1]){
    move(i*19,14,.11*w,i,1)
    path('M-10 5Q41 -27 84 8L110 45L69 36L80 65L21 44Z',h%2?pinkInk:gold,ink,5)
    end()
  }
  switch(h){
    case 0:
      for(const i of [-1,1]){
        move(i*67,-21,.25*w,i,1)
        path('M0 0L57 -37L40 -11L58 -12L11 24Z',mint,ink,4);end()
      }
      box(-64,-43,128,96,34,col,ink,5)
      move(0,-50+w*4)
      path('M-89 7Q0 -66 89 7Z','#deeaff',ink,5);box(-21,-41,42,16,8,ink)
      oval(0,7,92,8,gold,ink,4);end();break
    case 1:
      for(const i of [-1,1]){
        move(69*i,3,.17*w,i,1)
        box(-9,-57,41,93,10,col,ink,5)
        oval(12,-53,24,15,ink,gold,5)
        dot(12,-55-(t*66%37),10,'#593147',ink);end()
      }
      path('M-58 -55H58L44 56H-44Z','#df9258',ink,5)
      box(-60,-64,120,18,6,white,ink,4)
      for(let j=-2;j<=2;j++)dot(17*j,42,8,ink)
      break
    case 2:
      for(const i of [-1,1]){
        move(i*47,-3,0,i*(1+.12*w),1)
        path('M0 0L12 -21L22 15L32 -21L42 0',null,ink,8)
        star(50,0,23,gold,6,ink,t);end()
      }
      path('M-67 42L-46 -48H46L67 42Q0 66 -67 42Z',col,ink,5)
      box(-49,-79,98,42,13,'#814537',ink,4)
      box(-83,-51,166,14,7,'#b76846',ink,4);star(0,-62,17,gold,6,ink);break
    case 3:
      for(const i of [-1,1]){
        move(i*70,-38,w*.14,i,1)
        path('M0 0L23 -18L12 9L46 7L0 47L13 23L-13 24Z',gold,ink,4);end()
      }
      for(const i of [-1,1])box(i*23-10,-85,20,44,5,cream,ink,5)
      box(-62,-51,124,103,33,col,ink,5)
      line(-49,37,49,37,ink,6);break
    case 4:
      for(const i of [-1,1]){
        move(i*33,-16,i*.44+.12*w)
        oval(0,-32,18,46,cheese,ink,4);oval(0,-39,9,29,pinkInk);end()
        move(i*80,10+i*w*17,i*.35)
        box(-18,12,36,25,7,white,ink)
        box(-28,-36,56,54,14,'#ff6638',ink,5);star(0,-10,15,gold,5);end()
      }
      oval(0,5,57,51,cheese,ink,5);oval(0,27,41,24,cream);break
    case 5:
      for(const i of [-1,1]){
        move(52*i,6,.53*i+.13*w,i,1)
        path('M-6 -16L-7 -103L8 -79L6 -16Z',mint,ink,4)
        box(-22,-22,44,10,4,gold,ink);box(-6,-12,12,42,6,ink);end()
      }
      path('M-43 -24L-55 -70L-18 -55L-5 -97L21 -56L61 -69L36 -20Z','#3ba862',ink,4)
      oval(0,0,58,54,'#c0f755',ink,5);box(-62,-52,124,19,6,pinkInk,ink,4);break
    case 6:
      for(const i of [-1,1]){
        move(i*67,-6,.34*i,i,1)
        path('M-11 16L0 70L15 16Z',gold,ink,4);food(38,0,-9,77,-.68);end()
      }
      box(-59,-49,118,103,9,'#ffb564',ink,5)
      path('M-59 -47L0 6L59 -47',null,ink,4)
      box(-67,-62,122,22,10,mint,ink,4);box(13,-46,70,10,4,mint,ink)
      break
    case 7:
      move(0,-4,w*.12);path('M30 -83C-140 -68 -93 109 48 58Q-80 0 30 -83Z',gold,ink,5);end()
      dot(0,0,56,'#876bef',ink,5)
      for(let j=0;j<3;j++){
        const a=t*3+j*2*pi/3
        dot(87*cos(a),65*sin(a),14,gold,ink);txt('¥',87*cos(a),65*sin(a),16)
      }
      break
    case 8:
      path('M-38 -8Q-28 -65 0 -59T38 -8L89 -31V44L0 55L-89 44V-31Z',col,ink,5)
      for(const i of [-1,1]){
        move(i*73,3,0,i,1)
        oval(12,2,14,38,pinkInk,ink,4)
        for(let j=0;j<2;j++){move(30+j*15,0,0,1,.72+w*.24);path('M0 -28Q20 0 0 28',null,ink,5);end()}
        end()
      }
      food(40,0,-62,63,.22*w);break
    case 9:
      path('M-53 -18C-122 -72 122 -72 53 -18V50H-53Z',cheese,ink,5)
      move(0,-48,.075*w)
      path('M-75 8L-34 -46L0 -17L30 -52L73 8Z','#6729a2',ink,5)
      star(0,-12,13,gold,4,null,t);end()
      for(const i of [-1,1]){
        dot(81*i,-11+w*i*13,22,mint,ink,4);star(81*i,-11+w*i*13,14,white,4,null,t)
      }
  }
  path('M-57 -34L-6 -26L0 -19L6 -26L57 -34L43 5L8 8L0 1L-8 8L-43 5Z',ink,ink,4)
  star(0,49,15,gold,5,ink)
}
function mug(t,chew,bigEyes,lips,happy,seed){
  const look=sin(t*2.4+seed)
  const blink=t%3.8<.085&&!chew
  for(const i of [-1,1]){
    const left=i<0, x=left?-17:19,y=(left?-15:-10)-(bigEyes?28+i*13*sin(t*5):0)-chew*10
    if(bigEyes)line(x,0,x,y,ink,7)
    const r=left?22:16
    if(blink)line(x-r+3,y,x+r-3,y,ink,5)
    else{
      oval(x,y,r,r+3,white,ink,3.8,-.22)
      const px=x+look*6+i*(chew?6:-3),py=y+2+i*3*cos(t*3+seed)
      dot(px,py,chew?3:happy?6:left?5:3.5,ink)
      if(!chew)dot(px+1,py-1,1.2,white)
      line(x-9,y-r-8+i*4,x+6,y-r-8-i*3,ink,4)
    }
    for(let j=0;j<3;j++)line(35*i+j*4,11,32*i+j*4,17,'#ec4970',2.4)
  }
  move(1,23+.8*sin(t*6),-.045+look*.075)
  if(chew>.02){
    oval(0,0,23+chew*28,8+chew*35,'#491538',ink,5)
    oval(0,2+chew*22,16+chew*10,4+chew*9,pinkInk,ink,2)
    box(-11,-5-chew*33,15,10,2,white,ink,2)
  }else if(lips){
    path('M-42 0Q-14 -24 0 -10Q14 -27 42 0Q7 37 -42 0Z','#ff427a',ink,4)
    line(-34,0,33,-1,ink,4);oval(11,8,8,2,white)
  }else if(happy||seed%3===1){
    path('M-31 -8Q-4 -3 32 -10Q22 21 2 17Q-24 22 -31 -8Z',ink,ink,3)
    oval(3,10,13,5,pinkInk)
    box(-12,-7,12,10,2,white,ink,2);box(1,-7,11,9,2,white,ink,2)
  }else{
    path('M-27 -3Q-11 5 8 0L28 2',null,ink,4)
    box(-3,1,12,10,2,white,ink,2.8)
    if(seed%3===0){
      const d=12+sin(t*4)*4
      line(-22,1,-22,d,'#1999af',5);dot(-22,d,4,'#6df5ff',ink,1.5)
    }
  }
  end()
}
function creature(b,x,y,size,t,{chew=0,run=false,tilt=0,squash=0,happy=false}={}){
  const n=b.parts.length,last=b.parts[n-1],k=last?foods[last.id].k:-1,hero=b.hero!=null
  const ev=n>=b.eventAt?b.event:-1
  const part=s=>b.parts.find(p=>p.s===s)
  const beat=t*(run?16:5),w=sin(beat),walking=run?1:.24
  const breathe=.036*sin(t*4)+chew*.15+squash+(ev===8?.064*sin(t*8):0)
  const z=size*(ev===0?.83:ev===1?1.1:1)
  move(x,y+z*(3*w-(ev===2?6+sin(t*3)*6:0)),tilt,z*(1+breathe),z*(1-breathe))
  if(ev===3||ev===5||ev===7){
    const hue=ev===3?'hsl('+t*75%360+',90%,64%)':ev===5?gold:'#59edff'
    for(let j=0;j<7;j++)star(113*cos(t+j*2*pi/7),89*sin(t+j*2*pi/7),11,hue,4,ink,j)
  }
  if(ev===6&&t%2.3<.8)txt('嗝!',100,-45-37*(t%2.3),19,white,ink,4)
  if(ev===9)for(let i=0;i<3;i++)line(-124,-8+i*14,-91+w*7,-8+i*14,white,4)
  const high=!!part(2),wheels=!!part(4)
  if(wheels){
    box(-68,57,136,18,8,pinkInk,ink,4)
    for(const i of [-1,1]){
      dot(49*i,74,16,ink);dot(49*i,74,10,white);star(49*i,74,9,ink,4,null,t*(run?12:3))
    }
  }
  for(const i of [-1,1]){
    const X=i*(31+walking*14*cos(beat)),Y=(wheels?52:75)-Math.max(0,w*i)*22*walking
    c.beginPath();c.moveTo(i*22,3);c.lineTo(i*(high?51:31)+9*w,high?22:42);c.lineTo(X,Y)
    paint(null,ink,high?9:6)
    move(X,Y,i*w*.55*walking)
    path('M-11 -7L6 -8Q29 -10 25 5L-10 6Z',high?pinkInk:white,ink,4)
    line(-8,2,22,1,ink,2)
    end()
  }
  if(part(3))for(let i of [-1,1]){
    const earlier=foods[b.parts[Math.max(n-(i===1?2:3),0)].id].k
    move(i*93,-22+sin(t*5+i)*21,i*.23,.4)
    shell(earlier,t,mint);mug(t,0,false,false,!happy,earlier);end()
  }
  move(0,high?-27:-5,.06*w,high?.8:1)
  if(part(0))for(let i of [-1,1]){
    move(61*i,6,.12*w,i,1)
    path('M-4 21 Q28 38 56 18 Q70 -7 52 -35L34 -33L32 -12Q7 -24 -4 2Z','#ffa087',ink,4)
    path('M16 9Q28 -9 37 -2',null,ink,3)
    box(25,-53,36,25,8,'#ff937a',ink,4);line(36,-49,36,-41);line(46,-49,46,-41)
    end()
  }
  const flip=!hero&&part(6)&&!chew
  move(0,0,flip?pi:0)
  const tint=n?types[b.parts[0].t].color:cream
  if(hero)heroSuit(b.hero,t)
  else if(ev===5||ev===7){
    c.save()
    c.shadowColor=ev===5?'#ffab00':'#34ffe2'
    c.shadowBlur=Math.max(2,17*size)
    shell(k,t,tint)
    c.restore()
  }else shell(k,t,tint)
  const factor=hero?.83:k===4?.76:k===-1?1.17:k>=5&&k!==8&&k!==9?.83:1
  if(hero)move(0,0,0,factor)
  else move(k===3?-9:k===8?18:0,k===4||k===5?10:k===7?-12:0,k===4?.28*sin(t*9):0,factor)
  mug(t,chew,!hero&&part(1),part(5),happy,last?.id??0)
  end();end();end()
  if(part(7))for(let i=0;i<3;i++){
    const a=t*2+i*pi*2/3
    food(b.parts[(n-1-i%n)].id,cos(a)*117,sin(a)*82,32,a*.8)
  }
  if(ev===5)star(66,-52,20,gold,5,ink,t)
  end()
}
