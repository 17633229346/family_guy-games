import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'chrome'})
try{
  const p=await b.newPage({viewport:{width:1280,height:720}})
  p.on('pageerror',e=>console.log(e.message))
  await p.goto(pathToFileURL('dist/index.html').href)
  await p.evaluate(()=>Promise.all(assets))
  await p.screenshot({path:'qa/start.png'})
  for(let i=1;i<4;i++){
    await p.evaluate(i=>{started=true;enter(i);fx=[];hero.x=roads[i][0]+180;hero.y=roads[i][2];cam=roads[i][0]-90;enemyTick(0);frame()},i)
    await p.screenshot({path:'qa/zone'+i+'.png'})
  }
}finally{await b.close()}
