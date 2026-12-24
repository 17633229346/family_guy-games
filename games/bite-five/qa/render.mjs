import {chromium} from 'playwright-core'
import {readFile,writeFile} from 'node:fs/promises'
const browser=await chromium.launch({channel:'chrome'})
try{
  const page=await browser.newPage({viewport:{width:390,height:844}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const html=await readFile('src/index.html','utf8')
  const code=(await Promise.all(['rules','art','food','creature','race','music','game'].map(name=>readFile('src/'+name+'.js','utf8')))).join('\n')
  await page.setContent(html.replace('/* GAME */',()=>code.replace('requestAnimationFrame(loop)\n','').replace('requestAnimationFrame(loop)','')))
  const sheet=await page.evaluate(()=>{
    const out=document.createElement('canvas')
    out.width=1200;out.height=836
    const ctx=out.getContext('2d')
    player=fresh();player.event=3;player.eventAt=4
    ctx.fillStyle=ink;ctx.fillRect(0,0,1200,836)
    for(let i=0;i<8;i++){
      const id=[17,3,46,25,10,22,16,48][i],s=[0,1,4,2,3,6,1,5][i]
      if(i<3){
        reveal={f:foods[id],mode:i,x:(i-1)*116}
        anim=biteTime*[.43,.69,.39][i]
        phase='bite'
      }else{
        last=bite(player,foods[id],s)
        phase='bite';reveal={f:foods[id],eaten:true};anim=biteTime+1.24
      }
      clock=1+i*.7;frame()
      const start=(screen.height-820*scale)*.5
      if(i<3)ctx.drawImage(screen,screen.width/2-187*scale,start+184*scale,374*scale,577*scale,i*400+2,2,396,600)
      else ctx.drawImage(screen,screen.width/2-152*scale,start+145*scale,304*scale,291*scale,(i-3)*240+2,606,236,228)
    }
    return out.toDataURL()
  })
  await writeFile('qa/mutations.png',Buffer.from(sheet.split(',')[1],'base64'))
  const collage=await page.evaluate(()=>{
    const out=document.createElement('canvas')
    out.width=4*294;out.height=2*636
    const ctx=out.getContext('2d')
    for(let i=0;i<400;i++){
      const b=fresh();bite(b,foods[Math.floor(i/8)*5],i%8)
      creature(b,0,300,1,1)
    }
    for(let i=0;i<8;i++){
      player=fresh();player.event=i;kind=i
      for(let j=0;j<5;j++)bite(player,foods[(j*5+i)%50],(i+j)%8)
      phase='race';game=newRace(player,i);game.live=true
      for(let j=0;j<95;j++)tick(game,1/60)
      frame()
      ctx.drawImage(screen,294*(i%4),Math.floor(i/4)*636,294,636)
    }
    return out.toDataURL()
  })
  await writeFile('qa/sports.png',Buffer.from(collage.split(',')[1],'base64'))
  if(errors.length)throw Error(errors.join(';'))
}finally{await browser.close()}
