import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,readdirSync,mkdirSync,unlinkSync} from 'node:fs'
import {createHash} from 'node:crypto'
mkdirSync('dist',{recursive:true})
let html=readFileSync('src/index.html','utf8')
const code=['sound','enemies','battle','carrot','scene','boss','hud'].map(n=>readFileSync('src/'+n+'.js','utf8')).join('\n')
html=html.replace('/* game */',()=>code)
html=html.replace('/* sound */',readFileSync('art/sound/game.mp3').toString('base64'))
const files=[]
for(const key of ['sky','hero','foes','road','boss','fringe','fury','maigei','qiao','xiao','raiders','bunnies','faces','farm','cart']){
  const data=execFileSync('cwebp',['-quiet','-q','91','art/'+key+'.png','-o','-'],{maxBuffer:8e6})
  const name=key+'.'+createHash('sha256').update(data).digest('hex').slice(0,10)+'.webp'
  writeFileSync('dist/'+name,data)
  html=html.replace('./'+key+'.webp','./'+name)
  files.push(name)
}
writeFileSync('dist/index.html',html)
for(const f of readdirSync('dist')){
  if(/^(sky|hero|road|foes|boss|fringe|fury|maigei|chengxin|qiao|xiao|raiders|bunnies|faces|farm|cart|crate)\.[a-f0-9]{10}\.webp$/.test(f)&&!files.includes(f))unlinkSync('dist/'+f)
}
execFileSync('zip',['-X','-q','-FS','../junman.zip','index.html',...files],{cwd:'dist'})
// Keep the offline copy separate from the size-limited Toy entry.
for(const file of files){
  const encoded=readFileSync('dist/'+file).toString('base64')
  html=html.replace('./'+file,'data:image/webp;base64,'+encoded)
}
writeFileSync('倒悬街区-离线试玩.html',html)
