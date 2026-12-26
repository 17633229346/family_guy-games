import {offlineFile,screenshotDir} from '../platform/output.mjs'
import {pack,launcher} from '../platform/levels.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import {enter as enterScene} from './scene.mjs'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
  const p=await b.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.stack))
  const url=pathToFileURL(offlineFile).href
  await p.addInitScript(()=>{window.requestAnimationFrame=()=>0})
  let levelPage=await enterScene(p,url+'?practice=1')
  console.log(await levelPage.evaluate(()=>{
    function check(test,key){if(!test)throw Error(key)}
    function advance(time){
      for(let j=0;j<Math.round(time*120);j++)step(1/120)
      frame()
    }
    reset();activate('right');advance(.5);check(hero.x>380,'move')
    activate('jump');advance(.3);check(hero.y<400,'jump');activate('pause')
    const pos=hero.x;advance(1);check(hero.x===pos,'pause');activate('accept')
    reset();activate('kick');advance(1.1);check(hero.charge===1,'full charge')
    activate('punch');held.clear();release('kick');check(hero.act.type==='blast'&&hero.act.damage===60,'2+1')
    reset();activate('punch');advance(.2);activate('kick');check(hero.act.type==='air','1+2')
    reset();activate('step');advance(.28);held.clear();activate('step');advance(.25)
    check(hero.steps===0&&hero.x>650,'dash')
    reset();started=true;hero.x=410;advance(1.65);check(shots.length,'ranged')
    advance(1.9);check(teeth&&hero.hp<100,'damage');const x=teeth.x;activate('back')
    check(hero.x===x&&hero.act.type==='upper'&&!teeth,'return')
    reset();enter(2);started=true;enemyTick(0);check(enemies[0].buff&&enemies[1].buff,'buff')
    const flag=enemies[2];hero.x=flag.x-16;flag.hp=1;attack();advance(.07)
    check(enemies.length===2&&enemies.every(e=>!e.buff),'buff cleared')
    reset();activate('attack');advance(.06);activate('punch')
    check(hero.act?.type==='punch','cancel attack')
    reset();activate('field');release('field')
    check(!started&&!field&&hero.energy===0,'empty field at start')
    attack();strike(hero.act);advance(.5);check(hero.energy===0,'no energy on miss or idle')
    hero.x=enemies[0].x-90;attack();strike(hero.act);strike(hero.act)
    check(hero.energy===5,'one charge per enemy hit')
    startBoss();check(hero.energy===5,'carry energy into boss')
    boss.phase='rest';hero.x=boss.x-100
    for(let i=0;i<9;i++){action('hit',8,.2,0,122,25);strike(hero.act)}
    activate('field');release('field')
    check(!field&&hero.energy===95,'field requires full charge')
    action('hit',8,.2,0,122,25);strike(hero.act)
    check(hero.energy===100,'energy cap')
    activate('field');attack();strike(hero.act);advance(.5)
    check(field>5.4&&hero.energy===0,'consume energy and block recharge')
    reset();started=true;hero.hp=1;damage(12,1);check(mode==='lost','death')
    activate('accept');check(hero.hp===100&&mode==='play'&&!started,'reset')
    reset(true);started=true
    hero.x=boss.x;hero.y=boss.y
    attack();strike(hero.act);check(boss.hp===520,'immune on entry')
    for(const phase of ['fly','aim','dive']){
      boss.phase=phase;attack();strike(hero.act)
      check(boss.hp===boss.max&&hero.energy===0,'immune in '+phase)
    }
    boss.phase='rest';boss.hp=280
    action('hit',8,.2,0,122,25);strike(hero.act)
    check(boss.hp===260&&!boss.rage,'first phase continues at half hp')
    boss.hp=1
    action('hit',8,.2,0,122,25);strike(hero.act);strike(hero.act)
    check(boss.hp===520&&boss.rage&&boss.rate>1&&boss.speed>1,'full second bar without overkill')
    check(!kills&&mode==='play'&&boss.phase==='reveal','first bar does not count as a kill')
    action('hit',8,.2,0,122,25);strike(hero.act);strike(hero.act)
    check(boss.hp===495,'defense and single hit')
    advance(1.08);check(boss.phase==='needles','opening volley')
    const locked=boss.lane
    hero.x=locked-102;advance(1.43)
    check(hero.hp===100&&boss.lane===locked,'dodge needles between lanes')
    function duel(phase,offset){
      reset(true);started=true;boss.phase=phase;hero.x=boss.x-offset
    }
    duel('rest',100);boss.hp=20;advance(.5)
    check(boss.hp===20&&!boss.rage,'no healing before rage')
    action('hit',8,.2,0,122,25);strike(hero.act)
    check(boss.rage&&boss.hp===520,'exact lethal hit starts second bar')
    boss.hp=260;advance(1.05)
    hero.x=boss.lane-102;advance(1)
    check(boss.rage&&boss.hp===265,'regenerate past half without reverting')
    activate('pause');advance(1);check(boss.hp===265,'pause stops healing')
    activate('accept');hero.energy=100;activate('field');advance(2)
    check(boss.hp===266,'field slows regeneration')
    boss.hp=boss.max-1;advance(3)
    check(boss.hp===boss.max,'healing capped at max')
    hero.x=boss.x;boss.hp=1;attack();strike(hero.act);advance(1)
    check(boss.hp===0&&mode==='won'&&kills===1,'second bar counts as one kill and stops healing')
    duel('needles',200);boss.lane=hero.x;advance(1.34)
    check(hero.hp===100,'needle warning')
    advance(.18);check(hero.hp===86,'needle hit')
    duel('stalk',135);advance(.47)
    check(boss.phase==='peck'&&hero.hp===100,'point blank windup')
    advance(.23);check(hero.hp===91,'peck hit')
    duel('peck',110);activate('jump');advance(.78);check(hero.hp===100,'hop over first peck')
    advance(.31);check(hero.hp===91,'second peck hit')
    duel('stalk',653);advance(1.5)
    check(boss.phase==='kick'&&hero.hp===100,'long range kick warning')
    advance(.49);check(hero.hp===85,'kick hit')
    duel('kick',300);advance(.59);activate('jump');advance(.61)
    check(hero.hp===100,'jump kick dodge')
    duel('sweep',-136);advance(1.07)
    check(hero.hp===100,'back sweep warning')
    advance(.21);check(hero.hp===87,'hair sweeps behind')
    duel('sweep',175);boss.rage=true;boss.rate=1.4
    advance(.61);activate('jump');advance(.67)
    check(hero.hp===100,'first wave jump')
    advance(.64);check(hero.hp===87,'second rage wave')
    reset(true);started=true;advance(1.68)
    check(boss.bombs.length===1&&hero.hp===100,'bomb warning')
    const age=boss.bombs[0].age;activate('pause');advance(1)
    check(age===boss.bombs[0].age,'boss pause')
    activate('accept');advance(1);check(hero.hp===88,'bomb impact')
    reset(true);started=true;advance(1.68);activate('right');advance(1)
    check(hero.hp===100,'bomb dodge')
    reset(true);started=true;boss.phase='charge'
    advance(1.18);check(hero.hp===100,'beam warning');advance(.24);check(hero.hp===79,'beam hit')
    reset(true);started=true;boss.phase='charge';advance(1.12);activate('jump');advance(.34);held.delete('jump');activate('jump');advance(.57)
    check(hero.hp===100,'jump laser')
    reset(true);started=true;boss.phase='charge';hero.x=boss.x+110;advance(2)
    check(hero.hp===100,'behind laser')
    reset(true);started=true;boss.phase='aim';boss.sx=boss.x;boss.tx=hero.x
    advance(1.32);check(hero.hp===83&&boss.phase==='rest','dive impact')
    hero.hp=1;hero.inv=0;damage(10,1);activate('accept')
    check(mode==='play'&&boss.hp===boss.max&&hero.hp===100&&hero.energy===0,'rematch')
    return 'Mechanics and boss thresholds OK'
  }))
  const run=await levelPage.evaluate(()=>{
    reset()
    const keysAt=(...ks)=>{
      for(const k of [...held])if(!ks.includes(k)){held.delete(k);release(k)}
      for(const k of ks)if(!held.has(k)){held.add(k);press(k)}
    }
    const progress=[],phases=new Set()
    let fieldUsed=-1
    for(let j=0;j<1500&&mode==='play';j++){
      if(boss){
        phases.add(boss.phase)
        const dx=boss.x-hero.x,forward=dx>0?'right':'left'
        if(boss.phase==='fly'){
          const egg=boss.bombs.find(e=>abs(e.x-hero.x)<150)
          if(egg)keysAt(egg.x>cam+640?'left':'right')
          else keysAt()
        }else if(boss.phase==='aim'||boss.phase==='dive'){
          if(abs(hero.x-boss.tx)<200)keysAt(boss.tx>cam+640?'left':'right')
          else keysAt()
        }else if(boss.phase==='charge'&&boss.t>.68&&hero.ground)keysAt('jump')
        else if(boss.phase==='beam'||!hero.ground)keysAt()
        else if(!airborne()&&abs(dx)>152)keysAt(forward)
        else if(!airborne())keysAt(forward,'attack')
        else keysAt()
      }else if(cleared){
        const edge=roads[stage][1]
        if(stage<3&&hero.x>edge-60&&hero.ground&&hero.x<edge+10&&!hero.act)keysAt('right','jump')
        else keysAt('right')
      }else{
        const nearest=enemies.slice().sort((a,b)=>abs(a.x-hero.x)-abs(b.x-hero.x))[0]
        const d=nearest.x-hero.x,toward=d>0?'right':'left'
        if(stage>=2&&fieldUsed!==stage&&hero.energy>=100){keysAt('field');fieldUsed=stage}
        else if(teeth&&abs(teeth.x-nearest.x)<122)keysAt('back')
        else if(abs(d)>99)keysAt(toward)
        else if(nearest.y<hero.y-120&&hero.ground)keysAt('jump')
        else if(hero.dir===sign(d)||abs(d)<26)keysAt('attack')
        else keysAt(toward)
      }
      for(let k=0;k<10;k++)step(1/120)
      if(j%15===0){
        frame()
        progress.push([Math.round(hero.x),Math.round(hero.y),stage,hero.hp,kills,hero.act?.type,hero.ground])
      }
    }
    frame()
    return {mode,kills,hp:hero.hp,elapsed,phases:[...phases],log:progress.slice(-4)}
  })
  console.log(run);assert.equal(run.mode,'won');assert.equal(run.kills,13);assert(run.phases.includes('beam'))
  levelPage=await enterScene(p,url+'?practice=6')
  assert.deepEqual(await levelPage.evaluate(()=>{
    const first=()=>[enemies[0].hp,enemies[0].power]
    const start=first()
    enter(2)
    const elite=first(),flag=enemies[2].power
    enter(3)
    const last=first()
    reset()
    return [start,elite,flag,last,first()]
  }),[[135,14],[330,23],0,[135,14],[135,14]])
  const failedAssets=[]
  p.on('requestfailed',request=>failedAssets.push(request.url()))
  await p.goto(pathToFileURL('playground/海克斯试抽.html').href)
  assert.deepEqual(failedAssets,[],'试抽页面资源加载失败')
  await p.evaluate(()=>{
    const random=Math.random
    for(const [tier,n] of [.3,.6,.9].entries()){
      const owned=[]
      Math.random=()=>n
      for(let cleared=1;cleared<=5;cleared++){
        const cards=draw(owned)
        if(new Set(cards).size!==3||cards.some(c=>c.tier!==tier||c.unlock>cleared||owned.includes(c))||
           !cards.some(c=>c.kind==='属性')||!cards.some(c=>c.kind!=='属性'))throw Error('invalid reward')
        owned.push(cards[0])
      }
    }
    Math.random=random
    if(deck.length!==195||deck.some(c=>!Number.isInteger(c.unlock)||c.unlock<1||c.unlock>5))throw Error('unlock schedule')
    if(deck.some(c=>['破釜沉舟','全彩扉页','第五脚，提前播'].includes(c.name)&&c.unlock!==5))throw Error('early burst')
  })
  const phone=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  phone.on('pageerror',e=>errors.push(e.stack))
  let mobile=await enterScene(phone,url+'?practice=1')
  const tap=(x,y)=>phone.touchscreen.tap(390-y*390/720,422+(x-640)*390/720)
  await tap(1220,55);assert.equal(await mobile.evaluate(()=>mode),'pause')
  await tap(775,526);assert.equal(await mobile.evaluate(()=>mode),'play')
  await tap(1197,638);await phone.waitForTimeout(240)
  assert(await mobile.evaluate(()=>hero.y<530))
  await mobile.waitForFunction(()=>ambient?.loop&&soundCtx.state==='running')
  assert(await mobile.evaluate(()=>ambient.buffer.duration>=ambient.loopEnd-.01))
  await tap(416,55)
  await mobile.waitForFunction(()=>muted&&soundCtx.state==='suspended')
  await tap(416,55)
  await mobile.waitForFunction(()=>!muted&&soundCtx.state==='running')
  await phone.setViewportSize({width:844,height:390});mobile=await enterScene(phone,url+'?practice=1')
  await phone.screenshot({path:screenshotDir+'/mobile.png'})
  await phone.touchscreen.tap(422+(530-640)*390/720,638*390/720)
  assert(await mobile.evaluate(()=>!field&&!started&&hero.energy===0))
  await mobile.evaluate(()=>{hero.energy=100;frame()})
  await phone.touchscreen.tap(422+(530-640)*390/720,638*390/720)
  assert(await mobile.evaluate(()=>field>0&&hero.energy===0))
  mobile=await enterScene(phone,url+'?practice=boss')
  assert.equal(await mobile.evaluate(()=>boss.phase),'intro')
  await phone.touchscreen.tap(422+(222-640)*390/720,626*390/720)
  await mobile.waitForFunction(()=>boss.phase==='fly'&&boss.bombs.length===1)
  await phone.screenshot({path:screenshotDir+'/boss-mobile.png'})
  await phone.touchscreen.tap(422+(1220-640)*390/720,55*390/720)
  assert.equal(await mobile.evaluate(()=>mode),'pause')
  await mobile.waitForFunction(()=>soundCtx.state==='suspended')
  await phone.touchscreen.tap(422+(775-640)*390/720,526*390/720)
  assert.equal(await mobile.evaluate(()=>mode),'play')
  await mobile.waitForFunction(()=>soundCtx.state==='running'&&ambient?.loop)
  mkdirSync(screenshotDir,{recursive:true})
  const carrotPage=pathToFileURL(screenshotDir+'/carrot-rescue.html').href
  writeFileSync(screenshotDir+'/carrot-rescue.html',launcher([pack('carrot-rescue')],true,true))
  await p.goto(carrotPage)
  await p.getByText('麦给',{exact:true}).click()
  await p.waitForSelector('iframe')
  let farm=p.frames()[1]
  await farm.waitForFunction(()=>typeof startCarrot==='function')
  await farm.evaluate(()=>Promise.all(assets))
  const extra=await farm.evaluate(()=>{
    function check(test,key){if(!test)throw Error(key)}
    function advance(time){for(let j=0;j<Math.round(time*120);j++)step(1/120)}
    // Keep this boss alive on its first bar throughout the stun measurement.
    startRabbit()
    boss.phase='stalk';boss.x=hero.x+150;boss.defense=0
    hero.energy=99;press('field')
    check(!hero.act&&hero.energy===99,'ultimate requires 100')
    hero.energy=100;press('field')
    check(hero.act.type==='dragon'&&hero.energy===0&&!field,'no old field')
    blade.tick(.70)
    check(boss.hp===480&&!boss.stun,'no damage before landing')
    blade.tick(.011)
    check(boss.hp===335&&!boss.rage&&boss.stun===1.5,'dragon 145 and stun on surviving rabbit')
    check(blade.sword.boost===5&&blade.defend(20)===14,'five seconds of defense')
    tickRabbit(1.49)
    check(boss.t===0&&boss.stun>0,'boss clock stopped')
    tickRabbit(.02);tickRabbit(.01)
    check(boss.t>0,'stun expires')
    blade.tick(.23);attack();blade.tick(.02)
    check(boss.hp===321&&hero.energy===0,'boosted sword does not gain energy')
    blade.tick(4.75)
    check(blade.sword.boost===0&&blade.defend(20)===20,'boost expires')
    startCarrot()
    const source=enemies[0]
    for(const invalid of [null,{...source},Object.assign(source,{hp:0})]){
      hero.inv=0;damage(1,1,false,invalid)
      check(!blade.anger,'reject hazard, foreign and dead sources')
    }
    source.hp=70;hero.inv=0;damage(1,1,false,source)
    check(blade.anger===source,'remember exact attacker')
    source.hp=0;press('back')
    check(!blade.anger&&!hero.cd.lasso&&!hero.act,'recheck attacker on F')
    source.hp=70;hero.inv=0;damage(1,1,false,source)
    press('back')
    check(hero.cd.lasso===5&&!blade.anger,'one counter per valid hit')
    blade.tick(.34);blade.tick(.03)
    check(source.hp===43,'lash damage')
    hero.inv=0;damage(1,1,false,source)
    check(!blade.anger,'no counter on cooldown')
    startCarrot()
    hero.hp=70;hero.x=enemies[0].x-72
    press('punch')
    for(let i=0;i<59;i++)blade.tick(.008)
    check(hero.hp===78&&hero.energy===20&&enemies[0].hp===37,'four thrusts, heal and charge')
    press('kick')
    check(Math.abs(hero.charge-.35)<.001,'preloaded draw')
    press('step')
    check(hero.cd.step&&hero.cd.kick&&hero.act.damage===34,'linked flash')
    startCarrot()
    check(run.hero==='maigei'&&sword()&&fighter.name==='麦给','maigei selected')
    started=true
    activate('attack');advance(.05)
    check(hero.act&&hero.act.damage===11&&hero.combo===0,'sword combo starts')
    held.clear();release('attack')
    startCarrot();check(quest===1&&enemies.length===3&&enemies[0].type===5&&kills===0,'carrot zone 1')
    enemies.forEach(e=>e.hp=1)
    hero.x=enemies[0].x-40;attack();advance(.2)
    check(drops.length>=2,'carrots drop')
    drops.forEach(d=>{hero.x=d.x;hero.y=path[0][2]})
    advance(.05)
    check(carrots>=1,'carrot pickup')
    enter(1);check(enemies.some(e=>e.type===9)&&enemies.some(e=>e.type===7),'zone 2 cast')
    const guard=enemies.find(e=>e.type===9)
    guard.prep=.4;hero.x=guard.x-30
    action('hit',8,.2,0,140,24);strike(hero.act)
    check(guard.prep>0,'light hit does not interrupt guard')
    guard.prep=.4
    action('kick',12,.3,0,148,40);hero.act.charged=true;strike(hero.act)
    check(guard.prep===0,'charged heavy interrupts guard')
    carrots=3;enter(2)
    check(feed&&carrots===6&&feed.time===45&&feed.need===5,'feed starts with minimum carrots')
    const bank=feed.bank,hpNow=hero.hp
    feed.time=0;tickFeed(1/120)
    check(mode==='lost'&&feed.phase==='fail','feed timeout fails zone only')
    retryFeed()
    check(mode==='play'&&carrots===bank&&hero.hp===hpNow&&feed.time===45,'zone 3 retry restores carrots')
    activate('pause');const left=feed.time;advance(1);check(feed.time===left,'pause freezes feed timer')
    activate('accept')
    feed.aim=-.6;feed.power=.8;throwCarrot(feed.aim,feed.power)
    check(feed.shots.length===1&&carrots===bank-1,'carrot throw')
    const shot=feed.shots[0];activate('pause');const sx=shot.x;advance(.4);check(feed.shots[0].x===sx,'pause freezes carrot')
    activate('accept')
    feed.full=feed.need-1;feed.shots=[{x:ally.x,y:ally.y-40,vx:0,vy:10}]
    tickFeed(.05)
    check(feed.phase==='burp','feeding the rabbit fills it')
    advance(2.4)
    check(feed.phase==='blast'&&ally.mood==='evil','rabbit reveals the grin and blasts crates')
    advance(1.2)
    check(boss&&boss.kind==='rabbit'&&stage===2&&hero.x<path[2][1],'rabbit boss starts in the feeding yard')
    startRabbit();check(boss.kind==='rabbit'&&boss.hp===boss.max&&!boss.rage,'rabbit boss')
    boss.phase='intro';hero.x=boss.x-80
    action('hit',8,.2,0,160,40);strike(hero.act)
    check(boss.hp===boss.max,'rabbit immune while growing')
    boss.phase='stalk';boss.defense=0;boss.hp=1
    action('hit',8,.2,0,160,40);strike(hero.act);strike(hero.act)
    const beforeBar=kills
    check(boss.rage&&boss.hp===boss.max&&kills===beforeBar,'first rabbit bar is not a kill')
    bugs=[{x:hero.x+40,y:hero.y,hp:8,flash:0,dir:-1},{x:hero.x+70,y:hero.y,hp:8,flash:0,dir:-1}]
    hero.dir=1;action('hit',8,.2,0,160,24);strike(hero.act)
    check(bugs.length===0,'one swing clears several cockroaches')
    startCarrot();started=true
    activate('punch');advance(.05)
    check(hero.act&&hero.act.type==='thrust','maigei thrust')
    activate('kick')
    check(hero.act&&hero.act.type!=='air'&&!fx.some(f=>f.text==='凌空飞踢'),'maigei thrust does not chain into flying kick')
    held.clear();release('punch');release('kick')
    startCarrot();carrots=2;gathered=2
    const basket=enemies.find(e=>e.type===5)
    const swing=()=>{
      basket.dir=1;basket.prep=.001;basket.stun=0;basket.swing=0
      hero.x=basket.x+36;hero.y=basket.floor;hero.ground=true;hero.stun=0
      enemyTick(1/60)
    }
    hero.inv=0;hero.hp=hero.maxHp
    const hpBefore=hero.hp
    swing()
    check(hero.hp<hpBefore&&carrots===1,'normal basket hit steals a carrot')
    carrots=2;hero.inv=0;hero.stun=0;hero.hp=hero.maxHp;hero.act=null
    activate('step');release('step')
    check(!hero.inv,'flash has windup');advance(.17)
    check(hero.inv>0,'dodge grants invulnerability')
    const dodgeHp=hero.hp
    swing()
    check(hero.hp===dodgeHp&&carrots===2,'dodge invulnerability keeps the carrot')
    hero.inv=0;hero.hp=hero.maxHp;damage(8,1)
    check(hero.inv>0,'hit protection starts')
    const guardHp=hero.hp,guardCarrots=carrots
    swing()
    check(hero.hp===guardHp&&carrots===guardCarrots,'hit protection keeps the carrot')
    startCarrot();enter(2)
    feed.full=feed.need;feed.phase='burp';feed.burp=0
    const yard=path[2]
    let starts=0,seen=null
    for(let i=0;i<120*6;i++){
      step(1/120)
      if(boss&&seen!==boss){starts++;seen=boss}
      if(boss)break
    }
    check(boss&&starts===1&&stage===2&&hero.x>=yard[0]&&hero.x<=yard[1],'fed rabbit starts boss in the feeding yard')
    boss.phase='stalk';boss.defense=0;boss.hp=1
    const phaseKills=kills
    hero.x=boss.x-70;hero.dir=1;hero.inv=0
    action('hit',8,.2,0,180,40);strike(hero.act)
    check(boss.rage&&kills===phaseKills,'phase change keeps the kill count')
    hero.inv=0;hero.stun=0;hero.hp=1;damage(30,1)
    activate('accept')
    check(mode==='play'&&hero.hp===hero.maxHp&&kills===phaseKills,'continuous retry keeps recorded kills')
    boss.phase='stalk';boss.defense=0;boss.hp=1;boss.rage=false
    hero.x=boss.x-70;hero.dir=1
    action('hit',8,.2,0,180,40);strike(hero.act)
    check(boss.rage&&kills===phaseKills,'first bar still not a kill after retry')
    boss.hp=1;boss.rage=true;boss.defense=0;boss.phase='stalk'
    hero.x=boss.x-70
    action('hit',8,.2,0,180,40);strike(hero.act);advance(1)
    check(mode==='won'&&kills===phaseKills+1,'final rabbit defeat adds one kill')
    return 'Carrot level and maigei OK'
  })
  console.log(extra)
  await p.goto(carrotPage)
  await p.getByText('麦给',{exact:true}).click()
  await p.waitForSelector('iframe')
  farm=p.frames()[1]
  await farm.evaluate(()=>Promise.all(assets))
  await farm.evaluate(()=>{startCarrot();startRabbit();hero.inv=0;hero.hp=1;damage(30,1);frame()})
  assert.equal(await farm.evaluate(()=>mode),'lost')
  await p.keyboard.press('Enter')
  assert.equal(await farm.evaluate(()=>mode+' '+hero.hp+' '+(boss&&boss.kind)),'play '+await farm.evaluate(()=>hero.maxHp)+' rabbit')
  await farm.evaluate(()=>{hero.inv=0;hero.hp=1;damage(30,1);frame()})
  const box=await p.locator('iframe').boundingBox()
  await p.mouse.click(box.x+775*box.width/1280, box.y+526*box.height/720)
  assert.equal(await farm.evaluate(()=>mode+' '+hero.hp+' '+(!!boss)),'play '+await farm.evaluate(()=>hero.maxHp)+' true')
  await farm.evaluate(()=>{
    const x=hero.x
    held.add('right');for(let i=0;i<40;i++)step(1/120);held.delete('right')
    if(hero.x<=x)throw Error('retry input')
    hero.inv=0;hero.hp=1;damage(30,1);frame()
  })
  await p.mouse.click(box.x+496*box.width/1280, box.y+526*box.height/720)
  assert.equal(await farm.evaluate(()=>mode+' '+stage+' '+!boss+' '+hero.hp),'play 0 true '+await farm.evaluate(()=>hero.maxHp))

  const canvasPoint=async(page,x,y)=>{
    const frame=page.frames()[1]
    const box=await frame.evaluate(()=>{
      const rect=canvas.getBoundingClientRect()
      return {x:rect.x,y:rect.y,w:rect.width,h:rect.height}
    })
    const view=page.viewportSize()
    if(view.height>view.width){
      const u=1-y/720,v=x/1280
      return {x:box.x+u*box.w,y:box.y+v*box.h}
    }
    return {x:box.x+x/1280*box.w,y:box.y+y/720*box.h}
  }
  const feedShot=async(page,finish)=>{
    const frame=page.frames()[1]
    await frame.evaluate(()=>{startCarrot();enter(2);frame()})
    const start=await canvasPoint(page,640,360)
    const end=await canvasPoint(page,760,250)
    const before=await frame.evaluate(()=>({carrots,shots:feed.shots.length}))
    await page.mouse.move(start.x,start.y)
    await page.mouse.down()
    await page.mouse.move(end.x,end.y)
    const pointerId=await frame.evaluate(()=>[...pointers.keys()][0])
    if(finish==='cancel'){
      await frame.evaluate(id=>{
        canvas.dispatchEvent(new PointerEvent('pointercancel',{pointerId:id,bubbles:true}))
      },pointerId)
      await page.mouse.up()
    }else{
      await page.mouse.up()
      await frame.evaluate(id=>{
        canvas.dispatchEvent(new PointerEvent('lostpointercapture',{pointerId:id,bubbles:true}))
      },pointerId)
    }
    const after=await frame.evaluate(()=>({carrots,shots:feed.shots.length,drag:feed.drag}))
    return {before,after}
  }
  for(const [page,label] of [[p,'landscape'],[phone,'portrait']]){
    if(label==='portrait'){
      await phone.setViewportSize({width:390,height:844})
      await phone.goto(carrotPage)
      await phone.getByText('麦给',{exact:true}).click()
      await phone.waitForSelector('iframe')
      await phone.frames()[1].evaluate(()=>Promise.all(assets))
    }
    const cancelled=await feedShot(page,'cancel')
    assert.equal(cancelled.after.carrots,cancelled.before.carrots,label+' cancel keeps carrots')
    assert.equal(cancelled.after.shots,cancelled.before.shots,label+' cancel keeps shots')
    assert.equal(cancelled.after.drag,null,label+' cancel clears drag')
    const fired=await feedShot(page,'up')
    assert.equal(fired.after.carrots,fired.before.carrots-1,label+' release spends one carrot')
    assert.equal(fired.after.shots,fired.before.shots+1,label+' release fires once')
  }
  await p.goto(carrotPage)
  await p.getByText('冷面俊男',{exact:true}).click()
  await p.waitForSelector('iframe')
  farm=p.frames()[1]
  await farm.evaluate(()=>Promise.all(assets))
  assert.equal(await farm.evaluate(()=>{
    startCarrot();started=true
    activate('punch');for(let j=0;j<6;j++)step(1/120)
    const punched=hero.act&&hero.act.type==='punch'
    activate('kick')
    return punched&&hero.act&&hero.act.type==='air'
  }),true)
  await p.goto(carrotPage)
  await p.getByText('麦给',{exact:true}).click()
  await p.waitForSelector('iframe')
  farm=p.frames()[1]
  await farm.evaluate(()=>Promise.all(assets))
  const chapterStats=await farm.evaluate(()=>{
    const snap=()=>enemies.map(e=>({type:e.type,hp:e.hp,power:e.power}))
    startCarrot()
    const zone1=snap()
    enter(1)
    const zone2=snap()
    startCarrot()
    const retry=snap()
    return {zone1,zone2,retry}
  })
  const basket=chapterStats.zone1.find(e=>e.type===5)
  const flag=chapterStats.zone2.find(e=>e.type===7)
  assert.equal(basket.hp,70)
  assert.equal(basket.power,10)
  assert.equal(flag.power,0)
  assert.deepEqual(chapterStats.retry,chapterStats.zone1)
  assert(chapterStats.zone2.every(e=>e.hp===Math.round({5:58,6:46,7:50,8:148,9:228}[e.type]*1.2)))
  assert(chapterStats.zone2.filter(e=>e.type!==7).every(e=>e.power==={6:8,8:17,9:16}[e.type]+1))

  await farm.evaluate(()=>{startCarrot();enter(2);frame()})
  await p.keyboard.down('j')
  await farm.evaluate(()=>{for(let i=0;i<36;i++)step(1/120)})
  const feedCharge=await farm.evaluate(()=>({charge:!!feed.charge,power:feed.power,carrots,shots:feed.shots.length}))
  assert.equal(feedCharge.charge,true)
  await p.keyboard.press('Escape')
  assert.equal(await farm.evaluate(()=>mode+' '+!!feed.charge),'pause false')
  await p.keyboard.up('j')
  await farm.evaluate(()=>{for(let i=0;i<48;i++)step(1/120)})
  assert.deepEqual(await farm.evaluate(()=>({power:feed.power,carrots,shots:feed.shots.length,mode})),{power:feedCharge.power,carrots:feedCharge.carrots,shots:feedCharge.shots,mode:'pause'})
  await p.keyboard.press('Enter')
  await farm.evaluate(()=>{for(let i=0;i<48;i++)step(1/120)})
  assert.deepEqual(await farm.evaluate(()=>({charge:!!feed.charge,power:feed.power,carrots,shots:feed.shots.length,mode})),{charge:false,power:feedCharge.power,carrots:feedCharge.carrots,shots:feedCharge.shots,mode:'play'})
  await farm.evaluate(()=>{
    feed.drag={x:hero.x,y:hero.y}
    activate('pause')
    if(feed.drag||feed.charge)throw Error('pause keeps feed aim')
    activate('accept')
  })

  await farm.evaluate(()=>{startRabbit();hero.ground=true;hero.act=null;frame()})
  await p.keyboard.down('i')
  await farm.evaluate(()=>{for(let i=0;i<24;i++)step(1/120)})
  assert.equal(await farm.evaluate(()=>hero.charge>0),true)
  await farm.evaluate(()=>onblur())
  assert.equal(await farm.evaluate(()=>mode+' '+hero.charge),'pause 0')
  await p.keyboard.up('i')
  await farm.evaluate(()=>{activate('accept');for(let i=0;i<36;i++)step(1/120)})
  assert.deepEqual(await farm.evaluate(()=>({mode,charge:hero.charge,act:hero.act,cd:hero.cd.kick})),{mode:'play',charge:0,act:null,cd:0})
  await farm.evaluate(()=>{
    startRabbit();hero.ground=true;hero.act=null
    press('kick');held.add('kick')
    if(!(hero.charge>0))throw Error('kick charge missing')
    Object.defineProperty(document,'hidden',{configurable:true,get:()=>true})
    document.onvisibilitychange()
    if(mode!=='pause'||hero.charge)throw Error('hidden keeps kick charge')
    held.delete('kick')
    activate('accept')
    for(let i=0;i<24;i++)step(1/120)
    if(hero.act||hero.cd.kick||hero.charge)throw Error('hidden release fired kick')
    Object.defineProperty(document,'hidden',{configurable:true,get:()=>false})
  })

  const carrotHit=await farm.evaluate(()=>{
    function advance(time){for(let j=0;j<Math.round(time*120);j++)step(1/120)}
    function toss(){
      startRabbit();boss.phase='carrot';boss.t=.41;boss.x=hero.x+300;boss.y=hero.y
      hero.inv=0;hero.stun=0;hero.hp=hero.maxHp;hero.ground=true
      step(1/120)
      if(shots.length!==1)throw Error('carrot toss')
    }
    toss()
    const hp=hero.hp
    for(let i=0;i<180&&shots.length;i++)step(1/120)
    const stood=hero.hp<hp
    toss()
    for(let i=0;i<48;i++)step(1/120)
    press('jump')
    const dodgedHp=hero.hp
    for(let i=0;i<180&&shots.length;i++)step(1/120)
    return {stood,dodged:hero.hp===dodgedHp}
  })
  assert.equal(carrotHit.stood,true)
  assert.equal(carrotHit.dodged,true)

  await farm.evaluate(()=>{
    startCarrot();startRabbit()
    if(hero.edge)throw Error('boss entry kept sword heart')
    press('step')
    for(let i=0;i<21;i++)step(1/120)
    if(hero.edge!==1)throw Error('dodge did not ready sword heart')
    hero.inv=0;hero.hp=1;damage(30,1);frame()
  })
  assert.equal(await farm.evaluate(()=>mode),'lost')
  await p.keyboard.press('Enter')
  assert.deepEqual(await farm.evaluate(()=>{
    hero.act=null;hero.chain=0;hero.combo=0
    attack()
    return {edge:hero.edge,damage:hero.act&&hero.act.damage,mode}
  }),{edge:0,damage:11,mode:'play'})

  await farm.evaluate(()=>{
    startCarrot();enter(2);frame()
  })
  const attackPoint=await farm.evaluate(()=>{
    const button=buttons.find(b=>b.key==='attack')
    return {x:button.x+button.w/2,y:button.y+button.h/2}
  })
  const attackScreen=await canvasPoint(p,attackPoint.x,attackPoint.y)
  const beforeAttack=await farm.evaluate(()=>({carrots,shots:feed.shots.length}))
  await p.mouse.move(attackScreen.x,attackScreen.y)
  await p.mouse.down()
  assert.equal(await farm.evaluate(()=>!!feed.charge),true)
  const attackId=await farm.evaluate(()=>[...pointers.keys()][0])
  await farm.evaluate(id=>{
    canvas.dispatchEvent(new PointerEvent('pointercancel',{pointerId:id,bubbles:true}))
  },attackId)
  await p.mouse.up()
  const afterAttack=await farm.evaluate(()=>({carrots,shots:feed.shots.length,charge:!!feed.charge,held:held.has('attack')}))
  assert.equal(afterAttack.carrots,beforeAttack.carrots)
  assert.equal(afterAttack.shots,beforeAttack.shots)
  assert.equal(afterAttack.charge,false)
  assert.equal(afterAttack.held,false)

  await farm.evaluate(()=>{
    startRabbit()
    for(let n=0;n<8;n++){
      shots=[{x:boss.x,y:boss.y-90,vx:340,vy:-40,d:10,carrot:true},{x:boss.x,y:boss.y-90,vx:-340,vy:-40,d:10,carrot:true}]
      for(let i=0;i<240;i++)tickRabbit(1/60)
      if(shots.length)throw Error('rabbit shots linger '+shots.length)
    }
  })

  await farm.evaluate(()=>{unlockSound();syncSound()})
  await farm.waitForFunction(()=>soundCtx&&soundCtx.state==='running',null,{polling:50})
  await farm.evaluate(()=>soundBank)
  await farm.waitForFunction(()=>ambient&&ambient.loop,null,{polling:50})
  await farm.evaluate(()=>activate('pause'))
  await farm.waitForFunction(()=>soundCtx.state==='suspended',null,{polling:50})
  await farm.evaluate(()=>{activate('accept');unlockSound();syncSound()})
  await farm.waitForFunction(()=>soundCtx.state==='running'&&ambient&&ambient.loop,null,{polling:50})
  await farm.evaluate(()=>activate('mute'))
  assert.equal(await farm.evaluate(()=>muted),true)
  await farm.waitForFunction(()=>soundCtx.state==='suspended',null,{polling:50})
  await farm.evaluate(()=>{activate('mute');unlockSound();syncSound()})
  assert.equal(await farm.evaluate(()=>muted),false)
  await farm.waitForFunction(()=>soundCtx.state==='running'&&ambient&&ambient.loop,null,{polling:50})

  await phone.setViewportSize({width:390,height:844})
  await phone.goto(carrotPage)
  await phone.getByText('麦给',{exact:true}).click()
  await phone.waitForSelector('iframe')
  let mobileFarm=phone.frames()[1]
  await mobileFarm.evaluate(()=>Promise.all(assets))
  const jumpAndFeed=async()=>{
    await mobileFarm.evaluate(()=>{startCarrot();frame()})
    const before=await mobileFarm.evaluate(()=>hero.y)
    await mobileFarm.evaluate(()=>frame())
    const jump=await canvasPoint(phone,1197,638)
    await phone.touchscreen.tap(jump.x,jump.y)
    await phone.waitForTimeout(180)
    assert(await mobileFarm.evaluate(()=>hero.y)<before-10)
    await mobileFarm.evaluate(()=>{enter(2);frame()})
    const feedBefore=await mobileFarm.evaluate(()=>({carrots,shots:feed.shots.length}))
    const start=await canvasPoint(phone,640,360)
    const end=await canvasPoint(phone,760,250)
    await phone.mouse.move(start.x,start.y)
    await phone.mouse.down()
    await phone.mouse.move(end.x,end.y)
    await phone.mouse.up()
    const feedAfter=await mobileFarm.evaluate(()=>({carrots,shots:feed.shots.length}))
    assert.equal(feedAfter.carrots,feedBefore.carrots-1)
    assert.equal(feedAfter.shots,feedBefore.shots+1)
  }
  const canvasBox=async()=>mobileFarm.evaluate(()=>{
    const box=canvas.getBoundingClientRect()
    return {w:box.width,h:box.height}
  })
  let oriented=await canvasBox()
  assert(oriented.h>oriented.w)
  await jumpAndFeed()
  await phone.setViewportSize({width:844,height:390})
  await phone.waitForTimeout(100)
  oriented=await canvasBox()
  assert(oriented.w>oriented.h)
  await jumpAndFeed()
  await phone.setViewportSize({width:390,height:844})
  await phone.waitForTimeout(100)
  oriented=await canvasBox()
  assert(oriented.h>oriented.w)
  await jumpAndFeed()

  const adventure=pathToFileURL(offlineFile).href
  await p.goto(adventure)
  await p.evaluate(()=>{
    const run=Adventure.begin('qiao-bu-re','carrot-rescue')
    run.xp=130;run.hp=50;run.completed=['upside-down-street']
    localStorage.setItem('junman.v1:'+location.pathname,JSON.stringify(run))
  })
  await p.reload()
  await p.getByText('继续 · 胡萝卜营救').click()
  await p.waitForSelector('iframe')
  farm=p.frames()[1]
  await farm.evaluate(()=>Promise.all(assets))
  const growth=await farm.evaluate(()=>{
    startCarrot()
    const wipe=()=>{
      for(const e of enemies){
        e.hp=1;hero.x=e.x-46;hero.y=e.floor;hero.dir=1;hero.inv=0;hero.act=null
        action('hit',8,.2,0,180,24);strike(hero.act)
      }
    }
    wipe();enter(1);wipe()
    if(kills!==6)throw Error('farm kills '+kills)
    startRabbit();boss.phase='stalk';boss.defense=0;boss.hp=1
    hero.x=boss.x-70;hero.dir=1;hero.inv=0
    action('hit',8,.2,0,180,40);strike(hero.act)
    if(!boss.rage||kills!==6)throw Error('first bar')
    hero.hp=50;boss.hp=1;boss.rage=true;boss.defense=0;boss.phase='stalk'
    hero.x=boss.x-70
    action('hit',8,.2,0,180,40);strike(hero.act)
    for(let j=0;j<Math.round(1.1*120);j++)step(1/120)
    if(mode!=='won')throw Error('rabbit clear '+mode)
    return {kills,hp:hero.hp,maxHp:hero.maxHp,level:hero.level,mode}
  })
  assert.deepEqual(growth,{kills:7,hp:59,maxHp:125,level:6,mode:'won'})
  await p.getByText(/通关成功/).waitFor()
  await p.getByText(/生命 59\/125/).waitFor()
  await p.getByText(/经验 200/).waitFor()
  const settled=await p.evaluate(()=>JSON.parse(localStorage.getItem('junman.v1:'+location.pathname)))
  assert.equal(settled.xp,200)
  assert.equal(settled.hp,59)
  assert.equal(settled.pending,true)
  await p.reload()
  await p.getByText(/通关成功/).waitFor()
  await p.getByText(/经验 200/).waitFor()
  await p.getByText(/生命 59\/125/).waitFor()

  await p.goto(adventure)
  await p.evaluate(()=>localStorage.removeItem('junman.v1:'+location.pathname))
  await p.reload()
  await p.getByText('翘不惹',{exact:true}).click()
  await p.waitForSelector('iframe')
  farm=p.frames()[1]
  await farm.evaluate(()=>Promise.all(assets))
  await farm.evaluate(()=>{
    for(let i=0;i<13;i++)defeated()
    hero.hp=80
    send('win',13,hero.hp)
  })
  await p.getByText(/通关成功/).waitFor()
  const rewardButton=await p.getByText(/强攻/).boundingBox()
  await p.mouse.move(rewardButton.x+rewardButton.width/2, rewardButton.y+rewardButton.height-1)
  const rewardBox=await p.getByText(/强攻/).boundingBox()
  await p.waitForTimeout(80)
  assert.deepEqual(await p.getByText(/强攻/).boundingBox(), rewardBox)
  await p.getByText(/强攻/).click()
  await p.waitForSelector('iframe')
  farm=p.frames()[1]
  await farm.waitForFunction(()=>typeof startCarrot==='function')
  await farm.evaluate(()=>Promise.all(assets))
  assert.equal(await farm.evaluate(()=>run.xp),130)
  const carried=await farm.evaluate(()=>{
    startCarrot()
    const wipe=()=>{
      for(const e of enemies){
        e.hp=1;hero.x=e.x-46;hero.y=e.floor;hero.dir=1;hero.inv=0;hero.act=null
        action('hit',8,.2,0,180,24);strike(hero.act)
      }
    }
    wipe();enter(1);wipe()
    startRabbit();boss.phase='stalk';boss.defense=0;boss.hp=1
    hero.x=boss.x-70;hero.dir=1
    action('hit',8,.2,0,180,40);strike(hero.act)
    hero.hp=50;boss.hp=1;boss.rage=true;boss.defense=0;boss.phase='stalk'
    action('hit',8,.2,0,180,40);strike(hero.act)
    for(let j=0;j<Math.round(1.1*120);j++)step(1/120)
    if(mode!=='won')throw Error('carried clear '+mode)
    return {xp:run.xp,kills,hp:hero.hp,mode}
  })
  assert.equal(carried.xp,130)
  assert.equal(carried.kills,7)
  assert.equal(carried.mode,'won')
  await p.getByText(/通关成功/).waitFor()
  await p.getByText(new RegExp('生命 '+carried.hp+'/')).waitFor()
  await p.getByText(/经验 200/).waitFor()
  const carriedSave=await p.evaluate(()=>JSON.parse(localStorage.getItem('junman.v1:'+location.pathname)))
  assert.equal(carriedSave.xp,200)
  assert.equal(carriedSave.pending,true)
  await p.reload()
  await p.getByText(/通关成功/).waitFor()
  await p.getByText(/经验 200/).waitFor()
  const guide='跳砸时离开落点，跳过胡萝卜，及时清理蟑螂。'
  for(const page of [p,phone]){
    await page.goto(carrotPage)
    await page.getByText('麦给',{exact:true}).click()
    await page.waitForSelector('iframe')
    const guideFrame=page.frames()[1]
    await guideFrame.evaluate(()=>Promise.all(assets))
    for(const rage of [false,true]){
      const lines=await guideFrame.evaluate(rage=>{
        startRabbit();boss.rage=rage;boss.phase='stalk';activate('pause');frame()
        return {lines:pauseGuide(),touch,mode,keys:buttons.map(b=>b.key)}
      },rage)
      assert.equal(lines.mode,'pause')
      assert.equal(lines.lines.at(-1),guide)
      assert.equal(lines.lines.some(line=>/俯冲|激光/.test(line)),false)
      assert.equal(lines.touch,page===phone)
    }
  }

  const adventureMenu=pathToFileURL(offlineFile).href
  const seedCarrot=async page=>{
    await page.goto(adventureMenu)
    await page.evaluate(()=>{
      const run=Adventure.begin('maigei','carrot-rescue')
      run.completed=['upside-down-street'];run.hp=100;run.boons=['power']
      localStorage.setItem('junman.v1:'+location.pathname,JSON.stringify(run))
    })
    await page.reload()
    await page.getByText('继续 · 胡萝卜营救').click()
    await page.waitForSelector('iframe')
    const frame=page.frames()[1]
    await frame.waitForFunction(()=>typeof startRabbit==='function')
    await frame.evaluate(()=>Promise.all(assets))
    return frame
  }
  const menuClear=async page=>{
    await page.getByText('继续 · 胡萝卜营救').waitFor()
    assert.equal(await page.getByText(/通关成功/).count(),0)
    const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('junman.v1:'+location.pathname)))
    assert.equal(saved.pending,false)
    assert.equal(saved.stage,'carrot-rescue')
  }

  farm=await seedCarrot(p)
  await farm.evaluate(()=>{startRabbit();frame()})
  await p.keyboard.press('Escape')
  assert.equal(await farm.evaluate(()=>mode+' '+buttons.some(b=>b.key==='levels')),'pause true')
  await p.keyboard.press('Enter')
  assert.equal(await farm.evaluate(()=>mode),'play')
  await p.keyboard.press('Escape')
  await p.keyboard.press('l')
  await menuClear(p)
  await p.getByText('继续 · 胡萝卜营救').click()
  await p.waitForSelector('iframe')
  farm=p.frames()[1]
  await farm.evaluate(()=>Promise.all(assets))
  await farm.evaluate(()=>{startRabbit();hero.inv=0;hero.hp=1;damage(30,1);frame()})
  assert.equal(await farm.evaluate(()=>mode),'lost')
  await p.keyboard.press('l')
  await menuClear(p)

  const tapMenu=async(page,label)=>{
    const frame=await seedCarrot(page)
    await frame.evaluate(()=>{startRabbit();activate('pause');frame()})
    const point=await canvasPoint(page,640,640)
    if(label==='portrait')await page.touchscreen.tap(point.x,point.y)
    else await page.touchscreen.tap(point.x,point.y)
    await menuClear(page)
    await page.getByText('继续 · 胡萝卜营救').click()
    await page.waitForSelector('iframe')
    const again=page.frames()[1]
    await again.evaluate(()=>Promise.all(assets))
    await again.evaluate(()=>{startRabbit();activate('pause');frame()})
    const resume=await canvasPoint(page,775,526)
    await page.touchscreen.tap(resume.x,resume.y)
    assert.equal(await again.evaluate(()=>mode),'play')
    await again.evaluate(()=>{hero.inv=0;hero.hp=1;damage(30,1);frame()})
    assert.equal(await again.evaluate(()=>mode),'lost')
    const back=await canvasPoint(page,640,640)
    await page.touchscreen.tap(back.x,back.y)
    await menuClear(page)
  }
  await phone.setViewportSize({width:844,height:390})
  await tapMenu(phone,'landscape')
  await phone.setViewportSize({width:390,height:844})
  await tapMenu(phone,'portrait')

  farm=await seedCarrot(p)
  const bugHit=await farm.evaluate(()=>{
    startRabbit();boss.phase='stalk';field=0
    hero.edge=0;hero.energy=0;hero.dir=1;hero.act=null;hero.chain=0;hero.combo=0
    bugs=[{x:hero.x+40,y:hero.y,hp:16,flash:0,dir:-1}]
    attack()
    const first=hero.act.damage
    strike(hero.act)
    const after={hp:bugs[0]?.hp||0,energy:hero.energy,attack:hero.attack,damage:first,left:bugs.length}
    strike(hero.act)
    const again={hp:bugs[0]?.hp||0,energy:hero.energy,left:bugs.length}
    blade.sword.boost=1;hero.energy=0;blade.move=null;blade.chain=0
    bugs=[{x:hero.x+40,y:hero.y,hp:16,flash:0,dir:-1}]
    attack();strike(hero.act)
    return {after,again,fieldEnergy:hero.energy,fieldLeft:bugs.length}
  })
  assert.equal(bugHit.after.damage,11)
  assert.equal(bugHit.after.attack,1.15)
  assert.equal(bugHit.after.left,1)
  assert.equal(bugHit.after.hp,3)
  assert.equal(bugHit.after.energy,5)
  assert.deepEqual(bugHit.again,{hp:3,energy:5,left:1})
  assert.equal(bugHit.fieldEnergy,0)
  assert.equal(bugHit.fieldLeft,0)
  assert.deepEqual(errors,[]);console.log('Touch, rotation and direct boss launch OK')
}finally{await b.close()}
