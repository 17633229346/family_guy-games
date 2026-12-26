import {dirname,resolve} from 'node:path'
import {previewFile} from './output.mjs'
import {existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync, cpSync, lstatSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {checkCharacters} from './characters.mjs'
import {Script} from 'node:vm'

const read=path=>readFileSync(path,'utf8')
const json=value=>JSON.stringify(value).replaceAll('<','\\u003c')
const roster={}
for(const id of ['lengmian-junman','qiao-bu-re','xiao-cheng-xu','maigei']){
  const dir='characters/'+id
  const skills=JSON.parse(read(dir+'/skills.json'))
  if(skills.style==='fist')Object.assign(skills,JSON.parse(read('characters/fist.json')))
  const profile=JSON.parse(read(dir+'/character.json'))
  if(skills.trait!==profile.trait||!['fist','blade'].includes(skills.style)||
     !['jab','punch','kick','step','ultimate'].every(slot=>skills[slot]?.name))
    throw Error(dir+'/skills.json 技能定义不完整')
  roster[id]={...profile,skills,image:'data:image/webp;base64,'+readFileSync(dir+'/portrait.webp').toString('base64')}
}
const adventure=read('core/adventure.js').replace('/* roster */',()=>json(roster))
function folder(id){
  if(!/^[a-z][a-z0-9-]{0,39}$/.test(id??''))throw Error('关卡 ID 请用小写字母开头，最多 40 位，可带数字和短横线')
  return 'levels/'+id
}

export function pack(id,dir=folder(id)){
  const {title,published,order,characters,maxKills=0}=JSON.parse(read(dir+'/level.json'))
  if(typeof title!=='string'||!title.trim()||typeof published!=='boolean'||!Number.isSafeInteger(order))
    throw Error(dir+'/level.json 需要标题 title、布尔值 published 和整数 order')
  if(!Number.isSafeInteger(maxKills)||maxKills<0||maxKills>1000||order<=0)throw Error(dir+' 需要正整数 order，maxKills 须在 0 到 1000 之间')
  checkCharacters(dir,characters)
  const code=read(dir+'/game.js').replace('/* side-scroller */',()=>read('engines/side-scroller/player.js'))
  new Script("'use strict'\n"+code,{filename:dir+'/game.js'})
  if(/<\/script/i.test(code))throw Error(dir+'/game.js 请转义 script 结束标签')
  const assets={}
  const types={png:'image/png',webp:'image/webp',jpg:'image/jpeg',glb:'model/gltf-binary'}
  if(existsSync(dir+'/assets')){
    for(const name of readdirSync(dir+'/assets').sort()){
      if(name.startsWith('.'))continue
      const path=dir+'/assets/'+name
      const mime=types[name.split('.').pop()]
      if(!/^[\w-]+\.(png|jpg|webp|glb)$/.test(name)||!lstatSync(path).isFile())throw Error('不支持的资源 '+path)
      assets[name]='data:'+mime+';base64,'+readFileSync(path).toString('base64')
    }
  }
  const page=read('platform/frame.html').replace('/* assets */',()=>json(assets)).replace('/* game */',()=>code)
  return wrap({id,title,published,order,maxKills},page)
}

export function wrap(meta,page){
  const {id}=meta
  const bundle='window.registerLevel('+json(id)+','+json(page)+')'
  const hash=createHash('sha256').update(bundle).digest('hex').slice(0,10)
  return {...meta,bundle,file:'level-'+id+'.'+hash+'.js'}
}

// The first scene has an atlas compiler. All scenes run under the same host.
export const entryId='upside-down-street'
export function catalog(){
  return readdirSync('levels',{withFileTypes:true}).filter(d=>d.isDirectory()&&d.name!==entryId&&!d.name.startsWith('.'))
    .map(d=>pack(d.name)).sort((a,b)=>a.order-b.order||a.id.localeCompare(b.id,'en'))
}

export function launcher(levels,offline,preview=false,single=false){
  const list=levels.map(({id,title,file,maxKills})=>({id,title,file,maxKills}))
  const runtime=read('core/session.js')+'\n'+read('core/combat.js')+'\n'+read('core/skills.js')+'\n'+read('core/turns.js')
  new Script(runtime.replace('/* session */','{}'),{filename:'shared-runtime.js'})
  const host=read('platform/host.js').replace('/* config */',()=>json({list,preview,single,runtime}))
  const source=[adventure,host,...(offline?levels:[]).map(l=>l.bundle)].join(';\n')
  return read('platform/index.html').replace('/* source */',()=>source)
}

const [action,id]=process.argv.slice(2)
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href&&(action==='new'||action==='preview')){
  const dir=folder(id)
  if(action==='new'){
    mkdirSync(dir)
    cpSync('platform/template',dir,{recursive:true})
  }
  let level
  if(id===entryId){
    const {buildEntry}=await import('../levels/upside-down-street/build.mjs')
    const {meta,offline}=buildEntry()
    level=wrap(meta,offline)
  }else level=pack(id)
  const file=previewFile(id)
  mkdirSync(dirname(file),{recursive:true})
  writeFileSync(file,launcher([level],true,true))
  console.log('用浏览器打开 '+resolve(file)+'，修改后运行 npm run preview -- '+id+' 并刷新')
}
