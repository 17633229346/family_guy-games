import {chromium} from 'playwright-core'
import {readFile,writeFile} from 'node:fs/promises'
const browser=await chromium.launch({channel:'chrome'})
try{
  const page=await browser.newPage()
  await page.setContent('<canvas></canvas>')
  for(const f of ['rules','art','food','creature','race'])await page.addScriptTag({content:await readFile('src/'+f+'.js','utf8')})
  const images=await page.evaluate(()=>{
    const out={}
    const setup=(w,h,s,x,y)=>{
      screen.width=w;screen.height=h;W=w/s;H=h/s
      c.setTransform(s,0,0,s,x,y);c.lineCap=c.lineJoin='round'
    }
    const image=(name)=>out[name]=screen.toDataURL().split(',')[1]
    const p=fresh()
    p.event=3;p.eventAt=3
    for(const [id,s] of [[5,2],[10,5],[32,1],[35,4],[48,0]])bite(p,foods[id],s)
    setup(1200,900,2,600,0)
    scenery(1,338);logo(0,63,1.34)
    box(-162,126,324,40,20,ink)
    txt('再吃一口，算我求你！',0,147,23,white)
    oval(0,395,132,15,'#3b874b55')
    creature(p,0,289,1.17,2.12,{tilt:-.06})
    for(const [id,x,y,r] of [[10,-200,206,-.4],[0,214,195,.18],[5,-225,334,-.32],[20,229,328,.32]]){
      dot(x,y,52,white,ink,4)
      dot(x,y,45,types[Math.floor(id/5)].color+'66')
      snack(id,x,y,90,r)
    }
    for(let i of [-1,1]){
      star(i*174,290,17,gold,4,ink,.12);star(i*145,370,11,white,4,ink)
      star(i*214,127,12,gold,5,ink)
    }
    image('poster')
    setup(512,512,2.8,256,283)
    box(-95,-105,190,195,0,gold)
    creature(fresh(),0,-4,1.02,1,{tilt:-.12})
    snack(0,45,51,83,.17);star(-65,-58,14,gold,4,ink)
    image('icon')
    setup(1000,500,1,0,0)
    box(0,0,1000,500,0,cream)
    for(const f of foods)snack(f.id,(f.id%10)*100+50,Math.floor(f.id/10)*100+50,84)
    image('qa/menu')
    return out
  })
  for(const [name,data] of Object.entries(images))await writeFile(name+'.png',Buffer.from(data,'base64'))
}finally{await browser.close()}
