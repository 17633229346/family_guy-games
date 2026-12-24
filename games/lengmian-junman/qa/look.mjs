import {offlineFile,screenshotDir} from '../platform/output.mjs'
import {enter as enterScene} from './scene.mjs'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'chrome'})
try{
  const p=await b.newPage({viewport:{width:1280,height:720}})
  p.on('pageerror',e=>console.log(e.message))
  const scene=await enterScene(p,pathToFileURL(offlineFile).href+'?practice=1')
  await p.screenshot({path:screenshotDir+'/start.png'})
  for(let i=1;i<4;i++){
    await scene.evaluate(i=>{started=true;enter(i);fx=[];hero.x=roads[i][0]+180;hero.y=roads[i][2];cam=roads[i][0]-90;enemyTick(0);frame()},i)
    await p.screenshot({path:screenshotDir+'/zone'+i+'.png'})
  }
}finally{await b.close()}
