import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome'})
try{
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error('error',e.message))
  await page.goto(pathToFileURL('dist/index.html').href)
  for(const [width,height] of [[390,844],[1280,800]]){
    await page.setViewportSize({width,height})
    await page.waitForTimeout(650)
    await page.screenshot({path:'qa/'+width+'.png'})
  }
}finally{await browser.close()}
