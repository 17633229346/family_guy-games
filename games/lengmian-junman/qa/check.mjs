import {offlineFile,screenshotDir} from '../platform/output.mjs'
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
  assert.deepEqual(errors,[]);console.log('Touch, rotation and direct boss launch OK')
}finally{await b.close()}
