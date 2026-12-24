import {chromium} from 'playwright-core'
import {readFile,writeFile} from 'node:fs/promises'
const browser=await chromium.launch({channel:'chrome'})
try{
  const page=await browser.newPage()
  await page.setContent('<canvas></canvas>')
  for(const f of ['rules','art','food','creature'])await page.addScriptTag({content:await readFile('src/'+f+'.js','utf8')})
  for(const icons of [false,true]){
    const data=await page.evaluate(icons=>{
      const size=icons?60:138,cols=icons?25:10
      screen.width=size*cols;screen.height=size*(icons?10:6)
      c.lineCap=c.lineJoin='round'
      for(let i=0;i<(icons?foods.length:bodies.length+heroes.length);i++){
        const x=i%cols*size,y=Math.floor(i/cols)*size
        box(x,y,size,size,0,i>=bodies.length&&!icons?'#ffbd35':i%2?cream:'#baf1ff')
        if(icons)snack(i,x+30,y+30,60,0)
        else{
          const b=fresh(),h=heroes[i-bodies.length]
          if(h)b.hero=h.i
          else bite(b,foods[i*5],5)
          creature(b,x+size/2,y+63,.51,.52)
          txt(h?h.name:bodies[i].name,x+size/2,y+119,15)
        }
      }
      return screen.toDataURL().split(',')[1]
    },icons)
    await writeFile('qa/'+(icons?'foods':'bodies')+'.png',Buffer.from(data,'base64'))
  }
}finally{await browser.close()}
