import {offlineFile,screenshotDir} from '../platform/output.mjs'
import {enter as enterScene} from './scene.mjs'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome'})
try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  page.on('pageerror',e=>console.log(e.message))
  await page.addInitScript(()=>window.requestAnimationFrame=()=>0)
  const scene=await enterScene(page,pathToFileURL(offlineFile).href+'?practice=boss')
  for(const [phase,time] of [['intro',0],['fly',1.94],['aim',.51],['dive',.25],['kick',.85],['charge',1.12],['beam',.1],['recover',.35],['needles',1.02],['peck',.45],['sweep',1.06]]){
    await scene.evaluate(([phase,time])=>{
      started=true
      for(let i=0;i<2500&&boss.phase!==phase;i++)step(1/120)
      if(boss.phase!==phase)throw new Error(boss.phase+' / '+phase)
      if(phase==='aim')hero.x=cam+1200
      if(phase==='recover'){
        hero.x=boss.x-155;hero.dir=1;boss.hp=24
        action('blast',13,.18,0,200,30)
      }
      if(phase==='needles')hero.x-=93
      for(let j=0;j<Math.round(time*120);j++)step(1/120)
      frame()
    },[phase,time])
    await page.screenshot({path:screenshotDir+'/boss-'+phase+'.png'})
  }
}finally{await browser.close()}
