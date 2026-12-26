// One instance per attempt. The scene owns coordinates, eligible targets and presentation.
function createRealtimeSkills(io){
  const {level,me,axis,held,has=()=>false,lift,hit,stagger,alive,floor,width:W}=io
  const {pop,burst,effect,sound,ripple,quake}=io.events
  const {mint,gold,cream}=io.colors
  const p=level.player, knight=kit.style==='blade',slash=kit.ultimate
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),sign=x=>x<0?-1:1
  let field=0,tooth=null,chargedSword=false,anger=null
  let move=null,charge=null,combo=0,chain=0,steps=2,running=false
  if(knight)p.cd.lasso=0
  function eligible(e){
    return !!e&&e.hp>0&&!e.eaten&&io.foes.includes(e)&&!io.interrupted&&(!io.eligible||io.eligible(e))
  }
  function provoke(source){
    if(!knight)return false
    anger=null
    if(p.cd.lasso||p.hp<=0||!eligible(source))return false
    anger=source
    return true
  }
  function remember(dir){
    if(kit.counter==='tooth')tooth={x:me.x,z:me.z,dir:-dir,life:2}
  }
  function connect(a,e){
    if(knight)a.attack.damage=swordDamage(a,e)
    if(!level.hit(a.attack,e,field>0||sword.boost>0||a.type==='dragon'))return false
    if(knight)swordHit(a,e)
    io.events.phase?.('hit',a,e)
    return true
  }
  const sword={boost:0,maxBoost:slash.duration,ui:0,ou:0,ji:0,oj:0,ik:0,double:0,turn:1}
  function clearLinks(){
    anger=null
    for(const key of swordTimers)if(key!=='boost')sword[key]=0
    if(has('edgeStart'))chargedSword=true
  }
  const swordTimers=['boost','ui','ou','ji','oj','ik','double']
  function reduceCD(slot,seconds){
    p.cd[slot]=Math.max(0,p.cd[slot]-seconds)
  }
  function restore(n){
    const amount=Math.min(n,p.maxHp-p.hp)
    if(amount>0){
      p.hp+=amount
      pop(me.x,floor-me.z-173,'+'+amount,mint)
    }
  }
  function swordDamage(a,e){
    const d=(e.x-me.x)*a.dir,dist=Math.abs(d),low=e.hp/(io.maxHealth?.(e)??e.max??e.hp)
    let bonus=0,flat=0
    if(a.swordBonus){
      if(has('edgeBoss')&&e.elite)flat+=4
      if(has('edgeU')&&a.type==='thrust'&&a.index===1)bonus+=.16
      if(has('edgeCut')&&a.type==='draw')bonus+=.12
      if(has('edgeDragon')&&a.type==='dragon')bonus+=.12
    }
    if(a.type==='jab'){
      if(has('open')&&combo===0)bonus+=.12
      if(has('second')&&combo===1)bonus+=.12
      if(has('closeJ')&&dist<=95)bonus+=.1
      if(has('highJ')&&a.air)bonus+=.12
      if(has('lastJ')&&low<.3)bonus+=.18
      if(combo===2){
        if(has('finish'))bonus+=.15
        if(has('jElite')&&e.elite)bonus+=.22
      }
    }else if(a.type==='thrust'){
      if(has('uOpener')&&a.index===1)flat+=2
      if(has('uClose')&&dist<=100)bonus+=.12
      if(has('uElite')&&e.elite)bonus+=.12
      if(has('uFar')&&dist>138)bonus+=.22
      if(a.index===a.count){
        if(has('uEnd'))bonus+=.25
        if(has('uMark')&&a.marks.get(e)===3)flat+=8
        if(has('ouEnd')&&a.follow)flat+=7
      }
    }else if(a.type==='draw'){
      if(has('iQuick')&&a.power<.5)bonus+=.12
      if(has('iFull')&&a.power===1)bonus+=.12
      if(has('iRing')&&dist>160)bonus+=.18
      if(has('iBack')&&d<0)bonus+=.24
      if(has('iFinish')&&low<.35)bonus+=.22
    }else if(a.type==='flash'){
      if(has('oDmg'))bonus+=.1
      if(has('oLast')&&!steps)bonus+=.2
      if(has('oElite')&&e.elite)bonus+=.18
      if(has('oDouble')&&a.double)bonus+=.25
      if(has('ioPower')&&a.power===1)bonus+=.16
    }else if(a.type==='dragon'){
      if(d<0)return a.base*.4
      if(has('kNear')&&dist<=135)bonus+=.08
      if(has('kFar')&&dist>215)bonus+=.1
      if(has('kElite')&&e.elite)bonus+=.12
      if(has('ikPower')&&a.linked)bonus+=.16
    }
    return (a.base+flat)*(1+bonus)*(sword.boost&&a.type!=='dragon'?1+slash.boost:1)
  }
  function swordHit(a,e){
    const first=a.attack.hit.size===1
    if(first&&a.swordBonus){
      chargedSword=false
      if(has('edgeBack'))reduceCD('step',.32)
      if(has('edgeHeal'))restore(3)
      if(has('edgeCdr')){reduceCD('punch',.35);reduceCD('kick',.35)}
    }
    if(a.type==='jab'&&combo===2){
      sword.ji=1.5
      if(first&&has('jStep'))reduceCD('step',.22)
      if(!e.hp&&has('jKill')&&!a.healed){a.healed=true;restore(4)}
    }
    if(a.type==='thrust'){
      if(first)restore(kit.punch.healPerThrust)
      if(a.index<=3)a.marks.set(e,(a.marks.get(e)||0)+1)
      if(a.index===a.count){
        sword.ui=1.05+(has('uiTime') ? .5:0)
        if(first&&has('uI'))reduceCD('kick',.42)
        if(!e.hp&&has('uHeal')&&!a.healed){a.healed=true;restore(5)}
      }
    }
    if(a.type==='draw'&&first){
      if(a.power===1)sword.ik=2
      if(has('uiCdr')&&a.follow)reduceCD('punch',.8)
    }
    if(a.type==='flash'){
      if(first){
        sword.oj=1.2
        if(has('oU'))reduceCD('punch',.4)
        if(has('ioHeart')&&a.power!==null)reduceCD('kick',.9)
      }
      if(a.attack.hit.size===2){
        if(has('oGroup'))reduceCD('step',.85)
        if(has('oHeal'))restore(4)
      }
      if(!e.hp&&has('oKill')&&!a.refund){a.refund=true;reduceCD('step',1)}
    }
  }
  function defendSword(damage){
    // Apply the temporary defense separately from card reductions and round just once.
    if(sword.boost)damage*=1-slash.boost
    let resist=0
    if(has('edgeTide')&&chargedSword)resist+=.15
    if(has('kArmor')&&sword.boost)resist+=.18
    if(has('uGuard')&&move?.type==='thrust')resist+=.25
    if(has('iGuard')&&charge)resist+=.25
    if(has('oArmor')&&move?.type==='flash'&&move.t<move.wind)resist+=.35
    return Math.max(1,Math.round(damage*(1-resist)))
  }
  function blade(a,damage){
    a.swordBonus=chargedSword&&a.type!=='flash'
    a.base=damage+(a.swordBonus?(has('edge')?8:kit.edge):0)
    a.attack=level.attack(a.base)
    a.heavy=damage>=22
  }
  function swordMove(type,life,reach,damage,data={}){
    chain=0
    me.dx=0
    move={type,dir:me.dir,t:0,life,reach,...data}
    if(damage)blade(move,damage)
    io.events.phase?.('start',move)
  }
  function beginThrust(){
    if(p.cd.punch||charge)return
    const follow=sword.ou>0
    if(follow)me.dir=sword.turn
    else if(axis())me.dir=axis()
    sword.ou=0
    const count=kit.punch.damage.length+Number(has('uCount'))
    const spacing=(kit.punch.spacing-(has('uFast') ? .012:0))*(follow&&has('ouFast') ? .82:1)
    const reach=kit.punch.reach+(has('uReach')?24:0)+(chargedSword&&has('edgeSpear')?42:0)+
      (sword.boost&&has('kDrill')?56:0)+(follow&&has('ouReach')?34:0)
    p.cd.punch=Combat.cooldown(p).punch*(has('uCdr')?2.6/2.8:1)
    swordMove('thrust',.217+(count-1)*spacing,reach,0,{marks:new Map(),follow,index:0,count,spacing})
    if(follow)pop(me.x,300,'回身追刺',mint)
  }
  function beginDraw(){
    if(p.cd.kick||charge)return
    if(axis())me.dir=axis()
    const follow=sword.ui>0
    const preload=follow?(has('uiPower') ? .55:.35):sword.ji&&has('jiCast') ? .25:0
    const duration=kit.kick.duration*(has('iCast') ? .9:1)*(chargedSword&&has('edgeCast') ? .84:1)*
      (sword.boost&&has('kDraw') ? .75:1)
    charge={time:duration*(preload+(has('iStart') ? .08:0)),duration,follow}
    move=null
    sword.ui=sword.ji=0
    if(follow)pop(me.x,300,'借势拔刀',mint)
    sound(170,600,.22,'triangle')
  }
  function commitDraw(){
    const c=charge
    charge=null
    p.cd.kick=Combat.cooldown(p).kick*(has('iCdr')?3.55/3.8:1)
    return Math.min(1,c.time/c.duration)
  }
  function drawRadius(power,follow){
    return kit.kick.reach+kit.kick.extra*power+(has('iReach')?22:0)+(chargedSword&&has('edgeI')?28:0)+
      (power===1&&has('iWide')?62:0)+(follow&&has('uiReach')?26:0)
  }
  function releaseDraw(){
    const follow=charge.follow,power=commitDraw()
    const radius=drawRadius(power,follow)
    swordMove('draw',.345,radius,Math.round(kit.kick.damage+kit.kick.bonus*power),{power,follow})
  }
  function flashCooldown(){
    return Combat.cooldown(p).step*(knight&&has('oCdr')?3/3.2:1)
  }
  function beginFlash(){
    if(!steps)return
    if(axis())me.dir=axis()
    const power=charge?commitDraw():null
    const linked=power!==null
    sword.ou=0
    steps--
    if(!p.cd.step)p.cd.step=flashCooldown()
    const wind=kit.step.wind-(has('oWind') ? .045:0)-(linked&&has('ioTime') ? .05:0)
    const travel=has('oFast') ? .115:kit.step.travel
    const range=kit.step.range+(has('oReach')?38:0)+(linked&&has('ioReach')?58:0)
    swordMove('flash',wind+travel+.108,66+(has('oEdge')?24:0),linked?Math.round(25+26*power):kit.step.damage,
      {wind,travel,range,power,from:me.x,double:sword.double>0})
    if(linked)pop(me.x,300,'穿身斩',mint)
    sound(295,567,wind,'triangle')
  }
  function beginDragon(){
    if(axis())me.dir=axis()
    let distance=118+(has('kJump')?45:0)
    for(const e of io.foes){
      const delta=(e.x-me.x)*me.dir
      if(delta>=0)distance=Math.min(distance,Math.max(0,delta-92))
    }
    charge=null
    me.stun=me.vz=0
    me.immune=Math.max(me.immune,slash.impact+.03)
    swordMove('dragon',slash.end,slash.reach+(has('kReach')?38:0),slash.damage,
      {distance,fromZ:me.z,peak:Math.max(189,me.z+54),linked:sword.ik>0})
    burst(me.x,floor-me.z-40,mint,14)
    sound(151,1190,slash.peak,'triangle',.12)
  }
  function swordContact(a){
    if(io.contact)return io.contact(a)
    for(const e of io.foes){
      const d=(e.x-me.x)*a.dir
      const extra=e.kind==='boss'&&e.bar===2?92:e.elite?34:0
      if(a.type==='draw'){
        if(Math.hypot(d,e.z+e.h/2-me.z-82)>a.reach+extra)continue
      }else{
        const rear=a.type==='thrust'&&a.index===a.count&&has('uFan')?150:
          a.type==='dragon'?(has('kBack')?126:0):24
        if(d< -rear||d>a.reach+extra||me.z>e.z+e.h+12||e.z>me.z+(a.type==='dragon'?300:148))continue
      }
      hit(e,a)
      if(!move||!io.foes.length)break
    }
  }
  function landDragon(a){
    a.landed=true
    me.z=me.vz=me.jumps=0
    swordContact(a)
    const hits=a.attack.hit.size
    sword.maxBoost=slash.duration+(has('kTime') ? .4:0)
    sword.boost=sword.maxBoost
    if(has('kStep'))reduceCD('step',.75)
    if(has('kHeart'))chargedSword=true
    if(has('kCycle')&&hits){reduceCD('punch',1);reduceCD('kick',1)}
    if(has('kHeal'))restore(Math.min(3,hits)*3)
    const center=me.x+a.dir*a.reach/2
    burst(center,floor-20,mint,31)
    ripple(center,floor-34,gold,a.reach/2)
    quake(10)
    sound(218,32,.36,'sawtooth',.08)
  }
  function crackLasso(a){
    const e=a.target
    a.cracked=true
    hit(e,a)
    pop(e.x,floor-(e.h??100)-10,'啪！',gold)
    sound(1320,55,.09,'sawtooth',.1)
  }
  function thrustHit(a){
    a.index++
    const last=a.index===a.count
    const gap=io.foes.some(e=>(e.x-me.x)*a.dir>=0&&(e.x-me.x)*a.dir<82)
    if(!gap&&!io.turnBased)me.x=clamp(me.x+a.dir*(has('uFoot')?84:48)/a.count,53,W-53)
    blade(a,last?kit.punch.damage.at(-1):a.index===4?6:kit.punch.damage[a.index-1])
    swordContact(a)
    const z=floor-me.z-73-[0,15,-14,7,0][a.index-1]
    effect('stab',me.x,z,last?gold:mint,.15,{dir:a.dir,reach:a.reach})
    sound(439+a.index*44,115,.09,'triangle')
  }
  function drawHit(a){
    a.cut=true
    swordContact(a)
    const n=a.attack.hit.size
    if(n>=2&&has('iGroup'))reduceCD('kick',1)
    if(!n&&has('iMiss'))reduceCD('kick',1.2)
    effect('circle',me.x,floor-me.z-82,a.power===1?gold:mint,.315,{radius:a.reach})
    sound(762,101,.23,'triangle',.1)
  }
  function releaseFlash(a){
    a.released=true
    a.from=me.x
    me.immune=Math.max(me.immune,a.travel+.11+(has('oSafe') ? .09:0))
    chargedSword=true
    sword.double=2
    sound(868,121,.17,'triangle')
  }
  function endFlash(a){
    a.crossed=true
    if([...a.attack.hit].some(e=>io.turnBased||(me.x-e.x)*a.dir>0)){
      sword.ou=1.18+(has('ouTime') ? .5:0)
      sword.turn=-a.dir
    }
  }
  function updateDragon(a,dt){
    const t=a.t
    const progress=t=>clamp((t-slash.rise)/(slash.impact-slash.rise),0,1)
    me.x=clamp(me.x+(progress(t)-progress(t-dt))*a.distance*a.dir+me.dx*dt,53,W-53)
    me.dx*=Math.exp(-8*dt)
    if(t<slash.peak){
      const up=clamp((t-slash.rise)/(slash.peak-slash.rise),0,1)
      me.z=a.peak-(a.peak-a.fromZ)*(1-up)**2
    }else if(t<slash.impact){
      me.z=a.peak*(1-((t-slash.peak)/(slash.impact-slash.peak))**2)
    }else if(!a.landed){
      landDragon(a)
    }
  }
  // One counter per hit. Keep the actual attacker even when a projectile arrives later.
  function beginLasso(){
    const target=anger
    if(p.hp<=0||!eligible(target)){anger=null;return}
    p.cd.lasso=kit.lasso.cd
    anger=charge=null
    if(target.caught)io.releaseCaught()
    const distance=target===io.boss&&io.boss.bar===2?166:100
    me.dir=sign(target.x-me.x)
    if(me.x+me.dir*distance<55||me.x+me.dir*distance>W-55)me.dir*=-1
    me.stun=me.dx=0
    me.immune=Math.max(me.immune,kit.lasso.end)
    if(target===io.boss)io.boss.stun=Math.max(io.boss.stun||0,kit.lasso.end)
    else stagger(target,kit.lasso.end)
    if(!io.pull&&!io.turnBased)target.dx=target.vz=0
    swordMove('lasso',kit.lasso.end,0,0,{target,from:target.x,height:target.z??0,to:me.x+me.dir*distance,
      base:kit.lasso.damage,heavy:true,attack:level.attack(kit.lasso.damage)})
    sound(210,740,.19,'triangle')
  }
  function updateLasso(a){
    const e=a.target
    if(!eligible(e)){move=null;return}
    if(a.t<kit.lasso.impact){
      const u=clamp((a.t-.1)/.23,0,1)
      e.x=a.to+(a.from-a.to)*(1-u)**2
      if(io.pull)io.pull(e,u)
      else e.z=a.height*(1-u)
    }else if(!a.cracked){
      crackLasso(a)
    }
  }
  function updateSword(a,dt){
    a.t+=dt
    if(a.type==='lasso'){lift(me,dt);updateLasso(a)}
    else if(a.type==='dragon')updateDragon(a,dt)
    else{
      lift(me,dt)
      if(a.type==='thrust'){
        if(a.index<a.count&&a.t>=kit.punch.start+a.index*a.spacing){
          thrustHit(a)
        }
      }else if(a.type==='draw'&&!a.cut&&a.t>.08){
        drawHit(a)
      }else if(a.type==='flash'&&a.t>=a.wind){
        if(!a.released){
          releaseFlash(a)
        }
        if(!a.crossed){
          const u=clamp((a.t-a.wind)/a.travel,0,1)
          me.x=clamp(a.from+a.dir*a.range*u,53,W-53)
          swordContact(a)
          if(u===1){
            endFlash(a)
          }
        }
      }
    }
    if(move===a&&a.t>=a.life){io.events.phase?.('end',a);move=null}
  }
  function swordAction(key){
    if(move?.type==='dragon'||move?.type==='lasso')return
    if(key==='lasso'&&anger)return beginLasso()
    if(key==='field'){
      if(!sword.boost&&level.ultimate())beginDragon()
      return
    }
    if(me.stun>0)return
    if(move&&move.type!=='jab'){
      const link=(key==='kick'&&move.type==='thrust'&&sword.ui)||
        (key==='punch'&&move.type==='flash'&&move.crossed&&sword.ou)
      if(!link)return
    }
    if(key==='step')beginFlash()
    else if(key==='punch')beginThrust()
    else if(key==='kick')beginDraw()
    else if(key==='jab'&&!move&&!charge)normal()
    else if(key==='jump'&&!charge&&me.jumps<2){
      me.jumps++
      me.vz=io.jumpSpeed??730
      burst(me.x,floor-me.z,cream,5)
      sound(234,534,.13)
    }
  }

  // Every swing, including a dash through a group, owns a single Combat hit set.
  function strike(type,damage,life,reach,speed,pose,options={}){
    move={type,dir:me.dir,life,t:0,reach,speed,pose,heavy:damage>=22,...options}
    if(knight)blade(move,damage)
    else move.attack=level.attack(damage)
    io.events.phase?.('start',move)
    if(type==='step')me.immune=Math.max(me.immune,.32)
    sound(type==='step'?615:295,79,.12,'triangle')
  }
  function aim(){
    const near=alive().sort((a,b)=>Math.abs(me.x-a.x)-Math.abs(me.x-b.x))[0]
    if(axis())me.dir=axis()
    else if(near)me.dir=sign(near.x-me.x)
  }
  function normal(){
    aim()
    const damage=kit.jab.damage
    combo=chain>0?(combo+1)%damage.length:0
    if(sword.oj&&has('ojEnd')){combo=2;sword.oj=0}
    chain=has('chain') ? .99:.64
    const last=combo===damage.length-1
    const air=me.z>0
    const reach=knight ? 151+(has('longJ')?18:0)+(last&&has('jReach')?44:0)+
      (has('highJ')&&air?30:0)+(has('edgeJ')&&chargedSword?32:0)+(sword.boost&&has('kJab')?42:0) : 130
    strike('jab',damage[combo],last ? .35 : has('swiftJ') ? .192:.218,reach,last?145:has('hop')?150:94,
      knight?8+combo:[8,9,10,8,12][combo],{air,rear:last&&has('backJ')?128:47})
  }
  function finishCharge(blast){
    const power=Math.min(1,charge.time/1.05)
    charge=null
    p.cd.kick=Combat.cooldown(p).kick
    if(blast)p.cd.punch=Combat.cooldown(p).punch
    const [base,bonus,...motion]=blast?kit.arena.blast:kit.arena.kick
    strike(blast?'blast':'kick',Math.round(base+power*bonus),...motion,{radial:blast})
    if(blast){
      ripple(me.x,floor-me.z-66,gold,237)
      quake(6)
    }
  }
  function action(key){
    if(knight)return swordAction(key)
    if(key==='field'&&!field&&level.ultimate()){
      field=slash.arena
      io.events.field()
      sound(92,812,.48,'triangle',.16)
      ripple(me.x,floor-me.z-84,mint,405)
      pop(me.x,floor-me.z-190,'动漫力场',mint)
      return
    }
    if(key==='tooth'&&tooth){
      Object.assign(me,{x:tooth.x,z:tooth.z,dir:tooth.dir,vz:364,dx:0,immune:.45,stun:0})
      tooth=charge=null
      strike('counter',...kit.arena.tooth,{radial:true,launch:true})
      return
    }
    if(me.stun>0)return
    if(key==='jump'&&me.jumps<2&&move?.type!=='step'){
      me.jumps++
      me.vz=io.jumpSpeed??730
      burst(me.x,floor-me.z,cream,5)
      sound(234,534,.13)
    }
    if(key==='step'&&steps&&move?.type!=='step'){
      steps--
      if(!p.cd.step)p.cd.step=Combat.cooldown(p).step
      if(axis())me.dir=axis()
      charge=null
      me.dx=0
      strike('step',...kit.arena.step,{radial:true})
      return
    }
    if(key==='punch'&&!p.cd.punch){
      if(charge)return finishCharge(true)
      aim()
      p.cd.punch=Combat.cooldown(p).punch
      me.vz=483
      me.jumps=Math.max(1,me.jumps)
      strike('punch',...kit.arena.punch,{launch:true})
      return
    }
    if(key==='kick'&&!p.cd.kick&&!charge){
      if(move?.type==='punch'&&move.attack.hit.size&&me.z>0){
        p.cd.kick=Combat.cooldown(p).kick
        me.vz=40
        strike('kick',...kit.arena.air)
      }else if(move?.type!=='punch'){
        aim()
        move=null
        charge={time:0}
      }
    }
    if(key==='jab'&&!move&&!charge)normal()
  }
  function recoverStep(){
    if(!p.cd.step&&steps<2){
      steps++
      if(steps<2)p.cd.step=flashCooldown()
    }
  }
  function updateHero(dt){
    for(const key of Object.keys(p.cd))p.cd[key]=Math.max(0,p.cd[key]-dt)
    recoverStep()
    if(tooth&&(tooth.life-=dt)<=0)tooth=null
    me.immune=Math.max(0,me.immune-dt)
    me.stun=Math.max(0,me.stun-dt)
    if(anger&&!eligible(anger))anger=null
    chain-=dt
    running=false
    if(knight){
      for(const key of swordTimers)sword[key]=sword[key]>dt+1e-9?sword[key]-dt:0
      if(move&&move.type!=='jab')return updateSword(move,dt)
      if(charge){
        charge.time+=dt
        if(charge.time+1e-9>=charge.duration)charge.time=charge.duration
        if(axis())me.dir=axis()
        if(has('iWalk'))me.x+=axis()*90*dt
        lift(me,dt)
        return
      }
    }
    const dir=axis()
    if(!me.stun&&!move&&!charge&&held('jab'))normal()
    if(charge){
      charge.time+=dt
      if(dir)me.dir=dir
      me.x+=me.dir*(130+Math.min(1,charge.time)*255)*dt
      running=true
    }else if(!move&&!me.stun&&dir){
      running=true
      me.dir=dir
      me.x+=dir*(io.walkSpeed?.()??368)*dt*(chargedSword&&has('edgeFoot')?1.08:1)
    }
    if(move){
      const close=move.type==='jab'&&io.foes.some(e=>Math.abs(e.x-me.x)<93&&(e.x-me.x)*move.dir>0)
      if(!close)me.x+=(move.speed*move.dir+(move.type==='jab'?dir*190:0))*dt
    }
    lift(me,dt)
    if(!move)return
    const a=move
    a.t+=dt
    if(io.contact){if(a.t<a.life*.77)io.contact(a)}else for(const e of io.foes){
      const distance=(e.x-me.x)*a.dir,extra=e===io.boss&&io.boss.bar===2?99:e.elite?32:0
      if(a.t<a.life*.77&&distance<=a.reach+extra&&distance>=-(a.radial?a.reach+extra:(a.rear||47)+extra)
          &&me.z<e.z+e.h+12&&e.z<me.z+155)hit(e,a)
      if(io.interrupted)return
    }
    if(a.t>=a.life){io.events.phase?.('end',a);move=null}
  }

  // The turn adapter calls the same action and impact handlers. Only the
  // recovery clock and targeting differ from a continuous arena.
  function turn(slot){
    if(!io.turnBased)throw Error("仅供回合制适配器使用")
    for(const k of swordTimers)if(k!=='boost')sword[k]=Math.max(0,sword[k]-1)
    recoverStep()
    action(slot)
    if(charge){charge.time=charge.duration;releaseDraw()}
    const a=move
    if(!a)return
    if(a.type==='jab')io.contact(a)
    else if(a.type==='thrust'){
      while(a.index<a.count)thrustHit(a)
    }else if(a.type==='flash'){
      releaseFlash(a)
      swordContact(a)
      endFlash(a)
    }else if(a.type==='dragon')landDragon(a)
    else if(a.type==='draw')drawHit(a)
    else if(a.type==='lasso')crackLasso(a)
    io.events.phase?.('end',a)
    move=null
  }

  return {
    turn,press:action,tick:updateHero,release(){if(charge)knight?releaseDraw():finishCharge(false)},
    defend:damage=>knight?defendSword(damage):damage,connect,provoke,remember,
    sword,clearLinks,drawRadius,flashCooldown,
    get move(){return move},set move(value){move=value},
    get charge(){return charge},set charge(value){charge=value},
    get chain(){return chain},set chain(value){chain=value},
    get combo(){return combo},
    get steps(){return steps},
    get running(){return running},set running(value){running=value},
    get anger(){return anger},set anger(value){anger=value},
    get chargedSword(){return chargedSword},set chargedSword(value){chargedSword=value},
    get tooth(){return tooth},set tooth(value){tooth=value},
    get field(){return field},set field(value){field=value},
  }
}
const Skills=Object.freeze({kit,realtime:createRealtimeSkills,turns:level=>turnSkills(level)})
