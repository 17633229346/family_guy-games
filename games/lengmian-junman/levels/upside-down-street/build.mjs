import {checkCharacters} from '../../platform/characters.mjs'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'

const path=name=>fileURLToPath(new URL(name,import.meta.url))
const read=name=>readFileSync(path(name),'utf8')

// Compile the original scene into the same sandbox contract as other levels.
export function buildEntry(){
  const {title,published,order,characters}=JSON.parse(read('level.json'))
  checkCharacters('levels/upside-down-street',characters)
  if(!published||order!==0||!title)throw Error('倒悬街区是固定入口，必须发布且 order 为 0')
  const code=['src/sound','src/enemies','src/battle','../../engines/side-scroller/player',
    'src/scene','src/boss','../../engines/side-scroller/input','src/hud'].map(n=>read(n+'.js')).join('\n')
  let html=read('src/index.html').replace('/* game */',()=>code)
    .replace('/* sound */',readFileSync(path('art/sound/game.mp3')).toString('base64'))
  const images=new Map()
  for(const key of ['sky','hero','foes','road','boss','fringe','fury','maigei']){
    const data=execFileSync('cwebp',['-quiet','-q','91',path('art/'+key+'.png'),'-o','-'],{maxBuffer:8e6})
    const name=key+'.'+createHash('sha256').update(data).digest('hex').slice(0,10)+'.webp'
    images.set(name,data)
    html=html.replace('./'+key+'.webp','./'+name)
  }
  let offline=html
  for(const [name,data] of images){
    offline=offline.replace('./'+name,'data:image/webp;base64,'+data.toString('base64'))
  }
  return {meta:{id:'upside-down-street',title,order,published,maxKills:13},html,images,offline}
}
