import {offlineFile,screenshotDir,webDir} from '../platform/output.mjs'
import {pathToFileURL} from 'node:url'
import {createServer} from 'node:http'
import {chromium} from 'playwright-core'
import {readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {pack,launcher,catalog,entryId} from '../platform/levels.mjs'

const template=pack('qa-sample','platform/template')
const online=readFileSync(webDir+'/index.html','utf8')
const offline=readFileSync(offlineFile,'utf8')
const entry={id:entryId,title:'倒悬街区',maxKills:13,file:readdirSync(webDir).find(f=>f.startsWith('level-'+entryId+'.'))}
assert(entry.file&&online.includes(entry.file))
const levels=catalog()
assert.equal(online,launcher([entry,...levels.filter(l=>l.published)],false))
for(const item of levels){
  assert.equal(online.includes(item.file),item.published)
  assert.equal(offline.includes(item.bundle),item.published)
  if(item.published)assert.equal(readFileSync(webDir+'/'+item.file,'utf8'),item.bundle)
}

const server=createServer((req,res)=>{
  const name=req.url.slice('/toy/sub/'.length)
  const mime=name.endsWith('.js')?'text/javascript':name.endsWith('.webp')?'image/webp':'text/html'
  res.setHeader('Content-Type',mime)
  if(name==='test.html')return res.end(launcher([entry,template],false))
  if(name==='debug.html')return res.end(launcher([template],true,true))
  if(name===template.file)return res.end(template.bundle)
  if(readdirSync(webDir).includes(name))return res.end(readFileSync(webDir+'/'+name))
  res.writeHead(404).end()
})
const browser=await chromium.launch({channel:'chrome'})
try{
  const page=await browser.newPage({hasTouch:true,viewport:{width:844,height:390}})
  page.setDefaultTimeout(10000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const base='http://127.0.0.1:'+server.address().port+'/toy/sub/'
  const child=()=>page.frames()[1]
  const scene=page.frameLocator('iframe')
  async function ready(){
    await scene.locator('canvas').waitFor()
    await child().evaluate(()=>Promise.all(assets))
  }
  // Simulate a previous offline installation and verify migration is one-way.
  const url=pathToFileURL(offlineFile).href
  await page.goto(url+'?practice=1')
  const legacyKey='junman.v1:'+pathToFileURL('倒悬街区-离线试玩.html').pathname
  await page.evaluate(key=>{
    localStorage.setItem(key,JSON.stringify(Adventure.begin('qiao-bu-re','upside-down-street')))
  },legacyKey)
  await page.goto(url)
  await page.getByText(/翘不惹 · Lv/).waitFor()
  await page.evaluate(key=>{
    localStorage.setItem(key,JSON.stringify(Adventure.begin('xiao-cheng-xu','upside-down-street')))
  },legacyKey)
  await page.reload()
  await page.getByText(/翘不惹 · Lv/).waitFor()
  await page.goto(base+'index.html')
  await page.screenshot({path:screenshotDir+'/selection.png'})
  await page.keyboard.press('Enter')
  await ready()
  await page.keyboard.press('Escape')
  assert.equal(await child().evaluate(()=>mode),'pause')
  await page.keyboard.press('Enter')
  assert.equal(await child().evaluate(()=>mode),'play')
  await page.setViewportSize({width:390,height:844})
  await page.goto(base+'test.html')
  await page.getByText('翘不惹',{exact:true}).tap()
  await ready()
  await page.screenshot({path:screenshotDir+'/selected.png'})
  await page.touchscreen.tap(360,736)
  assert.equal(await child().evaluate(()=>mode),'pause')
  await page.touchscreen.tap(43,422)
  await page.getByText('继续 · 倒悬街区').tap()
  await ready()
  // Finish the second bar, then attempt a duplicate settlement from the old frame.
  await child().evaluate(()=>{
    hero.hp=50
    for(let i=0;i<4;i++)defeated()
    startBoss();started=true;boss.phase='rest';boss.rage=true;boss.hp=1
    hero.x=boss.x-85;attack();strike(hero.act)
    tickBoss(1)
    send('win',13,100)
  })
  await page.getByText(/通关成功/).waitFor()
  await page.reload()
  await page.getByText(/强攻/).tap()
  await scene.getByText(/矿虫/).waitFor()
  const snapshot=()=>child().evaluate(()=>[run.hero,run.xp,run.boons,level.player.hp,level.player.energy])
  const expected=['qiao-bu-re',50,['power'],100,0]
  assert.deepEqual(await snapshot(),expected)
  await child().evaluate(()=>{level.lose();level.win()})
  await page.getByText('重试本关').tap()
  await scene.getByText(/矿虫/).waitFor()
  assert.deepEqual(await snapshot(),expected)
  await page.reload()
  await page.getByText('继续 · 回声矿井').tap()
  await scene.getByText(/矿虫/).waitFor()
  assert.deepEqual(await snapshot(),expected)
  await child().evaluate(()=>{for(let i=0;i<45;i++)document.querySelector('button').click()})
  await page.getByText(/体魄/).tap()
  await page.getByText('冒险完成').waitFor()
  await page.goto(base+'debug.html')
  await page.locator('select').last().selectOption({label:'100'})
  await page.getByText('萧承煦',{exact:true}).tap()
  await scene.getByText(/矿虫/).waitFor()
  await scene.getByText('K 力场').tap()
  assert.equal(await child().evaluate(()=>level.player.energy),0)
  await child().evaluate(()=>{for(let i=0;i<4;i++)document.querySelector('button').click()})
  await scene.getByText('U 冲拳').tap()
  assert.equal(await child().evaluate(()=>level.player.energy),15)
  await page.goto(base+'test.html')
  await page.getByText('冒险完成').waitFor()
  assert.deepEqual(errors,[])
  console.log('Toy subpath, character lock, growth, checkpoint, retry and preview OK')
}finally{server.close();await browser.close()}
